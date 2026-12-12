// render（src/cli.ts）の試験。ブラウザは起こさない（引数・ブラウザの探し方・終わり方を、偽物を差し替えて直接呼ぶ）。
// 実物のブラウザで撮る試験は、ブラウザが見つかる機械でだけ流す（CI の Linux には無い）。
// 流し方：bun test test/render.test.ts
import { describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DEFAULT_SCALE, DEFAULT_WIDTH, candidates, findBrowser, main, missingMessage, parseArgs, pngSize, USAGE, type Size } from "../src/cli.ts";

describe("引数", () => {
  test("HTML と PNG の 2 つ。幅と倍は既定（1200・1.5）", () => {
    expect(parseArgs(["a.html", "a.png"])).toEqual({ input: "a.html", output: "a.png", width: DEFAULT_WIDTH, scale: DEFAULT_SCALE });
    expect(DEFAULT_WIDTH).toBe(1200);
    expect(DEFAULT_SCALE).toBe(1.5);
  });
  test("--width と --scale を受ける（幅は整数に丸める。順は問わない）", () => {
    expect(parseArgs(["--width", "800", "a.html", "a.png", "--scale", "1"]))!.toMatchObject({ width: 800, scale: 1 });
    expect(parseArgs(["a.html", "a.png", "--scale", "2.5", "--width", "800.4"]))!.toMatchObject({ width: 800, scale: 2.5 });
  });
  test("誤りは null（位置が 2 つでない・数でない・0 以下・知らない欄・値の無い欄）", () => {
    for (const bad of [[], ["a.html"], ["a.html", "a.png", "b.png"], ["a.html", "a.png", "--width"], ["a.html", "a.png", "--width", "0"], ["a.html", "a.png", "--width", "-1"], ["a.html", "a.png", "--width", "abc"], ["a.html", "a.png", "--height", "600"]])
      expect(parseArgs(bad), JSON.stringify(bad)).toBeNull();
  });
});

describe("ブラウザの探し方", () => {
  test("OS ごとの候補：Windows は Edge と Chrome、macOS は Chrome・Edge・Chromium の束、Linux は chromium と chrome", () => {
    expect(candidates("win32").paths.some((p) => p.includes("Edge/Application/msedge.exe"))).toBe(true);
    expect(candidates("win32").paths.some((p) => p.includes("Chrome/Application/chrome.exe"))).toBe(true);
    expect(candidates("darwin").paths).toContain("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
    expect(candidates("linux").paths).toContain("/usr/bin/chromium");
    expect(candidates("linux").names).toContain("google-chrome");
  });
  test("置き場所の順に見て、最初にあったものを返す（無い OS の候補は見ない）", () => {
    const asked: string[] = [];
    const r = findBrowser({ platform: "linux", exists: (p) => (asked.push(p), p === "/usr/bin/google-chrome"), which: () => null });
    expect(r).toEqual({ path: "/usr/bin/google-chrome" });
    expect(asked).toContain("/usr/bin/chromium");
    expect(asked).not.toContain("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
  });
  test("置き場所に無ければ PATH の名前で探す（見つかったパスを返す）", () => {
    expect(findBrowser({ platform: "linux", exists: () => false, which: (n) => (n === "chromium" ? "/snap/bin/chromium" : null) })).toEqual({ path: "/snap/bin/chromium" });
  });
  test("見つからなければ、どの OS で何を探したかの 1 文を返す（黙って失敗しない）", () => {
    const r = findBrowser({ platform: "win32", exists: () => false, which: () => null });
    expect(r.path).toBeNull();
    expect(r).toMatchObject({ path: null, message: missingMessage("win32") });
    expect(missingMessage("win32")).toContain("Windows");
    expect(missingMessage("win32")).toContain("C:/Program Files/Microsoft/Edge/Application/msedge.exe");
    expect(missingMessage("darwin")).toContain("macOS");
    expect(missingMessage("linux")).toContain("PATH の google-chrome");
    for (const m of [missingMessage("win32"), missingMessage("darwin"), missingMessage("linux")]) expect(m).toContain("HISHO_BROWSER");
  });
  test("HISHO_BROWSER があれば、それを唯一の候補にする（綴り違いを黙って見逃さない）", () => {
    expect(findBrowser({ platform: "linux", exists: (p) => p === "/my/chrome", which: () => null }, "/my/chrome")).toEqual({ path: "/my/chrome" });
    const r = findBrowser({ platform: "linux", exists: () => false, which: () => "/snap/bin/chromium" }, "/my/chrome");
    expect(r.path).toBeNull();
    expect((r as { message: string }).message).toContain("/my/chrome");
  });
});

describe("撮った画像の画素数", () => {
  const png = (w: number, h: number) => {
    const b = Buffer.alloc(24);
    b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52], 0);
    b.writeUInt32BE(w, 16);
    b.writeUInt32BE(h, 20);
    return new Uint8Array(b);
  };
  test("PNG の IHDR から幅と高さを読む", () => {
    expect(pngSize(png(1800, 1013))).toEqual({ width: 1800, height: 1013 });
  });
  test("PNG でない・短すぎるものは null（読めない大きさを報告しない）", () => {
    expect(pngSize(new Uint8Array([1, 2, 3]))).toBeNull();
    expect(pngSize(new TextEncoder().encode("<html>これは PNG ではない</html>"))).toBeNull();
  });
});

describe("終わり方（ブラウザは起こさない。撮る役を偽物にする）", () => {
  const fakeShot =
    (calls: unknown[]) =>
    async (o: unknown): Promise<Size> => {
      calls.push(o);
      return { width: 1800, height: 1013 };
    };
  test("撮れたら 0。撮る役に、読んだ引数と見つけたブラウザを渡す", async () => {
    const calls: unknown[] = [];
    const code = await main(["a.html", "a.png", "--width", "1200"], { HISHO_BROWSER: process.execPath }, { shot: fakeShot(calls) });
    expect(code).toBe(0);
    expect(calls).toEqual([{ input: "a.html", output: "a.png", width: 1200, scale: DEFAULT_SCALE, browser: process.execPath }]);
  });
  test("引数が誤りなら 2（使い方を出し、撮る役は呼ばない）", async () => {
    const calls: unknown[] = [];
    expect(await main(["a.html"], {}, { shot: fakeShot(calls) })).toBe(2);
    expect(calls).toEqual([]);
    expect(USAGE).toContain("--width");
  });
  test("ブラウザが見つからなければ 2（撮る役は呼ばない）", async () => {
    const calls: unknown[] = [];
    expect(await main(["a.html", "a.png"], { HISHO_BROWSER: "/no/such/browser" }, { shot: fakeShot(calls) })).toBe(2);
    expect(calls).toEqual([]);
  });
  test("撮れなかったら 2（理由はそのまま出し、撮れたことにしない）", async () => {
    const code = await main(["a.html", "a.png"], { HISHO_BROWSER: process.execPath }, { shot: async () => { throw new Error("起動できない"); } });
    expect(code).toBe(2);
  });
});

// 実物のブラウザで撮る試験。ブラウザのある機械でだけ流す（CI の Linux には無い）
const found = findBrowser({ platform: process.platform });
describe.skipIf(found.path === null)("実物のブラウザで撮る", () => {
  test("幅と倍のとおりの画素数の PNG を書き、置き場所が無ければ作る", async () => {
    const dir = mkdtempSync(join(tmpdir(), "hisho-render-"));
    try {
      const html = join(dir, "p.html");
      writeFileSync(html, '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0}.page{width:400px;height:200px;background:#0b3d91}</style></head><body><div class="page"></div></body></html>');
      const out = join(dir, "案A", "1.png"); // 親のフォルダは無い（道具が作る）
      const code = await main([html, out, "--width", "400", "--scale", "2"]);
      expect(code).toBe(0);
      expect(existsSync(out)).toBe(true);
      expect(await pngSize(new Uint8Array(await Bun.file(out).arrayBuffer()))).toEqual({ width: 800, height: 400 });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 120_000);
});

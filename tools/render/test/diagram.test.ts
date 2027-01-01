// diagram（src/diagram.ts）の試験。指定から図を組む所と終わり方はブラウザを起こさずに呼ぶ。
// 実物のブラウザで撮る試験は、ブラウザが見つかる機械でだけ流す（render.test.ts と同じ）。
import { describe, expect, spyOn, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SpecError, main, parseArgs, toSvg } from "../src/diagram.ts";
import { DEFAULT_SCALE, findBrowser, missingMessage, pngSize, type Size } from "../src/cli.ts";

const EXAMPLES = {
  cycle: { kind: "cycle", steps: ["計画", "実装", "確認"] },
  before_after: { kind: "before_after", before: ["手で集める"], after: ["自動で届く"] },
  swimlane: { kind: "swimlane", lanes: ["秘書", "担当"], steps: [{ lane: "秘書", text: "頼む" }, { lane: "担当", text: "作る" }] },
  decision: { kind: "decision", nodes: [{ id: "a", text: "通る?", shape: "diamond" }, { id: "b", text: "出す" }], edges: [{ from: "a", to: "b", label: "はい" }] },
  sequence: { kind: "sequence", actors: ["画面", "サーバー"], messages: [{ from: "画面", to: "サーバー", text: "取得" }] },
  tree: { kind: "tree", root: "道具", children: [{ text: "撮影" }, { text: "図解" }] },
  metrics: { kind: "metrics", items: [{ value: "42%", label: "削減" }] },
};

describe("指定から図を組む", () => {
  test("7 つの種類が組める（大きさを持ち、題と文言が入る）", () => {
    for (const [kind, spec] of Object.entries(EXAMPLES)) {
      const r = toSvg({ ...spec, title: `題-${kind}` });
      expect(r.width, kind).toBeGreaterThan(0);
      expect(r.height, kind).toBeGreaterThan(0);
      expect(r.svg, kind).toStartWith("<svg ");
      expect(r.svg, kind).toContain(`width="${r.width}" height="${r.height}"`);
      expect(r.svg, kind).toContain(`題-${kind}`);
    }
  });
  test("文言は書式として解釈しない（< & は逃がす）", () => {
    const r = toSvg({ kind: "cycle", steps: ["<b>", "a&b"] });
    expect(r.svg).toContain("&lt;b&gt;");
    expect(r.svg).toContain("a&amp;b");
  });
  test("指定の誤りは、どの欄かを言って投げる", () => {
    const bad: [unknown, string][] = [
      [[], "spec"],
      [{ kind: "pie" }, "pie"],
      [{ kind: "cycle", steps: ["1 つだけ"] }, "steps"],
      [{ kind: "swimlane", lanes: ["a"], steps: [{ lane: "b", text: "x" }] }, "lanes"],
      [{ kind: "decision", nodes: [{ id: "a", text: "x" }, { id: "b", text: "y" }], edges: [{ from: "a", to: "b" }, { from: "b", to: "a" }] }, "cycle"],
      [{ kind: "metrics", items: [{ value: 1, label: "x" }] }, "items[0].value"],
    ];
    for (const [spec, word] of bad) {
      expect(() => toSvg(spec), JSON.stringify(spec)).toThrow(SpecError);
      expect(() => toSvg(spec), JSON.stringify(spec)).toThrow(word);
    }
  });
  test("スキルに書いた JSON の例は、そのまま組める", () => {
    const skill = readFileSync(join(import.meta.dir, "..", "skills", "diagram", "SKILL.md"), "utf8");
    const blocks = [...skill.matchAll(/```json\r?\n([\s\S]*?)```/g)].map((m) => JSON.parse(m[1]));
    expect(new Set(blocks.map((b) => b.kind))).toEqual(new Set(Object.keys(EXAMPLES)));
    for (const b of blocks) expect(() => toSvg(b), b.kind).not.toThrow();
    expect(skill).toContain("agents/secretary/work/figs/");
  });
});

describe("引数", () => {
  test("指定の JSON と出力の PNG。倍は render と同じ既定", () => {
    expect(parseArgs(["a.json", "a.png"])).toEqual({ spec: "a.json", output: "a.png", scale: DEFAULT_SCALE });
    expect(parseArgs(["a.json", "a.png", "--scale", "2"])).toEqual({ spec: "a.json", output: "a.png", scale: 2 });
  });
  test("誤りは null（幅は図の種類が決めるので受けない。出力は PNG だけ）", () => {
    for (const bad of [[], ["a.json"], ["a.json", "a.png", "x"], ["a.json", "a.png", "--width", "800"], ["a.json", "a.png", "--scale", "0"], ["a.json", "a.svg"]])
      expect(parseArgs(bad), JSON.stringify(bad)).toBeNull();
  });
});

describe("終わり方（ブラウザは起こさない）", () => {
  const withSpec = async (text: string, run: (spec: string, out: string) => Promise<void>) => {
    const dir = mkdtempSync(join(tmpdir(), "hisho-diagram-test-"));
    try {
      writeFileSync(join(dir, "a.json"), text);
      await run(join(dir, "a.json"), join(dir, "a.png"));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };
  const env = { HISHO_BROWSER: process.execPath };
  // 終了コードと、標準エラーに出た文
  const failing = async (args: string[], e: Record<string, string>, shot: () => Promise<Size>) => {
    const err = spyOn(console, "error").mockImplementation(() => {});
    try {
      return { code: await main(args, e, { shot }), said: err.mock.calls.flat().join("\n") };
    } finally {
      err.mockRestore();
    }
  };
  const never = async (): Promise<Size> => {
    throw new Error("呼ばれないはず");
  };

  test("撮る役に、図の幅と、図を入れた一時の HTML を渡す。HTML は後に残さない", async () => {
    await withSpec(JSON.stringify(EXAMPLES.before_after), async (spec, out) => {
      let html = "";
      let input = "";
      const code = await main([spec, out], env, {
        shot: async (o) => {
          input = o.input;
          html = readFileSync(o.input, "utf8");
          expect(o).toMatchObject({ output: out, width: toSvg(EXAMPLES.before_after).width, scale: DEFAULT_SCALE, browser: process.execPath });
          return { width: 1, height: 1 };
        },
      });
      expect(code).toBe(0);
      expect(html).toContain(toSvg(EXAMPLES.before_after).svg);
      expect(html).toContain('charset="utf-8"');
      expect(existsSync(input)).toBe(false);
    });
  });
  test("指定が読めない・JSON でない・誤っているときは 2 と理由（撮る役は呼ばない）", async () => {
    await withSpec("{", async (spec, out) => {
      expect(await failing([spec, out], env, never)).toMatchObject({ code: 2, said: expect.stringContaining("JSON") });
      expect(await failing([`${spec}.nai`, out], env, never)).toMatchObject({ code: 2, said: expect.stringContaining(`${spec}.nai`) });
      writeFileSync(spec, '{"kind":"cycle","steps":[]}');
      expect(await failing([spec, out], env, never)).toMatchObject({ code: 2, said: expect.stringContaining("steps") });
    });
  });
  test("ブラウザが見つからなければ 2 と、render と同じ案内", async () => {
    await withSpec(JSON.stringify(EXAMPLES.cycle), async (spec, out) => {
      const r = await failing([spec, out], { HISHO_BROWSER: "/no/such/browser" }, never);
      expect(r.code).toBe(2);
      expect(r.said).toContain("HISHO_BROWSER");
      expect(missingMessage("win32")).toContain("Microsoft Edge");
    });
  });
  test("撮れなかったら 2", async () => {
    await withSpec(JSON.stringify(EXAMPLES.cycle), async (spec, out) => {
      expect(await failing([spec, out], env, never)).toMatchObject({ code: 2, said: expect.stringContaining("呼ばれないはず") });
    });
  });
});

const found = findBrowser({ platform: process.platform });
describe.skipIf(found.path === null)("実物のブラウザで撮る", () => {
  test("図の大きさに倍を掛けた画素数の PNG ができる", async () => {
    const dir = mkdtempSync(join(tmpdir(), "hisho-diagram-test-"));
    try {
      writeFileSync(join(dir, "a.json"), JSON.stringify(EXAMPLES.metrics));
      const out = join(dir, "figs", "a.png");
      expect(await main([join(dir, "a.json"), out, "--scale", "2"])).toBe(0);
      const { width, height } = toSvg(EXAMPLES.metrics);
      expect(pngSize(new Uint8Array(await Bun.file(out).arrayBuffer()))).toEqual({ width: width * 2, height: height * 2 });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 120_000);
});

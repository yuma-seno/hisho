// 判断材料の画像と動画：保存のときに机の media/ へ写し、/api/media/ で配る（#566）
import "./preload.ts";
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, symlinkSync, truncateSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ROOT } from "../lib/app/paths.ts";
import { readMedia } from "../lib/core/card-media.ts";
import { startWeb } from "../lib/web/http.ts";
import { CARD, QUOTE, setup, WHY } from "./node-helpers.ts";

const MB = 1024 * 1024;
const WIN = process.platform === "win32";

const sha = (bytes: string | Buffer) => createHash("sha256").update(bytes).digest("hex");
function file(workspace: string, rel: string, content: string | Buffer) {
  const path = join(workspace, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
  return path;
}
// 説明（html）の中の画像と動画。現物かイメージかは data-shows で書く（figure に書いてもよい）
const images = (...srcs: string[]) => srcs.map((s) => `<figure data-shows="actual"><img src="${s}" alt="説明"></figure>`).join("");
const video = (src: string, poster?: string) => `<figure data-shows="mockup"><video src="${src}"${poster ? ` poster="${poster}"` : ""} controls></video></figure>`;
const mediaDir = (workspace: string) => join(workspace, "agents", "secretary", "desk", "media");
// 写した後の参照（html の src・poster の値）を並べる
const refs = (html: string) => [...html.matchAll(/\s(?:src|poster)="([^"]+)"/g)].map((m) => m[1]);

// 問いの説明に画像・動画を足した判断を 1 件足す
async function ask(d: ReturnType<typeof setup>, ...media: string[]) {
  file(d.workspace, "card.json", JSON.stringify({ ...CARD, html: CARD.html + media.join("") }));
  const r = await d.call("node_edit", { ops: [{ op: "add", title: "締め日", kind: "decide", priority: 90, cardPath: "card.json", ...QUOTE }], ...WHY });
  return { ...r, html: () => d.byTitle("締め日").card.html as string };
}

describe("説明の画像と動画の写し", () => {
  test("画像・動画・ポスターを desk/media/<sha256>.<拡張子> に写し、説明は /api/media/ を指す", async () => {
    const d = setup();
    file(d.workspace, "out/a.png", "png-a");
    const outside = file(dirname(d.workspace), "outside/b.JPEG", "jpeg-b");
    file(d.workspace, "out/m.webm", "webm-m");
    const r = await ask(d, images("out/a.png", outside), video("out/m.webm", "out/a.png"));
    expect(r.isError).toBeFalsy();
    expect(refs(r.html())).toEqual([`/api/media/${sha("png-a")}.png`, `/api/media/${sha("jpeg-b")}.jpg`, `/api/media/${sha("webm-m")}.webm`, `/api/media/${sha("png-a")}.png`]);
    expect(readdirSync(mediaDir(d.workspace)).sort()).toEqual([`${sha("jpeg-b")}.jpg`, `${sha("png-a")}.png`, `${sha("webm-m")}.webm`].sort());
  });

  test("写した後で元のファイルを変えても、判断のときに見たものが残る", async () => {
    const d = setup();
    const src = file(d.workspace, "a.png", "before");
    const r = await ask(d, images("a.png"));
    writeFileSync(src, "after");
    const name = refs(r.html())[0]!.split("/").at(-1)!;
    expect(readFileSync(join(mediaDir(d.workspace), name), "utf8")).toBe("before");
  });

  test("保存済みの /api/media/ をもう一度渡しても、そのまま通る", async () => {
    const d = setup();
    file(d.workspace, "a.png", "png-a");
    const url = refs((await ask(d, images("a.png"))).html())[0]!;
    file(d.workspace, "card.json", JSON.stringify({ ...CARD, html: CARD.html + images(url) }));
    const r = await d.call("node_edit", { ops: [{ op: "set", id: d.byTitle("締め日").id, cardPath: "card.json" }], ...WHY });
    expect(r.isError).toBeFalsy();
    expect(refs(d.byTitle("締め日").card.html)).toEqual([url]);
  });

  for (const [ext, max] of [["png", 10 * MB], ["jpg", 10 * MB], ["webp", 10 * MB], ["gif", 10 * MB], ["mp4", 50 * MB], ["webm", 50 * MB]] as const)
    test(`${ext} は ${max / MB}MB まで（超えたら何も保存しない）`, async () => {
      const media = (s: string) => (ext === "mp4" || ext === "webm" ? video(s) : images(s));
      const d = setup();
      truncateSync(file(d.workspace, `ok.${ext}`, ""), max);
      truncateSync(file(d.workspace, `big.${ext}`, ""), max + 1);
      const big = await ask(d, media(`big.${ext}`));
      expect(big.isError).toBe(true);
      expect(big.text).toContain(`${max / MB}MB`);
      expect(existsSync(join(d.dir, "todo.json"))).toBe(false);
      expect((await ask(d, media(`ok.${ext}`))).isError).toBeFalsy();
    });

  for (const [what, media, says] of [
    ["SVG", images("a.svg"), "PNG"],
    ["画像の形式でないもの", images("a.txt"), "png"],
    ["画像の欄に動画", images("a.mp4"), "png"],
    ["動画の欄に画像", video("a.png"), "mp4"],
    ["ポスターに動画", video("a.mp4", "a.mp4"), "png"],
    ["ないファイル", images("none.png"), "none.png"],
    ["ないはずの写し", images(`/api/media/${"0".repeat(64)}.png`), "/api/media/"],
    ["現物かイメージかのない画像", `<img src="a.png" alt="説明">`, "現物かイメージか"],
  ] as const)
    test(`${what}は断り、何も保存しない`, async () => {
      const d = setup();
      for (const name of ["a.svg", "a.txt", "a.mp4", "a.png"]) file(d.workspace, name, "x");
      const r = await ask(d, media);
      expect(r.isError).toBe(true);
      expect(r.text).toContain(says);
      expect(existsSync(join(d.dir, "todo.json"))).toBe(false);
    });

  test("秘密の置き場所のファイルは写さない", async () => {
    const d = setup();
    file(d.workspace, ".ssh/a.png", "secret");
    const r = await ask(d, images(".ssh/a.png"));
    expect(r.isError).toBe(true);
    expect(r.text).toContain("秘密");
    expect(existsSync(mediaDir(d.workspace))).toBe(false);
  });

  // Windows では、権限がないとリンクを作れない
  test.skipIf(WIN)("実体が秘密の置き場所にあるリンクも写さない", async () => {
    const d = setup();
    symlinkSync(file(d.workspace, ".aws/key", "secret"), join(d.workspace, "a.png"));
    const r = await ask(d, images("a.png"));
    expect(r.isError).toBe(true);
    expect(r.text).toContain("秘密");
    expect(existsSync(mediaDir(d.workspace))).toBe(false);
  });
});

describe("/api/media/", () => {
  const BODY = "0123456789";
  let server: ReturnType<typeof startWeb>;
  let url = "";
  let path = "";

  beforeAll(async () => {
    const probe = Bun.serve({ port: 0, fetch: () => new Response() });
    const port = probe.port!;
    probe.stop(true);
    server = startWeb(port, () => null, (t) => ["true", [t]], "test");
    const d = setup({ workspace: ROOT });
    const src = file(ROOT, "work/m.mp4", BODY);
    await ask(d, video("work/m.mp4"));
    path = `/api/media/${sha(BODY)}.mp4`; // 保存された src に頼らない（写しが壊れても、配信の確かめは配信で落ちる）
    writeFileSync(src, "changed");
    url = `http://127.0.0.1:${port}`;
  });
  afterAll(() => void server.stop(true));

  const get = (p: string, headers: Record<string, string> = {}, method = "GET") => fetch(url + p, { headers, method });

  test("元のファイルを変えた後も、写した中身を種類を付けて返す", async () => {
    const r = await get(path);
    expect(r.status).toBe(200);
    expect(await r.text()).toBe(BODY);
    expect(r.headers.get("content-type")).toBe("video/mp4");
    expect(r.headers.get("accept-ranges")).toBe("bytes");
    expect(r.headers.get("x-content-type-options")).toBe("nosniff");
  });

  test("HEAD は長さだけを返す", async () => {
    const r = await get(path, {}, "HEAD");
    expect(r.status).toBe(200);
    expect(r.headers.get("content-length")).toBe("10");
    expect(await r.text()).toBe("");
  });

  for (const [range, body, contentRange] of [
    ["bytes=2-5", "2345", "bytes 2-5/10"],
    ["bytes=7-", "789", "bytes 7-9/10"],
    ["bytes=-3", "789", "bytes 7-9/10"],
    ["bytes=8-100", "89", "bytes 8-9/10"],
    ["bytes=-100", BODY, "bytes 0-9/10"],
  ] as const)
    test(`Range: ${range} は、その部分だけを 206 で返す`, async () => {
      const r = await get(path, { Range: range });
      expect(r.status).toBe(206);
      expect(await r.text()).toBe(body);
      expect(r.headers.get("content-range")).toBe(contentRange);
      expect(r.headers.get("content-length")).toBe(String(body.length));
    });

  for (const range of ["bytes=10-", "bytes=20-30", "bytes=-0"])
    test(`Range: ${range} は、範囲がないので 416`, async () => {
      const r = await get(path, { Range: range });
      expect(r.status).toBe(416);
      expect(r.headers.get("content-range")).toBe("bytes */10");
    });

  // 読めない指定と複数の範囲は、指定がないのと同じ（RFC 9110）
  for (const range of ["bytes=5-2", "bytes=0-1,4-5", "lines=1-2", "bytes=-"])
    test(`Range: ${range} は、全体を返す`, async () => {
      const r = await get(path, { Range: range });
      expect(r.status).toBe(200);
      expect(await r.text()).toBe(BODY);
    });

  test("名前の形が違うもの・ないものは 404（机のほかのファイルは読めない）", async () => {
    file(ROOT, "agents/secretary/desk/media/note.txt", "x");
    for (const p of ["/api/media/", "/api/media/note.txt", "/api/media/..%2Ftodo.json", "/api/media/%2E%2E%5Ctodo.json", `/api/media/${"0".repeat(64)}.png`, `${path}%00`, `${path}/x`])
      expect([p, (await get(p)).status]).toEqual([p, 404]);
  });

  test("ほかのページからの要求は断る（/api/file と同じ認証の内側）", async () => {
    expect((await get(path, { "Sec-Fetch-Site": "cross-site" })).status).toBe(403);
    expect((await get(path, { Origin: "https://example.com" })).status).toBe(403);
  });
});

// 説明（html）の危ないものは、保存の前に readMedia が理由を付けて断る（黙って落とさない）。
// 断るときの文面は「カードの html を直してください」と、直す所を 1 行ずつ並べる
describe("危ないものは、理由を付けて断る（readMedia）", () => {
  const refusal = async (html: string) => {
    const d = setup();
    try {
      await readMedia({ html, options: [], recommend: "" } as never, d.workspace);
      return null;
    } catch (e) {
      return (e as Error).message;
    }
  };
  const cases: [string, string][] = [
    ["script", "<script>alert(1)</script>"],
    ["on で始まる属性", `<p onclick="alert(1)">x</p>`],
    ["javascript: の href", `<a href="javascript:alert(1)">x</a>`],
    ["外の URL の img", `<figure data-shows="actual"><img src="https://example.com/x.png" alt="x"></figure>`],
    ["CSS の @import", "<style>@import url(https://example.com/a.css);</style>"],
    ["CSS の url(http…)", "<style>p{background:url(https://example.com/a.png)}</style>"],
    ["CSS の url を字で逃がした形", "<style>p{background:u\\72l(https://example.com/a.png)}</style>"],
    ["CSS の @font-face", "<style>@font-face{font-family:x;src:local(x)}</style>"],
    ["iframe", `<iframe src="secretary/a.html"></iframe>`],
    ["form", `<form action="x"><input></form>`],
    ["meta", `<meta http-equiv="refresh" content="0;url=x">`],
    ["link", `<link rel="stylesheet" href="x.css">`],
    ["base", `<base href="https://example.com/">`],
  ];
  for (const [what, html] of cases)
    test(`${what}は断る（理由を付ける）`, async () => {
      const msg = await refusal(html);
      expect(msg, what).not.toBeNull();
      expect(msg!).toContain("カードの html を直してください");
      expect(msg!).toMatch(/\n- .+/);
    });

  // 書いてよい CSS と図は、断らずに通る
  test("style 要素の CSS（flex・grid）と、style 属性は通す", async () => {
    expect(await refusal(`<style>.box{display:flex;gap:8px}.grid{display:grid;grid-template-columns:1fr 1fr}</style><div class="box" style="display:grid;grid-template-columns:1fr 1fr"><p>x</p></div>`)).toBeNull();
  });
  test("svg の図は通す", async () => {
    expect(await refusal(`<svg viewBox="0 0 10 10"><path d="M0 0 L9 9" /><text x="1" y="5">A</text></svg>`)).toBeNull();
  });
  test("ふつうの内容は、書き換えずにそのまま返す（写すものもない）", async () => {
    const d = setup();
    const html = `<p class="desc-action">問い</p><ul><li>項目</li></ul><p><a href="https://example.com/x">外</a></p>`;
    const r = await readMedia({ html, options: [], recommend: "" } as never, d.workspace);
    expect(r.card.html).toBe(html);
    expect(r.copies).toEqual([]);
  });
});
const plain = (html: string) => readMedia({ html, options: [{ value: "a", label: "25日" }] } as never, ROOT);

describe("説明の危ないものは理由を付けて断る", () => {
  for (const [what, html, why] of [
    ["script", "<script>alert(1)</script>", "<script>"],
    ["イベントの属性", '<p onclick="x()">a</p>', "onclick"],
    ["javascript: のリンク", '<a href="javascript:alert(1)">a</a>', "javascript:alert(1)"],
    ["改行で割った javascript:", '<a href="java&#10;script:alert(1)">a</a>', "リンク先"],
    ["外の画像", '<img data-shows="actual" src="https://example.com/x.png">', "src は外を読めない"],
    ["CSS の @import", '<style>@import "a.css";</style>', "@import"],
    ["CSS の url(http…)", '<div style="background:url(http://example.com/x.png)">a</div>', "url()"],
    ["エスケープした url(", "<style>p{background:\\75 rl(//example.com/x)}</style>", "url()"],
    ["@font-face", "<style>@font-face{font-family:x}</style>", "@font-face"],
    ["iframe", '<iframe src="a.html"></iframe>', "<iframe>"],
    ["form", "<form></form>", "<form>"],
    ["meta", '<meta http-equiv="refresh" content="0">', "<meta>"],
    ["link", '<link rel="stylesheet" href="a.css">', "<link>"],
    ["base", '<base href="https://example.com/">', "<base>"],
    ["現物かイメージかのない画像", '<img src="a.png">', "data-shows"],
    ["ない案を指す data-option", '<div data-option="z">a</div>', "options にありません"],
  ])
    test(what!, async () => {
      await expect(plain(html!)).rejects.toThrow("カードの html を直してください");
      await expect(plain(html!)).rejects.toThrow(why!);
    });

  test("自由な CSS と HTML と svg は、書いたまま通る", async () => {
    const html = `<style>.row{display:flex;gap:12px}.row b{color:#c00}</style><div class="row" style="display:grid;grid-template-columns:1fr 2fr"><b data-option="a">A</b></div><svg viewBox="0 0 10 10"><defs><marker id="m"></marker></defs><path d="M0 0L9 9" stroke="#333" marker-end="url(#m)"/></svg><a href="https://example.com">x</a>`;
    expect((await plain(html)).card.html).toBe(html);
  });
});

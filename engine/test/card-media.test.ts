// 判断材料の画像と動画：保存のときに机の media/ へ写し、/api/media/ で配る（#566）
import "./preload.ts";
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, symlinkSync, truncateSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ROOT } from "../lib/app/paths.ts";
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
const images = (...srcs: string[]) => ({ type: "images", shows: "actual", items: srcs.map((s) => [s, "説明"]) });
const video = (src: string, poster?: string) => ({ type: "video", shows: "mockup", src, ...(poster ? { poster } : {}) });
const mediaDir = (workspace: string) => join(workspace, "agents", "secretary", "desk", "media");

// 材料を付けた判断を 1 件足す
async function ask(d: ReturnType<typeof setup>, ...materials: unknown[]) {
  file(d.workspace, "card.json", JSON.stringify({ ...CARD, materials }));
  const r = await d.call("node_edit", { ops: [{ op: "add", title: "締め日", kind: "decide", priority: 90, cardPath: "card.json", ...QUOTE }], ...WHY });
  return { ...r, materials: () => d.byTitle("締め日").card.materials as any[] };
}

describe("材料の画像と動画の写し", () => {
  test("画像・動画・ポスターを desk/media/<sha256>.<拡張子> に写し、カードは /api/media/ を指す", async () => {
    const d = setup();
    file(d.workspace, "out/a.png", "png-a");
    const outside = file(dirname(d.workspace), "outside/b.JPEG", "jpeg-b");
    file(d.workspace, "out/m.webm", "webm-m");
    const r = await ask(d, images("out/a.png", outside), video("out/m.webm", "out/a.png"));
    expect(r.isError).toBeFalsy();
    const [im, mv] = r.materials();
    expect(im.items).toEqual([
      [`/api/media/${sha("png-a")}.png`, "説明"],
      [`/api/media/${sha("jpeg-b")}.jpg`, "説明"],
    ]);
    expect(mv).toMatchObject({ src: `/api/media/${sha("webm-m")}.webm`, poster: `/api/media/${sha("png-a")}.png` });
    expect(readdirSync(mediaDir(d.workspace)).sort()).toEqual([`${sha("jpeg-b")}.jpg`, `${sha("png-a")}.png`, `${sha("webm-m")}.webm`].sort());
  });

  test("写した後で元のファイルを変えても、判断のときに見たものが残る", async () => {
    const d = setup();
    const src = file(d.workspace, "a.png", "before");
    const r = await ask(d, images("a.png"));
    writeFileSync(src, "after");
    const name = r.materials()[0].items[0][0].split("/").at(-1);
    expect(readFileSync(join(mediaDir(d.workspace), name), "utf8")).toBe("before");
  });

  test("保存済みの /api/media/ をもう一度渡しても、そのまま通る", async () => {
    const d = setup();
    file(d.workspace, "a.png", "png-a");
    const url = (await ask(d, images("a.png"))).materials()[0].items[0][0];
    file(d.workspace, "card.json", JSON.stringify({ ...CARD, materials: [images(url)] }));
    const r = await d.call("node_edit", { ops: [{ op: "set", id: d.byTitle("締め日").id, cardPath: "card.json" }], ...WHY });
    expect(r.isError).toBeFalsy();
    expect(d.byTitle("締め日").card.materials[0].items[0][0]).toBe(url);
  });

  for (const [ext, max] of [["png", 10 * MB], ["jpg", 10 * MB], ["webp", 10 * MB], ["gif", 10 * MB], ["mp4", 50 * MB], ["webm", 50 * MB]] as const)
    test(`${ext} は ${max / MB}MB まで（超えたら何も保存しない）`, async () => {
      const material = (s: string) => (ext === "mp4" || ext === "webm" ? video(s) : images(s));
      const d = setup();
      truncateSync(file(d.workspace, `ok.${ext}`, ""), max);
      truncateSync(file(d.workspace, `big.${ext}`, ""), max + 1);
      const big = await ask(d, material(`big.${ext}`));
      expect(big.isError).toBe(true);
      expect(big.text).toContain(`${max / MB}MB`);
      expect(existsSync(join(d.dir, "todo.json"))).toBe(false);
      expect((await ask(d, material(`ok.${ext}`))).isError).toBeFalsy();
    });

  for (const [what, material, says] of [
    ["SVG", images("a.svg"), "PNG"],
    ["画像の形式でないもの", images("a.txt"), "png"],
    ["画像の欄に動画", images("a.mp4"), "png"],
    ["動画の欄に画像", video("a.png"), "mp4"],
    ["ポスターに動画", video("a.mp4", "a.mp4"), "png"],
    ["ないファイル", images("none.png"), "none.png"],
    ["ないはずの写し", images(`/api/media/${"0".repeat(64)}.png`), "/api/media/"],
    ["パスと説明の組でない項目", { type: "images", shows: "actual", items: ["a.png"] }, "items"],
  ] as const)
    test(`${what}は断り、何も保存しない`, async () => {
      const d = setup();
      for (const name of ["a.svg", "a.txt", "a.mp4", "a.png"]) file(d.workspace, name, "x");
      const r = await ask(d, material);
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

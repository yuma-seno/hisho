import "./preload.ts";
// 発言の画像：ID・形式の見分け・取り置き・image.ts と収集役の往復（読む先は試験用の偽物）。偽の通信・偽の時計・一時フォルダで、関数を直接呼ぶ
import { describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  cleanupImages, collectorUp, findCached, imageField, parseImageId, readCapped, requestImages, saveImage, sniffImage, WAIT_BASE_MS, WAIT_PER_IMAGE_MS,
  type ImageReq, type ImageSource,
} from "../../lib/archive/lib/image.ts";
import { imageLines } from "../../lib/archive/lib/image-cli.ts";
import { serveImageRequests, startImageServer, type ServeEnv } from "../../lib/archive/lib/image-serve.ts";
import { Collector } from "../../lib/archive/lib/collect.ts";
import type { Item, ImageGet, ImageRef } from "../../lib/archive/lib/source.ts";
import { writeJson, readJson } from "../../lib/archive/lib/state.ts";
import { FakeClock } from "./fake-clock.ts";
import { FakeSourceImpl, fakeDeps, MemAlerts, MemStore, newStatus } from "./fake-source.ts";
import { tempDb } from "./fake.ts";

const HEX = "a1b2c3d4e5f60718293a4b5c6d7e8f90";
const ams = (n: number) => `img-${n}-${HEX}`; // 画像の ID（試験用の中立な形）
const img = (n: number, extra = "") => `<img src="https://img.example.test/files/${ams(n)}" data-image-id="${ams(n)}" ${extra}>`;
const rawOf = (content: string) => JSON.stringify({ content });
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const JPG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 16]);
const bytesOf = (s: string) => new TextEncoder().encode(s);
const tmp = () => mkdtempSync(join(tmpdir(), "chat-archive-img-"));

// ---- DB と収集役の側 ----
const imagesOf = (raw: string | null): ImageRef[] => {
  if (!raw) return [];
  try { return [...String((JSON.parse(raw) as { content?: unknown }).content ?? "").matchAll(/data-image-id="([^"]+)"/g)].map((m) => ({ mark: m[1]!, id: m[1]! })); } catch { return []; }
};
function world() {
  const db = tempDb();
  const put = (id: string, content: string | null, over: Partial<Item> = {}) => {
    db.putMany("own", "19:x@thread.v2", [{ id, version: 1, type: "RichText/Html", sender: "u1", senderName: "相手", composeMs: 1, arrivalMs: Date.UTC(2026, 10, 17, 3), editedMs: null, deleted: false, text: "", raw: content === null ? null : { content }, ...over } as Item], 0);
    return (db.query("SELECT rowid FROM messages WHERE id=?", [id])[0] as { rowid: number }).rowid;
  };
  return { db, put };
}
type Fetched = { ref: string; place: string };
function serveWorld(handler?: (ref: string) => Promise<ImageGet> | ImageGet) {
  const w = world();
  const reqDir = tmp(), imageDir = tmp();
  let t = Date.UTC(2026, 10, 17, 3);
  const fetched: Fetched[] = [];
  const logs: string[] = [];
  const src: ImageSource = {
    key: "own",
    images: imagesOf,
    fetchImage: async (q) => { fetched.push({ ref: q.ref.id, place: q.place }); return handler ? handler(q.ref.id) : { ok: true, bytes: PNG }; },
  };
  const env: ServeEnv = { reqDir, imageDir, db: w.db, sources: [src], now: () => t, log: (s) => logs.push(s), fetchTimeoutMs: 1000 };
  const ask = (ids: string[], over: Partial<ImageReq> = {}, name = "a".repeat(32)) => {
    mkdirSync(reqDir, { recursive: true });
    writeJson(join(reqDir, `${name}.req.json`), { v: 1, ids, deadline: t + 60_000, ...over });
    return join(reqDir, `${name}.res.json`);
  };
  return { ...w, env, reqDir, imageDir, fetched, logs, ask, tick: (ms: number) => { t += ms; }, now: () => t };
}

describe("画像の ID・知らせの欄", () => {
  test("ID は <数字>.<数字>。パスに使えない形（../・先頭 0・点が 2 つ・改行つき）は通さない", () => {
    expect(parseImageId("12.3")).toEqual({ rowid: 12, n: 3 });
    for (const bad of ["../x", "1.0", "01.1", "1.1.1", "1", "", "1.1\n", "1.1/../../x", "..\\1.1", "1.1000", " 1.1", "-1.1", 5 as unknown as string]) expect(parseImageId(bad)).toBeNull();
  });
  test("欄：0 枚・rowid なしは出さない。ID は 10 個まで、残りは「ほか N」", () => {
    expect(imageField(5, 0)).toBe("");
    expect(imageField(undefined, 3)).toBe("");
    expect(imageField(5, 1)).toBe("｜画像 1 枚：5.1");
    expect(imageField(5, 10)).toBe(`｜画像 10 枚：${Array.from({ length: 10 }, (_, i) => `5.${i + 1}`).join(" ")}`);
    expect(imageField(5, 12)).toBe(`｜画像 12 枚：${Array.from({ length: 10 }, (_, i) => `5.${i + 1}`).join(" ")} ほか 2`);
  });
});

describe("形式の見分け（先頭のバイト）", () => {
  test("png・jpeg・gif・webp だけ通し、拡張子はバイトから決める", () => {
    expect(sniffImage(PNG)).toBe("png");
    expect(sniffImage(JPG)).toBe("jpg");
    expect(sniffImage(bytesOf("GIF89a...."))).toBe("gif");
    expect(sniffImage(bytesOf("GIF87a...."))).toBe("gif");
    expect(sniffImage(bytesOf("RIFF\0\0\0\0WEBPVP8 "))).toBe("webp");
  });
  test("SVG・HTML・HEIC・短すぎるもの・RIFF の WAVE は開けない", () => {
    for (const b of [bytesOf("<svg xmlns='http://www.w3.org/2000/svg'></svg>"), bytesOf("<!DOCTYPE html><html></html>"), bytesOf("\0\0\0\x18ftypheic\0\0\0\0"), bytesOf("\x89PNG"), bytesOf("RIFF\0\0\0\0WAVEfmt "), new Uint8Array()])
      expect(sniffImage(b)).toBeNull();
  });
});

describe("上限つきの読み込み", () => {
  test("上限を超えたら打ち切って null。content-length が超えていれば読まない", async () => {
    expect(await readCapped(new Response(new Uint8Array(10)), 10)).toHaveLength(10);
    expect(await readCapped(new Response(new Uint8Array(11)), 10)).toBeNull();
    const big = new Response(new ReadableStream({ pull(c) { c.enqueue(new Uint8Array(6)); } }), {}); // 終わらない本体
    expect(await readCapped(big, 10)).toBeNull();
    expect(await readCapped(new Response("x", { headers: { "content-length": "99" } }), 10)).toBeNull();
  });
});

describe("収集役が頼みに答える", () => {
  test("画像を取って置き、パスを返事に書く。頼みのファイルは消える。同じ画像をもう一度頼むと取り直さない", async () => {
    const w = serveWorld();
    const rid = w.put("m1", `${img(1)}${img(2)}`);
    const res = w.ask([`${rid}.2`]);
    expect(await serveImageRequests(w.env)).toBe(true);
    const out = readJson<{ results: { id: string; path?: string }[] }>(res)!;
    expect(out.results[0]!.id).toBe(`${rid}.2`);
    expect(out.results[0]!.path).toMatch(new RegExp(`${rid}\\.2-[0-9a-f]{8}\\.png$`));
    expect(existsSync(out.results[0]!.path!)).toBe(true);
    expect(existsSync(join(w.reqDir, `${"a".repeat(32)}.req.json`))).toBe(false);
    w.ask([`${rid}.2`], {}, "b".repeat(32));
    await serveImageRequests(w.env);
    expect(w.fetched).toHaveLength(1); // 2 回目は取り置きから
  });
  test("頼みと見なすのは <32 桁>.req.json だけ。ほかのファイル・返事・書きかけは触らない", async () => {
    const w = serveWorld();
    const rid = w.put("m1", img(1));
    mkdirSync(w.reqDir, { recursive: true });
    for (const n of ["evil.req.json", `${"c".repeat(32)}.req.json.tmp`, `${"d".repeat(32)}.json`, `${"e".repeat(32)}.res.json`]) writeFileSync(join(w.reqDir, n), JSON.stringify({ v: 1, ids: [`${rid}.1`], deadline: w.now() + 60_000 }));
    expect(await serveImageRequests(w.env)).toBe(false);
    expect(w.fetched).toHaveLength(0);
    expect(readdirSync(w.reqDir)).toHaveLength(4);
  });
  test("締め切りを過ぎた頼み・形の違う頼み（ID がパスの形・6 枚・版違い・壊れた JSON）は、取らずに捨てる", async () => {
    const w = serveWorld();
    const rid = w.put("m1", img(1));
    const cases: [string, unknown][] = [
      ["1", { v: 1, ids: [`${rid}.1`], deadline: w.now() - 1 }],
      ["2", { v: 1, ids: ["../../x.1"], deadline: w.now() + 1e6 }],
      ["3", { v: 1, ids: Array.from({ length: 6 }, (_, i) => `${rid}.${i + 1}`), deadline: w.now() + 1e6 }],
      ["4", { v: 2, ids: [`${rid}.1`], deadline: w.now() + 1e6 }],
      ["5", { v: 1, ids: [`${rid}.1`], deadline: "x" }],
    ];
    mkdirSync(w.reqDir, { recursive: true });
    for (const [k, body] of cases) writeFileSync(join(w.reqDir, `${k.repeat(32)}.req.json`), JSON.stringify(body));
    writeFileSync(join(w.reqDir, `${"6".repeat(32)}.req.json`), "{");
    for (let i = 0; i < 8; i++) await serveImageRequests(w.env);
    expect(w.fetched).toHaveLength(0);
    expect(readdirSync(w.reqDir)).toEqual([]);
  });
  test("途中で締め切りを過ぎたら、残りの ID は「頼みの締め切りを過ぎた」で返す", async () => {
    const w = serveWorld();
    const rid = w.put("m1", `${img(1)}${img(2)}`);
    const res = w.ask([`${rid}.1`, `${rid}.2`], { deadline: w.now() + 10_000 });
    (w.env as { fetchTimeoutMs?: number }).fetchTimeoutMs = 1000;
    const orig = w.env.sources[0]!;
    w.env.sources[0] = { ...orig, fetchImage: async (q, s) => { w.tick(11_000); return orig.fetchImage!(q, s); } };
    await serveImageRequests(w.env);
    const r = readJson<{ results: { id: string; path?: string; reason?: string }[] }>(res)!.results;
    expect(r[0]!.path).toBeTruthy();
    expect(r[1]!.reason).toBe("頼みの締め切りを過ぎた");
  });
  test("消された発言・ID がない・画像の番号が範囲外は、取りに行かず理由を返す", async () => {
    const w = serveWorld();
    const rid = w.put("m1", img(1));
    w.db.db.exec(`UPDATE messages SET deleted=1 WHERE rowid=${rid}`);
    const rid2 = w.put("m2", img(2));
    const res = w.ask([`${rid}.1`, "99999.1", `${rid2}.2`]);
    await serveImageRequests(w.env);
    expect(readJson<{ results: { reason?: string }[] }>(res)!.results.map((r) => r.reason)).toEqual(["消された", "ID が見つからない", "ID が見つからない"]);
    expect(w.fetched).toHaveLength(0);
  });
  test("SVG・HTML・HEIC が返ったら置かずに「この形式は開けない」。拡張子は中身から（jpeg なら .jpg）", async () => {
    for (const [bytes, reason] of [[bytesOf("<svg onload=alert(1)></svg>"), "この形式は開けない"], [bytesOf("<html></html>"), "この形式は開けない"], [bytesOf("\0\0\0\x18ftypheic"), "この形式は開けない"]] as const) {
      const w = serveWorld(() => ({ ok: true, bytes }));
      const rid = w.put("m1", img(1));
      const res = w.ask([`${rid}.1`]);
      await serveImageRequests(w.env);
      expect(readJson<{ results: { reason?: string }[] }>(res)!.results[0]!.reason).toBe(reason);
      expect(existsSync(w.imageDir) ? readdirSync(w.imageDir) : []).toEqual([]);
    }
    const w = serveWorld(() => ({ ok: true, bytes: JPG }));
    const rid = w.put("m1", img(1));
    const res = w.ask([`${rid}.1`]);
    await serveImageRequests(w.env);
    expect(readJson<{ results: { path?: string }[] }>(res)!.results[0]!.path).toMatch(/\.jpg$/);
  });
  test("取り出しが例外を投げても、収集役は落ちず、その頼みには理由を返し、次の頼みに答える", async () => {
    let n = 0;
    const w = serveWorld(() => { if (n++ === 0) throw new Error("boom 本文なし"); return { ok: true, bytes: PNG }; });
    const rid = w.put("m1", `${img(1)}${img(2)}`);
    const res1 = w.ask([`${rid}.1`, `${rid}.2`], {}, "1".repeat(32));
    expect(await serveImageRequests(w.env)).toBe(true);
    const got = readJson<{ results: { reason?: string; path?: string }[] }>(res1)!.results;
    expect(got[0]!.reason).toContain("想定外");
    expect(got[1]!.path).toBeTruthy(); // 1 枚目の例外で、同じ頼みの 2 枚目を巻き込まない
    expect(w.logs.join("\n")).not.toContain("boom"); // 例外の中身（本文を含みうる）はログに書かない
    const res2 = w.ask([`${rid}.1`], {}, "2".repeat(32));
    await serveImageRequests(w.env);
    expect(readJson<{ results: { path?: string }[] }>(res2)!.results[0]!.path).toBeTruthy();
  });
  test("読み取りの段で例外が出ても serveImageRequests は投げない（DB が壊れている）", async () => {
    const w = serveWorld();
    w.ask(["1.1"]);
    const env = { ...w.env, db: { query: () => { throw new Error("db"); } } };
    await expect(serveImageRequests(env)).resolves.toBeDefined();
    // 頼みごとの処理の外（頼みの掃除そのもの）が失敗しても投げない。頼みの名前のフォルダは、ファイルとしては消せない
    const w2 = serveWorld();
    mkdirSync(join(w2.reqDir, `${"b".repeat(32)}.req.json`), { recursive: true });
    writeFileSync(join(w2.reqDir, `${"b".repeat(32)}.req.json`, "x"), "1");
    await expect(serveImageRequests(w2.env)).resolves.toBe(false);
  });
  test("1 回の呼びで処理する頼みは 1 件（古い順）", async () => {
    const w = serveWorld();
    const rid = w.put("m1", img(1));
    const r1 = w.ask([`${rid}.1`], {}, "1".repeat(32));
    utimesSync(join(w.reqDir, `${"1".repeat(32)}.req.json`), new Date(Date.now() - 5000), new Date(Date.now() - 5000));
    const r2 = w.ask([`${rid}.1`], {}, "2".repeat(32));
    await serveImageRequests(w.env);
    expect([existsSync(r1), existsSync(r2)]).toEqual([true, false]);
    await serveImageRequests(w.env);
    expect(existsSync(r2)).toBe(true);
  });
  test("image.ts が頼みを消した（待つのをやめた）なら、返事を書かない", async () => {
    const w = serveWorld(async () => { rmReq(); return { ok: true, bytes: PNG }; });
    const rid = w.put("m1", img(1));
    const res = w.ask([`${rid}.1`]);
    const rmReq = () => require("node:fs").rmSync(join(w.reqDir, `${"a".repeat(32)}.req.json`));
    await serveImageRequests(w.env);
    expect(existsSync(res)).toBe(false);
  });
  test("頼みの処理で例外が出ても、その頼みには理由を返して消し、次の頼みへ進む（毎回同じ頼みで失敗して詰まらない）", async () => {
    const w = serveWorld();
    const rid = w.put("m1", `${img(1)}`);
    const n1 = "1".repeat(32), n2 = "2".repeat(32);
    const res1 = w.ask([`${rid}.1`], {}, n1);
    const old = new Date(Date.now() - 60_000);
    utimesSync(join(w.reqDir, `${n1}.req.json`), old, old);
    const res2 = w.ask([`${rid}.1`], {}, n2);
    let broken = true;
    const real = w.env.db;
    const env: ServeEnv = { ...w.env, db: { query: (...a: Parameters<typeof real.query>) => { if (broken) throw new Error("db"); return real.query(...a); } } };
    expect(await serveImageRequests(env)).toBe(true);
    expect(readJson<{ results: { reason?: string }[] }>(res1)!.results[0]!.reason).toContain("想定外");
    expect(existsSync(join(w.reqDir, `${n1}.req.json`))).toBe(false);
    broken = false;
    expect(await serveImageRequests(env)).toBe(true);
    expect(readJson<{ results: { path?: string }[] }>(res2)!.results[0]!.path).toBeTruthy();
  });
});

describe("読みの回が止まっていても、頼みには答える", () => {
  test("回が終わらない読む先があっても、別の時計（startImageServer）が頼みに答える", async () => {
    const clock = new FakeClock();
    const store = new MemStore();
    const hung = new FakeSourceImpl(fakeDeps({ store, clock }), "own");
    hung.hangNext(false); // 打ち切りにも応じない
    const col = new Collector({
      sources: [hung], store, clock, log: () => {}, progress: () => {}, exit: () => {}, alerts: () => new MemAlerts(), statusOf: () => newStatus(),
      startedAt: clock.now(), wokeAt: () => 0, checkWake: () => {}, save: () => {},
    });
    void col.round(); // 返らない
    const w = serveWorld();
    const rid = w.put("m1", img(1));
    const res = w.ask([`${rid}.1`]);
    w.env.now = () => Date.UTC(2026, 10, 17, 3);
    const stop = startImageServer(w.env, 5);
    try {
      for (let i = 0; i < 200 && !existsSync(res); i++) await Bun.sleep(10);
    } finally { stop(); }
    expect(readJson<{ results: { path?: string }[] }>(res)?.results[0]?.path).toBeTruthy();
  });
});

describe("image.ts → 収集役の往復", () => {
  const up = { updated_at: 1_000_000, pid: 1 };
  test("収集役が動いていない（状態なし・古い・プロセスなし）なら、頼みを書かずに理由を返す", async () => {
    const dir = tmp();
    let t = 1_000_000;
    const env = (status: typeof up | null, alive: boolean) => ({ dir, now: () => t, sleep: async (ms: number) => { t += ms + 10_000; }, status: () => status, alive: () => alive }); // 睡眠は時計を進める（動いていると見まちがえても、締め切りで終わる）
    for (const e of [env(null, true), env({ ...up, updated_at: 1_000_000 - 6 * 60_000 }, true), env(up, false)]) {
      const r = await requestImages(e, ["1.1", "2.1"]);
      expect(r.map((x) => x.reason)).toEqual(["収集役が動いていない", "収集役が動いていない"]);
    }
    expect(readdirSync(dir)).toEqual([]);
    expect(collectorUp(up, 1_000_000 + 5 * 60_000, () => true)).toBe(true);
    expect(collectorUp(up, 1_000_000 + 5 * 60_000 + 1, () => true)).toBe(false);
  });
  test("頼みには締め切り（20 秒＋1 枚 30 秒）が入り、返事が来たら終わる。頼み・返事のファイルは残らない", async () => {
    const w = serveWorld();
    const rid = w.put("m1", `${img(1)}${img(2)}`);
    const seen: ImageReq[] = [];
    const clockNow = Date.UTC(2026, 10, 17, 3);
    const r = await requestImages({
      dir: w.reqDir, now: () => clockNow, status: () => ({ updated_at: clockNow, pid: 1 }), alive: () => true,
      sleep: async () => { for (const f of readdirSync(w.reqDir).filter((f) => f.endsWith(".req.json"))) seen.push(readJson<ImageReq>(join(w.reqDir, f))!); (w.env as { now: () => number }).now = () => clockNow; await serveImageRequests(w.env); },
    }, [`${rid}.1`, `${rid}.2`]);
    expect(seen[0]!.deadline).toBe(clockNow + WAIT_BASE_MS + 2 * WAIT_PER_IMAGE_MS);
    expect(r.every((x) => x.path)).toBe(true);
    expect(readdirSync(w.reqDir)).toEqual([]);
  });
  test("返事が来なければ、締め切りで「収集役が返事をしない」。頼みは消す", async () => {
    const dir = tmp();
    let t = 5_000_000;
    const r = await requestImages({ dir, now: () => t, status: () => ({ updated_at: t, pid: 1 }), alive: () => true, sleep: async (ms) => { t += ms + 10_000; } }, ["1.1"]);
    expect(r[0]!.reason).toBe("収集役が返事をしない");
    expect(readdirSync(dir)).toEqual([]);
  });
  test("待っている間に収集役が止まったら、締め切りを待たずに返す", async () => {
    const dir = tmp();
    let alive = true;
    const t = 5_000_000;
    const r = await requestImages({ dir, now: () => t, status: () => ({ updated_at: t, pid: 1 }), alive: () => alive, sleep: async () => { alive = false; } }, ["1.1"]);
    expect(r[0]!.reason).toBe("収集役が動いていない");
  });
  const upAt = (t: number) => ({ updated_at: t, pid: 1 });
  test("6 枚以上は 5 枚ずつの頼みに分け、結果は入力と同じ順で返す", async () => {
    const dir = tmp();
    const t = 5_000_000;
    const sizes: number[] = [];
    const ids = Array.from({ length: 12 }, (_, i) => `${i + 1}.1`);
    const r = await requestImages({
      dir, now: () => t, status: () => upAt(t), alive: () => true,
      sleep: async () => {
        for (const f of readdirSync(dir).filter((f) => f.endsWith(".req.json"))) {
          const q = readJson<ImageReq>(join(dir, f))!;
          sizes.push(q.ids.length);
          writeJson(join(dir, f.replace(".req.json", ".res.json")), { results: q.ids.map((id) => ({ id, path: `P${id}` })) });
        }
      },
    }, ids);
    expect(sizes).toEqual([5, 5, 2]);
    expect(r.map((x) => x.path)).toEqual(ids.map((id) => `P${id}`));
    expect(readdirSync(dir)).toEqual([]);
  });
  test("後片付けで消せないものがあっても、受け取った結果は返す。片方が消せなくても、もう片方は消す", async () => {
    const dir = tmp();
    const t = 5_000_000;
    const r = await requestImages({
      dir, now: () => t, status: () => upAt(t), alive: () => true,
      sleep: async () => {
        for (const f of readdirSync(dir).filter((f) => f.endsWith(".req.json"))) {
          const q = readJson<ImageReq>(join(dir, f))!;
          writeJson(join(dir, f.replace(".req.json", ".res.json")), { results: q.ids.map((id) => ({ id, path: `P${id}` })) });
          rmSync(join(dir, f));
          mkdirSync(join(dir, f)); // 頼みの場所が中身つきのフォルダで、ファイルとしては消せない
          writeFileSync(join(dir, f, "x"), "1");
        }
      },
    }, ["1.1"]);
    expect(r[0]!.path).toBe("P1.1");
    expect(readdirSync(dir).filter((f) => f.endsWith(".res.json"))).toEqual([]);
  });
});

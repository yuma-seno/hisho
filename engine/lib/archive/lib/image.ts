// 発言の画像（取る・見せる）の芯。画像の ID・知らせの欄・形式の見分け・取り置き・image.ts から収集役への頼みの往復。
// 画像の ID は `<rowid>.<n>`（messages の rowid と、発言の中の何枚目か。1 から）。画像の数は raw から数える（Source.images）。中身は image.ts が収集役に頼んで取る
// 取り置きは DATA_DIR/images/<rowid>.<n>-<物の印 8 桁>.<拡張子>（3 日で消す）。頼みは DATA_DIR/image-req/<乱数>.req.json、返事は <乱数>.res.json（10 分で消す）
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { collectorStale } from "./health.ts";
import type { ImageRef, ItemStore, Source } from "./source.ts";
import { readJson, writeJson, type Status } from "./state.ts";

const MIN = 60_000;
export const MAX_IDS = 5; // image.ts に 1 回で渡せる ID の数
export const MAX_LISTED = 10; // 知らせの欄に並べる ID の数（残りは「ほか N」）
export const MAX_BYTES = 20 * 1024 * 1024;
export const IMAGE_TTL_MS = 3 * 24 * 60 * MIN;
export const REQ_TTL_MS = 10 * MIN;
export const WAIT_BASE_MS = 20_000; // 待ちは 20 秒＋1 枚 30 秒
export const WAIT_PER_IMAGE_MS = 30_000;
export const EXTS = ["png", "jpg", "gif", "webp"] as const;
export type Ext = (typeof EXTS)[number];

// ID の形。ファイル名・パスに使うので、数字と 1 つの点だけ（../ などは通らない）。image.ts と収集役の両方で同じものを使う
export const IMAGE_ID_RE = /^([1-9]\d{0,14})\.([1-9]\d{0,2})$/;
export function parseImageId(s: unknown): { rowid: number; n: number } | null {
  const m = typeof s === "string" ? IMAGE_ID_RE.exec(s) : null;
  return m ? { rowid: Number(m[1]), n: Number(m[2]) } : null;
}
export const imageId = (rowid: number, n: number) => `${rowid}.${n}`;

// 知らせ・検索の 1 行の末尾に付ける欄。0 枚（か rowid が分からない）なら欄なし。ID は 10 個まで、残りは「ほか N」
export function imageField(rowid: number | undefined, count: number | undefined): string {
  if (!rowid || !count || count < 1) return "";
  const ids = Array.from({ length: Math.min(count, MAX_LISTED) }, (_, i) => imageId(rowid, i + 1));
  return `｜画像 ${count} 枚：${ids.join(" ")}${count > MAX_LISTED ? ` ほか ${count - MAX_LISTED}` : ""}`;
}

// 取れない理由（利用者にそのまま見せる）
export const REASON = {
  notFound: "ID が見つからない",
  badId: "ID の形が違う（<数字>.<数字>）",
  deleted: "消された",
  noCollector: "収集役が動いていない",
  noReply: "収集役が返事をしない",
  badFormat: "この形式は開けない",
  forbidden: "見る権限がない",
  gone: "消された・古い",
  tooBig: "大きすぎる（20MB 超）",
  noFetch: "この読む先は画像を取れない",
  late: "頼みの締め切りを過ぎた",
  network: "通信できない。あとでもう一度",
  guard: "送り先の縛りに合わない",
  failed: "想定外のエラー（collector.log を見る）",
  saveFail: "保存できない（ディスクを確かめる）",
  refetch: "メールを引き直せない。あとでもう一度",
  reqFail: "頼みを書けない（ディスクを確かめる）",
} as const;
// 相手が断った・想定外の状態
export const httpReason = (status: number) => `相手が断った（HTTP ${status}）`;
// サインインが切れている（異常として知らせに出ている）か、トークンの取り直しを待っているだけか
export const authReason = (loginRequired: boolean) => (loginRequired ? "サインイン切れ（受信機の異常の知らせに出ている）" : "トークンの取り直し待ち。数分後にもう一度");

// 先頭のバイトで形式を見る。png・jpeg・gif・webp だけ（SVG・HTML・HEIC などは null）
export function sniffImage(b: Uint8Array): Ext | null {
  const at = (i: number, ...v: number[]) => v.every((x, k) => b[i + k] === x);
  if (b.length >= 8 && at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "png";
  if (b.length >= 3 && at(0, 0xff, 0xd8, 0xff)) return "jpg";
  if (b.length >= 6 && at(0, 0x47, 0x49, 0x46, 0x38) && (b[4] === 0x37 || b[4] === 0x39) && b[5] === 0x61) return "gif";
  if (b.length >= 12 && at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return "webp";
  return null;
}

// 応答の本文を読みながら上限で打ち切る。超えたら null（残りは読まない）
export async function readCapped(r: Response, max = MAX_BYTES): Promise<Uint8Array | null> {
  const len = Number(r.headers.get("content-length"));
  if (Number.isFinite(len) && len > max) { await r.body?.cancel().catch(() => {}); return null; }
  if (!r.body) {
    const b = new Uint8Array(await r.arrayBuffer());
    return b.byteLength > max ? null : b;
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  const reader = r.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) { await reader.cancel().catch(() => {}); return null; }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.byteLength; }
  return out;
}

// ---- 取り置き ----
export const markHash = (mark: string) => createHash("sha1").update(mark).digest("hex").slice(0, 8);
export const imageFile = (rowid: number, n: number, mark: string, ext: Ext) => `${imageId(rowid, n)}-${markHash(mark)}.${ext}`;
// 取り置きがあればそのパス（更新時刻を今にして、3 日の掃除に消されにくくする）。なければ null
export function findCached(dir: string, rowid: number, n: number, mark: string, now: number): string | null {
  for (const ext of EXTS) {
    const p = join(dir, imageFile(rowid, n, mark, ext));
    if (!existsSync(p)) continue;
    try { utimesSync(p, new Date(now), new Date(now)); } catch {}
    return p;
  }
  return null;
}
export function saveImage(dir: string, rowid: number, n: number, mark: string, ext: Ext, bytes: Uint8Array): string {
  mkdirSync(dir, { recursive: true });
  const p = join(dir, imageFile(rowid, n, mark, ext));
  const tmp = `${p}.${process.pid}.tmp`;
  writeFileSync(tmp, bytes);
  renameSync(tmp, p);
  return p;
}

// 古いものを消す：images は 3 日、image-req は 10 分より古い残り（頼み・返事・書きかけ）。image.ts と収集役の両方が呼ぶ。失敗は飲み込む
export function cleanupImages(o: { imageDir: string; reqDir: string; now: number }) {
  const sweep = (dir: string, ttl: number) => {
    let names: string[] = [];
    try { names = readdirSync(dir); } catch { return; }
    for (const f of names) {
      try {
        const p = join(dir, f);
        if (o.now - statSync(p).mtimeMs > ttl) rmSync(p, { force: true });
      } catch {}
    }
  };
  sweep(o.imageDir, IMAGE_TTL_MS);
  sweep(o.reqDir, REQ_TTL_MS);
}

// ---- ID から発言と画像を引く（image.ts と収集役が同じ見方をする） ----
export type ImageDb = Pick<ItemStore, "query">;
export type ImageSource = Pick<Source, "key" | "images" | "fetchImage">;
export type Resolved =
  | { ok: true; rowid: number; n: number; place: string; mid: string; raw: string | null; ref: ImageRef; src: ImageSource }
  | { ok: false; reason: string };
export function resolveImage(db: ImageDb, sources: ImageSource[], id: string): Resolved {
  const p = parseImageId(id);
  if (!p) return { ok: false, reason: REASON.badId };
  const row = db.query("SELECT source, place, id, deleted, raw FROM messages WHERE rowid=?", [p.rowid])[0] as { source: string; place: string; id: string; deleted: number; raw: string | null } | undefined;
  if (!row) return { ok: false, reason: REASON.notFound };
  if (row.deleted) return { ok: false, reason: REASON.deleted };
  const src = sources.find((s) => s.key === row.source);
  const ref = src?.images?.(row.raw ?? null)[p.n - 1];
  if (!src || !ref) return { ok: false, reason: REASON.notFound };
  return { ok: true, rowid: p.rowid, n: p.n, place: row.place, mid: row.id, raw: row.raw ?? null, ref, src };
}

// ---- 頼みと返事 ----
export type ImageReq = { v: 1; ids: string[]; deadline: number };
export type ImageResult = { id: string; path?: string; reason?: string };
export type ImageRes = { results: ImageResult[] };
export const REQ_NAME = /^([0-9a-f]{32})\.req\.json$/;

// 収集役が動いているか。lib/health.ts と同じ見方（状態の更新が新しく、プロセスが生きている）
export function collectorUp(st: Pick<Status, "updated_at" | "pid" | "busy_until"> | null, now: number, isAlive: (pid: number) => boolean): boolean {
  return !!st && !collectorStale(st, now) && isAlive(st.pid);
}

export type RequestEnv = {
  dir: string;
  now(): number;
  sleep(ms: number): Promise<void>;
  status(): Pick<Status, "updated_at" | "pid" | "busy_until"> | null;
  alive(pid: number): boolean;
  pollMs?: number;
};
// 収集役に取ってもらう。返事は ids と同じ順。失敗は理由で返す（投げない）
export async function requestImages(env: RequestEnv, ids: string[]): Promise<ImageResult[]> {
  if (ids.length > MAX_IDS) { // 1 つの頼みは MAX_IDS 枚まで。超える分は次の頼みにする
    const out: ImageResult[] = [];
    for (let i = 0; i < ids.length; i += MAX_IDS) out.push(...(await requestImages(env, ids.slice(i, i + MAX_IDS))));
    return out;
  }
  const fail = (reason: string) => ids.map((id) => ({ id, reason }));
  if (!collectorUp(env.status(), env.now(), env.alive)) return fail(REASON.noCollector);
  const rand = randomBytes(16).toString("hex");
  const reqPath = join(env.dir, `${rand}.req.json`), resPath = join(env.dir, `${rand}.res.json`);
  const deadline = env.now() + WAIT_BASE_MS + WAIT_PER_IMAGE_MS * ids.length;
  const req: ImageReq = { v: 1, ids, deadline };
  try { writeJson(reqPath, req); } catch { return fail(REASON.reqFail); }
  try {
    for (;;) {
      const res = readJson<ImageRes>(resPath);
      if (res && Array.isArray(res.results)) return ids.map((id) => res.results.find((r) => r.id === id) ?? { id, reason: REASON.noReply });
      if (env.now() >= deadline) return fail(REASON.noReply);
      if (!collectorUp(env.status(), env.now(), env.alive)) return fail(REASON.noCollector);
      await env.sleep(env.pollMs ?? 300);
    }
  } finally {
    for (const p of [reqPath, resPath]) try { rmSync(p, { force: true }); } catch {} // 後片付けの失敗で結果を失わない
  }
}

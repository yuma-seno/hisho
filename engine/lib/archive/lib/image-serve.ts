// 収集役が、image.ts の頼み（image-req/<乱数>.req.json）に答える側。読みの回（Collector.round）とは別の setInterval から呼ぶ。
// 1 回の呼びで頼みを 1 件だけ処理する（同時に 1 つ）。例外は外に出さない（出すと収集役ごと落ちる）。
// 使うのは Source.fetchImage（今あるトークンだけ。Edge は開かない）。取ったバイトは先頭で形式を見て、png・jpeg・gif・webp だけ置く
import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  cleanupImages, findCached, IMAGE_ID_RE, MAX_IDS, REASON, REQ_NAME, resolveImage, saveImage, sniffImage,
  type ImageDb, type ImageReq, type ImageRes, type ImageResult, type ImageSource,
} from "./image.ts";
import { readJson, writeJson } from "./state.ts";

export type ServeEnv = {
  reqDir: string;
  imageDir: string;
  db: ImageDb;
  sources: ImageSource[];
  now(): number;
  log(s: string): void;
  fetchTimeoutMs?: number; // 1 枚あたりの打ち切り（既定 30 秒）
};

// 頼みの中身が約束の形か（ID は image.ts と同じ正規表現で確かめ直す）
function validReq(r: unknown): r is ImageReq {
  const q = r as ImageReq | null;
  return !!q && q.v === 1 && Number.isFinite(q.deadline) && Array.isArray(q.ids) && q.ids.length >= 1 && q.ids.length <= MAX_IDS
    && q.ids.every((id) => typeof id === "string" && IMAGE_ID_RE.test(id));
}

async function one(env: ServeEnv, id: string): Promise<ImageResult> {
  const r = resolveImage(env.db, env.sources, id);
  if (!r.ok) return { id, reason: r.reason };
  const cached = findCached(env.imageDir, r.rowid, r.n, r.ref.mark, env.now());
  if (cached) return { id, path: cached };
  if (!r.src.fetchImage) return { id, reason: REASON.noFetch };
  let got;
  try {
    got = await r.src.fetchImage({ place: r.place, id: r.mid, raw: r.raw, ref: r.ref }, AbortSignal.timeout(env.fetchTimeoutMs ?? 30_000));
  } catch (e) {
    env.log(`画像 ${id}：取るのに失敗（${(e as Error)?.name ?? "error"}）`);
    return { id, reason: REASON.failed };
  }
  if (!got.ok) return { id, reason: got.reason };
  const ext = sniffImage(got.bytes);
  if (!ext) return { id, reason: REASON.badFormat };
  try {
    return { id, path: saveImage(env.imageDir, r.rowid, r.n, r.ref.mark, ext, got.bytes) };
  } catch (e) {
    env.log(`画像 ${id}：置けない（${(e as any)?.code ?? "error"}）`);
    return { id, reason: REASON.saveFail };
  }
}

// 頼みを 1 件処理した（捨てた分も含む）なら true
export async function serveImageRequests(env: ServeEnv): Promise<boolean> {
  try {
    let names: string[];
    try { names = readdirSync(env.reqDir).filter((f) => REQ_NAME.test(f)); } catch { return false; } // フォルダがなければ頼みはない
    const aged = names.flatMap((f) => { try { return [{ f, t: statSync(join(env.reqDir, f)).mtimeMs }]; } catch { return []; } }).sort((a, b) => a.t - b.t);
    for (const { f } of aged) {
      const reqPath = join(env.reqDir, f);
      const resPath = join(env.reqDir, f.replace(/\.req\.json$/, ".res.json"));
      if (existsSync(resPath)) { rmSync(reqPath, { force: true }); continue; } // 答え済み
      const req = readJson<unknown>(reqPath);
      if (!validReq(req)) { rmSync(reqPath, { force: true }); continue; } // 読めない・形が違う頼みは捨てる
      if (req.deadline <= env.now()) { rmSync(reqPath, { force: true }); continue; } // 待っている人はもういない
      const results: ImageResult[] = [];
      try {
        for (const id of req.ids) {
          if (!existsSync(reqPath)) return true; // image.ts が頼みを消した（待つのをやめた）
          results.push(env.now() >= req.deadline ? { id, reason: REASON.late } : await one(env, id));
        }
        if (!existsSync(reqPath)) return true;
        writeJson(resPath, { results } satisfies ImageRes);
      } catch (e) {
        // この頼みで例外：理由つきで答えて閉じる（残すと 2 秒ごとに同じ頼みで失敗し、ほかの頼みが進まない）
        try { env.log(`画像の頼みの処理で失敗（${(e as Error)?.name ?? "error"}）`); } catch {}
        try { writeJson(resPath, { results: req.ids.map((id) => ({ id, reason: REASON.failed })) } satisfies ImageRes); } catch {}
      }
      rmSync(reqPath, { force: true });
      return true;
    }
    return false;
  } catch (e) {
    try { env.log(`画像の頼みの処理で失敗（${(e as Error)?.name ?? "error"}）`); } catch {}
    return false;
  }
}

// 1 時間に 1 回ほど、古い取り置きと頼みの残りを消す
export function sweepImages(env: Pick<ServeEnv, "reqDir" | "imageDir" | "now">) {
  cleanupImages({ imageDir: env.imageDir, reqDir: env.reqDir, now: env.now() });
}

// 頼みに答える時計。読みの回（Collector.round）とは別の setInterval で、回が長引いても止まらない。同時に 1 つ（前の呼びが終わるまで次は呼ばない）。止めるときは戻り値の関数
export function startImageServer(env: ServeEnv, everyMs = 2_000): () => void {
  let busy = false;
  const timer = setInterval(async () => {
    if (busy) return;
    busy = true;
    try { await serveImageRequests(env); } finally { busy = false; }
  }, everyMs);
  return () => clearInterval(timer);
}

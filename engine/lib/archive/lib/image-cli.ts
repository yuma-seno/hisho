// image.ts（画像を開く道具）の中身。ID ごとに 1 行：`ID｜パス` か `ID｜取れない：理由`（入力と同じ順）。
// 流れ：ID を確かめる → DB で引く（消された・ID なし）→ 取り置きがあればそれ（更新時刻を今にする）→ なければ収集役に頼んで待つ。
// 画像の中身は収集役が取る（この道具はトークンを持たない・ネットに出ない）
import { cleanupImages, findCached, MAX_IDS, parseImageId, REASON, resolveImage, requestImages, type ImageDb, type ImageResult, type ImageSource, type RequestEnv } from "./image.ts";

export type ImageCliEnv = {
  db: ImageDb;
  sources: ImageSource[];
  imageDir: string;
  reqDir: string;
  now(): number;
  req: Omit<RequestEnv, "dir" | "now">;
};
// 画面・ログに出す ID は、見えない文字や長いものを削る（形が違う ID をそのまま echo しない）
const show = (s: string) => s.replace(/[^\x21-\x7e]/g, "?").slice(0, 40);

export async function imageLines(env: ImageCliEnv, ids: string[]): Promise<string[]> {
  cleanupImages({ imageDir: env.imageDir, reqDir: env.reqDir, now: env.now() });
  const out = new Map<string, ImageResult>();
  const misses: string[] = [];
  for (const id of ids) {
    if (out.has(id) || misses.includes(id)) continue;
    if (!parseImageId(id)) { out.set(id, { id, reason: REASON.badId }); continue; }
    const r = resolveImage(env.db, env.sources, id);
    if (!r.ok) { out.set(id, { id, reason: r.reason }); continue; }
    const cached = findCached(env.imageDir, r.rowid, r.n, r.ref.mark, env.now());
    if (cached) out.set(id, { id, path: cached });
    else misses.push(id);
  }
  if (misses.length) for (const r of await requestImages({ dir: env.reqDir, now: env.now, ...env.req }, misses)) out.set(r.id, r);
  return ids.map((id) => {
    const r = out.get(id)!;
    return r.path ? `${show(id)}｜${r.path}` : `${show(id)}｜取れない：${r.reason ?? REASON.noReply}`;
  });
}
export const IMAGE_USAGE = `使い方：hisho archive image <画像の ID> …（1 回に ${MAX_IDS} 枚まで。ID は知らせ・検索の「｜画像 N 枚：」に並ぶ <数字>.<数字>）`;

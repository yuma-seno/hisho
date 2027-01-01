// /api/media/<名前>：判断カードの画像と動画の写し（core/card-media.ts）を配る。動画を途中から再生できるように、Range に答える
import { MEDIA_TYPES, mediaPath } from "../core/card-media.ts";

export async function mediaResponse(req: Request, workspace: string, name: string, base: Record<string, string>): Promise<Response> {
  const path = mediaPath(workspace, name);
  const file = path ? Bun.file(path) : null;
  if (!file || !(await file.exists())) return new Response("not found", { status: 404, headers: base });
  const size = file.size;
  // 名前が中身の sha256 なので、同じ URL の中身は変わらない
  const headers = { ...base, "Content-Type": MEDIA_TYPES[name.split(".").at(-1)!], "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=31536000, immutable" };
  const range = req.method === "GET" ? rangeOf(req.headers.get("range"), size) : null;
  if (range === "none") return new Response(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${size}` } });
  const [start, end] = range ?? [0, size - 1];
  const body = req.method === "HEAD" ? null : file.slice(start, end + 1).stream();
  return new Response(body, {
    status: range ? 206 : 200,
    headers: { ...headers, "Content-Length": String(end - start + 1), ...(range ? { "Content-Range": `bytes ${start}-${end}/${size}` } : {}) },
  });
}

// 1 つの範囲だけ読む。読めない指定と複数の範囲は null（全体を返す。RFC 9110）、中身に重ならない範囲は "none"
function rangeOf(header: string | null, size: number): [number, number] | "none" | null {
  const m = header?.match(/^bytes=(\d*)-(\d*)$/);
  if (!m || (!m[1] && !m[2])) return null;
  if (!m[1]) {
    const tail = Math.min(Number(m[2]), size);
    return tail ? [size - tail, size - 1] : "none";
  }
  const start = Number(m[1]);
  const end = m[2] ? Number(m[2]) : Infinity;
  if (end < start) return null;
  return start < size ? [start, Math.min(end, size - 1)] : "none";
}

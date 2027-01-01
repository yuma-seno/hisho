// 判断カードの材料の画像と動画：机の media/<sha256>.<拡張子> に写し、カードの参照を /api/media/<名前> に置き換える。
// 元のファイルが後で変わっても、判断のときに見たものが残る。配るのは web/media.ts
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { readFile, realpath, stat } from "node:fs/promises";
import { join } from "node:path";
import { deskDirOf } from "./desk-place.ts";
import { resolveReal } from "./fileview.ts";
import type { Card } from "./node-types.ts";

const MB = 1024 * 1024;
export const MEDIA_TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp", gif: "image/gif", mp4: "video/mp4", webm: "video/webm" };
const URL_HEAD = "/api/media/";
const NAME = new RegExp(`^[0-9a-f]{64}\\.(${Object.keys(MEDIA_TYPES).join("|")})$`);

const FORMATS = {
  image: { label: "画像", exts: ["png", "jpg", "webp", "gif"], max: 10 * MB },
  video: { label: "動画", exts: ["mp4", "webm"], max: 50 * MB },
};
type Format = keyof typeof FORMATS;

export const mediaDirOf = (workspace: string) => join(deskDirOf(workspace), "media");
// 写しの置き場所。名前の形が違うものは null（URL から来た名前で、机のほかのファイルに届かないように）
export const mediaPath = (workspace: string, name: string) => (NAME.test(name) ? join(mediaDirOf(workspace), name) : null);

export type MediaCopy = { name: string; bytes: Uint8Array };

// 材料の参照を読んで確かめ、置き換えた後のカードと、写すものを返す。ここでは何も書かない
export async function readMedia(card: Card, workspace: string): Promise<{ card: Card; copies: MediaCopy[] }> {
  const copies: MediaCopy[] = [];

  async function take(src: unknown, format: Format): Promise<string> {
    const { label, exts, max } = FORMATS[format];
    const rule = `${label}は ${exts.join("・")}（${max / MB}MB まで）`;
    const refuse = (why: string) => new Error(`材料の${label}「${String(src)}」：${why}`);
    if (typeof src !== "string") throw refuse("パスを文字で書く");
    if (src.startsWith(URL_HEAD)) {
      const name = src.slice(URL_HEAD.length);
      const path = mediaPath(workspace, name);
      if (!path || !existsSync(path) || !exts.includes(name.split(".").at(-1)!)) throw refuse(`${URL_HEAD} の写しがない（元のファイルのパスを書く）`);
      return src;
    }
    const written = src.split(".").at(-1)!.toLowerCase();
    const ext = written === "jpeg" ? "jpg" : written;
    if (ext === "svg") throw refuse("SVG は PNG にしてから渡す");
    if (!exts.includes(ext)) throw refuse(rule);
    const found = await resolveReal(src, { root: workspace, realpath, stat, readFile });
    if ("err" in found) throw refuse(found.err);
    const st = await stat(found.abs);
    if (!st.isFile()) throw refuse("ファイルではない");
    const tooBig = () => refuse(`大きすぎる。${rule}`);
    if (st.size > max) throw tooBig();
    const bytes = await readFile(found.abs);
    if (bytes.length > max) throw tooBig(); // 確かめた後に大きくなったもの
    const name = `${createHash("sha256").update(bytes).digest("hex")}.${ext}`;
    copies.push({ name, bytes });
    return URL_HEAD + name;
  }

  if (!Array.isArray(card.materials)) return { card, copies }; // 形の違いは checkNodes が断る
  const materials: unknown[] = [];
  for (const m of card.materials) {
    if (m?.type === "images" && m.items !== undefined) {
      if (!Array.isArray(m.items) || !m.items.every((i) => Array.isArray(i) && i.length === 2 && typeof i[1] === "string")) throw new Error("材料の images の items は、[パス, 説明] の組の並びで書く");
      const items: [string, string][] = [];
      for (const [src, caption] of m.items) items.push([await take(src, "image"), caption]);
      materials.push({ ...m, items });
    } else if (m?.type === "video" && m.src) {
      materials.push({ ...m, src: await take(m.src, "video"), ...(m.poster ? { poster: await take(m.poster, "image") } : {}) });
    } else materials.push(m);
  }
  return { card: { ...card, materials: materials as Card["materials"] }, copies };
}

// 名前が中身の sha256 なので、同じ名前があれば書かない。途中で落ちても半端な写しが残らないように tmp→rename
export function writeMedia(workspace: string, copies: MediaCopy[]) {
  if (!copies.length) return;
  mkdirSync(mediaDirOf(workspace), { recursive: true });
  for (const { name, bytes } of copies) {
    const path = join(mediaDirOf(workspace), name);
    if (existsSync(path)) continue;
    const tmp = `${path}.${randomBytes(4).toString("hex")}.tmp`;
    writeFileSync(tmp, bytes);
    renameSync(tmp, path);
  }
}

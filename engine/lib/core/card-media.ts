// 判断カードの説明（card.html）を保存の前に確かめ、画像と動画を机の media/<sha256>.<拡張子> に写して、参照を /api/media/<名前> にする。
// 元のファイルが後で変わっても、判断のときに見たものが残る。配るのは web/media.ts。
// 危ないものは黙って落とさず、書いた側に理由を返して断る（画面も表示の前に同じ決まりで取り除く：public/js/views/card-desc.js）
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { readFile, realpath, stat } from "node:fs/promises";
import { join } from "node:path";
import { attrProblem, cssProblem, SHOWS, tagProblem } from "../../public/js/card-safe.js";
import { decodeRefs } from "./desc-html.ts";
import { optionList } from "../../public/js/flow-logic.js";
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

const isDay = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

// 説明を読んで、直す所（problems）と、写すファイルの参照（sources：値 → 画像か動画か）を返す
function inspect(html: string, options: string[]) {
  const problems = new Set<string>();
  const sources = new Map<string, Format>();
  const add = (why: string) => why && problems.add(why);
  let figures = 0; // 札（data-shows）のある figure の中にいる数
  let css = "";
  new HTMLRewriter()
    .on("*", {
      element(el) {
        const tag = el.tagName;
        add(tagProblem(tag));
        const attrs = new Map([...el.attributes].map(([k, v]) => [k, decodeRefs(v)]));
        for (const [name, value] of attrs) add(attrProblem(tag, name, value));

        const shows = attrs.get("data-shows");
        if (shows !== undefined && !Object.hasOwn(SHOWS, shows)) add(`data-shows は ${Object.keys(SHOWS).join("・")} のどちらか`);
        if (tag === "figure" && shows !== undefined && el.canHaveContent) {
          figures++;
          el.onEndTag(() => void figures--);
        }
        if ((tag === "img" || tag === "video") && shows === undefined && !figures) add(`<${tag}> に、現物かイメージか（data-shows="actual" か "mockup"。囲む figure に書いてもよい）がありません`);

        const option = attrs.get("data-option");
        if (option !== undefined && !options.includes(option)) add(`data-option="${option}" の案が options にありません`);
        for (const key of ["data-from", "data-to", "data-mark", "data-start", "data-end"]) {
          const day = attrs.get(key);
          if (day !== undefined && !isDay(day)) add(`${key} は YYYY-MM-DD の日付です（${day}）`);
        }
        const [from, to] = [attrs.get("data-from"), attrs.get("data-to")];
        if (from && to && to <= from) add(`data-to は data-from より後の日です（${from} 〜 ${to}）`);
        const [start, end] = [attrs.get("data-start"), attrs.get("data-end")];
        if ((start === undefined) !== (end === undefined) || (start && end && end < start)) add("日程の棒は、data-start と data-end（後の日）を組で書きます");

        for (const name of ["src", "poster"]) {
          const src = attrs.get(name)?.trim();
          // 外の URL は attrProblem が断っている
          if (!src || /^data:/i.test(src) || /^[A-Za-z][A-Za-z0-9+.-]+:|^[\\/]{2}/.test(src)) continue;
          sources.set(src, name === "src" && (tag === "video" || (tag === "source" && /\.(mp4|webm)$/i.test(src))) ? "video" : "image");
        }
      },
    })
    .on("style", {
      text(chunk) {
        css += chunk.text;
        if (!chunk.lastInTextNode) return;
        add(cssProblem(css));
        css = "";
      },
    })
    .transform(html);
  return { problems: [...problems], sources };
}

// 説明を確かめ、参照を置き換えた後のカードと、写すものを返す。ここでは何も書かない
export async function readMedia(card: Card, workspace: string): Promise<{ card: Card; copies: MediaCopy[] }> {
  const copies: MediaCopy[] = [];
  const options = card.options ?? [];
  if (typeof card.html !== "string" || !optionList(options)) return { card, copies }; // 形の違いは checkNodes が断る

  async function take(src: string, format: Format): Promise<string> {
    const { label, exts, max } = FORMATS[format];
    const rule = `${label}は ${exts.join("・")}（${max / MB}MB まで）`;
    const refuse = (why: string) => new Error(`説明の${label}「${src}」：${why}`);
    if (src.startsWith(URL_HEAD)) {
      const name = src.slice(URL_HEAD.length);
      const path = mediaPath(workspace, name);
      if (!path || !existsSync(path) || !exts.includes(name.split(".").at(-1)!)) throw refuse(`${URL_HEAD} の写しがない（元のファイルのパスを書く）`);
      return src;
    }
    const written = src.split(".").at(-1)!.toLowerCase();
    const ext = written === "jpeg" ? "jpg" : written;
    if (ext === "svg") throw refuse("SVG は PNG にしてから渡す（図は <svg> を直接書ける）");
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

  const { problems, sources } = inspect(card.html, options.map((o) => o.value));
  if (problems.length) throw new Error(`カードの html を直してください：\n${problems.map((p) => `- ${p}`).join("\n")}`);
  const urls = new Map<string, string>();
  for (const [src, format] of sources) urls.set(src, await take(src, format));
  const html = new HTMLRewriter()
    .on("*", {
      element(el) {
        for (const name of ["src", "poster"]) {
          const url = urls.get(decodeRefs(el.getAttribute(name) ?? "").trim());
          if (url) el.setAttribute(name, url);
        }
      },
    })
    .transform(card.html);
  return { card: { ...card, html }, copies };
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

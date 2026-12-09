// チャットの画像の寸法の控え（t236 段 2 案 2）の変異試験。守る動きを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/t236-img.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const L = "engine/public/js/views/talk-logic.js";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["talk-imgsize.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    // キー
    m(L, "imgKey：サーバーのファイルでないものにもキーを返す", 'if (!m) return null;\n  try {', 'if (!m) return String(src ?? "") || null;\n  try {'),
    m(L, "imgKey：パスを戻さない（日本語・空白で、読むときと書くときのキーが食い違う）", "return decodeURIComponent(m[1]);", "return m[1];"),
    m(L, "imgKey：&t= まで含める（差し替えのたびに別のキー）", String.raw`/^\/api\/file\?p=([^&]+)/`, String.raw`/^\/api\/file\?p=(.+)/`),
    // 書く・読む
    m(L, "put：寸法が正でなくても控える", "if (!key || !sizeOk(w) || !sizeOk(h)) return false;\n      const old = readSizes(st).get(key) ?? map.get(key);", "if (!key) return false;\n      const old = readSizes(st).get(key) ?? map.get(key);"),
    m(L, "put：同じ寸法でも毎回書き直す", "if (old && old[0] === w && old[1] === h) return false;", ""),
    m(L, "put：寸法が変わっても更新しない", "if (old && old[0] === w && old[1] === h) return false;", "if (old) return false;"),
    m(L, "put：更新したものを新しい側へ回さない（古いまま先に捨てられる）", "return save((m) => (m.delete(key), m.set(key, [w, h])));", "return save((m) => m.set(key, [w, h]));"),
    m(L, "put：端末に書かない", "return st.set(IMG_STORE_KEY, [...map].map(([k, v]) => [k, v[0], v[1]])) !== false;", "return true;"),
    m(L, "put：上限を超えても捨てない", "    while (merged.size > cap) merged.delete(merged.keys().next().value);", ""),
    m(L, "put：新しい方から捨てる", "    while (merged.size > cap) merged.delete(merged.keys().next().value);", "    while (merged.size > cap) merged.delete([...merged.keys()].at(-1));"),
    m(L, "開く：端末に上限より多く残っていても切らない", "  while (map.size > cap) map.delete(map.keys().next().value);\n  // 書く", "  // 書く"),
    m(L, "開く：壊れた控え（寸法が正でない）も入れる", "typeof e[0] === \"string\" && sizeOk(e[1]) && sizeOk(e[2])", "typeof e[0] === \"string\""),
    m(L, "開く：既定の上限を変える", "export const IMG_CAP = 300;", "export const IMG_CAP = 100000;"),
    // 描くとき・読み込めたとき
    m(L, "imgReserve：控えがなくても付ける", "if (!v || im.getAttribute(\"width\") || im.getAttribute(\"height\")) return false;", "if (im.getAttribute(\"width\") || im.getAttribute(\"height\")) return false;\n  if (!v) return im.setAttribute(\"width\", \"0\"), true;"),
    m(L, "imgReserve：付いていても上書きする", 'if (!v || im.getAttribute("width") || im.getAttribute("height")) return false;', "if (!v) return false;"),
    m(L, "imgReserve：width だけ付ける（高さが伸びる）", '  im.setAttribute("height", String(Math.round(v.h * k)));\n  return true;', "  return true;"),
    m(L, "imgRemember：読み込めなかった（寸法 0）ものも控える", "if (!key || !sizeOk(w) || !sizeOk(h)) return false;\n  im.removeAttribute(\"width\");", "if (!key) return false;\n  im.removeAttribute(\"width\");"),
    m(L, "imgRemember：控えない", "  return sizes.put(key, w, h);", "  return false;"),
    m(L, "imgRemember：読み込めても枠を外さない（実寸と違う枠が残る）", "  im.removeAttribute(\"width\");\n  im.removeAttribute(\"height\");\n  return sizes.put", "  return sizes.put"),
    m(L, "imgReserve：高さの上限に収めない（幅だけ実寸で決まり形が変わる）", "const k = Math.min(1, maxH / v.h);", "const k = 1;"),
    m(L, "imgReserve：上限より小さいものまで拡大する", "const k = Math.min(1, maxH / v.h);", "const k = maxH / v.h;"),
  ],
};

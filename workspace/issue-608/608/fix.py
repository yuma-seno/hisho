import pathlib,re
def sub(p,a,b,n=1):
    f=pathlib.Path(p); s=f.read_text()
    assert s.count(a)==n,(p,a,s.count(a))
    f.write_text(s.replace(a,b))

p='engine/public/js/flow-logic.js'
s=pathlib.Path(p).read_text()
i=s.index('export function askOf(html) {'); j=s.index('function cardErrors(')
s=s[:i]+r'''// DOM を持たない所（サーバー）でも呼ぶので、タグを順に読む。属性の値の中の ">" や "class=" に惑わされないように、引用符を読み飛ばす
const TAG = /<!--[\s\S]*?-->|<(\/?)([a-z][^\s/>]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
const ATTR = /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/g;
const asks = (attrs) => [...attrs.matchAll(ATTR)].some(([, name, a, b, c]) => name.toLowerCase() === "class" && (a ?? b ?? c ?? "").split(/\s+/).includes("desc-action"));

export function askOf(html) {
  let tag = ""; // 問いの要素の名前。見つけるまで ""
  let from = 0;
  let depth = 0;
  for (const m of String(html ?? "").matchAll(TAG)) {
    const [all, close, name, attrs] = m;
    if (!name) continue;
    if (!tag) {
      if (close || !asks(attrs)) continue;
      [tag, from, depth] = [name.toLowerCase(), m.index + all.length, 1];
    } else if (name.toLowerCase() === tag) {
      depth += close ? -1 : 1;
      if (!depth) return textOf(html.slice(from, m.index));
    }
  }
  return "";
}
const textOf = (html) => html.replace(TAG, "").replace(/&(amp|lt|gt|quot|#39);/g, (_, n) => REF[n]).replace(/\s+/g, " ").trim();

// options は、組（オブジェクト）の並び。中身を読む前に確かめる
export const optionList = (options) => Array.isArray(options) && options.every((o) => o !== null && typeof o === "object" && !Array.isArray(o));

'''+s[j:]
pathlib.Path(p).write_text(s)
sub(p,'''  const errors = [];
  const old = [''','''  if (card.options !== undefined && !optionList(card.options)) return [`options は { value, label, desc } の並びです。形は ${CARD_FORM} です`];
  const errors = [];
  const old = [''')

p='engine/lib/core/card-media.ts'
sub(p,'import { deskDirOf }','import { optionList } from "../../public/js/flow-logic.js";\nimport { deskDirOf }')
sub(p,'''  if (typeof card.html !== "string") return { card, copies }; // 形の違いは checkNodes が断る''','''  const options = card.options ?? [];
  if (typeof card.html !== "string" || !optionList(options)) return { card, copies }; // 形の違いは checkNodes が断る''')
sub(p,'inspect(card.html, (card.options ?? []).map((o) => o.value))','inspect(card.html, options.map((o) => o.value))')
sub(p,'''        const [start, end] = [attrs.get("data-start")''','''        const [from, to] = [attrs.get("data-from"), attrs.get("data-to")];
        if (from && to && to <= from) add(`data-to は data-from より後の日です（${from} 〜 ${to}）`);
        const [start, end] = [attrs.get("data-start")''')

sub('engine/public/style.css','::where(.card-desc) svg[viewBox]',':where(.card-desc) svg[viewBox]')

# 画面の判断（出す案・リンクの行き先）を DOM なしで呼べる所へ
sub('engine/public/js/md-link-logic.js','// 本文に書かれた画像のパスをその場の絵にするかどうか','// 本文に書かれた画像のパスをその場の絵にするかどうか') if False else None
md=pathlib.Path('engine/public/js/md.js').read_text()
i=md.index('// リンク・画像の行き先を、サーバーに頼むファイルのパスにする'); j=md.index('// 文中のリンクの行き先：')
block=md[i:j]
pathlib.Path('engine/public/js/md.js').write_text(md[:i]+md[j:])
pathlib.Path('engine/public/js/card-view.js').write_text('''// 判断カードの説明の描画（views/card-desc.js）が決めること：リンクの行き先と、出す案。DOM を持たない
import { localPath } from "./path.js";

// 説明の中の href の扱い。tab は別のタブ、file はこの PC のファイル（文中のパスと同じく開く）、keep はそのまま
export function linkOf(href) {
  if (/^https?:/i.test(href)) return { as: "tab" };
  const path = href.startsWith("#") ? null : localPath(href, "");
  return path ? { as: "file", path } : { as: "keep" };
}

// 強調する案：選んでいる案。選ぶ前と、案でない答え（どれでもない）はおすすめ
export const shownOption = ({ options = [], recommend }, choice) => (options.some((o) => o.value === choice) ? choice : recommend);

// 案ごとの日程のうち、出す 1 つの位置（values は各まとまりの data-option）。その案のものが無ければ先頭
export const shownPlan = (values, now) => Math.max(values.indexOf(now), 0);
''')
print(block)

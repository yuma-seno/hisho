import pathlib
def sub(p,a,b,n=1):
    f=pathlib.Path(p); s=f.read_text()
    assert s.count(a)==n,(p,a,s.count(a))
    f.write_text(s.replace(a,b))
p='engine/public/js/path.js'
pathlib.Path(p).write_text(pathlib.Path(p).read_text()+'''
// リンク・画像の行き先を、サーバーに頼むファイルのパスにする（ファイルでないもの：空・「#」だけ・「mailto:」などは null）
export function localPath(raw, base) {
  let p = raw.replace(/[?#].*$/, ""); // 「?」「#」から後はファイル名ではない
  if (!p || (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(p) && !/^[A-Za-z]:[\\\\/]/.test(p))) return null;
  try {
    p = decodeURIComponent(p);
  } catch {}
  return /^[A-Za-z]:[\\\\/]/.test(p) ? p : joinPath(base, p);
}
''')
md=pathlib.Path('engine/public/js/md.js'); s=md.read_text()
import re
line=[l for l in s.split('\n') if 'from "./path.js"' in l][0]
names=['copyForm','localPath'] + (['joinPath'] if re.search(r'\bjoinPath\(',s) else [])
s=s.replace(line,'import { %s } from "./path.js";'%', '.join(sorted(names)))
md.write_text(s)
p='engine/public/js/views/card-desc.js'
sub(p,'''import { addCopyButtons, localPath, openLink } from "../md.js";''','''import { linkOf, shownOption, shownPlan } from "../card-view.js";
import { addCopyButtons, openLink } from "../md.js";''')
sub(p,'import { linkRefs } from "../refs.js";\n','import { localPath } from "../path.js";\nimport { linkRefs } from "../refs.js";\n')
sub(p,'''  for (const a of root.querySelectorAll("a")) {
    const href = a.getAttribute("href") ?? a.getAttribute("xlink:href") ?? "";
    if (/^https?:/i.test(href)) {''','''  for (const a of root.querySelectorAll("a, area")) {
    const { as, path } = linkOf(a.getAttribute("href") ?? a.getAttribute("xlink:href") ?? "");
    if (as === "tab") {''')
sub(p,'''      continue;
    }
    const path = href.startsWith("#") ? null : localPath(href, "");
    if (!path) continue;
''','''      continue;
    }
    if (as !== "file") continue;
''')
sub(p,'e.target.closest("a, summary")','e.target.closest("a, area, summary")')
sub(p,'export function showOption(box, { options = [], recommend }, choice) {','export function showOption(box, card, choice) {')
sub(p,'  const now = options.some((o) => o.value === choice) ? choice : recommend;\n','  const now = shownOption(card, choice);\n')
sub(p,'''    const shown = plans.find((p) => p.dataset.option === now) ?? plans[0];
    for (const p of plans) p.hidden = p !== shown;''','''    const shown = shownPlan(plans.map((p) => p.dataset.option), now);
    plans.forEach((p, i) => (p.hidden = i !== shown));''')

p='engine/test/work-screen.test.ts'
s=pathlib.Path(p).read_text()
i=s.index('// 説明（card.html）の link と html は')
s=s[:i]+'''// 説明（card.html）のリンクと出す案は card-view.js、危ないものの決まりは card-safe.js。画面の描画（views/card-desc.js）はこの結果を DOM に当てる
describe("説明の link と html（カード）", () => {
  test("外への link は、別のタブで開く", () => {
    for (const href of ["https://example.com/a", "HTTP://example.com"]) expect(linkOf(href)).toEqual({ as: "tab" });
  });
  test("この PC のファイルへの link は、文中のパスと同じく開く", () => {
    expect(linkOf("agents/secretary/work/4%E6%A1%88.html#a")).toEqual({ as: "file", path: "agents/secretary/work/4案.html" });
    expect(linkOf("C:/work/a.csv")).toEqual({ as: "file", path: "C:/work/a.csv" });
  });
  test("説明の中の行き先（#id）と mailto は、書いたままにする", () => {
    for (const href of ["#detail", "mailto:a@example.com", ""]) expect(linkOf(href)).toEqual({ as: "keep" });
  });
  test("javascript: の href は断る（画面も取り除く）", () => {
    for (const tag of ["a", "area"]) expect(attrProblem(tag, "href", "javascript:alert(1)")).not.toBe("");
  });
  test("表の html は、無害化を通ってそのまま残る（<td> の中身を落とさない）", () => {
    expect(tagProblem("table")).toBe("");
    expect(tagProblem("td")).toBe("");
    expect(attrProblem("td", "class", "desc-muted")).toBe("");
  });
});

describe("説明で強調する案と、出す日程", () => {
  const card = { options: [{ value: "a" }, { value: "b" }], recommend: "b" };
  test("選んだ案があればそれ、選ぶ前・案でない答えはおすすめ", () => {
    expect(shownOption(card, "a")).toBe("a");
    expect(shownOption(card, undefined)).toBe("b");
    expect(shownOption(card, "other")).toBe("b");
  });
  test("日程は選んだ案の 1 つ。その案のものが無ければ先頭", () => {
    expect(shownPlan(["a", "b"], "b")).toBe(1);
    expect(shownPlan(["a", "b"], "c")).toBe(0);
  });
});
'''
s=s.replace('// @ts-ignore\nimport { attrProblem, tagProblem } from "../public/js/card-safe.js";\n','''// @ts-ignore
import { attrProblem, tagProblem } from "../public/js/card-safe.js";
// @ts-ignore
import { linkOf, shownOption, shownPlan } from "../public/js/card-view.js";
''')
if 'readFileSync(' not in s: s=s.replace('appendFileSync, mkdirSync, readFileSync','appendFileSync, mkdirSync')
pathlib.Path(p).write_text(s)

p='engine/test/md-copy.test.ts'
s=pathlib.Path(p).read_text()
i=s.index('  test("カードの説明（card-desc.js の cardDesc）でも'); j=s.index('  test("mermaid の図になる pre には付けない')
pathlib.Path(p).write_text(s[:i]+s[j:])

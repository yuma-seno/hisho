import pathlib
B = pathlib.Path("base/claude-code/plugins")
def edit(path, pairs):
    p = B / path; t = p.read_text()
    for old, new in pairs:
        assert t.count(old) == 1, (path, old[:60], t.count(old))
        t = t.replace(old, new)
    p.write_text(t)

edit("hisho/skills/writing/SKILL.md", [
 ("- ユーザーへの質問：材料を一言と、決めてほしいことだけ（3 行まで）。経緯・選択肢の表・番号の羅列は出さず、細かい比べは要るときだけファイルにする。",
  "- ユーザーへの質問（判断）はカードの型で書く：これまで・困っていること・決めてほしいこと。案ごとに、選んだ結果・良い点・危うさ。おすすめは 1 つ（理由を 1 文）。返事を待つ間に続けることも書く。秘書は問いのカードにし、ほかのエージェントは `report` の `decision` で渡す。細かい比べは材料にして、開かなくても選べるようにする。"),
])

edit("hisho-secretary/skills/scheduling/SKILL.md", [("決まったあとの操作を TODO に載せる。", "決まったあとの操作を `hand` のノードにする。")])
edit("hisho/skills/sources/SKILL.md", [("ユーザーが人に送る TODO・返事の案", "ユーザーが人に送るノード・返事の案")])
edit("hisho-secretary/skills/agents/SKILL.md", [
 ("TODO と同じ語彙の短い自由文", "仕事の図の一番上の箱（PJ）と同じ語彙の短い自由文"),
 ("仕事が終わったら、TODO・Issue と同じように", "仕事が終わったら、ノード・Issue と同じように"),
])

o = "hisho-secretary/skills/onboarding/SKILL.md"
edit(o, [
 ("使っていない読む先の TODO は立てない。", "使っていない読む先のノードは立てない。"),
 ("要点と公式の案内のリンク（https）を TODO の本文に写して、ユーザーの TODO にする。", "要点と公式の案内のリンク（https）を `hand` のノードのカードの材料に写して、ユーザーのノードにする。"),
 ("送るのはユーザー（TODO に立てる）。つながったかは", "送るのはユーザー（`hand` のノードに立てる）。つながったかは"),
 ("TODO を閉じる（見張りの裏の処理", "ノードを `done` にする（見張りの裏の処理"),
 ("- 1 通目に続けて、TODO「はじめの聞き取り」（無印）を 1 件立て、以後はその TODO を付けたメッセージで進める。",
  "- 1 通目に続けて、「はじめの聞き取り」の `teach` のノードを 1 件立て（`link` は `shared/memory/user.md`）、以後はそのノードを付けたメッセージで進める。"),
 ("（TODO は通知しない）", "（仕事の図は、あなたの番になったときに通知が届く）"),
 ("問い合わせの文は秘書が下書きし、送るのはユーザー（TODO に立てる）。", "問い合わせの文は秘書が下書きし、送るのはユーザー（`hand` のノードに立てる）。"),
 ("入れるのはユーザー（TODO に立てる）。", "入れるのはユーザー（`hand` のノードに立てる）。"),
 ("- 最初の TODO：聞き取りで出た、ユーザーのやること・秘書のやること。", "- 最初の仕事の図：聞き取りで出た、ユーザーのやること（人の葉）・秘書のやること（`ai` の葉）。"),
 ("- 聞き取りの TODO に付けて、", "- 聞き取りのノードに付けて、"),
 ("足した TODO は、TODO の変化で伝わるので並べない。", "足したノードは、仕事の図に出るので並べない。"),
 ("- TODO「はじめの聞き取り」は無印のまま残す（印は、付いたチャットの書き込みから出る。ユーザーが確かめたら済みにする）。", "- 「はじめの聞き取り」のノードは残す（印は、付いたチャットの書き込みから出る。ユーザーが確かめたら `done` にする）。"),
])

d = "hisho/skills/deck-making/SKILL.md"
p = B / d; t = p.read_text()
a = t.index("## 5. Todo に貼る"); b = t.index("## 6. 観点の確かめ表")
t = t[:a] + """## 5. 問いのカードに載せる

4 案は `decide` のノードの問いのカードにする。案は 4 つ（カードの上限）、おすすめは 1 つ。各案の 1 ページ目は材料の `images`（画像は机に写される）、4案のタブへのリンクは材料の `html` に置く。

```json
{
  "background": "問い合わせ対応の見直しの資料を 4 案作った。",
  "problem": "見せ方と目的の捉え方が案ごとに違い、どれで仕上げるか決まっていない。",
  "ask": "どの案で仕上げるか。",
  "options": [
    { "value": "a", "label": "A 結論先出し", "outcome": "決める材料を先に置いて仕上げる", "good": "短時間で判断できる", "risk": "前提を知らないと唐突に見える" },
    { "value": "b", "label": "B 選択肢の比較", "outcome": "3案を並べる形で仕上げる", "good": "相手が自分で選べる", "risk": "読む量が増える" },
    { "value": "c", "label": "C 現状を知る", "outcome": "現状の共有資料として仕上げる", "good": "反対を受けにくい", "risk": "結論が出ないまま終わる" },
    { "value": "d", "label": "D 反対を先に扱う", "outcome": "身構える点から答える形で仕上げる", "good": "懸念に先に応えられる", "risk": "問題を大きく見せる" }
  ],
  "recommend": { "value": "a", "why": "決めるのは 10 分の会議の場のため" },
  "meanwhile": "A 案の 2 ページ目以降を整える。",
  "unknown": [],
  "materials": [
    { "type": "images", "shows": "mockup", "items": [["agents/secretary/work/問い合わせ/案A/1.png", "案A 結論先出し"], ["agents/secretary/work/問い合わせ/案B/1.png", "案B 選択肢の比較"], ["agents/secretary/work/問い合わせ/案C/1.png", "案C 現状を知る"], ["agents/secretary/work/問い合わせ/案D/1.png", "案D 反対を先に扱う"]] },
    { "type": "html", "html": "<p><a class=\\"desc-link\\" href=\\"agents/secretary/work/問い合わせ/4案.html\\">4案をタブで見る（アプリで開く）</a></p>" }
  ]
}
```

- 画像は幅 1200px ほど、16:9。
- 画像は `render` 道具で撮る（`render <入力HTML> <出力PNG> --width 1200`。使い方は `render:render` のスキル）。ページの HTML から相対パスで見える置き場所（`work/<資料名>/案A/1.png`）に撮る。撮れないときは画像を黙って省かず、標準エラーに出た理由をノードの memo に書く。
- タブの HTML はこの PC のファイル。`desc-link` で置くと、押したときは画面のダイアログにソースが出る（`.html` は文字のファイル扱い）。右上の「アプリで開く」でブラウザに開くので、リンクのラベルに「（アプリで開く）」と添える。
- 秘書でないエージェントは、このカードを `report` の `decision`（`cardPath`）で秘書に渡す。

""" + t[b:]
for old, new in [("チャットや TODO はこの決まりの外で", "チャットや仕事の図はこの決まりの外で"), ("Todo に貼った 4 枚の画像。", "カードに載せた 4 枚の画像。")]:
    assert t.count(old) == 1, old
    t = t.replace(old, new)
p.write_text(t)

p = pathlib.Path("docs/dev/design.md"); t = p.read_text()
old = "`base/common/secretary.md` の「説明の見本」と「部品を選ぶ表」"
assert t.count(old) == 1
p.write_text(t.replace(old, "`base/common/secretary.md` の「材料の HTML」"))

p = pathlib.Path("engine/test/todo-body-html.test.ts"); t = p.read_text()
a = t.index('  test("資料づくりの指示の「Todo に貼る」見本'); b = t.index("\n});", a)
t = t[:a] + """  const cards = (file: string) => [...readFileSync(new URL(`../../base/${file}`, import.meta.url), "utf8").replaceAll("\\r\\n", "\\n").matchAll(/```json\\n([\\s\\S]*?)```/g)].map((m) => JSON.parse(m[1]!));

  test("指示に書いた問いのカードの見本は、そのまま検査を通る", () => {
    for (const file of ["common/secretary.md", "claude-code/plugins/hisho/skills/deck-making/SKILL.md"]) {
      const found = cards(file);
      expect(found.length, `${file} にカードの見本がある`).toBeGreaterThan(0);
      for (const card of found) expect(checkNodes([node("n1", { kind: "decide", link: "m1", card })] as never).errors, file).toEqual([]);
    }
  });

  test("指示に書いた材料の HTML の見本は、そのままサニタイズを通る（書いてある部品だけで組んである）", () => {
    const md = readFileSync(new URL("../../base/common/secretary.md", import.meta.url), "utf8").replaceAll("\\r\\n", "\\n");
    const blocks = [...md.matchAll(/```html\\n([\\s\\S]*?)```/g)].map((m) => m[1]!.trim());
    const inCards = cards("claude-code/plugins/hisho/skills/deck-making/SKILL.md").flatMap((c) => c.materials.filter((m: { type: string }) => m.type === "html").map((m: { html: string }) => m.html));
    expect(blocks.length, "秘書の指示に見本がある").toBeGreaterThan(0);
    expect(inCards.length, "資料づくりの指示に見本がある").toBeGreaterThan(0);
    for (const tpl of [...blocks, ...inCards]) expect(sanitizeDesc(tpl), "見本に、落とされるタグ・属性・class を混ぜない").toBe(tpl);
  });""" + t[b:]
t = t.replace('import { DESC_CLASSES,', 'import { checkNodes } from "../public/js/flow-logic.js";\nimport { DESC_CLASSES,')
p.write_text(t)

p = pathlib.Path("engine/test/template.test.ts"); t = p.read_text()
for old, new in [
 ("開いている TODO・作業から、秘書側で進められるものを 1 つ以上進める", "仕事の図の済んでいない葉から、秘書側で進められるものを 1 つ以上進める"),
 ("進められなかったら、その理由を作業の memo に残す", "進められなかったら、その理由をノードの memo に残す"),
 ("作業の memo に残す指示がある", "ノードの memo に残す指示がある"),
 ('"作業", "区分と待たせている話", "先回り", "次の一手", "新着"', '"AI の作業", "番と待たせている話", "先回り", "新着"'),
]:
    assert t.count(old) == 1, old
    t = t.replace(old, new)
p.write_text(t)

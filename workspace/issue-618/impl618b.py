import pathlib
def sub(p, a, b, n=1):
    f = pathlib.Path(p); s = f.read_text()
    assert s.count(a) == n, (p, a, s.count(a))
    f.write_text(s.replace(a, b))

t = "engine/test/node-answer.test.ts"
sub(t, '''"25日", "周知は私がします", `ID:${r.id}`''', '''"● 25日（選んだ）", "○ 末日", "周知は私がします", `ID:${r.id}`''')
sub(t, '''    expect(text).not.toContain("末日");
''', '')
sub(t, '"出られる日", "月曜、火曜", ', '"出られる日", "● 月曜（選んだ）", "● 火曜（選んだ）", ')

p = "engine/lib/core/answer.ts"
sub(p, 'import { answerOf, formOf, missing } from "../../public/js/flow-form.js";', 'import { answerOf, formOf, missing, NOTE } from "../../public/js/flow-form.js";')
sub(p, 'import { model } from "../../public/js/flow-logic.js";', 'import { model } from "../../public/js/flow-logic.js";\nimport { linkLabel } from "../../public/js/md-link-logic.js";')
s = pathlib.Path(p).read_text()
s = s[:s.index("function answerText")] + '''// チャットに残る文と秘書に届く文は同じもの。あとから読んでも分かるように、ほかの候補も並べ、元のノードへのリンクを付ける
function answerText(x: Node, fields: Field[], values: Record<string, unknown>) {
  const head = [`回答：[${linkLabel(x.title)} ${x.id} ›](#/flow/${x.id})`, ...(x.card?.ask ? [`問い：${x.card.ask}`] : [])];
  const blocks = fields.filter((f) => Object.hasOwn(values, f.key)).map((f) => block(f, values[f.key], f.key === "choice" && !!x.card?.options?.length));
  return [head, ...blocks].map((lines) => lines.join("\\n")).join("\\n\\n");
}

// 欄 1 つ分の行。案を選ぶ欄（choice）は項目名を出さず、画面が足す「どれでもない」は選んだときだけ出す
function block(f: Field, v: unknown, choice: boolean) {
  if (f.options) {
    const picked = [v].flat();
    const shown = f.options.filter((o) => !choice || o.value !== "other" || picked.includes(o.value));
    return [...(choice ? [] : [f.label]), ...shown.map((o) => (picked.includes(o.value) ? `● ${o.label}（選んだ）` : `○ ${o.label}`))];
  }
  if (v === true) return [`${f.label}：はい`];
  return [`${f.key === NOTE.key ? "補足・別の案" : f.label}：`, String(v)];
}
'''
pathlib.Path(p).write_text(s)

p = "engine/public/js/md-link-logic.js"
sub(p, '// 画面に絵として出せる画像', '''// 文の中のリンクのうち、仕事の図のノードを開くもの（回答の見出し）。画面の中の行き先は、この形だけを通す
export const isNodeHref = (href) => /^#\\/flow\\/[nts]\\d+$/.test(href);

// 題名などを [ここ](行き先) の文字にする：括弧などがリンクの形を崩さないように打ち消す
export const linkLabel = (text) => String(text).replace(/\\s*\\n\\s*/g, " ").replace(/[\\\\[\\]`<]/g, "\\\\$&");

// Markdown に通さずに本文を出す所（引用の頭・検索の抜粋）向け：[文](行き先) を文だけにする
export const unlink = (text) => text.replace(/!?\\[((?:\\\\.|[^\\\\\\]])*)\\]\\([^)]*\\)/g, (_, label) => label.replace(/\\\\([\\\\[\\]`<])/g, "$1"));

// 画面に絵として出せる画像''')

p = "engine/public/js/views/talk-logic.js"
sub(p, '''  return out
    .replace(/^\\s*(\\*\\*|__)(.+?)\\1/, "$2")
    .replace(/!?\\[([^\\]]*)\\]\\([^)]*\\)/g, "$1")
    .replace''', '''  return unlink(out.replace(/^\\s*(\\*\\*|__)(.+?)\\1/, "$2"))
    .replace''')
s = pathlib.Path(p).read_text()
i = s.find("\nimport ")
if i >= 0:
    s = s[:i+1] + 'import { unlink } from "../md-link-logic.js";\n' + s[i+1:]
else:
    lines = s.split("\n")
    k = 0
    while lines[k].startswith("//"): k += 1
    lines.insert(k, 'import { unlink } from "../md-link-logic.js";')
    s = "\n".join(lines)
pathlib.Path(p).write_text(s)

p = "engine/lib/core/chat-search.ts"
sub(p, 'import type { Message } from "./desk-types.ts";', 'import { unlink } from "../../public/js/md-link-logic.js";\nimport type { Message } from "./desk-types.ts";')
s = pathlib.Path(p).read_text()
a = '''    if (terms.length) {
      const nt = norm(m.text);'''
assert a in s
s = s.replace(a, '''    const text = m.answer ? unlink(m.text) : m.text; // 回答の見出しのリンクは、抜粋に記号を出さない
    if (terms.length) {
      const nt = norm(text);''')
s = s.replace("findTerms(m.text, terms)", "findTerms(text, terms)").replace("snippetOf(m.text, ranges)", "snippetOf(text, ranges)")
pathlib.Path(p).write_text(s)

p = "engine/lib/core/chat-notice.ts"
sub(p, '''  return [
    msg.text,''', '''  // 回答の見出しのリンクに入る元のノードの番号は、To-dos にあるので番号の行を足さない
  const said = msg.answer ? msg.text.replace(` ${msg.answer.node} ›](`, " ›](") : msg.text;
  return [
    msg.text,''')
sub(p, '...todoRefs(desk, msg.text),', '...todoRefs(desk, said),')

p = "engine/public/js/md.js"
sub(p, 'import { FILE_RE, IMAGE_EXT, linkTitle, looksFile, shownInDialog }', 'import { FILE_RE, IMAGE_EXT, isNodeHref, linkTitle, looksFile, shownInDialog }')
sub(p, '// 文中のリンクの行き先：外（http・https）は別のタブ。', '// 文中のリンクの行き先：外（http・https）は別のタブ。ノード（#/flow/n2）はそのまま画面の中で開く。')
sub(p, '''      continue;
    }
    // ほかは開かない。''', '''      continue;
    }
    if (isNodeHref(href)) continue;
    // ほかは開かない。''')

p = "engine/public/js/views/talk.js"
sub(p, '    body.classList.add("msg-body");\n', '    body.classList.add("msg-body");\n    body.classList.toggle("answer-body", !!m.answer);\n')
p = "engine/public/js/views/flow-side.js"
sub(p, '    const body = mine ? userBubble(m.text ?? "", true) : mdDiv(m.text ?? "", "post-body bubble-sec");\n', '    const body = mine ? userBubble(m.text ?? "", true) : mdDiv(m.text ?? "", "post-body bubble-sec");\n    body.classList.toggle("answer-body", !!m.answer);\n')
p = "engine/public/style.css"
sub(p, '.bubble.md-bubble { white-space: normal; }\n', '.bubble.md-bubble { white-space: normal; }\n.answer-body .md { line-height: 1.8; } /* 回答（#618）：候補が縦に並ぶので、行間を広げる */\n')

p = "docs/dev/design.md"
sub(p, '秘書に届く通知にも、人待ちから AI 作業中に変えたことを書く（`chat-notice.ts`）。', '秘書に届く通知にも、人待ちから AI 作業中に変えたことを書く（`chat-notice.ts`）。回答の文はチャットに残るものと秘書に届くものが同じで、元のノードへのリンク（`#/flow/<ID>`）、問い、欄ごとの候補（`●`＝選んだ、`○`＝ほか）、自由記入を、空行で区切って並べる。本文の中の画面内リンクで押せるのは、この形だけ（`public/js/md-link-logic.js` の `isNodeHref`）。引用の頭と検索の抜粋は、リンクを文字だけにして出す（`unlink`）。')
p = "base/common/secretary.md"
sub(p, '届く通知にもそう書かれる。受けたら、', '届く通知にもそう書かれる。回答の本文には、元のノードへのリンク、問い、候補（`●` が選んだもの、`○` はほか）、自由記入が並ぶ。受けたら、')

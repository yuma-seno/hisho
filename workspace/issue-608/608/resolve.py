import re
def sub(path, pat, new):
    s = open(path, encoding="utf-8").read()
    s, n = re.subn(pat, lambda m: new(m) if callable(new) else new, s, count=1, flags=re.S | re.M)
    assert n == 1, (path, pat)
    open(path, "w", encoding="utf-8").write(s)
conflict = r"^<<<<<<< HEAD\n(.*?)^=======\n(.*?)^>>>>>>> [^\n]*\n"
# answer.ts
p = "engine/lib/core/answer.ts"
sub(p, conflict, 'import { answerOf, formOf, missing, NOTE } from "../../public/js/flow-form.js";\nimport { askOf, model } from "../../public/js/flow-logic.js";\nimport { linkLabel } from "../../public/js/md-link-logic.js";\n')
sub(p, conflict, lambda m: m[2].replace('  const head = [', '  const ask = askOf(x.card?.html);\n  const head = [').replace('...(x.card?.ask ? [`問い：${x.card.ask}`] : [])', '...(ask ? [`問い：${ask}`] : [])'))
# md.js：mdHtml と localPath はこの枝で無くした。main が足したコメントは残す
p = "engine/public/js/md.js"
sub(p, conflict, lambda m: m[2].splitlines(True)[-1])
# design.md：右の欄はこの枝、回答は main
p = "docs/dev/design.md"
sub(p, conflict, lambda m: m[1].splitlines(True)[0] + m[2].splitlines(True)[1])
# main のテストを今のカードの形に
p = "engine/test/node-answer-text.test.ts"
sub(p, r'outcome: "今月から適用", good: "余裕がある", risk: "早すぎる"', 'desc: "今月から適用"')
sub(p, r"ask: undefined", "html: undefined")

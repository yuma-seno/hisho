import pathlib,re
def blocks(p, fn):
    f=pathlib.Path(p); s=f.read_text(); i=[0]
    def r(m):
        out=fn(i[0], m.group(1), m.group(2)); i[0]+=1; return out
    s=re.sub(r'^<<<<<<< HEAD\n(.*?)^=======\n(.*?)^>>>>>>> [^\n]*\n', r, s, flags=re.S|re.M)
    f.write_text(s)
def design(i, ours, theirs):
    o=ours.splitlines(True); t=theirs.splitlines(True)
    return ''.join(o[:2])+t[-1]
blocks('docs/dev/design.md', design)
blocks('engine/public/js/views/flow.js', lambda i,o,t: '''import { edgesOf, graph, H, W } from "./flow-layout.js";
import { onAnswer, refetch, renderSide, sendAnswer, setSideTab, toggleAnswer } from "./flow-side.js";
import { checkBtn, counts, days, dueEl, isParent as parentIn, line, owners, stateLabel, who } from "./flow-words.js";
''')
blocks('engine/public/style.css', lambda i,o,t: o)

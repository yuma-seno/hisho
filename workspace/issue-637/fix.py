import pathlib
def sub(p, old, new):
    p = pathlib.Path(p); s = p.read_text(encoding="utf-8")
    assert s.count(old) == 1, old
    p.write_text(s.replace(old, new), encoding="utf-8")
T = "tools/render/skills/explainer-video/template.html"
sub(T, "    withA(prog(t, 2.2, 2.9), () => { header(t, seg); scene(t); });\n    intro(t);\n",
"    // With no title card (INTRO = null) there is nothing to fade in after: draw from frame 0.\n    withA(INTRO ? prog(t, 2.2, 2.9) : 1, () => { header(t, seg); scene(t); });\n    if (INTRO) intro(t);\n")
sub(T, "  const INTRO = { title:", "  // INTRO = null drops the title card (short videos, where it would hide the first segment).\n  const INTRO = { title:")
sub("tools/render/skills/explainer-video/SKILL.md", "`DURATION × SCALE`）・`SEG`・`NARRATION` を合わせて書き換える。", "`DURATION × SCALE`）・`SEG`・`NARRATION` を合わせて書き換える。軽い型では `INTRO` を `null` にする（表紙と出だしのフェードがなくなり、コマ 0 から絵が出る。残すと表紙が 1 区切り目の「前」を隠す）。")

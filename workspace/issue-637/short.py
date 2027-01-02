import pathlib, re
s = pathlib.Path("tools/render/skills/explainer-video/template.html").read_text(encoding="utf-8")
s = s.replace("DURATION = 15;", "DURATION = 7.5;")
s = re.sub(r"const INTRO = \{.*?\};", "const INTRO = null;", s)
s = re.sub(r"const SEG = \[.*?\n  \];", """const SEG = [
    { s: 0, e: 2.5, cap: '前：毎回サーバーまで取りに行く' },
    { s: 2.5, e: 5, cap: '後：手元のキャッシュが答える' },
    { s: 5, e: 7.5, cap: '確認：古い内容が残る時間' }
  ];""", s, flags=re.S)
s = re.sub(r"const NARRATION = \[.*?\n  \];", """const NARRATION = [
    [0, '直す前は毎回取りに行きます。'],
    [2.5, '直すと手元が答えます。'],
    [5, '残る時間を確認します。']
  ];""", s, flags=re.S)
s = re.sub(r"  function scene\(t\) \{.*?\n  \}\n", """  function scene(t) {
    const i = SEG.indexOf(segAt(t));
    box(180, 260, 260, 130, C.accent);
    text(['前の絵', '後の絵', '確認の絵'][i], 310, 325, C.text, `bold 26px ${SANS}`, 'center', 'middle');
  }
""", s, flags=re.S)
pathlib.Path("/tmp/atomaton-workspace/short/page.html").write_text(s, encoding="utf-8")

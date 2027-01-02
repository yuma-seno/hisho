import re
def sub(p, old, new, n=1):
    s = open(p, encoding='utf-8').read()
    assert s.count(old) == n, (p, old, s.count(old))
    open(p, 'w', encoding='utf-8').write(s.replace(old, new))

sk = 'tools/render/skills/explainer-video/SKILL.md'
sub(sk, 'ナレーションの行は、画面の下に字幕として出る。指定しなければ無音の動画になる。',
        'ナレーションの行は、画面の下に字幕として出る。音声解説は `--narrate` で付け、これを既定にする（下の「ナレーション」）。')
sub(sk, '7. `video make` で書き出す。', '7. `video make … --narrate` で書き出す（秘密情報・社外秘を含むときは `--narrate` を付けない）。')
sub(sk, 'video make  agents/secretary/work/videos/名前/page.html agents/secretary/work/videos/名前/名前.mp4\n',
        'video make  agents/secretary/work/videos/名前/page.html agents/secretary/work/videos/名前/名前.mp4 --narrate\n')
sub(sk, '## ページの決まり', '''## 見た目と動き

シンプルに作る。過剰なアニメーションは禁止。

- 落ち着いたシンプルな配色にする。暗色のネオン風の派手な演出（発光・グラデーションの背景・多色づかい）はしない。
- 1 画面に 1 つのポイントに絞る。
- 音声の解説に合わせて、必要な要素だけを最小限の動きで順番に見せる。
- 粒子や背景の飾りを動かさない。多くの要素を同時に動かさない。

## ページの決まり''')
start = '## ナレーション（任意）'
s = open(sk, encoding='utf-8').read()
a = s.index(start); b = s.index('edge-tts が無いのに', a)
s = s[:a] + '''## ナレーション

秘密情報・社外秘を含まない動画は、`--narrate` で音声解説を付ける（既定）。声を選ぶなら `--voice ja-JP-KeitaNeural`（指定しなければ日本語が `ja-JP-NanamiNeural`、英語が `en-US-AriaNeural`）。

**edge-tts は、ナレーションの文章を外部（Microsoft の音声サービス）へ送る。秘密情報・社外秘（鍵・個人の情報・社外に出せない資料の中身）を含む場合だけ、`--narrate` を付けず無音＋字幕で作る。**

''' + s[b:]
open(sk, 'w', encoding='utf-8').write(s)

sec = 'base/common/secretary.md'
sub(sec, '既定の「無音＋字幕」は外部に何も送らないので、そのまま作る。',
    '秘密情報・社外秘を含まなければ、音声解説を付けるのが既定（`--narrate`。ナレーションの文章は外部へ送られる）。含む場合だけ、無音＋字幕にする。見た目はシンプルにし、過剰なアニメーションは禁止（暗色のネオン風の演出、粒子や多くの要素が同時に動く演出はしない。1 画面に 1 つのポイント）。')
sub(sec, '声は言われたときだけ。ナレーションの文章は外部へ送られる', '音声解説が既定。秘密情報・社外秘を含むなら無音＋字幕')

sub('docs/customize.md', '声は任意で edge-tts。文章が Microsoft へ送られる', '音声解説は edge-tts で、秘密情報・社外秘を含まなければ付けるのが既定。文章が Microsoft へ送られる')
sub('docs/usage.md', '指定しなければ字幕の入った無音の動画です。', 'エージェントは、秘密情報・社外秘を含まなければ音声解説を付けます（コマンドに `--narrate` を指定しなければ、字幕の入った無音の動画です）。')
sub('tools/render/skills/explainer-video/NOTICE.md', 'narration became opt-in, and WebM\noutput was added.',
    'narration became a flag (`--narrate`), and WebM\noutput was added. The look was then replaced with a plain light one with minimal\nmotion (no glow, particles or decorative background).')

# template
t = 'tools/render/skills/explainer-video/template.html'
s = open(t, encoding='utf-8').read()
def cut(a, b, new):
    global s
    i = s.index(a); j = s.index(b, i)
    s = s[:i] + new + s[j:]
sub(t, "background: #05070f;", "background: #f7f7f5;")
s = open(t, encoding='utf-8').read()
cut("  const TAU", "  const canvas", "")
cut("  const C = {", "  // A stack, not a font", """  // One accent on a plain ground: the only colour on screen marks the point being made.
  const C = { bg: '#f7f7f5', text: '#222222', dim: '#6b6b6b', line: '#c4c4c0', accent: '#1f5fa8' };
""")
cut("  // A stack, not a font", "  // ===== generic helpers", s[s.index("  // A stack, not a font"):s.index("  // ===== generic helpers")].replace("  const MONO = '\"JetBrains Mono\", Consolas, \"Courier New\", \"Noto Sans Mono CJK JP\", \"IPAGothic\", monospace';\n", ""))
cut("  let seed = 20261010;", "  const clamp01", "")
cut("  const ease = x", "  // The last SEG whose", """  const vis = (t, a, b, f = 0.4) => Math.min(prog(t, a, a + f), 1 - prog(t, b - f, b));  // visible inside [a,b] with fades
""")
cut("  function rr(", "  function wrap(", """  function box(x, y, w, h, color) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 10);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }
  function arrow(x1, y1, x2, y2, color) {
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1), s = 12;
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - s * Math.cos(a - 0.4), y2 - s * Math.sin(a - 0.4));
    ctx.lineTo(x2 - s * Math.cos(a + 0.4), y2 - s * Math.sin(a + 0.4));
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
""")
cut("  function typed(", "  function subtitle(", """  function header(t, seg) {
    text(TITLE, 40, 60, C.text, `bold 30px ${SANS}`);
    if (seg.cap) withA(prog(t, seg.s, seg.s + 0.4), () => text(seg.cap, 40, 104, C.accent, `bold 22px ${SANS}`));
  }
  function intro(t) {                                   // title card: fully visible from frame 0 to 2.0s, then fades out
    // Frame 0 is the poster frame a published video is represented by, so the
    // title card must already be on screen there rather than fading in.
    withA(1 - prog(t, 2.0, 2.6), () => {
      text(INTRO.title, W / 2, 320, C.text, `bold 46px ${SANS}`, 'center', 'middle');
      text(INTRO.sub, W / 2, 392, C.dim, `24px ${SANS}`, 'center', 'middle');
    });
  }
  function progress(t) {                         // segmented progress bar along the bottom
    const x = 40, y = 690, w = W - 80;
    for (const s of SEG) {
      const sx = x + w * s.s / DURATION, sw = w * (s.e - s.s) / DURATION - 2;
      ctx.fillStyle = C.line; ctx.fillRect(sx, y, sw, 4);
      const f = clamp01((t - s.s) / (s.e - s.s));
      if (f > 0) { ctx.fillStyle = C.accent; ctx.fillRect(sx, y, sw * f, 4); }
    }
  }

""")
cut("  const INTRO =", "  // Timeline segments", """  const INTRO = { title: 'Enter を押した、そのあと', sub: '画面は、どこから来るのか' };
""")
sub_old = "// Timeline segments: s/e in seconds on the animation timeline, c is the accent colour,\n  // cap is"
assert sub_old in s
s = s.replace(sub_old, "// Timeline segments: s/e in seconds on the animation timeline,\n  // cap is")
s, n = re.subn(r" c: C\.\w+,(?=\s+cap:)", "", s); assert n == 5, n
cut("  function scene(t) {", "  // ===== render one frame", """  // One point per segment: each adds only what its narration line is talking about.
  function scene(t) {
    const B = { x: 180, y: 260, w: 260, h: 130 }, S = { x: 840, y: 260, w: 260, h: 130 };
    const at = seg => vis(t, seg.s, seg.e);
    const label = (str, y) => text(str, W / 2, y, C.text, `24px ${SANS}`, 'center', 'middle');
    const [, ask, query, reply, cached] = SEG;
    const node = (n, name, active) => {
      box(n.x, n.y, n.w, n.h, active ? C.accent : C.line);
      text(name, n.x + n.w / 2, n.y + n.h / 2, C.text, `bold 26px ${SANS}`, 'center', 'middle');
    };
    node(B, 'ブラウザ', segAt(t) === ask || segAt(t) === cached);
    node(S, 'サーバー', segAt(t) === query || segAt(t) === reply);
    withA(at(ask), () => { arrow(B.x + B.w + 16, 325, S.x - 16, 325, C.accent); label('ください（要求）', 295); });
    withA(at(query), () => label('データベースに問い合わせる', 450));
    withA(at(reply), () => { arrow(S.x - 16, 325, B.x + B.w + 16, 325, C.accent); label('ページの材料（HTML）', 295); });
    withA(vis(t, cached.s, cached.e + 0.4), () => label('2 回目：手元のキャッシュが答える', 450));
  }

""")
s = s.replace("    background(t);\n", "    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);\n")
s = s.replace("    ctx.clearRect(0, 0, W, H);\n", "")
s = s.replace("Everything else — background, helpers, the timeline", "Everything else — helpers, the timeline")
open(t, 'w', encoding='utf-8').write(s)

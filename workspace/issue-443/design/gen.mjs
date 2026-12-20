import { writeFileSync } from 'node:fs';
const css = `
*{box-sizing:border-box}body{margin:0;background:#f7f7f8;color:#18181b;font:14px/1.5 "Noto Sans JP",sans-serif;padding:20px;width:920px}
h1{font-size:16px;margin:0 0 4px}.sub{color:#52525b;font-size:12px;margin:0 0 14px}
.lab{font-size:11px;color:#8b8b94;margin:14px 0 6px}
.panel{background:#fff;border:1px solid #e4e4e7;border-radius:10px;padding:14px}
.side{background:#f0f0f2}
.row{display:flex;gap:16px;align-items:flex-start}
.t{font-weight:600;font-size:13px}.m{color:#8b8b94;font-size:11px}.s{color:#52525b;font-size:12px}
.bar{display:flex;height:12px;border-radius:6px;overflow:hidden;background:#e4e4e7}
.h{background:#4f46e5}.o{background:#c9c9d1}
.tabs{display:flex;gap:4px;margin:6px 0 10px}.tabs span{font-size:11px;padding:2px 8px;border-radius:10px;background:#f4f4f5;color:#52525b}.tabs .on{background:#eef0ff;color:#4f46e5;font-weight:600}
.leg{display:flex;gap:10px;font-size:11px;color:#52525b;margin-top:6px;flex-wrap:wrap}.leg i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px}
.note{background:#fdf3e2;color:#b45309;border-radius:6px;padding:6px 8px;font-size:11px;margin-top:10px}
.base{background:#eef0ff;color:#3730a3;border-radius:6px;padding:6px 8px;font-size:11px;margin:8px 0}
table{border-collapse:collapse;width:100%;font-size:12px}th{font-weight:500;color:#8b8b94;text-align:right;padding:4px 6px;border-bottom:1px solid #e4e4e7}th:first-child,td:first-child{text-align:left}td{padding:5px 6px;text-align:right;border-bottom:1px solid #ededf0;font-variant-numeric:tabular-nums}
.q{margin-top:10px;border-top:1px solid #ededf0;padding-top:8px}
.qb{height:8px;border-radius:4px;background:#e4e4e7;position:relative;margin:4px 0}.qb b{position:absolute;left:0;top:0;bottom:0;width:62%;background:#8b8b94;border-radius:4px}.qb u{position:absolute;left:0;top:0;bottom:0;width:11%;background:#4f46e5;border-radius:4px 0 0 4px}
.wl{margin:0 0 4px;font-size:12px;color:#52525b}
`;
const page = (title, sub, body) => `<!doctype html><meta charset=utf-8><link rel=stylesheet href="file:///tmp/fnt/package/japanese-400.css"><link rel=stylesheet href="file:///tmp/fnt/package/japanese-700.css"><style>${css}</style><h1>${title}</h1><p class=sub>${sub}</p>${body}`;
const tabs = `<div class=tabs><span>直近1時間</span><span class=on>24時間</span><span>7日</span></div>`;
const base = `<div class=base>母数：この PC の Claude Code の全トークン 4,820k（hisho の外の分も含む）</div>`;
const leg = `<div class=leg><span><i class=h></i>hisho 868k（18%）</span><span><i class=o style="background:#c9c9d1"></i>それ以外 3,952k（82%）</span></div>`;
const quota = `<div class=q><div class=t style="font-size:12px">5時間の利用枠 62%</div><div class=m>アカウント全体の値</div><div class=qb><b></b><u></u></div><div class=s style="font-size:11px">うち hisho 約 11%（推定・目安）</div></div>`;
const quotaNote = `<div class=note>利用枠 % の「hisho 分」は、増え方と hisho の動いた時間の重なりからの推定です。正確ではありません。</div>`;
const smp = '数値はすべてサンプル。';

// A: left column band
const a = (w) => `<div class="panel side" style="width:${w}px"><div class=t>使用量</div>
<div class=s style="margin-top:8px">Claude Code 5時間 62%</div><div class=qb style="margin-top:4px"><b></b></div>
<div class=s style="margin-top:6px">Claude Code 週間 38%</div><div class=qb style="margin-top:4px"><b style="width:38%"></b></div>
<div class=q><div class=t style="font-size:12px">hisho の割合（24時間）</div>
<div class=m style="margin:2px 0 6px">この PC の Claude Code 全体のうち</div>
<div class=bar><div class=h style="width:18%"></div></div>
<div class=s style="margin-top:6px"><b style="color:#4f46e5">18%</b> が hisho（868k / 4,820k）</div>
<div class=m style="margin-top:2px">くわしく ›</div></div></div>`;
const aWide = `<div class=panel style="width:840px"><div class=t>くわしく</div><div class=m>左の列の帯は、ここの「hisho の割合」の要約です。くわしくの中身は現状どおり。</div>
${tabs}${base}<div class=bar style="height:16px"><div class=h style="width:18%"></div></div>${leg}</div>`;
writeFileSync('/tmp/atomaton-workspace/design/a.html', page('案A　左の列に小さな帯グラフ','母数は帯の見出しに書く。くわしくを開かなくても割合が見える。'+smp,
`<div class=lab>左の列 幅 240px と 480px</div><div class=row>${a(240)}${a(480)}</div><div class=lab>PC 幅（くわしく）</div>${aWide}`));

// B: detail donut + stack
const donut = (sz) => `<svg width=${sz} height=${sz} viewBox="0 0 100 100"><circle cx=50 cy=50 r=38 fill=none stroke="#c9c9d1" stroke-width=18 /><circle cx=50 cy=50 r=38 fill=none stroke="#4f46e5" stroke-width=18 stroke-dasharray="${0.18*238.76} 238.76" transform="rotate(-90 50 50)"/><text x=50 y=48 text-anchor=middle font-size=15 font-weight=700 fill="#18181b" font-family="Noto Sans JP">18%</text><text x=50 y=61 text-anchor=middle font-size=7 fill="#8b8b94" font-family="Noto Sans JP">hisho</text></svg>`;
const stackRows = (n) => ['直近1時間|31|412k','24時間|18|4,820k','7日|22|31,600k'].slice(0,n).map(r=>{const [l,p,t]=r.split('|');return `<div style="margin-top:8px"><div class=s>${l}　<b style="color:#4f46e5">${p}%</b><span class=m>　全体 ${t}</span></div><div class=bar style="margin-top:3px"><div class=h style="width:${p}%"></div></div></div>`}).join('');
const bWide = `<div class=panel style="width:840px"><div class=t>くわしく　<span class=m>内訳</span></div>${tabs}${base}
<div class=row style="align-items:center;gap:28px">${donut(150)}<div style="flex:1"><div class=t style="font-size:12px">この PC の Claude Code 全体 = 100%</div>${leg}
<div class=lab style="margin-top:12px">期間ごとの hisho の割合</div>${stackRows(3)}</div></div>${quota}${quotaNote}</div>`;
const bNarrow = (w) => `<div class="panel side" style="width:${w}px"><div class=t>くわしく　<span class=m>内訳</span></div>${tabs}${base}
<div style="display:flex;justify-content:center;margin:6px 0">${donut(w<300?120:150)}</div>${leg}${quota}${quotaNote}</div>`;
writeFileSync('/tmp/atomaton-workspace/design/b.html', page('案B　くわしくの中に円と積み上げ','既存の内訳（エージェント別・実行体別）の上に置く。母数の枠と円の中心で「全体 = この PC の Claude Code」を示す。'+smp,
`<div class=lab>PC 幅（くわしく）</div>${bWide}<div class=lab>左の列 幅 240px と 480px</div><div class=row>${bNarrow(240)}${bNarrow(480)}</div>`));

// C: table
const tbl = `<table><tr><th></th><th>hisho</th><th>それ以外</th><th>全体</th><th>hisho 割合</th></tr>
<tr><td>直近1時間</td><td>128k</td><td>284k</td><td>412k</td><td><b style="color:#4f46e5">31%</b></td></tr>
<tr><td>24時間</td><td>868k</td><td>3,952k</td><td>4,820k</td><td><b style="color:#4f46e5">18%</b></td></tr>
<tr><td>7日</td><td>6,950k</td><td>24,650k</td><td>31,600k</td><td><b style="color:#4f46e5">22%</b></td></tr></table>`;
const tblNarrow = `<table><tr><th></th><th>hisho</th><th>全体</th><th>割合</th></tr>
<tr><td>1時間</td><td>128k</td><td>412k</td><td><b style="color:#4f46e5">31%</b></td></tr>
<tr><td>24時間</td><td>868k</td><td>4,820k</td><td><b style="color:#4f46e5">18%</b></td></tr>
<tr><td>7日</td><td>6,950k</td><td>31,600k</td><td><b style="color:#4f46e5">22%</b></td></tr></table>`;
const cBase = `<div class=base>全体 ＝ この PC の Claude Code の全トークン</div>`;
const cN = (w) => `<div class="panel side" style="width:${w}px"><div class=t>hisho の割合</div>${cBase}${w<300?tblNarrow:tbl}<div class=m style="margin-top:6px">Web・別の端末の分は含まない</div></div>`;
writeFileSync('/tmp/atomaton-workspace/design/c.html', page('案C　数字だけの表','単位（トークン）と母数を表の見出しに出す。グラフは無し。'+smp,
`<div class=lab>PC 幅（くわしく）</div><div class=panel style="width:840px"><div class=t>くわしく　<span class=m>hisho の割合</span></div>${cBase}${tbl}<div class=m style="margin-top:6px">Web・別の端末の Claude Code の分は含まない。利用枠 % の推定は出さない。</div></div>
<div class=lab>左の列 幅 240px と 480px</div><div class=row>${cN(240)}${cN(480)}</div>`));

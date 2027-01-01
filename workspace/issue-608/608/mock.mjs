// Issue #608 の設計案の画面イメージを作る（案 × 幅ごとに 1 枚、順序の違う 2 例を横に並べる）
import { writeFileSync } from "node:fs";

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#e9e9ee;color:#18181b;font:13.5px/1.7 "Noto Sans CJK JP","Noto Sans JP",sans-serif;padding:16px}
h1{font-size:17px;margin-bottom:12px}
.row{display:flex;gap:24px;align-items:flex-start}
.cap{font-size:13px;font-weight:700;margin-bottom:6px;color:#3f3f46}
.side{background:#fff;border:1px solid #d4d4d8;border-radius:12px;overflow:hidden}
.pc .side{width:880px}.sp .side{width:390px}
.head{padding:12px 16px 0;border-bottom:1px solid #e4e4e7;position:relative}
.frame{background:#fff}
.crumb{font-size:11.5px;color:#8b8b94}
.head h2{font-size:17px;line-height:1.5;margin:2px 30px 4px 0}
.x{position:absolute;right:14px;top:10px;color:#8b8b94;font-size:18px}
.meta{display:flex;flex-wrap:wrap;gap:8px;font-size:12px;color:#52525b;align-items:center}
.kind{background:#eef0ff;color:#4f46e5;border-radius:20px;padding:0 9px;font-weight:700}
.tabs{display:flex;gap:18px;margin-top:8px;font-size:12.5px;color:#8b8b94}
.tabs b{color:#4f46e5;border-bottom:2px solid #4f46e5;padding-bottom:4px}
.body{padding:14px 16px}
.pc .body{display:grid;grid-template-columns:1fr 290px;gap:18px;align-items:start}
.content{min-width:0}
.content>*+*{margin-top:12px}
.ans{background:#f7f7f8;border:1px solid #e4e4e7;border-radius:10px;padding:12px}
.sp .ans{margin-top:16px;margin-bottom:10px}
.ans h4{font-size:12px;color:#52525b;margin-bottom:6px}
.opt{display:flex;gap:8px;background:#fff;border:1px solid #e4e4e7;border-radius:8px;padding:8px;margin-bottom:6px}
.opt.on{border-color:#4f46e5}
.opt i{width:13px;height:13px;border-radius:50%;border:1.5px solid #8b8b94;flex:none;margin-top:5px}
.opt.on i{border:4px solid #4f46e5}
.opt small{display:block;color:#52525b;font-size:11.5px;line-height:1.5}
.tag{font-size:10.5px;background:#eef0ff;color:#4f46e5;border-radius:4px;padding:0 5px;margin-left:5px;white-space:nowrap}
.inp{background:#fff;border:1px solid #e4e4e7;border-radius:8px;padding:6px 8px;color:#8b8b94;font-size:12px;margin-bottom:8px}
.btn{background:#4f46e5;color:#fff;text-align:center;border-radius:8px;padding:7px;font-weight:700}
.h{font-size:12px;color:#8b8b94;font-weight:700;margin-bottom:3px}
.ask{font-size:15px;font-weight:700;border-left:3px solid #4f46e5;padding-left:10px;line-height:1.6}
table{border-collapse:collapse;width:100%;font-size:12px}
td,th{border:1px solid #e4e4e7;padding:4px 7px;text-align:left;vertical-align:top}
th{background:#f7f7f8}td.on{background:#eef0ff}
.ng{color:#dc2626}.ok{color:#16a34a}.mid{color:#b45309}
blockquote{border-left:3px solid #d4d4d8;padding-left:10px;color:#52525b}
blockquote small{display:block;color:#8b8b94}
.note{background:#fdf3e2;border-radius:8px;padding:8px 10px}
.tl div.r{display:grid;grid-template-columns:92px 1fr;gap:6px;font-size:11.5px;align-items:center}
.tl .bar{height:10px;border-radius:5px;background:#4f46e5;opacity:.75}.tl .bar.w{background:#b45309}
.imgs{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11.5px;text-align:center}
.shot{border:1px solid #d4d4d8;border-radius:8px;height:110px;padding:6px;display:grid;gap:4px;margin-bottom:3px}
.shot span{background:#dcdce2;border-radius:3px}
.s1{grid-template-columns:1fr 2fr}.s2{grid-template-rows:1fr 1fr 1fr}
.flow{display:flex;gap:6px;align-items:center;font-size:12px;flex-wrap:wrap}
.flow b{border:1px solid #d4d4d8;border-radius:8px;padding:3px 10px;font-weight:500}
.flow b.hot{border-color:#dc2626;color:#dc2626}
.more{border-top:1px dashed #d4d4d8;padding-top:8px;color:#8b8b94;font-size:11.5px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sp .grid{grid-template-columns:1fr}
.card{border:1px solid #e4e4e7;border-radius:10px;padding:10px}
.card.on{border:2px solid #4f46e5;background:#fbfbff}
.big{font-size:23px;font-weight:700;line-height:1.3}
svg{max-width:100%;height:auto;display:block}
svg text{font:12px "Noto Sans CJK JP",sans-serif;fill:#3f3f46}
.doc h3{font-size:15px;border-bottom:1px solid #e4e4e7;padding-bottom:3px;margin-top:16px}
.doc>h3:first-child{margin-top:0}
.doc ul{padding-left:20px}
.doc>*+*{margin-top:8px}
a{color:#4f46e5}
`;

const p = (h, t) => `<div><div class="h">${h}</div>${t}</div>`;
const table = `<table><tr><th></th><th>120 万円</th><th>108 万円<span class="tag">おすすめ</span></th></tr><tr><th>予算 110 万円</th><td class="ng">× 超える</td><td class="on ok">○ 収まる</td></tr><tr><th>値引き</th><td class="ok">○ なし</td><td class="on mid">△ 10%</td></tr></table>`;
const tl = `<div class="tl"><div class="h">返事が来るまでの見込み（縦は案ごと・締め切りは 12/5）</div><div class="r"><span>120 万円</span><div class="bar w" style="width:90%"></div></div><div class="r"><span>108 万円</span><div class="bar" style="width:42%"></div></div></div>`;
const quote = `<blockquote>金曜までに金額を教えてください。<small>田中さん・11/25　<a>元のメール</a></small></blockquote>`;
const imgs = `<div class="imgs"><div><div class="shot s1"><span></span><span></span></div>A：左に一覧</div><div><div class="shot s2"><span></span><span></span><span></span></div>B：縦に積む<span class="tag">おすすめ</span></div></div>`;
const flow = `<div class="flow"><b>開く</b>→<b>一覧</b>→<b class="hot">詳細（横に切れる）</b>→<b>回答</b></div>`;

const svgPrice = `<svg viewBox="0 0 520 96"><rect x="0" y="16" width="430" height="24" rx="5" fill="#fdecec" stroke="#dc2626"/><text x="10" y="33">120 万円：予算を 10 万円超える</text><rect x="0" y="52" width="372" height="24" rx="5" fill="#eef0ff" stroke="#4f46e5"/><text x="10" y="69">108 万円：予算内に収まる</text><line x1="394" y1="6" x2="394" y2="86" stroke="#18181b" stroke-dasharray="4 3"/><text x="398" y="94">予算 110 万</text></svg>`;
const svgPhone = `<svg viewBox="0 0 340 110"><rect x="4" y="8" width="90" height="94" rx="10" fill="none" stroke="#52525b"/><rect x="12" y="20" width="150" height="20" fill="#fdecec" stroke="#dc2626"/><text x="100" y="58">右の 70px が画面の外</text><text x="100" y="78">ボタンに指が届かない</text></svg>`;

// 案ごと・例ごとの「説明の中身」
const CONTENT = {
  A: [
    [p("決めてほしいこと", `<div class="ask">見積は 120 万円と 108 万円のどちらで出すか。</div>`), p("比べる", table), tl, p("きっかけ", quote), `<div class="note">分かっていないこと：値引きの社内の上限</div>`, p("返事を待つ間に", "両方の金額の見積書を下書きします。")],
    [p("画面のイメージ", imgs), p("今の困りごと", "スマホで詳細が横に切れます。"), flow, p("決めてほしいこと", `<div class="ask">一覧と詳細の並べ方はどちらにするか。</div>`), p("案ごとの違い", `<table><tr><th></th><th>良い点</th><th>危うさ</th></tr><tr><th>A</th><td>一覧が常に見える</td><td>スマホは別画面になる</td></tr><tr><th>B</th><td>どの幅でも同じ</td><td>下まで送る必要</td></tr></table>`)],
  ],
  B: [
    [`<div class="ask">見積はどちらの金額で出すか。</div>`, `<div class="grid"><div class="card"><div class="h">定価</div><div class="big">120 万円</div><span class="ng">予算超え。持ち帰りになりうる</span></div><div class="card on"><div class="h">10% 値引き <span class="tag">おすすめ</span></div><div class="big">108 万円</div><span class="ok">予算内で通りやすい</span></div></div>`, svgPrice, tl, `<div class="grid"><div>${quote}</div><div class="note">分かっていないこと：値引きの社内の上限</div></div>`],
    [svgPhone, `<div class="ask">一覧と詳細の並べ方はどちらにするか。</div>`, `<div class="grid"><div class="card"><div class="shot s1"><span></span><span></span></div><b>A：左に一覧</b><br>一覧が常に見える</div><div class="card on"><div class="shot s2"><span></span><span></span><span></span></div><b>B：縦に積む</b><span class="tag">おすすめ</span><br>どの幅でも同じ</div></div>`, flow],
  ],
  C: [
    [`<div class="doc"><h3>見積の金額を決めたい</h3><p>田中さんから、<b>金曜（11/28）まで</b>に金額がほしいと依頼が来ました（<a>元のメール</a>）。工数は 20 人日で出ています。先方の予算は 110 万円です。</p>${table}<h3>決めてほしいこと</h3><p class="ask">120 万円と 108 万円のどちらで出すか。</p><p>108 万円をすすめます。予算内に収まるためです。</p>${tl}<h3>まだ分からないこと</h3><ul><li>値引きの社内の上限</li></ul></div>`],
    [`<div class="doc">${imgs}<h3>並べ方を選んでください</h3><p class="ask">一覧と詳細の並べ方はどちらにするか。</p><p>今はスマホで詳細が横に切れて、回答のボタンに指が届きません。</p>${flow}<h3>案ごとの違い</h3><ul><li><b>A</b>：一覧が常に見えます。スマホは別画面になります。</li><li><b>B</b>：どの幅でも同じ形です。下まで送る必要があります。</li></ul></div>`],
  ],
};

const EX = [
  { title: "田中さんの見積の金額を決める", cap: "例1：問い → 比較 → 日程 → きっかけ", opts: [["108 万円で出す", "10% 引いて送る", true], ["120 万円で出す", "工数どおりに送る"]] },
  { title: "一覧と詳細の並べ方を決める", cap: "例2：画面イメージ → 困りごと・図 → 問い・違い", opts: [["B：縦に積む", "どの幅でも同じ形", true], ["A：左に一覧", "一覧が常に見える"]] },
];
const CAPS = { B: ["例1：問い → 金額のカード → 図 → 日程 → きっかけ", "例2：困りごとの図 → 問い → 案のカード → 流れ"], C: ["例1：いきさつ → 比較 → 問い → 日程", "例2：画面イメージ → 問い → 困りごと → 違い"] };

const MORE = `<div class="more">ここから下は共通：ほかの仕事との前後・メモ・元の言葉・履歴</div>`;
const panel = (k, i, w) => {
  const e = EX[i];
  return `<div><div class="cap">${CAPS[k]?.[i] ?? e.cap}</div><div class="side"><div class="head"><span class="x">×</span><div class="crumb">仕事 › ${i ? "画面の直し" : "11 月の受注"}</div><h2>${e.title}</h2><div class="meta"><span class="kind">判断する</span><span>期限 11/28</span><span>優先 高</span><span>n${12 + i}</span></div><div class="tabs"><b>情報</b><span>会話 2</span></div></div><div class="body"><div class="content">${CONTENT[k][i].join("")}${w === "pc" ? MORE : ""}</div><div class="ans"><h4>回答</h4>${e.opts.map(([n, d, on]) => `<div class="opt${on ? " on" : ""}"><i></i><div><b>${n}</b>${on ? `<span class="tag">おすすめ</span>` : ""}<small>${d}</small></div></div>`).join("")}<div class="opt"><i></i><div>どれでもない（自由入力）</div></div><div class="inp">補足・別の案</div><div class="btn">この内容で進める</div></div>${w === "sp" ? MORE : ""}</div></div></div>`;
};
const NAME = { A: "案A 型付きブロック", B: "案B 安全な HTML＋部品", C: "案C Markdown＋部品" };
for (const k of "ABC")
  for (const w of ["pc", "sp"])
    writeFileSync(new URL(`./${k}-${w}.html`, import.meta.url), `<!doctype html><html lang="ja"><meta charset="utf-8"><style>${CSS}</style><body class="${w}"><h1>${NAME[k]}（${w === "pc" ? "PC 幅" : "スマホ幅 390px"}）</h1><div class="row">${panel(k, 0, w)}${panel(k, 1, w)}</div></body></html>`);

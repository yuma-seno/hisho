// Issue #608 改訂版（HTML＋部品、下に固定する開閉式の回答欄）の画面イメージ
import { writeFileSync } from "node:fs";

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#e9e9ee;color:#18181b;font:13.5px/1.7 "Noto Sans CJK JP",sans-serif;padding:16px}
.row{display:flex;gap:24px;align-items:flex-start}
.cap{font-size:14px;font-weight:700;margin-bottom:6px}
.side{background:#fff;border:1px solid #d4d4d8;border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
.pc .side{width:880px;height:660px}.sp .side{width:390px;height:740px}
.head{padding:12px 16px 8px;border-bottom:1px solid #e4e4e7;position:relative;flex:none}
.crumb{font-size:11.5px;color:#8b8b94}h2{font-size:17px}
.x{position:absolute;right:14px;top:10px;color:#8b8b94;font-size:18px}
.meta{display:flex;gap:8px;font-size:12px;color:#52525b}.kind{background:#eef0ff;color:#4f46e5;border-radius:20px;padding:0 9px;font-weight:700}
.content{flex:1;min-height:0;overflow:hidden;padding:12px 16px;position:relative}
.content>*+*{margin-top:10px}
.content::after{content:"";position:absolute;right:4px;top:8px;width:5px;height:38%;background:#d4d4d8;border-radius:3px}
.ask{font-size:15.5px;font-weight:700;border-left:3px solid #4f46e5;padding-left:11px}
h3{font-size:14px;border-bottom:1px solid #e4e4e7}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sp .grid{grid-template-columns:1fr}
.card{border:1px solid #e4e4e7;border-radius:10px;padding:8px 10px}.card.on{border:2px solid #4f46e5;background:#fbfbff}
.big{font-size:22px;font-weight:700;line-height:1.35}
.muted{color:#8b8b94;font-size:12px}
.tag{font-size:11px;background:#eef0ff;color:#4f46e5;border-radius:10px;padding:0 7px;white-space:nowrap}
.scroll{overflow:hidden;border:1px solid #e4e4e7;border-radius:8px}
table{border-collapse:collapse;font-size:12px;width:100%}.sp table{width:520px}
td,th{border-right:1px solid #e4e4e7;border-bottom:1px solid #e4e4e7;padding:3px 7px;text-align:left;white-space:nowrap}
th{background:#f7f7f8}.on-col{background:#eef0ff}
.bar{height:6px;background:#d4d4d8;border-radius:3px;margin:2px 0 0}.bar i{display:block;width:62%;height:6px;background:#8b8b94;border-radius:3px}
.hint{font-size:11px;color:#8b8b94;text-align:right}
.flow{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px}
.flow b{border:1px solid #e4e4e7;border-radius:6px;padding:1px 9px;font-weight:500}.flow b.on{border-color:#4f46e5;color:#4f46e5;font-weight:700}
.note{background:#fdf3e2;border-radius:8px;padding:7px 10px}
blockquote{border-left:3px solid #d4d4d8;padding-left:10px;color:#52525b}
.fold{border:1px solid #e4e4e7;border-radius:8px;padding:5px 10px;color:#52525b}
.dock{flex:none;border-top:2px solid #4f46e5;background:#fff;box-shadow:0 -6px 18px rgba(0,0,0,.1);border-radius:14px 14px 0 0}
.bar-h{display:flex;align-items:center;gap:10px;padding:10px 16px}
.bar-h b{font-size:14px}.bar-h span{flex:1;min-width:0;font-size:12px;color:#52525b;line-height:1.4}
.toggle{border:1px solid #4f46e5;border-radius:8px;padding:4px 14px;color:#4f46e5;font-weight:700;white-space:nowrap;font-size:12.5px}
.closed .toggle{background:#4f46e5;color:#fff}
.form{padding:0 16px 12px}
.opts{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.sp .opts{grid-template-columns:1fr;gap:6px}
.opt{border:1px solid #e4e4e7;border-radius:8px;padding:6px 10px;font-size:12.5px}.opt.on{border:2px solid #4f46e5}
.opt small{display:block;color:#52525b;font-size:11.5px}
.send{display:flex;gap:8px;margin-top:8px}.inp{flex:1;border:1px solid #e4e4e7;border-radius:8px;padding:6px 10px;color:#8b8b94;font-size:12px}
.btn{background:#4f46e5;color:#fff;border-radius:8px;padding:6px 14px;font-weight:700;white-space:nowrap}
.sp .send{flex-direction:column}.sp .btn{text-align:center;padding:9px}
`;

const content = (w) => `<div class="ask">見積は 120 万円と 108 万円のどちらで出すか。</div>
<div class="grid"><div class="card"><div class="muted">定価</div><div class="big">120 万円</div>予算を 10 万円超える</div><div class="card on"><div class="muted">10% 値引き <span class="tag">おすすめ</span></div><div class="big">108 万円</div>予算内に収まる</div></div>
<h3>案ごとの違い</h3>
<div><div class="scroll"><table><tr><th>観点</th><th>120 万円</th><th class="on-col">108 万円</th><th>分けて出す</th></tr><tr><th>予算 110 万円</th><td>超える</td><td class="on-col">収まる</td><td>初回は収まる</td></tr><tr><th>利益率</th><td>保てる</td><td class="on-col">10 ポイント下がる</td><td>保てる</td></tr></table></div>${w === "sp" ? `<div class="bar"><i></i></div><div class="hint">表は横に送れます →</div>` : ""}</div>
<h3>いきさつ</h3>
<div class="flow"><b>依頼 11/25</b>→<b>工数の見積 済</b>→<b class="on">金額を決める</b>→<b>送付 11/28</b></div>
<blockquote>金曜までに金額を教えてください。<div class="muted">田中さん・11/25</div></blockquote>
<div class="note">分かっていないこと：値引きの社内の上限</div>
<div class="fold">▸ 工数の内訳を見る</div>`;

const opt = (n, d, on) => `<div class="opt${on ? " on" : ""}">${on ? "●" : "○"} <b>${n}</b>${on ? ` <span class="tag">おすすめ</span>` : ""}<small>${d}</small></div>`;
const dock = (open) =>
  open
    ? `<div class="dock"><div class="bar-h"><b>回答</b><span></span><div class="toggle">閉じる ▼</div></div><div class="form"><div class="opts">${opt("108 万円で出す", "10% 引いて送る", true)}${opt("120 万円で出す", "工数どおりに送る")}${opt("どれでもない", "下の欄に書く")}</div><div class="send"><div class="inp">補足・別の案</div><div class="btn">この内容で進める</div></div></div></div>`
    : `<div class="dock closed"><div class="bar-h"><span><b>回答待ち</b><br>おすすめ：108 万円で出す</span><div class="toggle">回答する ▲</div></div></div>`;

const panel = (w, open) => `<div><div class="cap">${w === "pc" ? "PC 幅" : "スマホ幅"}・回答欄を${open ? "開いた状態" : "閉じた状態（最初の表示）"}</div><div class="side"><div class="head"><span class="x">×</span><div class="crumb">仕事 › 11 月の受注</div><h2>田中さんの見積の金額を決める</h2><div class="meta"><span class="kind">判断する</span><span>期限 11/28</span><span>優先 高</span><span>n12</span></div></div><div class="content">${content(w)}</div>${dock(open)}</div></div>`;

for (const w of ["pc", "sp"])
  writeFileSync(new URL(`./v2-${w}.html`, import.meta.url), `<!doctype html><html lang="ja"><meta charset="utf-8"><style>${CSS}</style><body class="${w}"><div class="row">${panel(w, false)}${panel(w, true)}</div></body></html>`);

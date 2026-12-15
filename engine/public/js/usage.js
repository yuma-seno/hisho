// 使用量：動いている会話の実行体が提供する利用枠（サーバーが 5 分ごとに取る。Claude Code なら /usage と同じ値）と、エージェントごとの使い方。
// 一覧の下（PC は左の列の下 app.js、スマホはエージェントの画面の下 views/agents.js）には主な枠だけを出し、
// 「くわしく」でダイアログ（#usage）を開く。ダイアログは「いま」（全部の枠と、エージェントごと・実行体ごとの割合）と「推移」（枠の線と、エージェント／実行体ごとの積み上げ棒）のタブ。
// ダイアログの中身（usageDetail）は、開いている間だけサーバーに頼む（いつもの一覧には載せない。溜まると重いので）
import { on, send } from "./conn.js";
import { stackBuckets, tokens, weight } from "./usage-stack.js";
import { S, labelOf, onState } from "./state.js";
import { $, ago, dayKey, h, hhmm, icon } from "./util.js";

// 戻る時刻：今日なら時刻だけ、ほかの日は日付だけ（押さえておけば足りる）。全部は title に
const valid = (ts) => ts && !Number.isNaN(new Date(ts).getTime());
const md = (ts) => `${new Date(ts).getMonth() + 1}/${new Date(ts).getDate()}`;
const mdOfKey = (k) => `${Number(k.slice(5, 7))}/${Number(k.slice(8, 10))}`; // YYYY-MM-DD → M/D
const when = (ts) => `${md(ts)} ${hhmm(ts)}`;
const resetShort = (ts) => (dayKey(new Date(ts)) === dayKey(Date.now()) ? hhmm(ts) : md(ts));
const resetFull = (ts) => `${when(ts)} に戻る`;
// 利用枠の割合は整数で届くので、そのまま出す（小数を付けると、細かく取れているように見えるので）
const pct = (p) => (Number.isInteger(p) ? `${p}%` : `${p.toFixed(1)}%`);
// エージェントごとの割合は、こちらで割った値なので小数 1 桁まで出す
const share = (p) => (p <= 0 ? "0.0%" : p < 0.05 ? "<0.1%" : `${p.toFixed(1)}%`);

// 1 行 = 名前・細い棒・%・右（戻る時刻など）
function line(name, p, text, right, tip = "", cls = "") {
  const bar = h("span", { class: "usage-bar" }, h("i"));
  bar.firstChild.style.width = `${Math.min(100, Math.max(p > 0 ? 2 : 0, p))}%`;
  // 名前は狭いと切れるので、title に全部入れる
  return h("div", { class: `lim-row ${cls}`, title: [name, tip].filter(Boolean).join("・") }, h("span", { class: "lim-name", text: name }), bar, h("b", { text }), h("span", { class: "lim-when", text: right }));
}
// 利用枠の行：実行体が渡した window を、その label（無ければ id）で並べる（Claude Code の 5 時間・週間も、ほかの実行体の枠も同じ形）
const winsOf = (u) => (u?.windows ?? []).filter((w) => w.usedPercent != null);
// 一覧の下の小さな箱に出す枠：実行体が main を付けた枠（Claude Code は 5 時間・週間）。付いていなければ先頭の 2 つ
const boxWins = (list) => {
  const m = list.filter((w) => w.main);
  return m.length ? m : list.slice(0, 2);
};
const winRow = (w) => line(w.label ?? w.id, w.usedPercent, pct(w.usedPercent), valid(w.resetsAt) ? resetShort(w.resetsAt) : "", valid(w.resetsAt) ? resetFull(w.resetsAt) : "", w.usedPercent >= 80 ? "hot" : "");
// 取れなかったときは、前の値が残っていても、そう書く（前の値のまま新しく見えないように）
const noteOf = (u, rows) => (!u ? "まだ取れていません（会話が動くと取れます）" : u.error ? `${u.error}${rows.length ? "（前に取った値）" : ""}` : !rows.length ? "利用枠の情報がありません" : "");
const atText = (u) => (valid(u?.at) ? `取得 ${ago(u.at)}` : "");
const note = (text) => h("div", { class: "lim-note", text });

// ---------------- 一覧の下に出す小さな箱 ----------------

export function usageBox() {
  const u = S.usage;
  const wins = boxWins(winsOf(u));
  const n = noteOf(u, wins);
  return h(
    "section",
    { class: "lim" },
    h("div", { class: "lim-h" }, h("span", { text: "使用量" }), atText(u) ? h("span", { class: "lim-at", text: atText(u) }) : null, h("button", { type: "button", class: "lim-open", text: "くわしく", onclick: openUsage })),
    ...wins.map(winRow),
    n ? note(n) : null,
  );
}
// 中身が変わったか見るための鍵（同じなら描き直さない。「取得 n分前」が変わったときも描き直す）
export const usageKey = () => JSON.stringify([S.usage, atText(S.usage)]);

// ---------------- ダイアログ ----------------

const ui = { tab: "now", span: "h24", trend: "24h", by: "agent" }; // 選んだタブ・期間・積み上げの単位（この画面を開いている間だけ覚える）
let D = null; // サーバーから届いた中身（usageDetail）
let timer = null;
let drawn = ""; // 描いた中身の鍵（同じなら描き直さない。指を置いた所の吹き出しを消さないように）
const dlg = () => $("usage");
const ask = () => send({ type: "usageDetail" });

export function openUsage() {
  if (!dlg().open) dlg().showModal();
  ask();
  clearInterval(timer);
  timer = setInterval(ask, 60_000); // 開いている間は 1 分ごとに取り直す（1 時間・24 時間が進むので）
  render();
}
$("usageClose").innerHTML = icon("close");
$("usageClose").onclick = () => dlg().close();
dlg().addEventListener("close", () => {
  clearInterval(timer);
  D = null; // 開き直したときに古い中身を一瞬見せない
  drawn = "";
});
on("usageDetail", (m) => {
  if (!dlg().open) return; // 閉じたあとに届いた返事は捨てる
  D = m;
  render(false);
});
// 利用枠が新しく取れたら、開いていれば取り直す
let lastAt = "";
onState((what) => {
  if (what === "conn" && dlg().open) return S.connected ? ask() : render();
  if (!what?.sessions || S.usage?.at === lastAt) return;
  lastAt = S.usage?.at ?? "";
  if (dlg().open) ask();
});
let resizing = null;
let drawnW = 0;
addEventListener("resize", () => {
  if (!dlg().open) return;
  clearTimeout(resizing);
  // グラフは箱の幅で描くので、幅が変わったら描き直す（スマホは文字を打つと高さだけ変わるので、そのときは描かない）
  resizing = setTimeout(() => $("usageBody").querySelector(".u-body")?.clientWidth !== drawnW && render(), 150);
});
// 今の時刻はサーバーのものを使う（PC とスマホの時計がずれていても、グラフの右端と控えが合うように）
const nowMs = () => (D?.now ? Date.parse(D.now) : Date.now());

// force：選び直したとき・開いたとき（必ず描く）。届いただけのときは、中身が同じなら描かない（届いた時刻は鍵に入れない）
function render(force = true) {
  $("usageAt").textContent = atText(S.usage);
  const key = JSON.stringify([D && { ...D, now: undefined }, S.usage, S.connected, ui]);
  if (!force && key === drawn) return;
  drawn = key;
  const tabs = h("div", { class: "tabs", role: "tablist" }, ...[["now", "いま"], ["trend", "推移"]].map(([k, name]) => h("button", { type: "button", role: "tab", class: ui.tab === k ? "on" : "", "aria-selected": String(ui.tab === k), text: name, onclick: () => ((ui.tab = k), render()) })));
  const old = $("usageBody").querySelector(".u-body");
  const keep = old?.dataset.tab === ui.tab ? old.scrollTop : 0; // 同じタブなら、読んでいた所を保つ
  const body = h("div", { class: "u-body", data: { tab: ui.tab } });
  $("usageBody").replaceChildren(tabs, body);
  drawnW = body.clientWidth;
  body.append(...(ui.tab === "now" ? nowTab() : trendTab(drawnW)).filter(Boolean));
  body.scrollTop = keep;
}

const seg = (opts, cur, set) => h("div", { class: "u-seg" }, ...opts.map(([k, name]) => h("button", { type: "button", class: k === cur ? "on" : "", "aria-pressed": String(k === cur), text: name, onclick: () => (set(k), render()) })));
const sub = (text, right = null) => h("div", { class: "u-h" }, h("span", { text }), right);
const loading = () => note(S.connected ? "読み込み中…" : "つながっていません");
const tok = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(Math.round(n)));
const SPAN_MS = { h1: 3600e3, h24: 86400e3 };

// いま：利用枠（全部の枠）と、エージェントごとの割合（1 時間・24 時間・7 日）
function nowTab() {
  const u = S.usage;
  const wins = winsOf(u);
  // 利用枠を報告しない実行体だけが動いているとき（quotaNote）、「まだ取れていません（会話が動くと取れます）」は嘘になる（取れない）。サーバーの文に差し替える
  const n = wins.length ? noteOf(u, wins) : D?.quotaNote || noteOf(u, wins);
  const out = [sub("利用枠"), ...wins.map(winRow), n ? note(n) : null];
  out.push(sub("エージェントごと", seg([["h1", "1 時間"], ["h24", "24 時間"], ["d7", "7 日"]], ui.span, (k) => (ui.span = k))));
  if (!D) return [...out, loading()];
  const rows = D.rows.filter((r) => weight(r[ui.span]) > 0).sort((a, b) => weight(b[ui.span]) - weight(a[ui.span]));
  const total = rows.reduce((n, r) => n + weight(r[ui.span]), 0);
  if (!total) out.push(note("この間に使ったエージェントはありません"));
  else out.push(...rows.map((r) => line(labelOf(r.agent), (weight(r[ui.span]) / total) * 100, share((weight(r[ui.span]) / total) * 100), (r.runtimes ?? []).join("・"), `${tok(tokens(r[ui.span]))} トークン`, "lim-ag")));
  // 数え始めがこの期間より後なら、そう書く（短い分しか数えていないのに、期間の全部に見えないように）
  const late = ui.span === "d7" ? D.since && D.since > D.days[0]?.d && mdOfKey(D.since) : D.slotsSince && Date.parse(D.slotsSince) > nowMs() - SPAN_MS[ui.span] && when(D.slotsSince);
  // 重みの注記（金額の見積もりか、トークン数か）はサーバーが実行体の申告から作る（画面は決めない）。その実行体に金額が無ければ、今までどおりトークン数で重み付け
  out.push(note(`${late ? `${late} から数えている・` : ""}全体に対する割合（${D.weightNote}。サブエージェントの分は呼んだエージェントに入る）`));
  // 実行体（動かしている CLI のツール）ごとの割合。エージェントをまたいで、どのツールがどれだけ使ったか。期間は上の選びと同じ
  out.push(sub("実行体ごと"));
  const rtRows = (D.runtimeRows ?? []).filter((r) => weight(r[ui.span]) > 0).sort((a, b) => weight(b[ui.span]) - weight(a[ui.span]));
  const rtTotal = rtRows.reduce((n, r) => n + weight(r[ui.span]), 0);
  if (!rtTotal) out.push(note("この間に使った実行体はありません"));
  else out.push(...rtRows.map((r) => line(r.runtime, (weight(r[ui.span]) / rtTotal) * 100, share((weight(r[ui.span]) / rtTotal) * 100), "", `${tok(tokens(r[ui.span]))} トークン`, "lim-ag")));
  return out;
}

// ---------------- 推移 ----------------

const SVG = "http://www.w3.org/2000/svg";
const s = (tag, attrs = {}, text) => {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text != null) e.textContent = text;
  return e;
};
export const GAP = 45 * 60e3; // 利用枠の控えがこれより空いたら、取れていなかったとして線を切る（サーバーは、変わらなくても 30 分ごとに控える）
// 利用枠の線は色を付けず、線の形で分ける（色はエージェントの棒に使うので、同じ色が別のものを指さないように）
// 控え（spend.ts の limits）が持つのは five_hour・seven_day の 2 本だけなので、このグラフは 5 時間・週間の枠だけを描く（Claude Code と Antigravity。
// Antigravity は群ごとの枠のうち一番きついものをその id にしている）。控えは実行体ごとにあるが、サーバーは「いま枠を出している実行体」
// （S.usage.runtime）の系列だけを limits で渡すので、この線は 1 つの実行体の割合をつなぐ（実行体ごとの控えは limitsAll に分けてある）
// その窓を推移の控えに持たない実行体（Codex は控えの rate_limits から読むが、30 日の窓だけのプランでは
// five_hour・seven_day に当たらない）だけが動いているときは、控えが無いので「まだ控えがありません」ではなく、その理由（quotaNote）を出す
const SERIES = [["f", "5 時間", ""], ["w", "週間", "5 4"]];
const OTHER = "var(--c-other)";
const COLORS = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)"];
const H = 150, T = 10, B = 20; // グラフの高さ・上下の余白（幅は箱に合わせる。文字の大きさが PC とスマホで変わらないように）

function trendTab(width) {
  const W = Math.max(260, Math.floor(width) || 320);
  const out = [h("div", { class: "u-right" }, seg([["24h", "24 時間"], ["7d", "7 日"]], ui.trend, (k) => (ui.trend = k)))];
  if (!D) return [...out, loading()];
  out.push(sub("利用枠"), limitsChart(W));
  const who = ui.by === "runtime" ? "実行体" : "エージェント";
  // 積み上げの単位：エージェント（誰が使ったか）か、実行体（どのツールが使ったか）。選び直すと、見出しの文も入れ替わる
  const unit = seg([["agent", "エージェント"], ["runtime", "実行体"]], ui.by, (k) => (ui.by = k));
  out.push(sub(ui.trend === "24h" ? `${who}ごと（1 時間ごと）` : `${who}ごと（1 日ごと）`, unit), ...agentsChart(W));
  return out;
}

// 吹き出し（指を置いた所の値）。グラフの箱の中に置き、はみ出さないように左右を寄せる
function tipAt(box, x, lines) {
  let tip = box.querySelector(".u-tip");
  if (!tip) box.append((tip = h("div", { class: "u-tip" })));
  tip.replaceChildren(...lines.map((l, i) => h("div", { class: i ? "" : "u-tip-h", text: l })));
  tip.hidden = false;
  tip.style.left = `${Math.max(0, Math.min(box.clientWidth - tip.offsetWidth, x - tip.offsetWidth / 2))}px`;
}
// SVG の要素には offsetLeft がないので、箱からの左の位置は枠で測る
const leftIn = (el, box) => el.getBoundingClientRect().left - box.getBoundingClientRect().left;
const hideTip = (box) => box.querySelector(".u-tip")?.setAttribute("hidden", "");

// 時刻の目盛り：24 時間は 6 時間ごと（0・6・12・18 時）、7 日は日ごと（0 時）
function ticks(t0, t1) {
  const out = [];
  const d = new Date(t0);
  d.setMinutes(0, 0, 0);
  if (ui.trend === "24h") for (d.setHours(Math.ceil(d.getHours() / 6) * 6); d.getTime() <= t1; d.setHours(d.getHours() + 6)) d.getTime() >= t0 && out.push([d.getTime(), `${d.getHours()}時`]);
  else for (d.setHours(24); d.getTime() <= t1; d.setDate(d.getDate() + 1)) out.push([d.getTime(), md(d)]);
  return out;
}

// 利用枠の控え（古い順）を、線の区切りに直す：各点の値は、次の点まで（空きが GAP を超えるなら GAP まで）続く
export function segments(limits, key, t0, t1) {
  const pts = limits.map((l) => ({ t: Date.parse(l.at), v: l[key] })).filter((p) => Number.isFinite(p.t));
  const out = []; // [{ from, to, v, joined }]（joined：前の区切りと切れ目なくつながる）
  pts.forEach((p, i) => {
    const next = pts[i + 1]?.t ?? t1;
    const to = Math.min(next, p.t + GAP, t1);
    if (p.v == null || to <= Math.max(p.t, t0)) return; // 長さのないもの（時計のずれで今より後の控えなど）は描かない
    const prev = out.at(-1);
    out.push({ from: Math.max(p.t, t0), to, v: p.v, joined: !!prev && prev.to === p.t && p.t >= t0 });
  });
  return out;
}

// 利用枠の線（five_hour・seven_day の控え。0〜100% の 1 本の軸）。値が変わった所で段になる。控えが空いた所は線を切る
function limitsChart(W) {
  const t1 = nowMs();
  const t0 = t1 - (ui.trend === "24h" ? 86400e3 : 7 * 86400e3);
  const L = 34, R = 78, pw = W - L - R, ph = H - T - B;
  const x = (t) => L + (pw * (t - t0)) / (t1 - t0);
  const y = (v) => T + ph * (1 - Math.min(100, Math.max(0, v)) / 100);
  const segs = Object.fromEntries(SERIES.map(([key]) => [key, segments(D.limits, key, t0, t1)]));
  // 控えは 5 時間・週間の枠を持つ実行体の分だけ溜まる。持たない実行体しか動いていないときは、溜まらない理由をサーバーの文で出す
  if (!SERIES.some(([key]) => segs[key].length)) return note(D?.quotaNote || "まだ控えがありません（起動し直したあとから溜まります）");
  const svg = s("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, class: "u-svg", role: "img", "aria-label": "利用枠の推移" });
  for (const g of [0, 50, 100]) {
    svg.append(s("line", { x1: L, x2: L + pw, y1: y(g), y2: y(g), class: "u-grid" }));
    svg.append(s("text", { x: L - 6, y: y(g) + 4, "text-anchor": "end", class: "u-ax" }, `${g}%`));
  }
  for (const [t, label] of ticks(t0, t1)) svg.append(s("text", { x: x(t), y: H - 5, "text-anchor": "middle", class: "u-ax" }, label));
  const labels = [];
  for (const [key, name, dash] of SERIES) {
    let d = "";
    for (const g of segs[key]) {
      d += g.joined ? `L${x(g.from).toFixed(1)},${y(g.v).toFixed(1)}` : `M${x(g.from).toFixed(1)},${y(g.v).toFixed(1)}`;
      d += `L${x(g.to).toFixed(1)},${y(g.v).toFixed(1)}`;
    }
    if (d) svg.append(s("path", { d, class: "u-line", ...(dash && { "stroke-dasharray": dash }) }));
    const last = segs[key].at(-1);
    if (last && last.to === t1) labels.push({ v: last.v, name }); // 今も続いている線だけ、右端に名前と今の値
  }
  labels.sort((a, b) => a.v - b.v);
  let lastY = Infinity;
  for (const l of labels) {
    const ly = Math.min(y(l.v) + 4, lastY - 13); // 重なるときは上にずらす
    lastY = ly;
    svg.append(s("circle", { cx: L + pw, cy: y(l.v), r: 3.5, class: "u-dot" }));
    svg.append(s("text", { x: L + pw + 8, y: ly, class: "u-lab" }, `${l.name} ${pct(l.v)}`));
  }
  const cross = s("line", { y1: T, y2: T + ph, class: "u-cross", visibility: "hidden" });
  svg.append(cross);
  const box = h("div", { class: "u-chart" }, h("div", { class: "u-leg" }, ...SERIES.map(([, name, dash]) => h("span", {}, h("i", { class: dash ? "u-leg-line dashed" : "u-leg-line" }), name))), svg);
  const valueAt = (key, t) => segs[key].find((g) => g.from <= t && t <= g.to)?.v;
  const off = () => (cross.setAttribute("visibility", "hidden"), hideTip(box));
  // 指を置いた所（PC はマウス、スマホは触れた所）の時刻と値
  const move = (e) => {
    const sx = e.clientX - svg.getBoundingClientRect().left;
    if (sx < L || sx > L + pw) return off();
    const t = t0 + ((sx - L) / pw) * (t1 - t0);
    cross.setAttribute("x1", sx), cross.setAttribute("x2", sx), cross.setAttribute("visibility", "visible");
    tipAt(box, sx + leftIn(svg, box), [ui.trend === "24h" ? hhmm(t) : when(t), ...SERIES.map(([key, name]) => `${name} ${valueAt(key, t) == null ? "—" : pct(valueAt(key, t))}`)]);
  };
  svg.addEventListener("pointermove", move);
  svg.addEventListener("pointerdown", move);
  svg.addEventListener("pointerleave", (e) => e.pointerType !== "touch" && off()); // 指を離しても、読めるように吹き出しは残す
  return box;
}

function agentsChart(W) {
  const by = ui.by === "runtime" ? "runtime" : "agent";
  const who = by === "runtime" ? "実行体" : "エージェント";
  // 実行体は id をそのまま出す（設定の画面と同じ呼び方。名前を付けるのはサーバーの仕事）
  const nameOf = (a) => (by === "runtime" ? a : labelOf(a));
  const { top, buckets } = stackBuckets(D, ui.trend, by);
  const colorOf = (a) => COLORS[top.indexOf(a)] ?? OTHER;
  const all = buckets.reduce((n, b) => n + b.total, 0);
  if (!all) return [note(`この間に使った${who}はありません`)];
  const hasOther = buckets.some((b) => b.parts.at(-1)[1] > 0);
  const legend = h("div", { class: "u-leg" }, ...top.map((a) => h("span", {}, h("i", { style: `background:${colorOf(a)}` }), nameOf(a))), hasOther ? h("span", {}, h("i", { style: `background:${OTHER}` }), "ほか") : null);
  const L = 4, R = 4, pw = W - L - R, ph = H - T - B;
  const n = buckets.length;
  const slot = pw / n;
  const bw = Math.max(3, slot - (n > 12 ? 3 : Math.min(24, slot * 0.4)));
  const max = Math.max(...buckets.map((b) => b.total));
  const svg = s("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, class: "u-svg", role: "img", "aria-label": `${who}ごとの推移` });
  svg.append(s("line", { x1: L, x2: L + pw, y1: T + ph, y2: T + ph, class: "u-grid" }));
  const box = h("div", { class: "u-chart" });
  const last = ui.trend === "24h" ? "今" : "今日";
  buckets.forEach((b, i) => {
    const bx = L + i * slot + (slot - bw) / 2;
    let base = T + ph;
    for (const [a, v] of b.parts) {
      const hh = (v / max) * ph;
      if (hh < 0.5) continue;
      // 段の間に 2px の隙間（同じような色が続いても分かれて見えるように）
      svg.append(s("rect", { x: bx, y: base - hh, width: bw, height: Math.max(0.5, hh - 2), rx: 1.5, fill: a ? colorOf(a) : OTHER }));
      base -= hh;
    }
    // 目盛り：24 時間は 6 本に 1 本（最後は「今」）、7 日は全部
    if (ui.trend === "7d" || (i % 6 === 2 && i < n - 3) || i === n - 1) svg.append(s("text", { x: bx + bw / 2, y: H - 5, "text-anchor": "middle", class: "u-ax" }, i === n - 1 ? last : b.label));
  });
  // 指を置いた所の 1 本（棒の幅でなく、1 本ぶんの幅のどこでも。スマホで指を滑らせても追う）
  const show = (e) => {
    const i = Math.floor((e.clientX - svg.getBoundingClientRect().left - L) / slot);
    const b = buckets[i];
    if (!b) return hideTip(box);
    const lines = b.total ? b.parts.filter(([, v]) => v > 0).sort((p, q) => q[1] - p[1]).map(([a, v]) => `${a ? nameOf(a) : "ほか"} ${share((v / b.total) * 100)}`) : ["使っていない"];
    tipAt(box, L + i * slot + slot / 2 + leftIn(svg, box), [`${b.label}${i === n - 1 ? `（${last}）` : ""}・期間の ${share((b.total / all) * 100)}`, ...lines]);
  };
  svg.addEventListener("pointermove", show);
  svg.addEventListener("pointerdown", show);
  svg.addEventListener("pointerleave", (e) => e.pointerType !== "touch" && hideTip(box));
  box.append(svg);
  const late = ui.trend === "24h" ? D.slotsSince && Date.parse(D.slotsSince) > nowMs() - 86400e3 && when(D.slotsSince) : D.since && D.since > D.days[0]?.d && mdOfKey(D.since);
  return [legend, box, late ? note(`${late} から数えている（それより前は空）`) : null];
}

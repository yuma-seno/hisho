"""図案 f：比較の別の候補（積み上げ棒を並べる・線を重ねる）。

使い方: python3 mk3.py   → engine/public/js/usage.js を HEAD から作り直す
"""
import pathlib, subprocess

head = subprocess.run(["git", "show", "HEAD:engine/public/js/usage.js"], capture_output=True, text=True, check=True).stdout
p = pathlib.Path("engine/public/js/usage.js")

MOCK = '''
// ---- 図案のための見本（?mock のときだけ。実物はサーバーから届く）----
const MOCK = new URLSearchParams(location.search).has("mock");
const HRS = (h) => new Date(Date.now() + h * 3600e3).toISOString();
const MOCK_USAGE = {
  at: new Date(Date.now() - 90e3).toISOString(),
  windows: [
    { id: "five_hour", label: "5 時間", usedPercent: 77.5, resetsAt: HRS(1.3), main: true },
    { id: "seven_day", label: "週間", usedPercent: 35.6, resetsAt: HRS(74), main: true },
    { id: "seven_day_opus", label: "週間（Opus）", usedPercent: 12.3, resetsAt: HRS(74) },
  ],
};
'''

UI_OLD = 'const ui = { tab: "now", span: "h24", trend: "24h", by: "agent" }; // 選んだタブ・期間・積み上げの単位（この画面を開いている間だけ覚える）'
TABS_OLD = '''  const tabs = h("div", { class: "tabs", role: "tablist" }, ...[["now", "いま"], ["trend", "推移"]].map(([k, name]) => h("button", { type: "button", role: "tab", class: ui.tab === k ? "on" : "", "aria-selected": String(ui.tab === k), text: name, onclick: () => ((ui.tab = k), render()) })));'''

def rep(s, old, new):
    assert s.count(old) == 1, "anchor not unique: " + old[:80]
    return s.replace(old, new)

s = rep(head, UI_OLD, UI_OLD + MOCK)
s = s.replace("atText(S.usage)", "atText(MOCK ? MOCK_USAGE : S.usage)")
s = s.replace("  const u = S.usage;\n  const wins = winsOf(u);", "  const u = MOCK ? MOCK_USAGE : S.usage;\n  const wins = winsOf(u);")

s = rep(s, TABS_OLD, TABS_OLD.replace('[["now", "いま"], ["trend", "推移"]]', '[["now", "いま"], ["cmp", "比べる"], ["trend", "推移"]]'))
s = rep(
    s,
    'body.append(...(ui.tab === "now" ? nowTab() : trendTab(drawnW)).filter(Boolean));',
    'body.append(...(ui.tab === "now" ? nowTab() : ui.tab === "cmp" ? cmpTab() : trendTab(drawnW)).filter(Boolean));',
)
s = rep(s, "const SPAN_MS = { h1: 3600e3, h24: 86400e3 };", '''const SPAN_MS = { h1: 3600e3, h24: 86400e3 };
// 実行体の色（推移の積み上げ棒と同じ並び）
const rtColor = (rt) => COLORS[(D?.runtimeRows ?? []).findIndex((r) => r.runtime === rt)] ?? OTHER;
// 見本：実行体ごとの 1 時間・24 時間・7 日の合計（実物は runtimeRows にある）
const CMP_ROWS = [
  ["秘書", { "claude-code": [3200, 12100, 27400], antigravity: [0, 7400, 19300] }],
  ["調査", { antigravity: [900, 32800, 41900] }],
  ["実装", { codex: [260, 10900, 13300] }],
  ["運用", { antigravity: [120, 3000, 4300] }],
];
const SPANS = ["h1", "h24", "d7"];
const SPAN_NAME = { h1: "1 時間", h24: "24 時間", d7: "7 日" };
const tokAt = (rt, k) => { const c = CMP_ROWS.find(([, m]) => Object.keys(m).includes(rt)); return c ? c[1][rt][SPANS.indexOf(k)] : 0; };''')

cmp_tab = '''// 比べる：候補 2 つ。上は実行体ごとの積み上げ棒を並べる（1 時間・24 時間・7 日の 3 本）。下は推移の線を実行体ごとに重ねる
function cmpTab() {
  const out = [sub("比べ方の候補（上：積み上げ棒を並べる・下：線を重ねる）")];
  if (!D) return [...out, loading()];
  const rts = (D.runtimeRows ?? []).filter((r) => SPANS.some((k) => weight(r[k]) > 0));
  if (!rts.length) return [...out, note("この間に使った実行体はありません")];
  const legend = h("div", { class: "u-leg" }, ...rts.map((r) => h("span", {}, h("i", { style: `background:${rtColor(r.runtime)}` }), r.runtime)));
  // 候補 A：期間ごとに、実行体の分を積んだ棒を並べる（幅は、その期間の全体に占める各実行体の割合）
  const totalOf = (k) => rts.reduce((n, r) => n + tokAt(r.runtime, k), 0);
  const barRow = (k) => {
    const bar = h("span", { class: "usage-bar u-stack" });
    for (const r of rts) {
      const i = h("i");
      i.style.width = `${Math.max(tokAt(r.runtime, k) > 0 ? 1 : 0, (tokAt(r.runtime, k) / totalOf(k)) * 100)}%`;
      i.style.background = rtColor(r.runtime);
      bar.append(i);
    }
    return h("div", { class: "lim-row" }, h("span", { class: "lim-name", text: SPAN_NAME[k] }), bar, h("span", { class: "lim-when", text: `${tok(totalOf(k))}` }));
  };
  out.push(sub("積み上げ棒を並べる"), legend, ...SPANS.map(barRow));
  // 候補 C：推移の線を実行体ごとに重ねる（24 時間の 1 時間ごと。hours[].byRuntime が鍵）
  const H2 = 130;
  const max = Math.max(...D.hours.map((b) => Object.values(b.byRuntime ?? {}).reduce((n, v) => n + v, 0)), 1);
  const W2 = Math.max(260, Math.floor(drawnW) || 320);
  const svg = s("svg", { width: W2, height: H2, viewBox: `0 0 ${W2} ${H2}`, class: "u-svg", role: "img", "aria-label": "実行体ごとの推移（重ねた線）" });
  const L2 = 4, pw2 = W2 - L2 - 4;
  for (const r of rts) {
    const pts = D.hours.map((b, i) => `${L2 + (i / (D.hours.length - 1)) * pw2},${H2 - 16 - ((b.byRuntime?.[r.runtime] ?? 0) / max) * (H2 - 30)}`);
    svg.append(s("polyline", { points: pts.join(" "), fill: "none", stroke: rtColor(r.runtime), "stroke-width": 1.5 }));
  }
  const box = h("div", { class: "u-chart" }, svg);
  out.push(sub("線を重ねる", legend), box);
  out.push(note("24 時間の 1 時間ごと・トークン数（実行体をまたいだ合計）"));
  return out;
}

'''
k = s.index("// ---------------- 推移 ----------------")
s = s[:k] + cmp_tab + s[k:]

p.write_text(s)
print("f ok")

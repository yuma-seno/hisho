"""図案（第 2 ラウンド）：プルダウンでの絞り込み（d）と、実行体の比較（e）。

使い方: python3 mk2.py d|e|base   → engine/public/js/usage.js を HEAD から作り直す
"""
import pathlib, subprocess, sys

variant = sys.argv[1]
head = subprocess.run(["git", "show", "HEAD:engine/public/js/usage.js"], capture_output=True, text=True, check=True).stdout
p = pathlib.Path("engine/public/js/usage.js")

MOCK = '''
// ---- 図案のための見本（?mock のときだけ。実物はサーバーから届く）----
const MOCK = new URLSearchParams(location.search).has("mock");
const HRS = (h) => new Date(Date.now() + h * 3600e3).toISOString();
const NOTE_AG = "トークン数の割合（サブエージェントの分は呼んだエージェントに入る）";
const NOTE_RT = "トークン数の割合（エージェントをまたいだ合計）";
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

SPAN_SEG = '''seg([["h1", "1 時間"], ["h24", "24 時間"], ["d7", "7 日"]], ui.span, (k) => ((ui.span = k), render()))'''

LATE = '''  const late = ui.span === "d7" ? D.since && D.since > D.days[0]?.d && mdOfKey(D.since) : D.slotsSince && Date.parse(D.slotsSince) > nowMs() - SPAN_MS[ui.span] && when(D.slotsSince);'''

WEIGHT_NOTE = '''  out.push(note(`${late ? `${late} から数えている・` : ""}全体に対する割合（${D.weightNote}。サブエージェントの分は呼んだエージェントに入る）`));'''

def rep(s, old, new):
    assert s.count(old) == 1, "anchor not unique: " + old[:80]
    return s.replace(old, new)

def replace_fn(s, name, end_marker, body):
    i = s.index(f"function {name}(")
    j = s.index(end_marker, i)
    return s[:i] + body + s[j:]

# ---------------- base ----------------
if variant == "base":
    s0 = rep(head, UI_OLD, UI_OLD + MOCK).replace("atText(S.usage)", "atText(MOCK ? MOCK_USAGE : S.usage)")
    s0 = s0.replace("  const u = S.usage;\n  const wins = winsOf(u);", "  const u = MOCK ? MOCK_USAGE : S.usage;\n  const wins = winsOf(u);")
    p.write_text(s0)
    print("base: ok")
    sys.exit()

s = head
s = rep(s, UI_OLD, UI_OLD + MOCK)
s = s.replace("atText(S.usage)", "atText(MOCK ? MOCK_USAGE : S.usage)")
s = s.replace("  const u = S.usage;\n  const wins = winsOf(u);", "  const u = MOCK ? MOCK_USAGE : S.usage;\n  const wins = winsOf(u);")

# プルダウン（実行体を選ぶ。「すべて」で絞りなし）
RT_SELECT = '''(ONE || rtOpts().length > 2 ? h("select", { class: "u-rt", "aria-label": "実行体で絞り込む", onchange: (e) => ((ui.rt = e.target.value), render()) }, ...rtOpts().map(([k, name]) => h("option", { value: k, selected: ui.rt === k, text: name }))) : null)'''

def apply_common(s):
    """d・e の共通：ui.rt、実行体の選択肢、絞り込みの鍵。"""
    s = rep(s, UI_OLD, 'const ui = { tab: "now", span: "h24", trend: "24h", by: "agent", rt: "all" }; // 選んだタブ・期間・積み上げの単位・絞り込む実行体（この画面を開いている間だけ覚える）')
    # 実行体の選択肢（動いているもの＋「すべて」）と、絞り込みの鍵。名前は id のまま（既存の規約）
    s = rep(s, "const SPAN_MS = { h1: 3600e3, h24: 86400e3 };", '''const SPAN_MS = { h1: 3600e3, h24: 86400e3 };
// 絞り込みの対象：この間に使った実行体。名前は id のまま（設定の画面と同じ呼び方）
const rtOpts = () => [["all", "すべて"], ...(D?.runtimeRows ?? []).map((r) => [r.runtime, r.runtime])];
// 絞り込む実行体に使われた分だけを残す。days・hours の byRuntime が鍵（runtimeRows は合計だけなので、推移には使えない）
const keepRt = (obj) => (ui.rt === "all" ? obj : ui.rt in obj ? { [ui.rt]: obj[ui.rt] } : {});
const keepRtRow = (r) => ui.rt === "all" || r.runtime === ui.rt;''')
    # ?one：実行体が 1 つしか無いときの見え方を撮るための見本（usageDetail が届いたら、実行体を claude-code に絞る）
    s = rep(
        s,
        'on("usageDetail", (m) => {\n  if (!dlg().open) return; // 閉じたあとに届いた返事は捨てる\n  D = m;',
        'const ONE = new URLSearchParams(location.search).has("one"); // 実行体が 1 つしか無いときの見え方を撮るための見本\non("usageDetail", (m) => {\n  if (!dlg().open) return; // 閉じたあとに届いた返事は捨てる\n  if (ONE) m = { ...m, runtimeRows: (m.runtimeRows ?? []).filter((r) => r.runtime === "claude-code"), rows: m.rows.map((r) => ({ ...r, runtimes: ["claude-code"] })), hours: m.hours.map((b) => ({ ...b, byRuntime: { "claude-code": b.byRuntime["claude-code"] ?? 0 } })), days: m.days.map((b) => ({ ...b, byRuntime: { "claude-code": b.byRuntime["claude-code"] ?? 0 } })) };\n  D = m;',
    )
    # 実行体が 1 つしか無いとき（選択肢が「すべて」と 1 つ）は、絞り込む意味が無いのでプルダウンを出さない
    s = rep(s, "const rtOpts = () => [[\"all\", \"すべて\"], ...(D?.runtimeRows ?? []).map((r) => [r.runtime, r.runtime])];",
            "const rtOpts = () => [[\"all\", \"すべて\"], ...(D?.runtimeRows ?? []).map((r) => [r.runtime, r.runtime])];\n// 実行体が 1 つしか無いとき（選択肢が「すべて」と 1 つ）は、絞り込む意味が無いのでプルダウンを出さない")
    # 絞り込む実行体に使われた分だけを残す。days・hours の byRuntime が鍵（runtimeRows は合計だけなので、推移には使えない）
    s = rep(s, "const keepRt = (obj) => (ui.rt === \"all\" ? obj : ui.rt in obj ? { [ui.rt]: obj[ui.rt] } : {});",
            "const keepRt = (obj) => (ui.rt === \"all\" ? obj : ui.rt in obj ? { [ui.rt]: obj[ui.rt] } : {});")
    return s

def filtered_rows_block(s):
    """エージェントごとの行を、絞り込んだ実行体の分に差し替える（見本の配分）。"""
    return '''  const rows = (D.rows ?? []).map((r) => {
    // 見本：そのエージェントが使った実行体の配分（実物はエージェント×実行体の控えから出す）
    const split = MOCK ? MOCK_SPLIT[r.agent] : { [r.runtimes?.[0] ?? ""]: 1 };
    const w = ui.rt === "all" ? weight(r[ui.span]) : weight(r[ui.span]) * (split[ui.rt] ?? 0);
    return { ...r, w };
  }).filter((r) => r.w > 0).sort((a, b) => b.w - a.w);
  const total = rows.reduce((n, r) => n + r.w, 0);
  if (!total) out.push(note("この間に使ったエージェントはありません"));
  else out.push(...rows.map((r) => line(labelOf(r.agent), (r.w / total) * 100, share((r.w / total) * 100), ui.rt === "all" ? (r.runtimes ?? []).join("・") : "", `${tok(r.w)} トークン`, "lim-ag")));
'''

if variant == "d":
    s = apply_common(s)
    # プルダウンを「いま」の見出しの右に置く
    s = rep(
        s,
        '  out.push(sub("エージェントごと", seg([["h1", "1 時間"], ["h24", "24 時間"], ["d7", "7 日"]], ui.span, (k) => (ui.span = k))));',
        '  out.push(sub("エージェントごと", h("div", { class: "u-right" }, ' + SPAN_SEG + ", " + RT_SELECT + ")));",
    )
    # 積み上げ棒の見本の配分（実物はエージェント×実行体の控えから出す。ここでは見本の値）
    s = rep(s, "const SPAN_MS = { h1: 3600e3, h24: 86400e3 };", '''const SPAN_MS = { h1: 3600e3, h24: 86400e3 };
// 図案のための見本：エージェントが 2 つの実行体を使った分（実物はサーバーに足す）
const MOCK_SPLIT = { 秘書: { "claude-code": 0.62, antigravity: 0.38 }, 調査: { antigravity: 1 }, 実装: { codex: 1 }, 運用: { antigravity: 1 } };''')
    # 「いま」の行を絞り込みに差し替える
    i = s.index("  const rows = D.rows.filter(")
    j = s.index("  // 数え始めがこの期間より後なら", i)
    s = s[:i] + filtered_rows_block(s) + s[j:]
    # 実行体ごとの節も絞る（絞った実行体が 1 つしか無いときは、その実行体だけの行になる）
    s = s.replace("const rtRows = (D.runtimeRows ?? []).filter((r) => weight(r[ui.span]) > 0)", "const rtRows = (D.runtimeRows ?? []).filter(keepRtRow).filter((r) => weight(r[ui.span]) > 0)")
    # 推移：積み上げの単位が実行体のときは、選んだ実行体の分だけを残す
    s = rep(s, "const { top, buckets } = stackBuckets(D, ui.trend, by);", '''const { top, buckets } = stackBuckets(
    ui.rt === "all" ? D : { ...D, hours: D.hours.map((b) => ({ ...b, by: keepRt(b.by), byRuntime: keepRt(b.byRuntime) })), days: D.days.map((b) => ({ ...b, by: keepRt(b.by), byRuntime: keepRt(b.byRuntime) })) },
    ui.trend, by);''')
    # 積み上げの単位がエージェントのときも、絞り込む（byRuntime を by に差し替える）
    s = rep(s, "const { top, buckets } = stackBuckets(\n    ui.rt === \"all\" ? D : { ...D, hours: D.hours.map((b) => ({ ...b, by: keepRt(b.by), byRuntime: keepRt(b.byRuntime) })), days: D.days.map((b) => ({ ...b, by: keepRt(b.by), byRuntime: keepRt(b.byRuntime) })) },\n    ui.trend, by);",
            '''const drawD = ui.rt === "all" ? D : { ...D, hours: D.hours.map((b) => ({ ...b, by: keepRt(ui.by === "runtime" ? b.byRuntime : b.by), byRuntime: keepRt(b.byRuntime), by: keepRt(ui.by === "runtime" ? b.byRuntime : b.by) })), days: D.days.map((b) => ({ ...b, by: keepRt(ui.by === "runtime" ? b.byRuntime : b.by), byRuntime: keepRt(b.byRuntime) })) };
  const { top, buckets } = stackBuckets(drawD, ui.trend, by);''')
    # 推移の見出しにプルダウンを足す（積み上げの単位の隣）
    s = rep(
        s,
        'const unit = seg([["agent", "エージェント"], ["runtime", "実行体"]], ui.by, (k) => (ui.by = k));',
        'const unit = h("div", { class: "u-right" }, seg([["agent", "エージェント"], ["runtime", "実行体"]], ui.by, (k) => (ui.by = k)), ' + RT_SELECT + ");",
    )
    # 推移の見出しの文に、絞り込んでいる実行体を出す
    s = rep(
        s,
        'out.push(sub(ui.trend === "24h" ? `${who}ごと（1 時間ごと）` : `${who}ごと（1 日ごと）`, unit), ...agentsChart(W));',
        'out.push(sub(`${ui.rt === "all" ? who : who + "・" + ui.rt}ごと（${ui.trend === "24h" ? "1 時間ごと" : "1 日ごと"}）`, unit), ...agentsChart(W));',
    )

# ---------------- E：比較（実行体ごとに 1 列の表を並べる）----------------
if variant == "e":
    s = apply_common(s)
    # タブに「比べる」を足す
    s = rep(s, TABS_OLD, TABS_OLD.replace('[["now", "いま"], ["trend", "推移"]]', '[["now", "いま"], ["cmp", "比べる"], ["trend", "推移"]]'))
    s = rep(
        s,
        'body.append(...(ui.tab === "now" ? nowTab() : trendTab(drawnW)).filter(Boolean));',
        'body.append(...(ui.tab === "now" ? nowTab() : ui.tab === "cmp" ? cmpTab() : trendTab(drawnW)).filter(Boolean));',
    )
    s = rep(s, "const SPAN_MS = { h1: 3600e3, h24: 86400e3 };", '''const SPAN_MS = { h1: 3600e3, h24: 86400e3 };
// 実行体の色（推移の積み上げ棒と同じ並び）
const rtColor = (rt) => COLORS[(D?.runtimeRows ?? []).findIndex((r) => r.runtime === rt)] ?? OTHER;
const SPANS = ["h1", "h24", "d7"];
const SPAN_NAME = { h1: "1 時間", h24: "24 時間", d7: "7 日" };
const CMP_ROWS = [
  ["秘書", { "claude-code": [3200, 12100, 27400], antigravity: [0, 7400, 19300] }],
  ["調査", { antigravity: [900, 32800, 41900] }],
  ["実装", { codex: [260, 10900, 13300] }],
  ["運用", { antigravity: [120, 3000, 4300] }],
];''')
    cmp_tab = '''// 比べる：実行体ごとに 1 列。期間の合計と、全体に占める割合を並べる（見本の値。実物は runtimeRows に 1 時間・24 時間・7 日がすでにある）
function cmpTab() {
  const out = [sub("実行体を並べて比べる（トークン数。割合は、その期間の全体に占める分）")];
  if (!D) return [...out, loading()];
  const rts = (D.runtimeRows ?? []).filter((r) => SPANS.some((k) => weight(r[k]) > 0));
  if (!rts.length) return [...out, note("この間に使った実行体はありません")];
  const tokAt = (rt, k) => { const c = CMP_ROWS.find(([a, m]) => Object.keys(m).includes(rt)); return c ? c[1][rt][SPANS.indexOf(k)] : 0; };
  // 列の見出し：実行体の名前（id のまま）と、その実行体の色
  const cols = rts.map((r) => h("div", { class: "u-cmp-col" },
    h("div", { class: "u-cmp-name" }, h("i", { style: `background:${rtColor(r.runtime)}` }), r.runtime),
    ...SPANS.map((k) => {
      const all = rts.reduce((n, x) => n + tokAt(x.runtime, k), 0);
      const p = all ? (tokAt(r.runtime, k) / all) * 100 : 0;
      return h("div", { class: "u-cmp-cell" }, h("b", { text: `${tok(tokAt(r.runtime, k))}` }), h("span", { class: "u-cmp-share", text: share(p) }));
    }),
  ));
  out.push(h("div", { class: "u-cmp" },
    h("div", { class: "u-cmp-col u-cmp-head" }, h("div", { class: "u-cmp-name", text: "" }), ...SPANS.map((k) => h("div", { class: "u-cmp-cell u-cmp-cellh", text: SPAN_NAME[k] }))),
    ...cols,
  ));
  // 割合は、その期間の全体に占める分。棒も付けて比べやすく
  return out;
}

'''
    k = s.index("// ---------------- 推移 ----------------")
    s = s[:k] + cmp_tab + s[k:]

p.write_text(s)
print(variant, "ok")

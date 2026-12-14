"""図案のための usage.js の作り分け（スクラッチ。コミットしない）。

使い方: python3 mk.py a|b|c|base   → engine/public/js/usage.js を HEAD から作り直す
"""
import pathlib, subprocess, sys, re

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


def rep(s, old, new):
    assert s.count(old) == 1, "anchor not unique: " + old[:80]
    return s.replace(old, new)


def slice_fn(s, name, end_marker):
    """name の関数の本文をまるごと差し替える（開始から end_marker の手前まで）"""
    i = s.index(f"function {name}(")
    j = s.index(end_marker, i)
    return i, j


def replace_fn(s, name, end_marker, body):
    i, j = slice_fn(s, name, end_marker)
    return s[:i] + body + s[j:]


UI_OLD = 'const ui = { tab: "now", span: "h24", trend: "24h", by: "agent" }; // 選んだタブ・期間・積み上げの単位（この画面を開いている間だけ覚える）'

TABS_OLD = '''  const tabs = h("div", { class: "tabs", role: "tablist" }, ...[["now", "いま"], ["trend", "推移"]].map(([k, name]) => h("button", { type: "button", role: "tab", class: ui.tab === k ? "on" : "", "aria-selected": String(ui.tab === k), text: name, onclick: () => ((ui.tab = k), render()) })));'''

SPAN_SEG = '''seg([["h1", "1 時間"], ["h24", "24 時間"], ["d7", "7 日"]], ui.span, (k) => ((ui.span = k), render()))'''

QUOTA_ROWS = '''  const u = MOCK ? MOCK_USAGE : S.usage;
  const wins = winsOf(u);
  // 利用枠を報告しない実行体だけが動いているとき（quotaNote）、「まだ取れていません（会話が動くと取れます）」は嘘になる（取れない）。サーバーの文に差し替える
  const n = wins.length ? noteOf(u, wins) : D?.quotaNote || noteOf(u, wins);
  const out = [sub("利用枠"), ...wins.map(winRow), n ? note(n) : null];'''

LATE = '''  const late = ui.span === "d7" ? D.since && D.since > D.days[0]?.d && mdOfKey(D.since) : D.slotsSince && Date.parse(D.slotsSince) > nowMs() - SPAN_MS[ui.span] && when(D.slotsSince);'''

WEIGHT_NOTE = '''  out.push(note(`${late ? `${late} から数えている・` : ""}全体に対する割合（${D.weightNote}。サブエージェントの分は呼んだエージェントに入る）`));'''


def rows_block(expr_rows, empty_text, name_of):
    return f'''  const rows = {expr_rows}.filter((r) => weight(r[ui.span]) > 0).sort((a, b) => weight(b[ui.span]) - weight(a[ui.span]));
  const total = rows.reduce((n, r) => n + weight(r[ui.span]), 0);
  if (!total) out.push(note("{empty_text}"));
  else out.push(...rows.map((r) => line({name_of}, (weight(r[ui.span]) / total) * 100, share((weight(r[ui.span]) / total) * 100), "", `${{tok(tokens(r[ui.span]))}} トークン`, "lim-ag")));
'''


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

# ---------------- A：軸をタブ列の右に（両方のタブで同じ軸を見る）----------------
if variant == "a":
    s = rep(
        s,
        TABS_OLD,
        TABS_OLD
        + '''
  const tabsBar = h("div", { class: "u-tabbar" }, tabs, seg([["agent", "エージェント"], ["runtime", "実行体"]], ui.by, (k) => ((ui.by = k), render())));''',
    )
    s = rep(s, "$(\"usageBody\").replaceChildren(tabs, body);", '$("usageBody").replaceChildren(tabsBar, body);')
    now = (
        '''function nowTab() {
'''
        + QUOTA_ROWS
        + '''  // 見る軸（エージェント／実行体）はタブの右で選ぶ。ここでは 1 つの軸だけを出す（期間の選びは共通）
  const rt = ui.by === "runtime";
  out.push(sub(rt ? "実行体ごと" : "エージェントごと", '''
        + SPAN_SEG
        + """));
  if (!D) return [...out, loading()];
"""
        + rows_block("(rt ? D.runtimeRows ?? [] : D.rows)", "この間に使った実行体はありません", "rt ? r.runtime : labelOf(r.agent)")
        .replace('if (!total) out.push(note("この間に使った実行体はありません"));', 'if (!total) out.push(note(rt ? "この間に使った実行体はありません" : "この間に使ったエージェントはありません"));')
        + LATE
        + "\n"
        + "  out.push(note(rt ? NOTE_RT : NOTE_AG));\n"
        + """  return out;
}

"""
    )
    s = replace_fn(s, "nowTab", "// ---------------- 推移 ----------------", now)
    # 推移タブの軸切り替えは、タブ列の右へ移したので外す
    s = rep(
        s,
        '''  const who = ui.by === "runtime" ? "実行体" : "エージェント";
  // 積み上げの単位：エージェント（誰が使ったか）か、実行体（どのツールが使ったか）。選び直すと、見出しの文も入れ替わる
  const unit = seg([["agent", "エージェント"], ["runtime", "実行体"]], ui.by, (k) => (ui.by = k));
  out.push(sub(ui.trend === "24h" ? `${who}ごと（1 時間ごと）` : `${who}ごと（1 日ごと）`, unit), ...agentsChart(W));''',
        '''  const who = ui.by === "runtime" ? "実行体" : "エージェント";
  out.push(sub(ui.trend === "24h" ? `${who}ごと（1 時間ごと）` : `${who}ごと（1 日ごと）`), ...agentsChart(W));''',
    )

# ---------------- B：タブを 3 つに（いま＝利用枠／内訳／推移）----------------
if variant == "b":
    s = rep(
        s,
        TABS_OLD,
        """  const tabs = h("div", { class: "tabs", role: "tablist" }, ...[["now", "いま"], ["break", "内訳"], ["trend", "推移"]].map(([k, name]) => h("button", { type: "button", role: "tab", class: ui.tab === k ? "on" : "", "aria-selected": String(ui.tab === k), text: name, onclick: () => ((ui.tab = k), render()) })));""",
    )
    s = rep(
        s,
        'body.append(...(ui.tab === "now" ? nowTab() : trendTab(drawnW)).filter(Boolean));',
        'body.append(...(ui.tab === "now" ? nowTab() : ui.tab === "break" ? breakTab() : trendTab(drawnW)).filter(Boolean));',
    )
    rows = rows_block("(rt ? D.runtimeRows ?? [] : D.rows)", "", "rt ? r.runtime : labelOf(r.agent)")
    rows = rows.replace(
        'if (!total) out.push(note(""));',
        'if (!total) out.push(note(rt ? "この間に使った実行体はありません" : "この間に使ったエージェントはありません"));',
    )
    now = (
        "function nowTab() {\n"
        + QUOTA_ROWS
        + """  return out;
}

// 内訳：エージェント（誰が使ったか）と実行体（どのツールが使ったか）を、切り替えて 1 つずつ
function breakTab() {
  const rt = ui.by === "runtime";
  const out = [h("div", { class: "u-right" }, seg([["agent", "エージェント"], ["runtime", "実行体"]], ui.by, (k) => ((ui.by = k), render())))];
  out.push(sub(rt ? "実行体ごと" : "エージェントごと", """
        + SPAN_SEG
        + """));
  if (!D) return [...out, loading()];
"""
        + rows
        + LATE
        + "\n"
        + "  out.push(note(rt ? NOTE_RT : NOTE_AG));\n"
        + """  return out;
}

"""
    )
    s = replace_fn(s, "nowTab", "// ---------------- 推移 ----------------", now)

# ---------------- B'：いまは利用枠＋エージェントのまま、実行体を独立タブに ----------------
if variant == "b2":
    s = rep(
        s,
        TABS_OLD,
        """  const tabs = h("div", { class: "tabs", role: "tablist" }, ...[["now", "いま"], ["rt", "実行体"], ["trend", "推移"]].map(([k, name]) => h("button", { type: "button", role: "tab", class: ui.tab === k ? "on" : "", "aria-selected": String(ui.tab === k), text: name, onclick: () => ((ui.tab = k), render()) })));""",
    )
    s = rep(
        s,
        'body.append(...(ui.tab === "now" ? nowTab() : trendTab(drawnW)).filter(Boolean));',
        'body.append(...(ui.tab === "now" ? nowTab() : ui.tab === "rt" ? rtTab() : trendTab(drawnW)).filter(Boolean));',
    )
    s = s.replace("  const u = S.usage;\n  const wins = winsOf(u);", "  const u = MOCK ? MOCK_USAGE : S.usage;\n  const wins = winsOf(u);")
    s = s.replace(WEIGHT_NOTE.replace("  out.push(note(`${late ? `${late} から数えている・` : \"\"}全体に対する割合（${D.weightNote}。サブエージェントの分は呼んだエージェントに入る）`));", ""), "")
    # いまタブから実行体の節を外す（実行体は独立したタブで見る）
    i = s.index("  // 実行体（動かしている CLI のツール）ごとの割合")
    j = s.index("  return out;\n}", i)
    s = s[:i] + s[j:]
    s = s.replace("  out.push(note(`${late ? `${late} から数えている・` : \"\"}全体に対する割合（${D.weightNote}。サブエージェントの分は呼んだエージェントに入る）`));", "  out.push(note(NOTE_AG));")
    rtt = (
        "// 実行体（どのツールが使ったか）。エージェントをまたいだ合計を、期間を選んで見る\nfunction rtTab() {\n  const out = [h(\"div\", { class: \"u-right\" }, "
        + SPAN_SEG
        + ")];\n  out.unshift(sub(\"実行体ごと\"));\n  if (!D) return [...out, loading()];\n"
        + rows_block("D.runtimeRows ?? []", "この間に使った実行体はありません", "r.runtime")
        + "  out.push(note(NOTE_RT));\n  return out;\n}\n\n"
    )
    k = s.index("// ---------------- 推移 ----------------")
    s = s[:k] + rtt + s[k:]

# ---------------- C：1 枚に積む（色は実行体。切り替えなし）----------------
if variant == "c":
    s = s.replace('const ui = { tab: "now", span: "h24", trend: "24h", by: "runtime" };', 'const ui = { tab: "now", span: "h24", trend: "24h", by: "runtime" };')
    s = rep(s, 'by: "agent" }; // 選んだタブ', 'by: "runtime" }; // 選んだタブ')
    s = rep(
        s,
        "const SPAN_MS = { h1: 3600e3, h24: 86400e3 };",
        """const SPAN_MS = { h1: 3600e3, h24: 86400e3 };
// 図案のための見本：エージェントが 2 つの実行体を使った分（実物はサーバーに足す）
const MOCK_SPLIT = { 秘書: { "claude-code": 0.62, antigravity: 0.38 } };
const rtColor = (rt) => COLORS[(D?.runtimeRows ?? []).findIndex((r) => r.runtime === rt)] ?? OTHER;
// 名前・積み上げの棒・%・右。棒は実行体の色で積む（色はどこでも「実行体」を指す）
function stackLine(name, parts, text, right = "", tip = "") {
  const bar = h("span", { class: "usage-bar u-stack" });
  for (const [rt, p] of parts) {
    const i = h("i");
    i.style.width = `${Math.max(p > 0 ? 1 : 0, p)}%`;
    i.style.background = rtColor(rt);
    bar.append(i);
  }
  return h("div", { class: "lim-row lim-ag", title: [name, tip].filter(Boolean).join("・") }, h("span", { class: "lim-name", text: name }), bar, h("b", { text }), h("span", { class: "lim-when", text: right }));
}""",
    )
    now = (
        "function nowTab() {\n"
        + QUOTA_ROWS
        + """  out.push(sub("内訳", """
        + SPAN_SEG
        + """)); 
  if (!D) return [...out, loading()];
  const rts = (D.runtimeRows ?? []).filter((r) => weight(r[ui.span]) > 0);
  const rtotal = rts.reduce((n, r) => n + weight(r[ui.span]), 0);
  if (!rtotal) return [...out, note("この間に使った実行体はありません")];
  // 凡例（色＝実行体）
  out.push(h("div", { class: "u-leg" }, ...rts.map((r) => h("span", {}, h("i", { style: `background:${rtColor(r.runtime)}` }), r.runtime))));
  // 全体：実行体ごとの積み上げ
  out.push(stackLine("全体", rts.map((r) => [r.runtime, (weight(r[ui.span]) / rtotal) * 100]), "", `${tok(rts.reduce((n, r) => n + tokens(r[ui.span]), 0))} トークン`));
  // エージェントごと：同じ色で、その人が使った実行体の分だけ積む
  const rows = (D.rows ?? []).filter((r) => weight(r[ui.span]) > 0).sort((a, b) => weight(b[ui.span]) - weight(a[ui.span]));
  const total = rows.reduce((n, r) => n + weight(r[ui.span]), 0);
  out.push(...rows.map((r) => {
    const split = MOCK ? MOCK_SPLIT[r.agent] : null;
    const parts = split ? Object.entries(split).map(([rt, f]) => [rt, (weight(r[ui.span]) / total) * 100 * f]) : [[r.runtimes?.[0] ?? "", (weight(r[ui.span]) / total) * 100]];
    return stackLine(labelOf(r.agent), parts, share((weight(r[ui.span]) / total) * 100), "", `${tok(tokens(r[ui.span]))} トークン`);
  }));
"""
        + LATE
        + "\n"
        + "  out.push(note(NOTE_AG));\n"
        + """  return out;
}

"""
    )
    s = replace_fn(s, "nowTab", "// ---------------- 推移 ----------------", now)

p.write_text(s)
print(variant, "ok")

import re
def sub(f, a, b, n=1):
    s = open(f, encoding='utf-8').read()
    assert s.count(a) == n, (f, a, s.count(a))
    open(f, 'w', encoding='utf-8').write(s.replace(a, b))

sub('lib/core/node-types.ts', '  mins?: number;\n', '')
sub('lib/core/node-edit.ts', '"weight", "mins", "due"', '"weight", "due"')
sub('lib/core/tools.ts', '            mins: z.number().int().min(0).optional().describe("かかる分の目安"),\n', '')
sub('lib/core/desk-view.ts', '"weight", "mins", "memoAt"', '"weight", "memoAt"')
sub('lib/core/desk-migrate.ts', '    x.askRev ??= 1;\n    if (x.in && !ids.has(x.in)) delete x.in;', '    x.askRev ??= 1;\n    if (x.in && !ids.has(x.in)) delete x.in;\n    delete (x as { mins?: unknown }).mins; // 廃止した欄（かかる時間）。前に書いた todo.json に残っている')

f='lib/core/desk-types.ts'
s=open(f,encoding='utf-8').read()
s,n=re.subn(r'// 変わった欄（前と後）。[^\n]*\nexport type Field = [^\n]*\n', '''// 変わった欄（前と後）。足したときは後だけ、消したときは前だけ。履歴で「何がどう変わったか」を見せるのに使う。
// 記録と画面に出すのは DIFF_FIELDS の欄だけ（前の版の記録には、ほかの欄の diff もある）
export const DIFF_FIELDS = ["title", "priority", "weight", "due"] as const;
export type Field = (typeof DIFF_FIELDS)[number];
''', s)
assert n==1
open(f,'w',encoding='utf-8').write(s)

f='lib/core/desk.ts'
sub(f, 'import { DESK_VERSION, type By, type Message, type Ticket } from "./desk-types.ts";', 'import { DESK_VERSION, DIFF_FIELDS, type By, type Diff, type Message, type Ticket } from "./desk-types.ts";')
sub(f, 'const now = () => new Date().toISOString();\n', '''const now = () => new Date().toISOString();
const diffOf = (was: Node, x: Node): Diff[] =>
  DIFF_FIELDS.flatMap((field) => {
    const [before, after] = [was[field], x[field]].map((v) => (v === undefined || v === null ? undefined : String(v)));
    return before === after ? [] : [{ field, ...(before !== undefined && { before }), ...(after !== undefined && { after }) }];
  });
''')
sub(f, '      this.store.appendChange({ id: rid("c"), ts: now(), by, action, todo: x.id, title: x.title, summary: a.summary, detail: a.detail });', '''      const diff = was ? diffOf(was, x) : [];
      this.store.appendChange({ id: rid("c"), ts: now(), by, action, todo: x.id, title: x.title, summary: a.summary, detail: a.detail, ...(diff.length && { diff }) });''')

f='lib/core/desk-view.ts'
sub(f, '  const items = list.slice(from, from + CHANGES_PAGE).map(({ id, ts, by, action, todo, title, summary, detail }) => ({ id, ts, by, action, todo, title, summary, detail }));', '''  const items = list.slice(from, from + CHANGES_PAGE).map(({ id, ts, by, action, todo, title, summary, detail, diff }) => {
    const shown = Array.isArray(diff) ? diff.filter((x) => DIFF_FIELDS.includes(x?.field)) : [];
    return { id, ts, by, action, todo, title, summary, detail, ...(shown.length && { diff: shown }) };
  });''')
s=open(f,encoding='utf-8').read()
m=re.search(r'import \{([^}]*)\} from "./desk-types.ts";', s)
assert m
s=s[:m.start(1)]+' DIFF_FIELDS,'+m.group(1)+s[m.end(1):]
open(f,'w',encoding='utf-8').write(s)

f='public/js/views/changes-logic.js'
sub(f, '// 「変化」タブの、並べ方の決まり。DOM を持たない（試験が直接呼べるように）。flow-changes.js が使う。\n', '''// 履歴の、並べ方と言葉の決まり。DOM を持たない（試験が直接呼べるように）。flow-changes.js が使う。
import { WEIGHT_LABELS } from "./turns.js";

const ACTIONS = { add: "追加", update: "変更", done: "完了", drop: "取りやめ", reopen: "戻し", remove: "削除" };
export const actionLabel = (action) => ACTIONS[action] ?? action;

const FIELD_LABELS = { title: "題名", priority: "優先度", weight: "重さ", due: "期限" };
const shown = (field, v) => {
  if (v === undefined) return "なし";
  if (field === "weight") return WEIGHT_LABELS[v] ?? v;
  if (field === "due") return v.replace(/^\\d{4}-(\\d\\d)-(\\d\\d)$/, (_, m, d) => `${Number(m)}/${Number(d)}`);
  return v;
};
// 記録の diff を、画面に並べる行（欄の名前・前・後）にする
export const diffRows = (diff) => (diff ?? []).map(({ field, before, after }) => ({ label: FIELD_LABELS[field], before: shown(field, before), after: shown(field, after) }));
''')

f='public/js/views/flow-changes.js'
s=open(f,encoding='utf-8').read()
s=s[s.index('let node = null;'):]
s=s.replace('// タブを開いた・絞り込みが変わった', '// 履歴を開いた・絞り込みが変わった')
s=s[:s.index('function row(c, selected)')]
head='''// 仕事の画面の「履歴」：右から開くパネルに、机の変化の記録を新しい順に出す。snapshot には入らないので、開いたとき changesOpen で取る。
// 行を押すと、そのノードの詳細を下の画面に出す（ノードで絞った一覧は #/changes/<ID>）
import { on, send } from "../conn.js";
import { backdropCloses } from "../dlg-nav.js";
import { mdDiv } from "../md.js";
import { linkRefs } from "../refs.js";
import { dayKey, dayLabel, div, h, hhmm, iconBtn } from "../util.js";
import { actionLabel, diffRows, groupByDay, mergeHead } from "./changes-logic.js";

'''
tail='''function row(c, pick) {
  // 中のリンクと「詳しく」の押下は、行の押下にしない
  const open = (e) => !e.target.closest("a[href], details") && pick(c.todo);
  const why = [
    c.summary ? linkRefs(h("span", { text: c.summary })) : null,
    c.detail
      ? h("details", { open: opened.has(c.id), ontoggle: (e) => (e.target.open ? opened.add(c.id) : opened.delete(c.id)) }, h("summary", { text: "詳しく" }), linkRefs(mdDiv(c.detail)))
      : null,
  ].filter(Boolean);
  return h(
    "div",
    { class: "hist-ev", role: "button", tabindex: "0", onclick: open, onkeydown: (e) => e.key === "Enter" && e.target === e.currentTarget && pick(c.todo) },
    h("span", { class: `hist-act a-${c.action}`, text: actionLabel(c.action) }),
    h(
      "div",
      { class: "hist-main" },
      h("div", { class: "hist-t", text: c.title }),
      ...diffRows(c.diff).map((d) => h("div", { class: "hist-diff" }, h("i", { text: d.label }), h("s", { text: d.before }), "→", h("b", { text: d.after }))),
      why.length ? h("div", { class: "hist-why" }, ...why) : null,
    ),
    h("div", { class: "hist-when" }, h("time", { text: hhmm(c.ts) }), h("span", { text: c.by === "user" ? "あなた" : "秘書" })),
  );
}

// パネル。閉じる操作（×・Esc・外側の押下）は onClose で知らせる（URL を戻すのは呼ぶ側）
export function historyPanel(onClose) {
  const body = div("hist-body");
  const el = h("dialog", { class: "hist", "aria-label": "履歴", onclose: onClose }, h("div", { class: "hist-head" }, h("h2", { text: "履歴" }), iconBtn("close", "閉じる", () => el.close())), body);
  backdropCloses(el);
  return { el, body };
}

export function renderChanges(box, { title, pick, clear }) {
  const sig = JSON.stringify([node, items, hasMore, title]);
  if (box._html === sig) return;
  box._html = sig;
  const top = box.scrollTop;
  const bar = node ? h("div", { class: "filter-bar" }, h("span", { class: "filter-name", text: `${node} ${title ?? items?.[0]?.title ?? ""}` }), iconBtn("close", "絞り込みを外す", clear)) : null;
  const days = [...groupByDay((items ?? []).map((c) => ({ ...c, day: dayKey(c.ts) })))];
  box.replaceChildren(
    ...[
      bar,
      items === null ? div("fl-q-sub", "読み込み中…") : items.length ? null : div("fl-q-sub", "変化はまだありません。"),
      ...days.flatMap(([day, rows]) => [h("h3", { class: "hist-day", text: dayLabel(day) }), ...rows.map((c) => row(c, pick))]),
      hasMore ? h("button", { type: "button", class: "btn sm fl-more", text: "さらに読む", onclick: () => ask(items.at(-1).id) }) : null,
    ].filter(Boolean),
  );
  box.scrollTop = top;
}
'''
open(f,'w',encoding='utf-8').write(head+s+tail)

f='public/js/views/flow.js'
sub(f,'// 仕事（#/flow）：左から右へ流れる図（全体の流れ）・あなたの番（#/yours）・変化（#/changes）の 3 つのタブ。','// 仕事（#/flow）：左から右へ流れる図（全体の流れ）・あなたの番（#/yours）の 2 つのタブと、右上から開く履歴（#/changes）。')
sub(f,'import { esc, h, store, toast } from "../util.js";','import { esc, h, iconBtn, store, toast } from "../util.js";')
sub(f,'import { openChanges, reloadChanges, renderChanges }','import { historyPanel, openChanges, reloadChanges, renderChanges }')
sub(f,'let tab = "flow"; // flow（全体の流れ）・list（あなたの番）・changes（変化）\n','''let tab = "flow"; // flow（全体の流れ）・list（あなたの番）。履歴を開いている間は、下に出しているほう
let histPushed = false; // 履歴を、この画面から開いた（閉じるときは戻る）
''')
sub(f,'    (s !== "done" && x.mins ? `<span class="fl-mins">約 ${x.mins} 分</span>` : "") +\n','')
sub(f,'if (tab !== "changes" && route.focus === from)','if (!inHistory() && route.focus === from)')
sub(f,'  readDesk();\n  if (focus) {','  readDesk();\n  drawHistory();\n  if (focus) {')
sub(f,'  dom.changes.hidden = tab !== "changes";\n','')
sub(f,'  if (tab === "changes") return renderChanges(dom.changes, { selected, title: M.byId.get(route.focus)?.title, ui });\n','')
sub(f,'// ---------------- 上の帯 ----------------','''// ---------------- 履歴 ----------------

const inHistory = () => route?.tab === "changes";
const pickFromHistory = (id) => ui.go(canonical({ view: "flow", tab, focus: id }));
function drawHistory() {
  const { el, body } = dom.history;
  if (!inHistory()) return el.open && el.close();
  if (!el.open) el.showModal();
  renderChanges(body, { title: M.byId.get(route.focus)?.title, pick: pickFromHistory, clear: () => ui.go("#/changes", true) });
}
// パネルが閉じた。行き先が履歴のままなら（利用者が閉じた）、URL を下の画面に戻す
function closedHistory() {
  if (!dom || !inHistory()) return;
  if (histPushed) history.back();
  else ui.go(canonical({ view: "flow", tab, focus: null }), true);
}

// ---------------- 上の帯 ----------------''')
sub(f,'${tabBtn("changes", "変化")}','')
sub(f,'(tab === "changes" ? "" : `<details class="fl-filter"${filterOpen ? " open" : ""}><summary class="btn sm">表示 ${visibleTops().length}/${drawableTops().length}</summary><div>${drawableTops().map((t) => `<label><input type="checkbox" value="${t.id}"${hidden.has(t.id) ? "" : " checked"}>${esc(t.title)}</label>`).join("")}</div></details>`) +','`<details class="fl-filter"${filterOpen ? " open" : ""}><summary class="btn sm">表示 ${visibleTops().length}/${drawableTops().length}</summary><div>${drawableTops().map((t) => `<label><input type="checkbox" value="${t.id}"${hidden.has(t.id) ? "" : " checked"}>${esc(t.title)}</label>`).join("")}</div></details>` +')
sub(f,'// ---------------- あなたの番 ----------------\n','''// ---------------- あなたの番 ----------------

// 行の左端に、優先度の輪と重さの札を縦に並べる。無いものは「—」（列の位置をそろえる）
const sideTags = (x) =>
  `<span class="fl-q-side">${priorityTag(x)?.outerHTML ?? `<span class="tag w-none">—</span>`}${weightTag(x)?.outerHTML ?? `<span class="tag weight w-none">—</span>`}</span>`;
''')
sub(f,'  const mins = q.reduce((n, x) => n + (x.mins ?? 0), 0); // かかる時間は書かれないこともある\n','')
sub(f,'`<p class="fl-sum">期限の近い順。${mins ? `合わせて約 ${mins} 分。` : ""}</p>` +','`<p class="fl-sum">期限の近い順。</p>` +')
sub(f,'<span class="fl-q-top"><span class="fl-kind">${YOU[x.kind]}</span>${dueEl(x.due)}<span class="fl-mins">${x.mins ? `約 ${x.mins} 分` : ""}</span></span><b>','${sideTags(x)}<span class="fl-q-main"><span class="fl-q-top"><span class="fl-kind">${YOU[x.kind]}</span>${dueEl(x.due)}</span><b>')
sub(f,'${checkBtn(x, readOnly())}</span></div>`,','${checkBtn(x, readOnly())}</span></span></div>`,')
sub(f,'  if (route.focus && tab !== "changes") return','  if (route.focus) return')
sub(f,'  if (e.target.closest("a[href], .fl-chg-d")) return;','  if (e.target.closest("a[href]")) return;')
sub(f,'  const changes = h("div", { class: "fl-list fl-changes" });\n','  const history = historyPanel(closedHistory);\n')
sub(f,'h("div", { class: "fl-main" }, list, changes, scroller,','h("div", { class: "fl-main" }, list, scroller,')
sub(f,'e.target.matches(".fl-box,.fl-q,.fl-chg")','e.target.matches(".fl-box,.fl-q")')
sub(f,'side: sideEl, grip, main, list, changes };','side: sideEl, grip, main, list, history };\n  document.body.append(history.el); // 画面の中に置くと、パネル内の押下が仕事の画面の操作にも届く')
sub(f,'''  const from = dom ? tab : null;
  route = next;
  ui = screen;
  tab = route.tab;
  ui.setHead({ title: "仕事" });''','''  const from = dom ? tab : null;
  const wasHistory = !!dom && inHistory();
  route = next;
  ui = screen;
  if (!inHistory()) tab = route.tab;
  else if (!from) tab = "flow";
  if (inHistory() && !wasHistory) histPushed = !!from;
  ui.setHead({ title: "仕事", actions: [iconBtn("changes", "履歴", () => ui.go("#/changes"), `hist-btn${inHistory() ? " on" : ""}`)] });''')
sub(f,'''  if (tab === "changes") {
    selected = null;
    openChanges(route.focus, () => tab === "changes" && draw());
  } else if (route.focus)''','''  if (inHistory()) openChanges(route.focus, () => inHistory() && draw());
  else if (route.focus)''')
sub(f,'    if (tab === "changes") reloadChanges();','    if (inHistory()) reloadChanges();')
sub(f,'export function leave() {\n  refetch();\n','export function leave() {\n  refetch();\n  dom?.history.el.remove();\n')

f='public/style.css'
s=open(f,encoding='utf-8').read()
a=s.index('.fl-changes h3.fl-day') if '.fl-changes h3.fl-day' in s else None
start=s.rfind('\n',0,a)+1
# 直前の見出しコメントがあれば一緒に置き換える
prev=s.rfind('\n',0,start-1)+1
if s[prev:start].startswith('/*'): start=prev
end=s.index('.fl-more {')
css='''/* 履歴のパネル（右から開く）と、その一覧 */
.hist-btn { width: 38px; height: 38px; border: 1px solid var(--line); border-radius: 10px; }
.hist-btn.on { background: var(--accent-soft); color: var(--accent); border-color: var(--accent); }
dialog.hist { --done: #15803d; --done-soft: #e7f6ec; margin: 0 0 0 auto; padding: 0; width: min(480px, 100%); max-width: 100%; height: 100%; max-height: 100%; border: 0; border-radius: 0; }
:root[data-theme="dark"] dialog.hist { --done: #4ade80; --done-soft: #12331f; }
dialog.hist[open] { display: flex; flex-direction: column; }
.hist-head { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px 10px 18px; border-bottom: 1px solid var(--line); }
.hist-head h2 { margin: 0; font-size: 16px; }
.hist-body { flex: 1; min-height: 0; overflow-y: auto; padding: 0 18px 18px; }
.hist-body .filter-bar { margin-top: 10px; }
.hist-day { font-size: 12px; font-weight: 700; color: var(--muted); margin: 16px 0 4px; }
.hist-ev { display: grid; grid-template-columns: 62px minmax(0, 1fr) 40px; gap: 10px; align-items: start; padding: 10px 0; border-bottom: 1px solid var(--line-2); cursor: pointer; overflow-wrap: anywhere; }
.hist-ev:hover { background: var(--hover); }
.hist-act { font-size: 11.5px; font-weight: 700; text-align: center; white-space: nowrap; line-height: 22px; border-radius: 6px; background: var(--side); color: var(--text-2); }
.hist-act.a-add { background: var(--accent-soft); color: var(--accent); }
.hist-act.a-done { background: var(--done-soft); color: var(--done); }
.hist-act.a-drop { background: var(--warn-soft); color: var(--warn); }
.hist-t { font-size: 14px; font-weight: 650; line-height: 1.5; }
.hist-diff { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 6px; font-size: 13px; margin-top: 3px; }
.hist-diff i { font-style: normal; color: var(--muted); font-size: 12px; min-width: 44px; }
.hist-diff s { text-decoration: none; color: var(--muted); }
.hist-diff b { background: var(--accent-soft); color: var(--accent); border-radius: 5px; padding: 0 7px; }
.hist-why { font-size: 12.5px; color: var(--text-2); margin-top: 2px; }
.hist-why > span { margin-right: 8px; }
.hist-why details { display: inline; }
.hist-why summary { display: inline-block; cursor: pointer; color: var(--accent); }
.hist-when { display: flex; flex-direction: column; text-align: right; font-size: 12px; color: var(--muted); line-height: 1.5; font-variant-numeric: tabular-nums; }
'''
s=s[:start]+css+s[end:]
s=s.replace('.fl-mins { font-size: 11.5px; color: var(--muted); white-space: nowrap; }\n','')
s=s.replace('.fl-q-top .fl-mins { margin-left: auto; }\n','')
s=s.replace('.fl-q { display: flex; flex-direction: column; width: 100%;','.fl-q { display: flex; gap: 10px; width: 100%;')
s=s.replace('.fl-q-top { display: flex;','''.fl-q-side { flex: none; width: 40px; display: flex; flex-direction: column; align-items: center; gap: 6px; padding-top: 1px; }
.fl-q-side .tag { white-space: normal; text-align: center; }
.fl-q-side .tag.pri { width: 34px; height: 34px; font-size: 12px; }
.fl-q-side .tag.weight { min-width: 30px; font-size: 12.5px; }
.fl-q-side .tag.w-none { background: none; color: var(--muted); }
.fl-q-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.fl-q-top { display: flex;''')
open(f,'w',encoding='utf-8').write(s)

sub('public/js/route.js','tab は flow（全体の流れ）・list（あなたの番）・changes（変化）。','tab は flow（全体の流れ）・list（あなたの番）・changes（履歴のパネル）。')

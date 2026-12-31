import re
def sub(p, old, new, count=1):
    s = open(p).read()
    assert s.count(old) >= 1, (p, old)
    s = s.replace(old, new, count)
    open(p, "w").write(s)

p = "lib/core/desk-view.ts"
sub(p, "// 画面に渡すノード（カードは詳細を開いたときに渡す）\nexport type NodeSummary = Omit<Node, \"card\">;", "// 画面に渡すノード（カードは詳細を開いたときに渡す）。hasCard は、状態の計算（問いの準備中か）に要る\nexport type NodeSummary = Omit<Node, \"card\"> & { hasCard?: true };")
sub(p, "  nodes: NodeSummary[];\n  todoChat", "  nodes: NodeSummary[];\n  tops: string[]; // 図と一覧に出す一番上のノード（nodes には、after の先の別の木も入る）\n  answers: { node: string; rev: number }[]; // 画面も状態を同じ計算で出す\n  todoChat")
s = open(p).read()
a = s.index("// 画面の todoDetail メッセージ")
b = s.index("export function snapshot(")
s = s[:a] + '''// 画面の todoDetail メッセージ：ノード（カード込み。HTML の材料は無害化する）と、付いたメッセージ。
// path（外側からの題名）と parent（中にノードがある）は、snapshot にない古いノードを開くときに要る
export function todoDetailMsg(d: DeskState, id: string) {
  const x = d.nodes.find((n) => n.id === id);
  const materials = x?.card?.materials?.map((m) => (m.type === "html" ? { ...m, html: sanitizeDesc(m.html) } : m));
  const node = x && materials ? { ...x, card: { ...x.card, materials } } : (x ?? null);
  const M = x && modelOf(d);
  const path = M ? M.ancestors(id).reverse().map((a: string) => M.byId.get(a).title) : [];
  return { id, node, path, parent: !!M && M.kids.get(id).length > 0, messages: taggedOf(d, id), mark: x && !x.doneAt ? markOf(taggedOf(d, id)) : null };
}

// 画面に渡すノード：開いた葉があるか、済んでから日が浅いものがある一番上の中身全部（tops）と、
// after で指す別の木のノード（中の葉まで。状態が中の葉で決まるため）と祖先
function shownNodes(d: DeskState): { tops: string[]; nodes: NodeSummary[] } {
  const M = modelOf(d);
  const cut = Date.now() - DONE_SHOW_DAYS * 86400_000;
  const tops = [...new Set<string>(M.leaves.filter((x: Node) => keepDone(x.doneAt, cut)).map((x: Node) => M.rootOf(x).id))];
  const shown = new Set<string>(d.nodes.filter((x) => tops.includes(M.rootOf(x).id)).map((x) => x.id));
  const subtree = (id: string): string[] => [id, ...M.kids.get(id).flatMap((k: Node) => subtree(k.id))];
  // 足したノードの after もたどる
  for (const id of shown) for (const p of M.byId.get(id).after) for (const n of [...subtree(p), ...M.ancestors(p)]) shown.add(n);
  const nodes = d.nodes.filter((x) => shown.has(x.id)).map(({ card, ...x }): NodeSummary => (card ? { ...x, hasCard: true } : x));
  return { tops: d.nodes.filter((x) => tops.includes(x.id)).map((x) => x.id), nodes };
}

export const CHANGES_PAGE = 50;

// 変化の一覧：新しい順に一定の件数。before（前の返事の最後の記録の ID）より古いものが続き。
// 前の版の記録のうち、秘書の作業の控え（agent）と、ユーザーの発言の写し（mirror）は出さない
export function changesPage(all: Change[], before?: string) {
  const list = all.filter((c) => !c.mirror && c.audience !== "agent").reverse();
  const from = before ? list.findIndex((c) => c.id === before) + 1 : 0;
  const items = list.slice(from, from + CHANGES_PAGE).map(({ id, ts, by, action, todo, title, summary, detail }) => ({ id, ts, by, action, todo, title, summary, detail }));
  return { items, hasMore: from + items.length < list.length };
}

''' + s[b:]
s = s.replace("const nodes = shownNodes(d);\n", "const { tops, nodes } = shownNodes(d);\n")
s = s.replace("return { nodes, todoChat,", "const shownIds = new Set(nodes.map((x) => x.id));\n  const answers = d.answers().filter((a) => shownIds.has(a.node)).map(({ node, rev }) => ({ node, rev }));\n  return { nodes, tops, answers, todoChat,")
open(p, "w").write(s)

p = "public/js/flow-logic.js"
sub(p, 'if (x.kind === "decide" && !x.card) return "preparing";', 'if (x.kind === "decide" && !x.card && !x.hasCard) return "preparing";')

p = "lib/core/desk-types.ts"
sub(p, 'action: "add" | "update" | "done" | "reopen" | "remove"; todo', 'action: "add" | "update" | "done" | "drop" | "reopen" | "remove"; todo')

p = "lib/core/desk.ts"
sub(p, 'x.doneAt && !was.doneAt ? "done" :', 'x.doneAt && !was.doneAt ? (x.dropped ? "drop" : "done") :')

p = "lib/core/tools.ts"
sub(p, '''        return [
          ...list("足した", added),''', '''        const named = (ids: string[]) => ids.map((id) => `${id}「${desk.get(id)!.title}」`);
        return [
          ...list("足した", added),''')
for h, v in [("新しくユーザーの番になった", "yours"), ("問いの準備が要る", "preparing"), ("始められる AI の作業", "startable")]:
    sub(p, f'...list("{h}", r.{v}),', f'...list("{h}", named(r.{v})),')

p = "lib/web/push-notifier.ts"
sub(p, '`/#/todo/${t.id}` : "/#/todo";', '`/#/flow/${t.id}` : "/#/flow";')

p = "lib/app/user-actions.ts"
sub(p, '''      if (!x || x.doneAt) return;
      desk.edit("user", { ops: [{ op: "done", id }]''', '''      if (!x || x.doneAt) return;
      // 秘書が次を決めるのに要る事実は、閉じる前の状態から取る
      const M = model(desk.nodes, desk.answers());
      const state = M.state(M.byId.get(id));
      const facts = [
        ...(state === "you" && (x.kind !== "hand" || x.card) ? ["問いには答えないまま閉じた"] : []),
        ...(state === "ai" && x.kind === "ai" ? [`担当${x.who ? `（${x.who}）` : ""}が作業中の扱いだった。動いていれば止める`] : []),
      ];
      desk.edit("user", { ops: [{ op: "done", id }]''')
sub(p, '続きの仕事があれば動く）`);\n    },\n    // 優先度', '続きの仕事があれば動く）${facts.map((f) => `\\n${f}。`).join("")}`);\n    },\n    // 優先度')
sub(p, '''      if (!x?.doneAt) return;
      desk.edit("user", { ops: [{ op: "reopen", id }]''', '''      if (!x?.doneAt) return;
      const closed = x.dropped ? "取りやめ" : "済んだ";
      desk.edit("user", { ops: [{ op: "reopen", id }]''')
sub(p, '戻す処理はサーバーが済ませた。続きの仕事があれば動く）`)', '戻す処理はサーバーが済ませた。前の「${closed}」は取り消し。続きの仕事があれば動く）`)')
sub(p, 'import { chatNotice } from "../core/chat-notice.ts";', 'import { model } from "../../public/js/flow-logic.js";\nimport { chatNotice } from "../core/chat-notice.ts";')

p = "public/js/protocol.js"
s = open(p).read()
s = s.replace('"todoDetail", "refs"];', '"todoDetail", "refs", "changes"];')
s = re.sub(r'\n(  todoOpen:[^\n]*)', lambda m: '\n' + m.group(1) + '\n  changesOpen: { fields: { node: "string?", before: "string?" } }, // 変化の一覧（node で絞る。before より古いもの）', s, count=1)
open(p, "w").write(s)

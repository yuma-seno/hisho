import re
def sub(p, a, b, n=1):
    s = open(p).read()
    assert s.count(a) == n, (p, a, s.count(a))
    open(p, 'w').write(s.replace(a, b))

p = 'lib/core/node-edit.ts'
sub(p, '''  op: "add" | "set" | "done" | "drop" | "reopen" | "reask";
  id?: string;
''', '''  op: "add" | "set" | "done" | "drop" | "reopen" | "reask" | "move";
  id?: string;
  ids?: string[]; // set・done・drop・move：id の代わりに、まとめて指す
  before?: string; // move：この兄弟の直前に置く（省くと末尾）
''')
sub(p, '''export function editNodes(''', '''const MANY: EditOp["op"][] = ["set", "done", "drop", "move"];
const MOVE_KEYS = ["op", "id", "ids", "in", "before"];

// ids を 1 件ずつの操作に開く。move は渡した順が並びになるので、ids のまま残す
export function singleOps(ops: EditOp[]): EditOp[] {
  return ops.flatMap((o) => {
    if (o.before !== undefined && o.op !== "move") throw new Error(`before を書けるのは move だけ: ${o.op}`);
    const extra = o.op === "move" ? Object.entries(o).filter(([k, v]) => v !== undefined && !MOVE_KEYS.includes(k)) : [];
    if (extra.length) throw new Error(`move で変えるのは場所だけ（${extra.map(([k]) => k).join("・")} は set で変える）`);
    if (o.ids === undefined) return [o];
    if (!MANY.includes(o.op)) throw new Error(`ids を受けるのは ${MANY.join("・")} だけ: ${o.op}`);
    if (o.id !== undefined) throw new Error("id と ids は、どちらか一方だけを書く");
    if (!o.ids.length) throw new Error("ids が空");
    if (new Set(o.ids).size !== o.ids.length) throw new Error(`ids に同じ ID が重なっている: ${o.ids.join("・")}`);
    if (o.op === "move") return [o];
    const { ids, ...rest } = o;
    return ids.map((id) => ({ ...rest, id }));
  });
}

// ops は singleOps を通したもの
export function editNodes(''')
sub(p, '''  a.ops.forEach((o, i) => {
    if (o.op === "add") {''', '''  // 兄弟の順はノードの配列の順。移すものを抜いて、before の直前（なければ末尾）に差し直す
  const move = (o: EditOp) => {
    const moved = (o.ids ?? [o.id]).map(find);
    if (o.in === undefined && new Set(moved.map((x) => x.in)).size > 1) throw new Error("親の違うノードを一緒に移すときは、in で移す先を指定する");
    const parent = o.in === undefined ? moved[0]!.in : o.in ? find(o.in).id : undefined;
    const before = o.before ? find(o.before) : undefined;
    if (before && (before.in !== parent || moved.includes(before))) throw new Error(`before は、移す先の兄弟（移すもの以外）を指す: ${o.before}`);
    for (const x of moved) {
      nodes.splice(nodes.indexOf(x), 1);
      if (parent) x.in = parent;
      else delete x.in;
      x.updatedAt = at;
      touched.add(x);
    }
    nodes.splice(before ? nodes.indexOf(before) : nodes.length, 0, ...moved);
  };

  a.ops.forEach((o, i) => {
    if (o.op === "move") return move(o);
    if (o.op === "add") {''')

p = 'lib/core/desk.ts'
sub(p, 'import { editNodes, type EditOp', 'import { editNodes, singleOps, type EditOp')
sub(p, 'at: now(), ops: a.ops, checkQuote', 'at: now(), ops, checkQuote')
sub(p, 'this.tagLinked(by, a.ops, r.added)', 'this.tagLinked(by, ops, r.added)')
s = open(p).read()
i = s.index('    const r = editNodes(')
s = s[:i] + '    const ops = singleOps(a.ops);\n' + s[i:]
open(p, 'w').write(s)

p = 'lib/core/tools.ts'
sub(p, '／reopen／reask（もう一度聞く）。', '／reopen／reask（もう一度聞く）／move（並び替え・親の移動。in は移す先の親で、省くと今の親のまま、空文字で一番上。before はその直前に置く兄弟で、省くと末尾。中のノードも一緒に動き、ids は渡した順に並ぶ）。set・done・drop・move は、id の代わりに ids でまとめて指せる。')
sub(p, 'wait は外の人待ち。葉には priority が必須。', 'wait は返事待ちと、外の人や別の仕組みが進めている作業で、who（相手・担当）が必須。葉には priority が必須。')
sub(p, 'z.enum(["add", "set", "done", "drop", "reopen", "reask"]),', 'z.enum(["add", "set", "done", "drop", "reopen", "reask", "move"]),')
sub(p, 'id: z.string().optional().describe("add 以外で必須"),', 'id: z.string().optional().describe("add 以外で必須（ids を書くときは省く）"),\n            ids: z.array(z.string()).optional().describe("set・done・drop・move：まとめて指す"),')
sub(p, 'in: z.string().optional().describe("親のノード"),', 'in: z.string().optional().describe("親のノード。空文字で一番上"),\n            before: z.string().optional().describe("move：この兄弟の直前に置く。省くと末尾"),')
sub(p, 'describe("担当の記録"),', 'describe("担当・相手の名前。wait には必須"),')

p = 'public/js/flow-logic.js'
sub(p, '''    if (inside && x.kind) bad("中にノードがあるので、kind は持てません");
''', '''    if (inside && x.kind) bad("中にノードがあるので、kind は持てません");
    if (!inside && x.kind === "wait" && !filled(x.who)) bad("wait には who（相手・担当の名前）が要ります");
''')

p = 'lib/core/desk-view.ts'
sub(p, '''  if (M.kids.get(x.id).length) {
    const n = M.sum(x);
    return `${title}（あなた ${n.you}・AI ${n.ai}・待ち ${n.wait}・まだ ${n.later}・済 ${n.done}/${n.total}${n.due ? `・期限 ${n.due}` : ""}）`;''', '''  const after = x.after.length ? `after ${x.after.join(",")}` : "";
  if (M.kids.get(x.id).length) {
    const n = M.sum(x);
    return `${title}（あなた ${n.you}・AI ${n.ai}・待ち ${n.wait}・まだ ${n.later}・済 ${n.done}/${n.total}${n.due ? `・期限 ${n.due}` : ""}${after && `・${after}`}）`;''')
sub(p, 'x.urgent ? "急ぎ" : ""];', 'x.urgent ? "急ぎ" : "", x.who ? `担当 ${x.who.slice(0, 40)}` : "", after];')

p = 'tools/review/audit.ts'
sub(p, '''    if (state === "wait" && !x.due)''', '''    if (x.kind === "wait" && !x.who?.trim()) flags.push("誰を待っているかがない（who に相手・担当の名前を書く）");
    if (state === "wait" && !x.due)''')

# 図の組み立てを DOM のない flow-layout.js へ
p = 'public/js/views/flow.js'
s = open(p).read()
i = s.index('const toElk = (x) =>'); j = s.index('async function layout() {')
s = s[:i] + s[j:]
s = s.replace('const W = 248, H = 120, HEAD = 62;\n', '')
s = s.replace('import { onAnswer,', 'import { edgesOf, graph, H, W } from "./flow-layout.js";\nimport { onAnswer,')
s = s.replace('api.layout(graph(t))', 'api.layout(graph(M, t, open, gone))')
s = s.replace('edgesOf(tops[i].id)', 'edgesOf(M, tops[i], open, gone)')
open(p, 'w').write(s)
open('public/js/views/flow-layout.js', 'w').write('''// 図の配置を ELK に頼む形（DOM を持たない）。M は flow-logic.js の model()、open は開いた親、gone は出さないノード
export const W = 248, H = 120;
const HEAD = 62;

// semiInteractive は、同じ列の上下を elk.position の順にする。箱の中（INCLUDE_CHILDREN）では、
// considerModelOrder だけだと配列の順が崩れ、親ごとにも指定できない。兄弟の順を位置で渡す
const ORDERED = { "elk.layered.crossingMinimization.semiInteractive": "true" };

const toElk = (M, open, gone, x, i) => {
  const at = { "elk.position": `(0,${i * 1000})` };
  const kids = M.kids.get(x.id);
  if (!kids.length || !open.has(x.id)) return { id: x.id, width: W, height: H, layoutOptions: at };
  return {
    id: x.id,
    layoutOptions: { ...at, ...ORDERED, "elk.padding": `[top=${HEAD + 12},left=18,bottom=18,right=18]`, "elk.nodeSize.constraints": "MINIMUM_SIZE", "elk.nodeSize.minimum": `(${W + 60},${HEAD})` },
    children: kids.filter((k) => !gone.has(k.id)).map((k, n) => toElk(M, open, gone, k, n)),
  };
};

// 別の木を指す after は線にせず、箱の文で出す（flow-words.js の line）
export const edgesOf = (M, top, open, gone) => M.edges(top.id, open, gone).filter((e) => M.rootOf(M.byId.get(e.s)).id === top.id);

export function graph(M, top, open, gone) {
  return {
    id: `top:${top.id}`,
    layoutOptions: {
      ...ORDERED,
      "elk.algorithm": "layered",
      "elk.direction": "RIGHT",
      "elk.hierarchyHandling": "INCLUDE_CHILDREN",
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.json.edgeCoords": "ROOT",
      "elk.padding": "[top=0,left=0,bottom=0,right=0]",
      "elk.spacing.nodeNode": "18",
      "elk.layered.spacing.nodeNodeBetweenLayers": "44",
      "elk.spacing.edgeNode": "16",
      "elk.layered.spacing.edgeNodeBetweenLayers": "16",
      "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
      "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
    },
    children: [toElk(M, open, gone, top, 0)],
    edges: edgesOf(M, top, open, gone).map((e) => ({ id: e.id, sources: [e.s], targets: [e.t] })),
  };
}
''')

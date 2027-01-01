// ノードの変更（node_edit と画面の操作）。写しに全部の操作を適用してから 1 回だけ検査する。保存は呼ぶ側（desk.ts）
import { checkNodes, model, turnChanges } from "../../public/js/flow-logic.js";
import { isDue, type By } from "./desk-types.ts";
import type { Answer, Card, Node } from "./node-types.ts";

// 値を持つ欄。set で空文字を渡すと消す（card は道具が cardPath の写しを入れる）
const FIELDS = ["title", "in", "after", "kind", "who", "priority", "weight", "due", "urgent", "note", "memo", "quote", "link", "card"] as const;
type Values = { [K in (typeof FIELDS)[number]]?: K extends "kind" | "weight" ? Node[K] | "" : K extends "card" ? Card : Node[K] };
export type EditOp = Values & {
  op: "add" | "set" | "done" | "drop" | "reopen" | "reask" | "move";
  id?: string;
  ids?: string[]; // set・done・drop・move：id の代わりに、まとめて指す
  before?: string; // move：この兄弟の直前に置く（省くと末尾）
  ref?: string; // add：同じ呼び出しの中で指す仮の名前（@a）
  reword?: boolean; // set：問いの文の言い直しだけ（版を上げない）
};
export type EditResult = {
  nodes: Node[];
  touched: Node[];
  added: { ref?: string; id: string; title: string }[];
  yours: string[]; // 新しくあなたの番になったもの
  preparing: string[]; // 新しく問いの準備が要るようになったもの
  startable: string[]; // 新しく始められるようになった AI の作業
  unblocked: { dropped: string; after: string[] }[];
  warnings: string[];
};

const MANY: EditOp["op"][] = ["set", "done", "drop", "move"];
const MOVE_KEYS = ["op", "id", "ids", "in", "before"];

// ids を 1 件ずつの操作に開く。move は渡した順が並びになるので、ids のまま残す
export function singleOps(ops: EditOp[]): EditOp[] {
  return ops.flatMap((o): EditOp[] => {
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
export function editNodes(a: { last: number; nodes: Node[]; answers: Answer[]; by: By; at: string; ops: EditOp[]; checkQuote: (quote: string, link: string) => void }): EditResult {
  const { by, at } = a;
  if (!a.ops.length) throw new Error("操作（ops）が空");
  const nodes = structuredClone(a.nodes);
  const byId = new Map(nodes.map((x) => [x.id, x]));
  let last = Math.max(a.last, ...nodes.map((x) => Number(/^n(\d+)$/.exec(x.id)?.[1] ?? 0)));
  // 先に ID を振る（後ろの操作で足すノードも、仮の名前で指せる）
  const refs = new Map<string, string>();
  const newIds = a.ops.map((o) => {
    if (o.op !== "add") return "";
    const id = `n${++last}`;
    if (o.ref !== undefined) {
      if (!o.ref.startsWith("@") || refs.has(o.ref)) throw new Error(`仮の名前（ref）は @ で始め、重ねない: ${o.ref}`);
      refs.set(o.ref, id);
    }
    return id;
  });
  const real = (id: string) => refs.get(id) ?? id;
  const find = (id: string | undefined) => {
    const x = id ? byId.get(real(id)) : undefined;
    if (!x) throw new Error(`ノードがない: ${id ?? "（id なし）"}（node_list で確かめる）`);
    return x;
  };
  const inside = (x: Node): Node[] => nodes.filter((n) => n.in === x.id).flatMap((n) => [n, ...inside(n)]);

  const added: EditResult["added"] = [];
  const touched = new Set<Node>();
  const carded = new Set<string>();
  const reword: string[] = [];
  const dropped: Node[] = [];
  const assign = (x: Node, o: EditOp) => {
    // 画面の操作（priority）は形を確かめずに届く
    if (o.priority !== undefined && !(Number.isInteger(o.priority) && o.priority >= 0 && o.priority <= 100)) throw new Error(`priority は 0〜100 の整数: ${JSON.stringify(o.priority)}`);
    if (o.due && !isDue(o.due)) throw new Error(`due は YYYY-MM-DD の実在する日付: ${JSON.stringify(o.due)}`);
    const to = x as unknown as Record<string, unknown>;
    for (const key of FIELDS) {
      let v: unknown = o[key];
      if (v === undefined) continue;
      if (key === "in") v = v && real(v as string);
      if (key === "after") v = (v as string[]).map(real);
      if (v === "") delete to[key];
      else to[key] = v;
    }
    if (o.memo !== undefined) x.memoAt = at;
    if (o.card) carded.add(x.id);
    if ((o.quote !== undefined || o.link !== undefined) && x.quote && x.link) a.checkQuote(x.quote, x.link);
  };
  const finish = (x: Node) => {
    x.doneAt = x.updatedAt = at;
    x.doneBy = by;
  };
  // 兄弟の順はノードの配列の順。移すものを抜いて、before の直前（なければ末尾）に差し直す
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
    if (o.op === "add") {
      const x: Node = { id: newIds[i]!, title: "", after: [], askRev: 1, createdAt: at, updatedAt: at };
      nodes.push(x);
      byId.set(x.id, x);
      assign(x, o);
      added.push({ ...(o.ref ? { ref: o.ref } : {}), id: x.id, title: x.title });
      touched.add(x);
      return;
    }
    const x = find(o.id);
    touched.add(x);
    x.updatedAt = at;
    const leaf = !nodes.some((n) => n.in === x.id);
    if (o.op === "set") {
      assign(x, o);
      if (o.reword) reword.push(x.id);
    } else if (o.op === "done") {
      if (!leaf) throw new Error(`${x.id} は中にノードがある（済にするのは中のノード）`);
      if (x.doneAt) throw new Error(`もう済んでいる: ${x.id}`);
      finish(x);
      if (o.note) x.doneNote = o.note;
    } else if (o.op === "drop") {
      if (x.doneAt) throw new Error(`もう済んでいる: ${x.id}`);
      x.dropped = true;
      for (const n of [x, ...inside(x)]) if (!n.doneAt) ((n.dropped = true), finish(n), touched.add(n));
      dropped.push(x);
    } else if (o.op === "reopen") {
      const closed = (leaf ? [x] : inside(x)).filter((n) => (leaf ? n.doneAt : n.dropped));
      if (!closed.length) throw new Error(`済んでいない: ${x.id}`);
      for (const n of [x, ...closed]) {
        delete n.doneAt;
        delete n.doneBy;
        delete n.doneNote;
        delete n.dropped;
      }
      // 中を戻したら、外も開いた状態にする（済みの印が残ると、もう一度取りやめられない）
      for (let p = byId.get(x.in ?? ""); p; p = byId.get(p.in ?? "")) {
        delete p.doneAt;
        delete p.doneBy;
        delete p.doneNote;
        delete p.dropped;
      }
    } else {
      if (!leaf || x.doneAt) throw new Error(`聞き直せるのは、済んでいない葉だけ: ${x.id}`);
      x.askRev++;
    }
  });

  // 前からある不備は、ほかの変更を止めない。今回増えた不備と、今回渡したカードの不備で断る
  const before = new Set(checkNodes(a.nodes).errors);
  const { errors, warnings } = checkNodes(nodes);
  const bad = errors.filter((e) => !before.has(e) || [...carded].some((id) => e.startsWith(`${id}：card`)));
  if (bad.length) throw new Error(bad.join("\n"));

  const turned = turnChanges(a.nodes, nodes, { answers: a.answers as never[], reword: reword as never[] });
  const next = turned.nodes as Node[];
  const was = model(a.nodes, a.answers);
  const now = model(next, a.answers);
  const newly = (state: string) => now.leaves.filter((x: Node) => now.state(x) === state && !(was.byId.has(x.id) && was.state(was.byId.get(x.id)) === state)).map((x: Node) => x.id);
  return {
    nodes: next,
    touched: [...touched].map((x) => next.find((n) => n.id === x.id)!),
    added,
    yours: turned.notify,
    preparing: newly("preparing"),
    startable: newly("ai"),
    unblocked: dropped.map((x) => ({ dropped: x.id, after: now.directAfter(now.byId.get(x.id)) })),
    warnings,
  };
}

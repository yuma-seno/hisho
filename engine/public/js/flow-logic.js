// フローの画面の計算（DOM を持たない）：番の出し方・親の集計・見えている箱と矢印・前後のたどり
export const YOU = { decide: "決める", check: "確かめる", hand: "手を動かす", teach: "教える" };

export function model(items) {
  const byId = new Map(items.map((x) => [x.id, x]));
  const kids = new Map(items.map((x) => [x.id, []]));
  for (const x of items) if (x.parent) kids.get(x.parent).push(x);
  const leaves = items.filter((x) => !x.group);
  const next = new Map(leaves.map((x) => [x.id, []]));
  for (const x of leaves) for (const a of x.after) next.get(a).push(x.id);
  const state = (x) => (x.done ? "done" : x.after.some((a) => !byId.get(a).done) ? "later" : x.type === "ai" ? "ai" : x.type === "ext" ? "wait" : "you");
  const leavesOf = (x) => (x.group ? kids.get(x.id).flatMap(leavesOf) : [x]);
  const chain = (id, step) => {
    const seen = new Set();
    const walk = (i) => step(i).forEach((n) => seen.has(n) || (seen.add(n), walk(n)));
    walk(id);
    return seen;
  };
  const before = (id) => chain(id, (i) => byId.get(i).after);
  const after = (id) => chain(id, (i) => next.get(i));
  const tally = (ls) => {
    const n = { you: 0, ai: 0, wait: 0, later: 0, done: 0 };
    for (const l of ls) n[state(l)]++;
    const due = ls.filter((l) => !l.done && l.due).map((l) => l.due).sort()[0];
    return { ...n, total: ls.length, due };
  };
  const sum = (x) => tally(leavesOf(x));
  const ancestors = (id) => {
    const up = [];
    for (let p = byId.get(id).parent; p; p = byId.get(p).parent) up.push(p);
    return up;
  };
  // 見えている箱＝閉じた親があれば、いちばん外の閉じた親。無ければ自分
  const shownAs = (id, open) => [...ancestors(id)].reverse().find((a) => !open.has(a)) ?? id;
  // 見えている矢印（同じ箱どうしは束ねて本数を持つ）
  const edges = (top, open) => {
    const map = new Map();
    for (const x of leaves) {
      if (rootOf(x).id !== top) continue;
      for (const a of x.after) {
        const [s, t] = [shownAs(a, open), shownAs(x.id, open)];
        if (s === t) continue;
        const k = `${s}>${t}`;
        const e = map.get(k) ?? { id: k, s, t, pairs: [] };
        e.pairs.push([a, x.id]);
        map.set(k, e);
      }
    }
    return [...map.values()];
  };
  const rootOf = (x) => (x.parent ? rootOf(byId.get(x.parent)) : x);
  return { byId, kids, leaves, next, state, sum, tally, before, after, ancestors, shownAs, edges, rootOf, leavesOf };
}

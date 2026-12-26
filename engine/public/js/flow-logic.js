// フローの画面の計算（DOM を持たない）。ノードは 1 種類で、どれも parent と after（先に終わる必要があるノード）を持てる。
// 中にノードがあるものが「親」。親の番と進み具合は中の葉から決め、親に付けた after は中の全部にかかる
export const YOU = { decide: "決める", check: "確かめる", hand: "手を動かす", teach: "教える" };

export function model(items) {
  const byId = new Map(items.map((x) => [x.id, x]));
  const kids = new Map(items.map((x) => [x.id, []]));
  for (const x of items) if (x.parent) kids.get(x.parent).push(x);
  const up = (x) => (x.parent ? [byId.get(x.parent), ...up(byId.get(x.parent))] : []);
  const ancestors = (id) => up(byId.get(id)).map((a) => a.id);
  const rootOf = (x) => up(x).at(-1) ?? x;
  const subtree = (x) => [x, ...kids.get(x.id).flatMap(subtree)];
  const leavesOf = (x) => (kids.get(x.id).length ? kids.get(x.id).flatMap(leavesOf) : [x]);
  const leaves = items.filter((x) => !kids.get(x.id).length);
  const isDone = (id) => leavesOf(byId.get(id)).every((l) => l.done);

  // 葉どうしの前後。自分か親の after を、相手の中の葉まで開く
  const prev = new Map(leaves.map((x) => [x.id, [...new Set([x, ...up(x)].flatMap((n) => n.after).flatMap((a) => leavesOf(byId.get(a)).map((l) => l.id)))]]));
  const next = new Map(leaves.map((x) => [x.id, []]));
  for (const [id, ps] of prev) for (const p of ps) next.get(p).push(id);

  const leafState = (x) => (x.done ? "done" : !prev.get(x.id).every(isDone) ? "later" : x.type === "ai" ? "ai" : x.type === "ext" ? "wait" : "you");
  const tally = (ls) => {
    const n = { you: 0, ai: 0, wait: 0, later: 0, done: 0 };
    for (const l of ls) n[leafState(l)]++;
    const due = ls.filter((l) => !l.done && l.due).map((l) => l.due).sort()[0];
    return { ...n, total: ls.length, due };
  };
  const sum = (x) => tally(leavesOf(x));
  const state = (x) => {
    const n = sum(x);
    return n.you ? "you" : n.ai ? "ai" : n.wait ? "wait" : n.done === n.total ? "done" : "later";
  };

  // そのノードより前（後）にある葉すべて。自分の中は含めない
  const chain = (x, links) => {
    const mine = leavesOf(x).map((l) => l.id);
    const seen = new Set();
    const walk = (i) => links.get(i).forEach((n) => seen.has(n) || (seen.add(n), walk(n)));
    mine.forEach(walk);
    return new Set([...seen].filter((i) => !mine.includes(i)));
  };
  const before = (id) => chain(byId.get(id), prev);
  const after = (id) => chain(byId.get(id), next);

  // そのノードの外と直接つながるノード（書かれたとおりの相手。親を指していれば親）
  const directBefore = (x) => {
    const mine = new Set(subtree(x).map((n) => n.id));
    return [...new Set([...subtree(x), ...up(x)].flatMap((n) => n.after))].filter((i) => !mine.has(i));
  };
  const directAfter = (x) => {
    const mine = new Set(subtree(x).map((n) => n.id));
    const targets = new Set([...mine, ...ancestors(x.id)]);
    return items.filter((n) => !mine.has(n.id) && n.after.some((a) => targets.has(a))).map((n) => n.id);
  };

  // 見えている箱＝閉じた親があれば、いちばん外の閉じた親。無ければ自分
  const shownAs = (id, open) => ancestors(id).reverse().find((a) => !open.has(a)) ?? id;
  // 見えている矢印（同じ箱どうしは束ねて本数を持つ）
  const edges = (top, open) => {
    const map = new Map();
    for (const x of items) {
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
  return { byId, kids, leaves, state, isDone, sum, before, after, directBefore, directAfter, ancestors, shownAs, edges, rootOf, leavesOf };
}

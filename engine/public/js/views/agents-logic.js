// エージェントの一覧のまとめ方（PJ ラベルごと）。DOM を持たない（views/agents.js が、dotOf を渡して使う）。
// 同じ値でまとめ（空は「PJ なし」）、まとめの中は要対応（dotOf が "wait"）を先に、あとは渡された並び（最後に動いた順）のまま
export function byPj(list, dotOf) {
  const groups = new Map();
  for (const a of list) {
    const pj = a.pj || "";
    if (!groups.has(pj)) groups.set(pj, []);
    groups.get(pj).push(a);
  }
  const newest = (rows) => Math.max(0, ...rows.map((a) => Date.parse(a.lastTs) || 0));
  return [...groups.entries()]
    .map(([pj, rows]) => ({ pj, rows: [...rows.filter((a) => dotOf(a) === "wait"), ...rows.filter((a) => dotOf(a) !== "wait")] }))
    // まとめの並びは、その中でいちばん新しく動いた順。「PJ なし」は最後（同じなら名前順）
    .sort((x, y) => (x.pj === "") - (y.pj === "") || newest(y.rows) - newest(x.rows) || x.pj.localeCompare(y.pj) || 0);
}

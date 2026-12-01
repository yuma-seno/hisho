// 変化の画面の、並べ方の決まり。DOM を持たない（試験が直接呼べるように）。changes.js が使う。

// 行（机が渡した TODO×日の行）を日ごとにまとめる。only があればその TODO の行だけ。日の並び・日の中の並びは、渡された順のまま
export function groupByDay(rows, only = null) {
  const days = new Map();
  for (const r of rows) if (!only || r.todo === only) days.set(r.day, [...(days.get(r.day) ?? []), r]);
  return days;
}

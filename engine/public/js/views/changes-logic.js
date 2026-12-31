// 「変化」タブの、並べ方の決まり。DOM を持たない（試験が直接呼べるように）。flow-changes.js が使う。

// 行を日ごとにまとめる。only があればその todo の行だけ。日の並び・日の中の並びは、渡された順のまま
export function groupByDay(rows, only = null) {
  const days = new Map();
  for (const r of rows) if (!only || r.todo === only) days.set(r.day, [...(days.get(r.day) ?? []), r]);
  return days;
}

// 机が変わって取り直した先頭の 1 回分を、読み進めた一覧に重ねる。
// 先頭分の末尾が前の一覧にあれば、その続きを残す。なければ間が抜けるので、先頭分だけにする
export function mergeHead(items, hasMore, head) {
  const at = items?.findIndex((c) => c.id === head.items.at(-1)?.id) ?? -1;
  const rest = at < 0 ? [] : items.slice(at + 1);
  return rest.length ? { items: [...head.items, ...rest], hasMore } : { items: head.items, hasMore: head.hasMore };
}

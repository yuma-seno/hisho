// 履歴の、並べ方と言葉の決まり。DOM を持たない（試験が直接呼べるように）。flow-changes.js が使う。
import { WEIGHT_LABELS } from "./turns.js";

const ACTIONS = { add: "追加", update: "変更", done: "完了", drop: "取りやめ", reopen: "戻し", remove: "削除" };
export const actionLabel = (action) => ACTIONS[action] ?? action;

const FIELD_LABELS = { title: "題名", priority: "優先度", weight: "重さ", due: "期限" };
const shown = (field, v) => {
  if (v === undefined) return "なし";
  if (field === "weight") return WEIGHT_LABELS[v] ?? v;
  if (field === "due") return v.replace(/^\d{4}-(\d\d)-(\d\d)$/, (_, m, d) => `${Number(m)}/${Number(d)}`);
  return v;
};
// 記録の diff を、画面に並べる行（欄の名前・前・後）にする
export const diffRows = (diff) => (diff ?? []).map(({ field, before, after }) => ({ label: FIELD_LABELS[field], before: shown(field, before), after: shown(field, after) }));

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

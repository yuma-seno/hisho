// 使用量の積み上げ棒の段（DOM も状態も触らない純粋な所）。エージェント（誰が使ったか）と実行体（どのツールが使ったか）を、同じ形に組み立てる。
// 画面（usage.js）は、返ってきた段に色と高さを付けるだけ。試験から直接呼べるように、別のファイルにしてある
export const tokens = (t) => t.input + t.output + t.cacheRead + t.cacheWrite;
// 重み：集計（spend.ts）と同じ決め方。金額を出す実行体は金額、出さない実行体（Codex・Antigravity）はトークンの量
export const weight = (t) => (t.cost > 0 ? t.cost : tokens(t));

const mdOfKey = (k) => `${Number(k.slice(5, 7))}/${Number(k.slice(8, 10))}`; // YYYY-MM-DD → M/D

// 積み上げ棒（24 時間は 1 時間ごと、7 日は日ごと）。重い順に 4 つまで。ほかは「ほか」にまとめる（並び替えで色が変わらないように）。
// 控え（spend.ts の spendDetail）は、エージェントごと（rows・hours[].by・days[].by）と、実行体ごと（runtimeRows・hours[].byRuntime・days[].byRuntime）を持つ
export function stackBuckets(D, trend, by = "agent") {
  const rows = (by === "runtime" ? D.runtimeRows : D.rows) ?? [];
  const nameOf = (r) => (by === "runtime" ? r.runtime : r.agent);
  const key = by === "runtime" ? "byRuntime" : "by";
  const top = rows.filter((r) => weight(r.d7) > 0 || weight(r.h24) > 0).slice(0, 4).map(nameOf);
  const list = trend === "24h" ? D.hours : D.days;
  const buckets = list.map((b) => {
    const parts = top.map((a) => [a, (b[key] ?? {})[a] ?? 0]);
    const other = Object.entries(b[key] ?? {}).filter(([a]) => !top.includes(a)).reduce((n, [, v]) => n + v, 0);
    return { label: trend === "24h" ? `${new Date(b.t).getHours()}時` : mdOfKey(b.d), parts: [...parts, ["", other]], total: parts.reduce((n, [, v]) => n + v, 0) + other };
  });
  return { top, buckets };
}

// 使用量の積み上げ棒の段（DOM も状態も触らない純粋な所）。ダイアログは 2 つの積み方をする（#329）。
// 「すべて」（実行体をくらべる）は実行体ごとに積み、実行体を選ぶと、その実行体の中をエージェントごとに積む。
// 画面（usage.js）は、返ってきた段に色と高さを付けるだけ。試験から直接呼べるように、別のファイルにしてある
export const tokens = (t) => t.input + t.output + t.cacheRead + t.cacheWrite;
// 重み：集計（spend.ts）と同じ決め方。金額を出す実行体は金額、出さない実行体（Codex・Antigravity）はトークンの量
export const weight = (t) => (t.cost > 0 ? t.cost : tokens(t));

const mdOfKey = (k) => `${Number(k.slice(5, 7))}/${Number(k.slice(8, 10))}`; // YYYY-MM-DD → M/D
const slots = (D, trend) => (trend === "24h" ? D.hours : D.days) ?? [];
const spanOf = (trend) => (trend === "24h" ? "h24" : "d7");
const labelOf = (b, trend) => (trend === "24h" ? `${new Date(b.t).getHours()}時` : mdOfKey(b.d));

// 段を組む：top（重い順に 4 つまで）と、きざみごとの parts（[[名前, 重み], …, ["", ほか]]）。
// mapOf は、そのきざみの「名前 → 重み」の表（実行体ごとなら byRuntime、実行体の中のエージェントなら byRuntimeAgent[実行体]）
function stack(D, trend, top, mapOf) {
  const buckets = slots(D, trend).map((b) => {
    const m = mapOf(b) ?? {};
    const parts = top.map((k) => [k, m[k] ?? 0]);
    const other = Object.entries(m)
      .filter(([k]) => !top.includes(k))
      .reduce((n, [, v]) => n + v, 0);
    return { label: labelOf(b, trend), parts: [...parts, ["", other]], total: parts.reduce((n, [, v]) => n + v, 0) + other };
  });
  return { top, buckets };
}
// 重い順の名前（期間の合計で選ぶ。並びが変わると色も入れ替わるので、選ぶのは期間ごとの合計から）
const heaviest = (list, weightOf, span) =>
  list
    .map((x) => [x, weightOf(x, span)])
    .filter(([, w]) => w > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4)
    .map(([x]) => x);

// 実行体ごと（「すべて」の比較画面）。エージェントをまたいだ、どのツールがどれだけ使ったか
export function stackByRuntime(D, trend) {
  const span = spanOf(trend);
  const top = heaviest(D.runtimeRows ?? [], (r, s) => weight(r[s]), span).map((r) => r.runtime);
  return stack(D, trend, top, (b) => b.byRuntime);
}

// 実行体を選んだとき：その実行体の重みだけを、エージェントごとに積む（エージェント×実行体の、きざみごとの分）
export function stackByAgent(D, trend, runtime) {
  const span = spanOf(trend);
  const top = heaviest(D.rows ?? [], (r, s) => r.byRuntime?.[runtime]?.[s] ?? 0, span).map((r) => r.agent);
  return stack(D, trend, top, (b) => b.byRuntimeAgent?.[runtime]);
}

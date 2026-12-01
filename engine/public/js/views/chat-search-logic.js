// チャットの検索の、画面に依らない決まり（頼みの組み立て・当たった範囲の分け方）。DOM も import も持たない（試験が直接呼べるように）。

// 入力欄の値 → サーバーへの頼み（chatSearch の q・from・to）。何も入っていなければ null（頼まない）。
// 日時は、この端末の時刻帯で読んで瞬間（ISO）にして送る（画面の時刻の出し方と同じ）。範囲は [from, to)：
// 日付だけの終わりはその翌日の 0 時、時刻つきの終わりはその分（秒つきならその秒）の終わり。時刻は日付がある側だけ付く。読めない値はそのまま渡し、サーバーが断る
const instant = (date, time, endOf) => {
  const d = new Date(`${date}T${time || "00:00"}`);
  if (!isNaN(d) && endOf) time ? d.setTime(+d + (time.length > 5 ? 1000 : 60_000)) : d.setDate(d.getDate() + 1); // setDate は年 0〜99 も 1900 年代に読み替えない
  return isNaN(d) ? `${date}${time ? "T" + time : ""}` : d.toISOString();
};
export function requestOf({ q = "", fromDate = "", fromTime = "", toDate = "", toTime = "" }) {
  const word = String(q).trim();
  const from = fromDate ? instant(fromDate, fromTime) : "";
  const to = toDate ? instant(toDate, toTime, true) : "";
  if (!word && !from && !to) return null;
  return { ...(word ? { q: word } : {}), ...(from ? { from } : {}), ...(to ? { to } : {}) };
}

// 抜粋を、当たった範囲（[開始, 終わり)）で区切った部分 [{ text, hit }]。範囲が重なる・並びが逆・はみ出すときも、抜粋の全部が 1 度ずつ出る
export function partsOf(snippet, marks) {
  const s = String(snippet ?? "");
  const rs = [...(marks ?? [])]
    .filter((m) => Array.isArray(m) && Number.isInteger(m[0]) && Number.isInteger(m[1]))
    .map(([a, b]) => [Math.max(0, a), Math.min(s.length, b)])
    .filter(([a, b]) => a < b)
    .sort((x, y) => x[0] - y[0]);
  const out = [];
  let at = 0;
  for (const [a, b] of rs) {
    const from = Math.max(a, at);
    if (from >= b) continue;
    if (from > at) out.push({ text: s.slice(at, from), hit: false });
    out.push({ text: s.slice(from, b), hit: true });
    at = b;
  }
  if (at < s.length) out.push({ text: s.slice(at), hit: false });
  return out;
}

// 結果の上の 1 行：件数（上限で切れたときは全部の数も）
export const countText = (r) => (r.capped ? `新しい ${r.items.length} 件（全 ${r.total} 件）` : `${r.total} 件`);

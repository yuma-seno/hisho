// 画面の検索（全エージェントの会話から言葉で探す）の、1 件の見つけ方。view.ts の searchMsg が使う。空白の並びは 1 つに畳んでから探す。
// 見つからなければ null。q は小文字にしたもの
export function hitText(text: string, q: string): string | null {
  const t = text.replace(/\s+/g, " ");
  const j = t.toLowerCase().indexOf(q);
  return j < 0 ? null : (j > 40 ? "…" : "") + t.slice(Math.max(0, j - 40), j + q.length + 80);
}

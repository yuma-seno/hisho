// エージェントの PJ ラベル（agent.md の先頭の YAML の pj。例「経費精算」）。
// 画面が一覧をまとめるための自由文で、指示ではない（defHash は label と本文だけ。変えても会話は起こし直さない）。
// 値の整え方は label の cleanLabel のならい（見えない文字を除き、空なら未設定）。書き戻しは行単位で、YAML 全体は作り直さない

// label と同じく、囲みの属性や YAML に置いても形の崩れない字だけを残す
const UNSAFE = /[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}"<>=“”„‟‘’«»]/gu;

// PJ ラベルを整える。空・未設定は ""
export const cleanPj = (raw: unknown): string =>
  String(raw ?? "")
    .normalize("NFKC")
    .replace(UNSAFE, "")
    .replace(/\s+/g, " ")
    .trim();

// YAML に置く値。ふつうの語はそのまま、意味の変わる字（: # など）を含むときだけ "…" で囲む
const PLAIN = /^[\p{L}\p{N}][^:#\\[\]{}&*!|>'"%@`,]*$/u;
const scalar = (v: string) => (PLAIN.test(v) ? v : JSON.stringify(v));

// 先頭の YAML（--- で囲んだ所）の pj の行だけを書き換える。あれば置き換え、なければ足し、空なら外す。ほかの行はそのまま。
// 先頭に YAML がなければ、作る（本文はその後ろにそのまま）
export function withPj(raw: string, pj: string): string {
  const v = cleanPj(pj);
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const text = raw.replace(/\r\n/g, "\n");
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return ((v ? `---\npj: ${scalar(v)}\n---\n` : "") + text).replace(/\n/g, eol);
  const rest = text.slice(m[0].length);
  const lines = m[1].split("\n").filter((l) => !/^pj[ \t]*:/.test(l));
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  if (v) lines.push(`pj: ${scalar(v)}`);
  // ほかに書くものが残らないなら、囲みごと外す（pj だけの YAML を残さない）
  const block = lines.length ? `---\n${lines.join("\n")}\n---\n` : "";
  return (block + rest).replace(/\n/g, eol);
}

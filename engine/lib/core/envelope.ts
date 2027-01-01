// 届けるものの囲み（<workspace-message>）。エージェントの言葉・サーバーの知らせを、ユーザー本人の言葉と見分けられる形にする（核の部品：node 標準のみ）
// 本文に囲みに見える文字があれば、囲みと見分けられるように崩す。
// 全角・似た文字（ダッシュ類・下線・山かっこの類）・見えない文字・空白を挟んだものも、1 文字ずつ整えた形で探して崩す
const LOOKALIKE_DASH = /[‐-―−ー﹘﹣－˗⁃_]/g;
export function escapeBody(s: string) {
  let skel = "";
  const at: number[] = []; // skel の各位置（UTF-16 の単位）が、元の文字列のどこから来たか
  let i = 0;
  for (const ch of s) {
    const n = ch
      .normalize("NFKC")
      .replace(/[\p{Cf}\p{Default_Ignorable_Code_Point}]/gu, "")
      .toLowerCase()
      .replace(LOOKALIKE_DASH, "-")
      .replace(/[‹〈《⟨﹤]/g, "<")
      .replace(/[⁄∕]/g, "/");
    skel += n;
    for (let u = 0; u < n.length; u++) at.push(i);
    i += ch.length;
  }
  const starts = [...new Set([...skel.matchAll(/<\s*\/?\s*workspace[\s-]*message/g)].map((m) => at[m.index!]))].sort((a, b) => a - b);
  let out = "";
  let k = 0;
  for (const p of starts) (out += s.slice(k, p) + "&lt;"), (k = p + String.fromCodePoint(s.codePointAt(p)!).length);
  return out + s.slice(k);
}
export const unescapeBody = (s: string) => s.replace(/&lt;(\/?)workspace-message/gi, "<$1workspace-message");
const attr = (s: string) => s.replace(/["<>\n=“”„‟‘’«»＂]/g, " ");
// from は画面に出す名前、agent はエージェント名（サーバーが付けるので偽れない。サーバーの知らせは空）
// 前の版は、エージェント間の 1 通の末尾に返事の送り方の案内を添えていた。記録に残る分を、画面の吹き出しから transcript.ts が外す
export const PEER_NOTE_RE = /\n\n（この通常のレスポンスは相手に届きません。[^\n]*）$/; // 文言が版で違うので、頭だけで見る
export const wrap = (from: string, agent: string, body: string) => `<workspace-message from="${attr(from)}" agent="${attr(agent)}">\n${escapeBody(body)}\n</workspace-message>`;
export const serverNote = (body: string) => wrap("サーバー", "", body);

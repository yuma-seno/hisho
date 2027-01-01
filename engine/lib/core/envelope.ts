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
// エージェント間（agent が空でない）の 1 通の末尾に添える案内。会話の通常の出力は相手に届かない。画面の吹き出しからは transcript.ts が外す
export const PEER_NOTE_RE = /\n\n（この通常のレスポンスは相手に届きません。[^\n]*）$/; // 画面で外す。前の版の文言で記録された会話も外れるように、頭だけで見る
export const PEER_NOTE = '（この通常のレスポンスは相手に届きません。返事が必要なら send ツール（to: "<agent>"）で送ってください。秘書宛ての返事は send ではなく report ツールです。send は MCP ツールで、`hisho send` CLI は使いません。）';
export const wrap = (from: string, agent: string, body: string) => `<workspace-message from="${attr(from)}" agent="${attr(agent)}">\n${escapeBody(body)}${agent ? `\n\n${PEER_NOTE}` : ""}\n</workspace-message>`;
export const serverNote = (body: string) => wrap("サーバー", "", body);

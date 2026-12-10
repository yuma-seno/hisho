// Markdown の印の規則（1 つの「~」は字のまま・==語== は緑の印）を marked に足す。
// md.js が読み込み時に 1 回呼ぶ。tokenizer と extension を marked に渡すだけなので、
// DOM に頼らず、試験（test/md-mark.test.ts）からも直接呼べる（md.js は /vendor の marked を読むので import できない）。

// 中身は空白で始めず・終えず（== 語 == は印にしない。式の「a == b」も印にしない）
const HL = /^==(?!==)(\S(?:[^=]*?\S)?)==(?!=)/;

export function applyMarkRules(marked) {
  marked.use({
    tokenizer: {
      // 1 つの「~」で始まるときは、字として 1 個だけ出す（本家の 1 つの「~」の取り消し線を止める。
      // 「10~20件」「~/a ~/b」「A：~/a、B：~/b」が取り消し線になっていた）。「~~」は本家に任せる
      del(src) {
        if (src[0] === "~" && src[1] !== "~") return { type: "text", raw: "~", text: "~" };
        return false; // 本家の規則（2 個の「~」）に任せる
      },
    },
    extensions: [
      {
        name: "highlight",
        level: "inline",
        start(src) {
          const i = src.indexOf("==");
          return i < 0 ? undefined : i;
        },
        tokenizer(src) {
          const m = HL.exec(src);
          if (!m) return;
          return { type: "highlight", raw: m[0], text: m[1], tokens: this.lexer.inlineTokens(m[1]) };
        },
        renderer(t) {
          return `<mark class="pen">${this.parser.parseInline(t.tokens)}</mark>`;
        },
      },
    ],
  });
}

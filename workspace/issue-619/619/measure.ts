const R = process.cwd() + "/engine/lib/core/";
const { chatNotice } = await import(R + "chat-notice.ts");
const E = await import(R + "envelope.ts");
const desk = { resolveRef: () => undefined, oldRecord: () => undefined, messages: [] };
const base = { id: "m156", text: "本文", todos: ["n12"] };
for (const [k, s] of [["通常の書き込み", chatNotice(desk, base)], ["カードの回答", chatNotice(desk, { ...base, answer: {} })], ["エージェント同士の1通", E.wrap("メモ係", "memory-keeper", "本文")]] as const)
  console.log(k, "chars", [...s].length, "bytes", Buffer.byteLength(s));

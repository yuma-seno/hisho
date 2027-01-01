const E = "/home/runner/work/hisho/hisho/engine";
const { desk } = await import(E + "/lib/app/desk-instance.ts");
const { CARD, QUOTE, WHY } = await import(E + "/test/node-helpers.ts");
desk.edit("secretary", { ops: [{ op: "add", title: "締め日を決める", kind: "decide", priority: 50, card: { ...CARD, options: [...CARD.options, { value: "c", label: "20日", outcome: "来月から", good: "余裕がある", risk: "今月分が漏れる" }] }, ...QUOTE }], ...WHY });
process.exit(0);

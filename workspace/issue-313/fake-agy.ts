#!/usr/bin/env bun
// 偽の agy：hisho の Antigravity ドライバが読む stream-json を、実機の形どおりに出す。
// 本物の 1.5.30 で確かめた result.usage の形（累計・5 つの鍵）をそのまま使う。
let sent = 0;
let conversation = "agy-fake-1";
const out = (o: unknown) => process.stdout.write(JSON.stringify(o) + "\n");

function turn(text: string, first: boolean) {
  if (first) out({ event: "init", conversation_id: conversation, init: { cwd: process.cwd(), tools: [], permission_mode: "request-review" } });
  sent++;
  out({ event: "step_update", step_update: { conversation_id: conversation, step_index: sent * 10, state: "DONE", step_type: "user_input" } });
  out({ event: "step_update", step_update: { conversation_id: conversation, step_index: sent * 10 + 1, state: "DONE", step_type: "agent_response", text_delta: "了解しました。", duration_seconds: 1 } });
  // 累計：1 ターンごとに 400/34/12/800 ずつ増える（実機の 2 ターンの実測どおり）
  out({
    event: "result",
    result: {
      conversation_id: conversation,
      status: "SUCCESS",
      response: "了解しました。",
      duration_seconds: 1,
      num_turns: sent,
      usage: { input_tokens: 400 * sent, output_tokens: 34 * sent, thinking_tokens: 12 * sent, cache_read_tokens: 800 * sent, total_tokens: 434 * sent },
    },
  });
}

let first = true;
let buf = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (d) => {
  buf += d;
  for (;;) {
    const i = buf.indexOf("\n");
    if (i < 0) break;
    const line = buf.slice(0, i).trim();
    buf = buf.slice(i + 1);
    if (!line) continue;
    let o: any;
    try { o = JSON.parse(line); } catch { continue; }
    if (o?.event === "user") {
      turn(String(o?.message?.content ?? ""), first);
      first = false;
    }
  }
});
process.stdin.on("end", () => process.exit(0));

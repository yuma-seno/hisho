// Claude Code に渡す入力の列。順に渡し、ジェネレーターを閉じないので、プロセスは閉じるまで生き続ける
import type { SDKUserMessage } from "@anthropic-ai/claude-agent-sdk";

export class Inbox {
  private q: SDKUserMessage[] = [];
  private wake: (() => void) | null = null;
  // uuid を付けて渡す（会話ファイルにその uuid で残るので、落ちたときに届いていたかを確かめられる）。
  // あなたの書き込み（fromHuman）には origin（人の入力）を付ける。エージェントの言葉・サーバーの知らせには付けない
  push(m: { id: string; text: string; fromHuman: boolean }) {
    this.q.push({ type: "user", parent_tool_use_id: null, message: { role: "user", content: m.text }, uuid: m.id, ...(m.fromHuman ? { origin: { kind: "human" } } : {}) } as SDKUserMessage);
    this.wake?.();
  }
  async *stream() {
    for (;;) {
      while (this.q.length) yield this.q.shift()!;
      await new Promise<void>((r) => (this.wake = r));
      this.wake = null;
    }
  }
}

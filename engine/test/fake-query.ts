// session.test.ts 用の偽の query()。Agent SDK の代わりに、台本どおりのメッセージを返す。本物の claude は起こさない。
// - 渡された prompt（非同期の入力の列）を裏で読み、受け取ったものを received に積む
// - 返すものは、試験が emit（メッセージ）・fail（例外で終わる）・end（そのまま終わる）で入れる。close() は、本物と同じく列を終わらせる
export const made: FakeQuery[] = []; // 作られた順

const TAG_ENV = "CLAUDE_WORKSPACE_PROC"; // lib/os/proc.ts の TAG_ENV。値は「<印>/<エージェント名>」

type Item = { m: unknown } | { err: unknown } | { done: true };

export class FakeQuery {
  agent: string;
  received: any[] = []; // 入力の列から読んだもの（SDKUserMessage）
  closed = false;
  private out: Item[] = [];
  private wake: (() => void) | null = null;

  constructor(
    readonly options: any,
    prompt: AsyncIterable<any>,
  ) {
    this.agent = String(options?.env?.[TAG_ENV] ?? "").split("/").pop() ?? "";
    (async () => {
      try {
        for await (const m of prompt) this.received.push(m);
      } catch {}
    })();
  }

  private put(it: Item) {
    this.out.push(it);
    this.wake?.();
  }
  emit(m: unknown) {
    this.put({ m });
  }
  fail(e: unknown = new Error("boom")) {
    this.put({ err: e });
  }
  end() {
    this.put({ done: true });
  }
  close() {
    this.closed = true;
    this.put({ done: true });
  }
  async interrupt() {}
  async setModel() {}
  async applyFlagSettings() {}
  async stopTask() {}

  [Symbol.asyncIterator]() {
    const self = this;
    return {
      async next(): Promise<IteratorResult<any>> {
        for (;;) {
          const it = self.out.shift();
          if (it) {
            if ("m" in it) return { value: it.m, done: false };
            if ("err" in it) throw it.err;
            return { value: undefined, done: true };
          }
          await new Promise<void>((r) => (self.wake = r));
          self.wake = null;
        }
      },
      async return(): Promise<IteratorResult<any>> {
        return { value: undefined, done: true };
      },
    };
  }
}

export function fakeQuery(a: { prompt: AsyncIterable<any>; options?: any }) {
  const q = new FakeQuery(a.options, a.prompt);
  made.push(q);
  return q;
}

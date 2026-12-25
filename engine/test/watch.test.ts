// 裏の待ち受け（道具 watch_add。#514）の試験。エンジンが持つプロセスなので、会話の中断・閉じる操作では止まらず、終わりと時間切れを 1 回だけ届ける。
// 実行体の起こす口だけを偽物にし、道具は会話を起こすときに渡ったものを呼ぶ。待つコマンドは本物のプロセス
import "./preload.ts";
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { claudeDefReader } from "../lib/adapters/claude-code/definition.ts";
import { antigravityDefReader } from "../lib/adapters/antigravity/definition.ts";
import { codexDefReader } from "../lib/adapters/codex/definition.ts";
import type { Rec } from "../lib/core/agent-state.ts";
import { recoverAtBoot, type BootEnv } from "../lib/core/recovery.ts";
import type { LaunchSpec, RuntimeDriver, RuntimeEvent, RuntimeSession, ToolDef } from "../lib/core/ports.ts";

await import("../lib/boot/wire.ts");
const S = await import("../lib/app/session.ts");
const A = await import("../lib/app/agents.ts");
const { agentDir, ROOT } = await import("../lib/app/paths.ts");
const { snapshot } = await import("../lib/web/view.ts");
const { toolKitsFor } = await import("../lib/app/tool-kits.ts");
const { flush, rec } = await import("../lib/app/record.ts");

const READERS = { "claude-code": claudeDefReader, antigravity: antigravityDefReader, codex: codexDefReader };
type Runtime = keyof typeof READERS;

class Fake implements RuntimeSession {
  sent: string[] = [];
  interrupts = 0;
  private queue: RuntimeEvent[] = [];
  private wake: (() => void) | null = null;
  private done = false;
  constructor(readonly spec: LaunchSpec) {
    this.emit({ t: "connected", sessionId: spec.sessionId ?? "s" });
  }
  emit(e: RuntimeEvent) {
    this.queue.push(e);
    this.wake?.();
  }
  events: AsyncIterable<RuntimeEvent> = {
    [Symbol.asyncIterator]: () => ({
      next: async () => {
        while (!this.queue.length && !this.done) await new Promise<void>((r) => (this.wake = r));
        this.wake = null;
        return this.queue.length ? { value: this.queue.shift()!, done: false } : { value: undefined, done: true };
      },
    }),
  };
  send(m: { text: string }) {
    this.sent.push(m.text);
  }
  withdraw() {}
  async interrupt() {
    this.interrupts++;
  }
  close() {
    this.done = true;
    this.wake?.();
  }
}

const launched = new Map<string, Fake[]>(); // エージェントごとの、起こした会話（閉じて起こし直すと増える）
const real = new Map<string, RuntimeDriver>();
const names: string[] = [];
const pids: number[] = [];
const script = join(ROOT, "watch-helper.ts");

beforeAll(() => {
  for (const [id, reader] of Object.entries(READERS)) {
    const d = S.driverOf(id)!;
    real.set(id, d);
    S.registerDriver(
      Object.assign(Object.create(d), {
        preflight: () => ({ ok: true }),
        hasConversation: () => false,
        confirmDelivered: () => new Set<string>(),
        readTranscript: () => ({ items: [], next: "" }),
        release: () => {},
        start: (spec: LaunchSpec) => {
          const f = new Fake(spec);
          launched.set(spec.agent, [...(launched.get(spec.agent) ?? []), f]);
          return f;
        },
      }) as RuntimeDriver,
      reader,
    );
  }
  // 待つコマンドの役。<name>.started に自分の番号・作業フォルダ・PATH を書き、<name>.go ができたら出力して、指定のコードで終わる
  mkdirSync(ROOT, { recursive: true });
  writeFileSync(
    script,
    `import { existsSync, writeFileSync } from "node:fs";
const [base, code] = process.argv.slice(2);
writeFileSync(base + ".started", JSON.stringify({ pid: process.pid, cwd: process.cwd(), path: process.env.PATH ?? process.env.Path }));
while (!existsSync(base + ".go")) await Bun.sleep(20);
console.log("先頭の行");
console.log("x".repeat(100_000));
console.log("末尾の行");
process.exit(Number(code));
`,
  );
});

afterAll(() => {
  for (const n of names) {
    S.retireSession(n);
    rmSync(agentDir(n), { recursive: true, force: true });
  }
  for (const pid of pids)
    try {
      process.kill(pid, "SIGKILL");
    } catch {}
  for (const [id, d] of real) S.registerDriver(d, READERS[id as Runtime]);
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function until(cond: () => unknown, what: string, ms = 5000) {
  const end = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > end) throw new Error(`待ちきれない: ${what}`);
    await sleep(20);
  }
}
const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

// エージェントを 1 人作って会話を起こし、その会話に渡った道具を返す
async function agentOf(name: string, runtime: Runtime = "antigravity") {
  names.push(name);
  mkdirSync(agentDir(name), { recursive: true });
  writeFileSync(join(agentDir(name), "agent.md"), `---\nlabel: 見張り\nruntime: ${runtime}\ntools: [github-watch]\n---\n定義の本文\n`);
  A.loadAgents({ unreadable() {}, defChanged() {}, modelChanged() {}, procChanged() {}, removed() {} } as any, false);
  const s = S.sessionFor(name);
  s.deliver("こんにちは", { user: true });
  await until(() => launched.get(name)?.length, "会話が起きる");
  const rt = () => launched.get(name)!.at(-1)!;
  const tool = (n: string): ToolDef => {
    const t = rt().spec.tools.find((x) => x.name === n);
    if (!t) throw new Error(`道具 ${n} がない`);
    return t;
  };
  // 届いた文のうち、この待ち受けの説明を含むもの（起こし直した会話に届いた分も数える）
  const notices = (description: string) => launched.get(name)!.flatMap((f) => f.sent).filter((t) => t.includes(description));
  return { name, s, rt, tool, notices };
}

let seq = 0;
function waitCommand(code = 0) {
  const base = join(ROOT, `w${++seq}`);
  const command = `"${process.execPath}" "${script}" "${base}" ${code}`;
  const started = async () => {
    await until(() => existsSync(`${base}.started`) && readFileSync(`${base}.started`, "utf8").endsWith("}"), "コマンドが始まる");
    const info = JSON.parse(readFileSync(`${base}.started`, "utf8")) as { pid: number; cwd: string; path: string };
    pids.push(info.pid);
    return info;
  };
  return { command, started, ran: () => existsSync(`${base}.started`), finish: () => writeFileSync(`${base}.go`, "") };
}

const tasksOf = (name: string) => snapshot().find((x) => x.name === name)!.tasks;

describe("watch_add：裏の待ち受け", () => {
  for (const runtime of Object.keys(READERS) as Runtime[])
    test(`${runtime}：道具が会話に渡り、使い方の説明にも載る`, async () => {
      const a = await agentOf(`watch-has-${runtime}`, runtime);
      expect(a.tool("watch_add").name).toBe("watch_add");
      expect(a.rt().spec.toolInstructions).toContain("watch_add");
    });

  test("時間の上限は最長 2 時間", async () => {
    const a = await agentOf("watch-limit");
    const input = a.tool("watch_add").input as any;
    expect(input.safeParse({ command: "true", description: "d", timeout_seconds: 7200 }).success).toBe(true);
    expect(input.safeParse({ command: "true", description: "d", timeout_seconds: 7201 }).success).toBe(false);
  });

  test("すぐに戻り、会話と同じ作業フォルダ・PATH で動く。終わると、説明・終了コード・出力の末尾が 1 回だけ届く", async () => {
    const a = await agentOf("watch-run");
    const w = waitCommand(3);
    const r = await a.tool("watch_add").handle({ command: w.command, description: "承認を待つ" });
    expect(r.isError).toBeUndefined();
    const info = await w.started();
    expect(alive(info.pid)).toBe(true); // 終わる前に道具が戻っている
    expect(realpathSync(info.cwd)).toBe(realpathSync(ROOT));
    for (const kit of toolKitsFor("antigravity", false, ["github-watch"])) expect(info.path.split(delimiter)).toContain(join(kit.root, "bin"));

    w.finish();
    await until(() => a.notices("承認を待つ").length, "知らせが届く");
    await sleep(200);
    expect(a.notices("承認を待つ")).toHaveLength(1);
    const text = a.notices("承認を待つ")[0];
    expect(text).toContain("終了コード: 3");
    expect(text).toContain("末尾の行");
    expect(text).not.toContain("先頭の行");
    expect(text.length).toBeLessThan(6000);
    expect(tasksOf("watch-run")).toEqual([]);
  });

  test("親が標準出力を閉じた孫を残して終わっても、孫まで止める", async () => {
    const a = await agentOf("watch-reap-grand");
    const grandScript = join(ROOT, "grand.ts");
    const pidFile = join(ROOT, "grand.pid");
    const parentScript = join(ROOT, "parent.ts");
    writeFileSync(grandScript, `import { writeFileSync } from "node:fs"; writeFileSync(${JSON.stringify(pidFile)}, String(process.pid)); await Bun.sleep(60_000);`);
    // 孫が自分の番号を書き終えてから親が終わる（先に終わると、書く前に group.kill() で止められる）
    writeFileSync(
      parentScript,
      `import { existsSync, readFileSync } from "node:fs";
const p = Bun.spawn([process.execPath, ${JSON.stringify(grandScript)}], { stdio: ["ignore", "ignore", "ignore"] });
p.unref();
while (!existsSync(${JSON.stringify(pidFile)}) || !/^\\d+$/.test(readFileSync(${JSON.stringify(pidFile)}, "utf8"))) await Bun.sleep(10);
process.exit(0);`,
    );
    await a.tool("watch_add").handle({ command: `"${process.execPath}" "${parentScript}"`, description: "孫を残す見張り" });
    await until(() => existsSync(pidFile) && /^\d+$/.test(readFileSync(pidFile, "utf8")), "孫が始まる");
    const grandPid = Number(readFileSync(pidFile, "utf8"));
    pids.push(grandPid);
    await until(() => a.notices("孫を残す見張り").length, "知らせが届く");
    await until(() => !alive(grandPid), "孫も止まる");
  });

  test("作業中のユーザーの発言と中断でも、見張りは止まらず、発言はすぐ届く", async () => {
    const a = await agentOf("watch-busy");
    a.rt().emit({ t: "state", busy: true });
    const w = waitCommand();
    await a.tool("watch_add").handle({ command: w.command, description: "作業中の見張り" });
    const { pid } = await w.started();
    a.s.deliver("途中の発言", { user: true });
    expect(a.rt().sent).toContain("途中の発言");
    a.s.interrupt();
    await sleep(100);
    expect(alive(pid)).toBe(true);
    w.finish();
    await until(() => a.notices("作業中の見張り").length, "知らせが届く");
  });

  test("手すきで会話が閉じても止まらず、画面の一覧に残る（手すきの判定には数えない）。終わると会話を起こして届ける", async () => {
    const a = await agentOf("watch-idle");
    const w = waitCommand();
    await a.tool("watch_add").handle({ command: w.command, description: "閉じたあとの見張り" });
    const { pid } = await w.started();
    a.s.close(); // 手すきの閉じ方・定義の変更の起こし直しと同じ後始末
    await sleep(100);
    expect(alive(pid)).toBe(true);
    expect(tasksOf("watch-idle")).toMatchObject([{ description: "閉じたあとの見張り", ambient: true }]);

    w.finish();
    await until(() => a.notices("閉じたあとの見張り").length, "会話が起きて知らせが届く");
    expect(launched.get("watch-idle")).toHaveLength(2);
  });

  test("時間切れはコマンドを止めて、1 回だけ知らせる", async () => {
    const a = await agentOf("watch-timeout");
    const w = waitCommand();
    await a.tool("watch_add").handle({ command: w.command, description: "切れる見張り", timeout_seconds: 1 });
    const { pid } = await w.started();
    await until(() => a.notices("切れる見張り").length, "時間切れの知らせ");
    await until(() => !alive(pid), "コマンドが止まる");
    await sleep(200);
    expect(a.notices("切れる見張り")).toHaveLength(1);
    expect(a.notices("切れる見張り")[0]).toContain("時間切れ");
  });

  test("サーバーを起動し直して失われた分は、本人に 1 回だけ知らせる。自動では再開しない", async () => {
    const a = await agentOf("watch-restart");
    const w = waitCommand();
    await a.tool("watch_add").handle({ command: w.command, description: "起動し直しで消える見張り" });
    await w.started();
    flush();
    // 起動し直したサーバーが読むのと同じ、書き出された控え。何を控えるかは試験で決めない
    const saved = JSON.parse(readFileSync(join(agentDir(a.name), "session.json"), "utf8")) as Rec;
    const told: [string, string][] = [];
    const env: BootEnv = {
      secretary: "sec",
      recorded: () => [a.name],
      rec: () => saved,
      save: () => {},
      reap: () => {},
      hasConversation: () => true,
      confirmDelivered: () => new Set(),
      takeRetiredPending: () => [],
      loadAgents: () => {},
      hasAgent: (n) => n === a.name,
      notify: (to, body) => void told.push([to, body]),
      deliver: () => {},
      startupNotes: () => [],
      log: () => {},
    };
    const lost = () => told.filter(([to, body]) => to === a.name && body.includes("起動し直しで消える見張り")).length;
    recoverAtBoot(env);
    expect(lost()).toBe(1);
    recoverAtBoot(env); // 知らせたものは控えから外れる
    expect(lost()).toBe(1);
  });

  for (const [how, stop] of [
    ["画面から 1 つ止める", (a: Awaited<ReturnType<typeof agentOf>>) => a.s.stopTask(tasksOf(a.name)[0].id)],
    ["会話を作り直す", (a: Awaited<ReturnType<typeof agentOf>>) => S.rebuildSession(a.name)],
    ["全エージェント停止", () => void S.pauseAgents()],
    ["エージェントをしまう", (a: Awaited<ReturnType<typeof agentOf>>) => S.retireSession(a.name)],
  ] as const)
    test(`${how}と、見張りは止まる`, async () => {
      const a = await agentOf(`watch-stop-${++seq}`);
      const w = waitCommand();
      await a.tool("watch_add").handle({ command: w.command, description: "止める見張り" });
      const { pid } = await w.started();
      try {
        stop(a);
        await until(() => !alive(pid), "コマンドが止まる");
        expect(rec(a.name).watches).toBeUndefined();
        S.resumeAgents(); // 停止中の届けは待ちに置かれるので、再開してから確かめる（停止していなければ何もしない）
        await sleep(300);
        expect(a.notices("止める見張り")).toEqual([]); // 止めたものは、終わりの知らせを届けない
      } finally {
        S.resumeAgents();
      }
    });
});

describe("watch_add：すべて許可がオフ", () => {
  // 許可のカードが出るまで待つ
  async function card(name: string) {
    const find = () => [...S.pending.values()].find((p) => p.sess.agent === name && p.kind === "permission") as any;
    await until(find, "許可のカード");
    return find();
  }

  for (const decision of ["allow", "deny"] as const)
    test(`コマンドの全文をカードに出し、${decision === "allow" ? "許可されたら始める" : "断られたら始めず、断られたことを知らせる"}`, async () => {
      S.setAutoApprove(false);
      try {
        const a = await agentOf(`watch-perm-${decision}`);
        const w = waitCommand();
        const call = a.tool("watch_add").handle({ command: w.command, description: "許可の要る見張り" });
        const c = await card(a.name);
        expect(c.card.text).toContain(w.command);
        await sleep(300);
        expect(w.ran()).toBe(false);
        c.resolve({ decision });
        const r = await call;
        if (decision === "allow") {
          await w.started();
          w.finish();
          await until(() => a.notices("許可の要る見張り").length, "知らせが届く");
        } else {
          await until(() => r.isError || a.notices("許可の要る見張り").length, "断られたことが分かる");
          await sleep(300);
          expect(w.ran()).toBe(false);
        }
      } finally {
        S.setAutoApprove(true);
      }
    });

  for (const [how, abort] of [
    ["中断", (a: Awaited<ReturnType<typeof agentOf>>) => a.s.interrupt()],
    ["ターン終了", (a: Awaited<ReturnType<typeof agentOf>>) => a.rt().emit({ t: "turnEnd", ok: true })],
    ["呼び出しの取り消し", (_a: Awaited<ReturnType<typeof agentOf>>, ctrl: AbortController) => ctrl.abort()],
  ] as const)
    test(`許可待ち中に${how}が起きると、カードが消えて始めない`, async () => {
      S.setAutoApprove(false);
      try {
        const a = await agentOf(`watch-perm-abort-${++seq}`);
        const w = waitCommand();
        const ctrl = new AbortController();
        const call = a.tool("watch_add").handle({ command: w.command, description: "取り消される見張り" }, ctrl.signal);
        const c = await card(a.name);
        abort(a, ctrl);
        const r = await call;
        expect(r.isError).toBe(true);
        expect([...S.pending.values()].some((p) => p.id === c.id)).toBe(false);
        await sleep(200);
        expect(w.ran()).toBe(false);
      } finally {
        S.setAutoApprove(true);
      }
    });

  test("すでに取消済みの呼び出しでは、カードを出さずに断る", async () => {
    S.setAutoApprove(false);
    try {
      const a = await agentOf("watch-perm-preaborted");
      const w = waitCommand();
      const ctrl = new AbortController();
      ctrl.abort();
      const r = await a.tool("watch_add").handle({ command: w.command, description: "既に取消済み" }, ctrl.signal);
      expect(r.isError).toBe(true);
      expect([...S.pending.values()].some((p) => p.sess.agent === a.name)).toBe(false);
      expect(w.ran()).toBe(false);
    } finally {
      S.setAutoApprove(true);
    }
  });
});

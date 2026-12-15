// exe は Claude Code を抱えない（m602 A）の試験：いつも findClaude() を通る・無いとき／古いときの知らせ。
// 本物の claude は起こさない（run・find・fs は差し替える）。時計は使わない
import { afterAll, describe, expect, test } from "bun:test";
import { findExecutables, claudeNeeded } from "../lib/boot/executables.ts";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AgentApp } from "@agentclientprotocol/sdk/unstable";
import { claudeDriver, claudeProfile } from "../lib/adapters/claude-code/driver.ts";
import { CLAUDE_MISSING, isOlder, parseVersion, reportClaude, runVersion, sdkClaudeVersion, versionProblem, watchClaude } from "../lib/adapters/claude-code/startup-check.ts";
import type { LaunchSpec, ProcessHost, RuntimeHost } from "../lib/core/ports.ts";
import { TAG_ENV } from "../lib/os/proc.ts";

const root = mkdtempSync(join(tmpdir(), "aw-claude-startup-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const os: ProcessHost = { detached: true, tagEnv: (a) => ({ [TAG_ENV]: `S/${a}` }), group: () => ({ add: () => true, kill() {} }), killTree() {}, cmdlineOf: () => "" };
const host: RuntimeHost = { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} };
  const spec = (agent: string): LaunchSpec => ({ agent, resume: false, title: "t", cwd: root, instructions: "i", tools: [], toolInstructions: "", toolKits: [], memoryDir: join(root, "memory"), agentHome: join(root, "a"), hishoHome: root });

describe("driver：いつも findClaude() を通る", () => {
  const withEnv = <T>(env: Record<string, string | undefined>, fn: () => T): T => {
    const saved: Record<string, string | undefined> = {};
    for (const k of Object.keys(env)) {
      saved[k] = process.env[k];
      if (env[k] === undefined) delete process.env[k];
      else process.env[k] = env[k];
    }
    try {
      return fn();
    } finally {
      for (const k of Object.keys(env)) {
        if (saved[k] === undefined) delete process.env[k];
        else process.env[k] = saved[k];
      }
    }
  };
  const bin = join(root, "bin");
  mkdirSync(bin, { recursive: true });
  const exe = join(bin, process.platform === "win32" ? "claude.exe" : "claude");
  writeFileSync(exe, "x");
  const noopAgent = () => new AgentApp().onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} })).onRequest("session/new", () => ({ sessionId: "s-1" }));
  const mk = (find?: any) =>
    claudeDriver({
      homes: () => [root],
      claudeDir: root,
      os,
      ...(find ? { find } : {}),
      transport: () => ({ stream: noopAgent(), close() {} }),
    });

  test("HISHO_CLAUDE がなくても、PATH の claude を CLAUDE_CODE_EXECUTABLE に渡す", () => {
    withEnv({ HISHO_CLAUDE: undefined, PATH: bin }, () => {
      const d = mk();
      expect(d.preflight()).toEqual({ ok: true });
      const cfg = claudeProfile({ claudeDir: root, os }).launch(spec("bob"), []);
      expect(cfg.env.CLAUDE_CODE_EXECUTABLE).toBe(exe);
      d.start(spec("bob"), host).close();
    });
  });
  test("claude が PATH にも無ければ、preflight が止める（理由に入れ方を含む）。同梱の exe は探さない", () => {
    const empty = join(root, "empty");
    mkdirSync(empty, { recursive: true });
    withEnv({ HISHO_CLAUDE: undefined, PATH: empty }, () => {
      const r = mk().preflight();
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.message).toContain("npm i -g @anthropic-ai/claude-code");
    });
  });
  test("node の cli.js のときは、executable に node も渡す", () => {
    const cfg = claudeProfile({ claudeDir: root, os, find: () => ({ ok: true, launch: { path: "/x/cli.js", node: "/n/node" } }) }).launch(spec("bob"), []);
    expect(cfg.env.CLAUDE_CODE_EXECUTABLE).toBe("/x/cli.js");
    expect((cfg.newSessionParams._meta as any).claudeCode.options.executable).toBe("/n/node");
  });
});

describe("版の確かめ（startup-check.ts）", () => {
  test("claude --version の出力から版を取り、古いか新しいかを比べる", () => {
    expect(parseVersion("2.1.319 (Claude Code)\n")).toEqual([2, 1, 319]);
    expect(parseVersion("なにか")).toBeNull();
    expect(isOlder([2, 1, 318], [2, 1, 319])).toBe(true);
    expect(isOlder([2, 0, 999], [2, 1, 0])).toBe(true);
    expect(isOlder([1, 9, 9], [2, 0, 0])).toBe(true);
    expect(isOlder([2, 1, 319], [2, 1, 319])).toBe(false);
    expect(isOlder([2, 1, 320], [2, 1, 319])).toBe(false);
    expect(isOlder([2, 2, 0], [2, 1, 319])).toBe(false);
  });
  const L = { path: "/x/claude" };
  test("SDK の組より古ければ知らせの文を返す。同じか新しければ null", async () => {
    expect(await versionProblem(L, "2.1.319", async () => "2.1.300 (Claude Code)")).toContain("2.1.300");
    expect(await versionProblem(L, "2.1.319", async () => "2.1.319 (Claude Code)")).toBeNull();
    expect(await versionProblem(L, "2.1.319", async () => "3.0.0")).toBeNull();
  });
  test("出力が読めない・SDK の版が分からないときは知らせない（止めない）。SDK の版が分からなければ claude も動かさない", async () => {
    const logs: string[] = [];
    expect(await versionProblem(L, "2.1.319", async () => null, (m) => logs.push(m))).toBeNull();
    expect(await versionProblem(L, "2.1.319", async () => "???", (m) => logs.push(m))).toBeNull();
    expect(logs).toHaveLength(2);
    let ran = 0;
    expect(await versionProblem(L, null, async () => (ran++, "1.0.0"))).toBeNull();
    expect(ran).toBe(0);
  });
  test("依存の SDK から、組の版が読める", () => {
    expect(sdkClaudeVersion()).toMatch(/^\d+\.\d+\.\d+$/);
  });
});

// [異常] の偽物。本物（app/alerts.ts）と同じく、上げたままの key を重ねて上げず、上げていない key は下げない
const fakeAlerts = () => {
  const on = new Map<string, string>();
  const calls: string[] = [];
  return {
    on,
    calls,
    alerts: {
      raise: (k: string, m: string) => (on.has(k) ? false : (on.set(k, m), calls.push(`raise:${k}`), true)),
      resolve: (k: string) => (on.delete(k) ? (calls.push(`resolve:${k}`), true) : false),
    },
  };
};
const MISSING = () => ({ ok: false as const, message: "claude（Claude Code）が PATH に見つからない。Claude Code（claude）を入れる（npm i -g @anthropic-ai/claude-code）" });
const FOUND = () => ({ ok: true as const, launch: { path: "/c" } });

describe("見つからない間の見回り（watchClaude）", () => {
  test("見つからなければ [異常] を上げる（入れ方・持っていること・hisho restart を添える）。毎分呼んでも 1 回だけ。起こさない", () => {
    const a = fakeAlerts();
    let reopened = 0;
    for (let i = 0; i < 3; i++) watchClaude({ find: MISSING, alerts: a.alerts, reopen: () => void reopened++ });
    expect(a.calls).toEqual([`raise:${CLAUDE_MISSING}`]);
    const msg = a.on.get(CLAUDE_MISSING)!;
    expect(msg).toContain("npm i -g @anthropic-ai/claude-code");
    expect(msg).toContain("持っていて");
    expect(msg).toContain("hisho restart");
    expect(reopened).toBe(0);
  });
  test("新しい版の控えの会話が届け物を持っているときだけ、起動し直すと失う件数を文に添える", () => {
    const a = fakeAlerts();
    watchClaude({ find: MISSING, alerts: a.alerts, reopen: () => {}, held: () => 2 });
    expect(a.on.get(CLAUDE_MISSING)).toContain("新しい版の控えの会話 2 件は、起動し直すと持っている届け物を失う");
    const b = fakeAlerts();
    watchClaude({ find: MISSING, alerts: b.alerts, reopen: () => {}, held: () => 0 });
    expect(b.on.get(CLAUDE_MISSING)).not.toContain("新しい版の控え");
    const c = fakeAlerts();
    watchClaude({ find: MISSING, alerts: c.alerts, reopen: () => {} });
    expect(c.on.get(CLAUDE_MISSING)).not.toContain("新しい版の控え");
  });
  test("見つかったら、上げていた [異常] を下げて、持っていた配達を起こす。上げていなければ何も出さないが、起こしは毎回呼ぶ（持っていたものを取りこぼさない）", () => {
    const a = fakeAlerts();
    let reopened = 0;
    const reopen = () => void reopened++;
    watchClaude({ find: MISSING, alerts: a.alerts, reopen });
    watchClaude({ find: FOUND, alerts: a.alerts, reopen });
    expect(a.calls).toEqual([`raise:${CLAUDE_MISSING}`, `resolve:${CLAUDE_MISSING}`]);
    expect(reopened).toBe(1);
    watchClaude({ find: FOUND, alerts: a.alerts, reopen });
    expect(a.calls).toHaveLength(2);
    expect(reopened).toBe(2);
    // また無くなれば、また上げる
    watchClaude({ find: MISSING, alerts: a.alerts, reopen });
    expect(a.calls.at(-1)).toBe(`raise:${CLAUDE_MISSING}`);
  });
  test("need が要らないと言えば、[異常] を上げず、上げていたものは下げる。reopen は呼ばない（見つかっていないので、現行どおり）", () => {
    const a = fakeAlerts();
    let reopened = 0;
    const reopen = () => void reopened++;
    watchClaude({ find: MISSING, alerts: a.alerts, reopen }); // まず必要なときに上げる
    expect(a.calls).toEqual([`raise:${CLAUDE_MISSING}`]);
    watchClaude({ find: MISSING, alerts: a.alerts, reopen, need: { needed: () => false } });
    expect(a.calls).toEqual([`raise:${CLAUDE_MISSING}`, `resolve:${CLAUDE_MISSING}`]);
    expect(reopened).toBe(0);
    watchClaude({ find: MISSING, alerts: a.alerts, reopen, need: { needed: () => false } }); // もう上がっていないので、何も出さない
    expect(a.calls).toHaveLength(2);
  });
  test("need が要ると言えば、今までどおり上げる", () => {
    const a = fakeAlerts();
    watchClaude({ find: MISSING, alerts: a.alerts, reopen: () => {}, need: { needed: () => true } });
    expect(a.calls).toEqual([`raise:${CLAUDE_MISSING}`]);
  });
});

describe("起動のときの知らせ（reportClaude）", () => {
  const mkEnv = (find: any, run?: any, sdkVersion: string | null = "2.1.319") => {
    const logs: string[] = [];
    const told: string[] = [];
    const a = fakeAlerts();
    let reopened = 0;
    return { logs, told, a, reopened: () => reopened, o: { log: (m: string) => logs.push(m), tell: (m: string) => told.push(m), alerts: a.alerts, reopen: () => void reopened++, find, run, sdkVersion } };
  };
  test("claude が見つからなければ、[異常] に出す（秘書への知らせは alerts が出すので、tell は呼ばない）。版は確かめない", async () => {
    let ran = 0;
    const e = mkEnv(MISSING, async () => (ran++, "1.0.0"));
    await reportClaude(e.o);
    expect(e.a.calls).toEqual([`raise:${CLAUDE_MISSING}`]);
    expect(e.told).toEqual([]);
    expect(ran).toBe(0);
  });
  test("見つかっていれば [異常] を出さない。前回の [異常] が残っていれば下げる", async () => {
    const e = mkEnv(FOUND, async () => "2.1.319");
    e.a.alerts.raise(CLAUDE_MISSING, "前回");
    await reportClaude(e.o);
    expect(e.a.on.size).toBe(0);
    expect(e.reopened()).toBe(1);
  });
  test("古ければ 1 回だけ知らせる。新しければ何も知らせない", async () => {
    const old = mkEnv(() => ({ ok: true, launch: { path: "/c" } }), async () => "2.0.0");
    await reportClaude(old.o);
    expect(old.told).toHaveLength(1);
    expect(old.told[0]).toContain("古い");
    const ok = mkEnv(() => ({ ok: true, launch: { path: "/c" } }), async () => "2.1.319");
    await reportClaude(ok.o);
    expect(ok.told).toEqual([]);
  });
  test("版の確かめが投げても、起動は続く（reportClaude は投げない。ログだけ）", async () => {
    const e = mkEnv(
      () => ({ ok: true, launch: { path: "/c" } }),
      async () => {
        throw new Error("spawn 失敗");
      },
    );
    await reportClaude(e.o);
    expect(e.told).toEqual([]);
    expect(e.logs.join("\n")).toContain("spawn 失敗");
  });
  test("claude が無くても、ほかの実行体があって claude-code を使うエージェントがいなければ [異常] を上げない（Codex だけの PC）", async () => {
    // 本物の判定口（boot/executables.ts）で、Codex だけが使える状態を作る
    const bin = mkdtempSync(join(tmpdir(), "aw-claude-need-"));
    afterAll(() => rmSync(bin, { recursive: true, force: true }));
    writeFileSync(join(bin, process.platform === "win32" ? "codex.exe" : "codex"), "x");
    const env: Record<string, string | undefined> = { ...process.env, PATH: bin };
    for (const k of ["HISHO_CLAUDE", "HISHO_AGY", "HISHO_CODEX"]) delete env[k];
    const list = findExecutables(env, process.platform);
    expect(list.filter((e) => e.ok).map((e) => e.id)).toEqual(["codex"]); // 準備の確認：codex だけ使える
    const e = mkEnv(MISSING);
    await reportClaude({ ...e.o, need: { needed: () => claudeNeeded([], list) } }); // エージェントは誰も claude-code を使わない
    expect(e.a.calls).toEqual([]); // [異常] は出ない
  });

  test("claude が見つかっていても、claude-code を使う筋が無ければ版を確かめない（ほかの実行体で動く PC に、claude の版の知らせを出さない）", async () => {
    let ran = 0;
    const e = mkEnv(FOUND, async () => (ran++, "1.0.0")); // 古い版を返す。確かめていれば知らせが出る
    await reportClaude({ ...e.o, need: { needed: () => false } });
    expect(ran).toBe(0);
    expect(e.told).toEqual([]);
    expect(e.a.calls).toEqual([]); // 見つかっているので [異常] も出さない
  });
});

describe("claude --version を動かす（runVersion）", () => {
  test("node で cli.js を動かして出力を返す。動かせなければ null", async () => {
    const js = join(root, "fake-claude.js");
    writeFileSync(js, 'console.log("2.1.400 (Claude Code)");');
    expect(await runVersion({ path: js, node: process.execPath })).toContain("2.1.400");
    expect(await runVersion({ path: join(root, "ない.js"), node: process.execPath })).toBeNull();
  });
});

// Antigravity の実行体（adapters/antigravity）の ACP プロファイル試験。
// 本物の agy は起こさず、antigravityProfile・quotaOf・modelLabel・detectToolSubagent・定義読みを検証する。
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AgentApp } from "@agentclientprotocol/sdk/unstable";
import { findAgy } from "../lib/adapters/antigravity/agy-path.ts";
import { antigravityDefReader } from "../lib/adapters/antigravity/definition.ts";
import { antigravityDriver, antigravityProfile, effortLabel, modelLabel, quotaOf } from "../lib/adapters/antigravity/driver.ts";
import type { LaunchSpec, ProcessHost, RuntimeEvent, RuntimeHost } from "../lib/core/ports.ts";

const root = mkdtempSync(join(tmpdir(), "aw-agy-acp-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const os: ProcessHost = {
  detached: true,
  tagEnv: (a) => ({ HISHO_TEST_PROC: `S/${a}` }),
  group: () => ({ add: () => true, kill() {} }),
  killTree() {},
  cmdlineOf: () => "",
};

const spec = (home: string, over: Partial<LaunchSpec> = {}): LaunchSpec => ({
  agent: "bob",
  sessionId: "conv-1",
  resume: false,
  title: "ボブ",
  cwd: root,
  instructions: "指示",
  model: "gemini-4-hydrogen-high",
  effort: "high",
  tools: [],
  toolInstructions: "",
  toolKits: [{ id: "hisho", root: join(root, "kit") }],
  agentSkills: join(root, "agent-skills"),
  autoApprove: true,
  agentHome: home,
  hishoHome: join(root, "hisho"),
  ...over,
});

describe("Antigravity ACP プロファイル", () => {
  test("launch は agy acp --stdio・_meta.antigravity.systemPrompt.append・additionalDirectories・mode を組み立てる", () => {
    const home = join(root, "h1");
    const p = antigravityProfile({ os, find: () => ({ ok: true, path: "/usr/bin/agy" }) });
    const autoCfg = p.launch(spec(home, { autoApprove: true }), []);
    expect(autoCfg.command).toBe("/usr/bin/agy");
    expect(autoCfg.args).toEqual(["acp", "--stdio", "--dangerously-skip-permissions"]);
    expect(autoCfg.initialMode).toBe("auto");
    expect((autoCfg.newSessionParams._meta as any).antigravity.systemPrompt.append).toBe("指示");
    expect(autoCfg.newSessionParams.additionalDirectories).toEqual([join(root, "agent-skills")]); // 道具の根は渡さない（コマンドは PATH で届く）

    const askCfg = p.launch(spec(home, { autoApprove: false }), []);
    expect(askCfg.args).toEqual(["acp", "--stdio"]);
    expect(askCfg.initialMode).toBe("default");
  });

  test("invoke_subagent の tool_call（in_progress→completed）が tasks のサブエージェント行になる", async () => {
    const home = join(root, "h2");
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => ({ sessionId: "agy-1" }))
      .onRequest("session/prompt", async (ctx) => {
        await ctx.client.notify("session/update", {
          sessionId: ctx.params.sessionId,
          update: {
            sessionUpdate: "tool_call",
            toolCallId: "sub-call-1",
            rawInput: { Role: "Researcher", TypeName: "research", Prompt: "仕様確認" },
            status: "in_progress",
            kind: "other",
            title: "Run invoke_subagent",
          },
        });
        await ctx.client.notify("session/update", {
          sessionId: ctx.params.sessionId,
          update: {
            sessionUpdate: "tool_call_update",
            toolCallId: "sub-call-1",
            status: "completed",
            rawOutput: "OK",
          },
        });
        return { stopReason: "end_turn" };
      });
    const d = antigravityDriver({ homes: () => [home], os, find: () => ({ ok: true, path: "/usr/bin/agy" }), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "allow" }), log() {}, onSpawn() {} };
    const rt = d.start(spec(home), host);
    rt.send({ id: "d1", text: "調べて", fromHuman: true });
    const evs: RuntimeEvent[] = [];
    for await (const e of rt.events) {
      evs.push(e);
      if (e.t === "state" && !e.busy) break;
    }
    expect(evs.some((e) => e.t === "tasks" && e.list.some((t) => t.kind === "agent" && t.label === "Researcher" && t.title === "仕様確認"))).toBe(true);
    expect(evs.some((e) => e.t === "tasks" && e.list.length === 0)).toBe(true);
    rt.close();
  });

  test("quotaOf：5h・weekly を使った割合（1 - remaining_fraction）と resetsAt に直す", () => {
    const r = quotaOf({
      command: {
        data: {
          groups: [
            { name: "Gemini", buckets: [{ id: "g-w", window: "weekly", remaining_fraction: 0.7 }, { id: "g-5", window: "5h", remaining_fraction: 0.9, reset_time: "2026-12-01T00:00:00Z" }] },
          ],
        },
      },
    });
    expect(r.windows.map((w) => [w.id, w.usedPercent, w.main])).toEqual([
      ["five_hour", 10, true],
      ["seven_day", 30, true],
    ]);
  });

  test("modelLabel・effortLabel・定義（antigravityDefReader）・findAgy の解決", () => {
    expect(modelLabel("gemini-4-hydrogen-high")).toBe("Gemini 4 Hydrogen High");
    expect(effortLabel("xhigh")).toBe("XHigh");
    expect(antigravityDefReader.read(root, { model: "gemini-4-neon-high", effort: "HIGH", skipPermissions: true })).toMatchObject({
      model: "gemini-4-neon-high",
      effort: "high",
      driverConfig: { skipPermissions: true },
    });
    expect(findAgy({ HISHO_AGY: "/missing/agy" }).ok).toBe(false);
  });
  test("利用枠は会話なしで agy -p /usage から取る。cwd は固定の場所、プロセスは quota:antigravity の group に入れて終わりに止める", async () => {
    const { EventEmitter } = await import("node:events");
    const groups: string[] = [];
    let added = 0;
    let killed = 0;
    const gos: ProcessHost = { ...os, group: (a) => (groups.push(a), { add: () => (added++, true), kill: () => void killed++ }) };
    const calls: any[] = [];
    const spawn = (cmd: string, args: string[], o: any) => {
      calls.push({ cmd, args, cwd: o.cwd });
      const child: any = new EventEmitter();
      child.pid = 4242;
      child.stdin = { end() {} };
      child.stdout = new EventEmitter();
      child.stderr = new EventEmitter();
      setTimeout(() => {
        child.stdout.emit("data", JSON.stringify({ command: { data: { groups: [{ buckets: [{ window: "5h", remaining_fraction: 0.75, id: "a" }] }] } } }));
        child.emit("close");
      }, 0);
      return child;
    };
    const quotaDir = join(root, "agy-quota");
    const d = antigravityDriver({ homes: () => [], os: gos, quotaDir, find: () => ({ ok: true, path: "/usr/bin/agy" }) as any, spawn: spawn as any });
    const q = await d.usage!();
    expect(q?.windows.map((w) => [w.id, w.usedPercent])).toEqual([["five_hour", 25]]);
    expect(calls).toEqual([{ cmd: "/usr/bin/agy", args: ["-p", "/usage", "--output-format", "json"], cwd: quotaDir }]);
    expect(groups).toEqual(["quota:antigravity"]);
    expect(added).toBe(1);
    expect(killed).toBeGreaterThan(0);
  });
});

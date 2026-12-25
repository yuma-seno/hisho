// 定義の model・effort を ACP の実行体が断ったとき、黙って既定で動かず、知らせの出来事を出す
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AgentApp } from "@agentclientprotocol/sdk/unstable";
import { antigravityDefReader } from "../lib/adapters/antigravity/definition.ts";
import { antigravityDriver } from "../lib/adapters/antigravity/driver.ts";
import { codexDefReader } from "../lib/adapters/codex/definition.ts";
import { codexDriver } from "../lib/adapters/codex/driver.ts";
import type { LaunchSpec, ProcessHost, RuntimeDriver, RuntimeEvent, RuntimeHost } from "../lib/core/ports.ts";

const root = mkdtempSync(join(tmpdir(), "aw-acp-refused-"));
const os: ProcessHost = { detached: false, tagEnv: () => ({}), group: () => ({ add: () => true, kill() {} }), killTree() {}, cmdlineOf: () => "" };
const spec = (over: Partial<LaunchSpec>): LaunchSpec => ({
  agent: "bob", sessionId: "conv-1", resume: false, title: "ボブ", cwd: root, instructions: "指示",
  tools: [], toolInstructions: "", toolKits: [], autoApprove: true, agentHome: root, hishoHome: join(root, "hisho"), ...over,
});

// 使える値の一覧を configOptions で返し、それ以外の値の指定は断る実行体。effortId は effort の指定の名前
function refusing(effortId: string, efforts: string[], listed = true) {
  const values: Record<string, string[]> = { model: ["m-1", "m-2"], [effortId]: efforts };
  const configOptions = [
    { id: "model", category: "model", type: "select", name: "Model", currentValue: "m-1", options: values.model.map((value) => ({ value, name: value })) },
    { id: effortId, category: "thought_level", type: "select", name: "Effort", currentValue: efforts[0], options: efforts.map((value) => ({ value, name: value })) },
  ].filter(() => listed);
  return new AgentApp()
    .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
    .onRequest("session/new", () => ({ sessionId: "s-1", configOptions }) as any)
    .onRequest("session/set_config_option", ({ params }: any) => {
      if (params.configId !== "mode" && !values[params.configId]?.includes(params.value)) throw new Error("Invalid params");
      return { configOptions } as any;
    });
}

// つながって最初のターンに入るまでに出た知らせ
async function notices(d: RuntimeDriver, over: Partial<LaunchSpec>): Promise<string[]> {
  const host: RuntimeHost = { requestPermission: async () => ({ decision: "allow" }), log() {}, onSpawn() {} };
  const rt = d.start(spec(over), host);
  const seen: RuntimeEvent[] = [];
  rt.send({ id: "d1", text: "やあ", fromHuman: true });
  for await (const e of rt.events) {
    seen.push(e);
    if (e.t === "taken") break;
  }
  rt.close();
  return seen.flatMap((e) => (e.t === "notice" ? [e.text] : []));
}

const transport = (app: ReturnType<typeof refusing>) => () => ({ stream: app, close() {} });
const agy = () => antigravityDriver({ homes: () => [], os, find: () => ({ ok: true, path: "/usr/bin/agy" }), transport: transport(refusing("thought_level", ["low", "high"])) });
const codex = () => codexDriver({ homes: () => [], os, find: () => ({ ok: true, launch: { path: "/usr/bin/codex" } }), transport: transport(refusing("reasoning_effort", ["low", "high"])) });

describe("使えない model・effort の知らせ", () => {
  test("Antigravity：model と effort のそれぞれに、書いた値と使える値を知らせる", async () => {
    const got = await notices(agy(), { model: "opus", effort: "max" });
    expect(got).toEqual([
      "定義の model「opus」は使えない値なので既定で動いている（使える値：m-1・m-2）",
      "定義の effort「max」は使えない値なので既定で動いている（使える値：low・high）",
    ]);
  });

  test("Antigravity：使える値なら知らせない", async () => {
    expect(await notices(agy(), { model: "m-2", effort: "high" })).toEqual([]);
  });

  test("Codex：使えない model を知らせる", async () => {
    expect(await notices(codex(), { model: "opus" })).toEqual(["定義の model「opus」は使えない値なので既定で動いている（使える値：m-1・m-2）"]);
  });

  test("Codex：effort だけが使えないときも知らせる", async () => {
    const got = await notices(codex(), { effort: "max" });
    expect(got).toHaveLength(1);
    expect(got[0]).toContain("effort「max」");
    expect(got[0]).toContain("使える値：low・high");
  });

  test("実行体が値の一覧を返さなければ、使える値の部分を省く", async () => {
    const d = antigravityDriver({ homes: () => [], os, find: () => ({ ok: true, path: "/usr/bin/agy" }), transport: transport(refusing("thought_level", ["low"], false)) });
    expect(await notices(d, { model: "opus" })).toEqual(["定義の model「opus」は使えない値なので既定で動いている"]);
  });

  test("定義の読みは、知らない effort の値を捨てずに実行体へ渡す（断られれば知らせになる）", () => {
    for (const reader of [antigravityDefReader, codexDefReader]) expect(reader.read(root, { effort: "Ultra" }).effort).toBe("ultra");
  });
});

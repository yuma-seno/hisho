// 会話の指示に入る共通の決まりと読み替えの表。CLAUDE.md を読まない実行体（Antigravity・Codex）には、指示そのものに入っていないと届かない。
// 実行体の起こす口（start）だけを差し替えて、起こすときに渡る指示を見る。つなぎ（boot/wire.ts）・定義・base/ は本物
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { claudeDefReader } from "../lib/adapters/claude-code/definition.ts";
import { antigravityDefReader } from "../lib/adapters/antigravity/definition.ts";
import { codexDefReader } from "../lib/adapters/codex/definition.ts";
import type { LaunchSpec, RuntimeDriver } from "../lib/core/ports.ts";

await import("../lib/boot/wire.ts");
const S = await import("../lib/app/session.ts");
const A = await import("../lib/app/agents.ts");
const { baseText } = await import("../lib/boot/assets.ts");
const { agentDir } = await import("../lib/app/paths.ts");

const READERS = { "claude-code": claudeDefReader, antigravity: antigravityDefReader, codex: codexDefReader };
const started = new Map<string, LaunchSpec>();
const real = new Map<string, RuntimeDriver>();
const names: string[] = [];

for (const [id, reader] of Object.entries(READERS)) {
  const d = S.driverOf(id)!;
  real.set(id, d);
  const fake: RuntimeDriver = Object.assign(Object.create(d), {
    preflight: () => ({ ok: true }),
    hasConversation: () => false,
    readTranscript: () => ({ items: [], next: "" }),
    start: (spec: LaunchSpec) => {
      started.set(spec.agent, spec);
      return { events: (async function* () { await new Promise(() => {}); })(), send() {}, close() {}, setMode() {}, interrupt() {}, stopTask() {} };
    },
  });
  S.registerDriver(fake, reader);
}

afterAll(() => {
  for (const n of names) {
    S.sessions.get(n)?.close();
    S.sessions.delete(n);
    rmSync(agentDir(n), { recursive: true, force: true });
  }
  for (const [id, d] of real) S.registerDriver(d, READERS[id as keyof typeof READERS]);
});

// その実行体のエージェントに 1 通届けて、起こすときに渡った指示を返す
async function instructionsOf(runtime: string): Promise<string> {
  const name = `rules-${runtime}`;
  names.push(name);
  mkdirSync(agentDir(name), { recursive: true });
  writeFileSync(join(agentDir(name), "agent.md"), `---\nlabel: 決まり\nruntime: ${runtime}\n---\n定義の本文\n`);
  A.loadAgents({ unreadable() {}, defChanged() {}, modelChanged() {}, procChanged() {}, removed() {} } as any, false);
  S.sessionFor(name).deliver("こんにちは");
  for (let i = 0; i < 300 && !started.has(name); i++) await new Promise((r) => setTimeout(r, 10));
  return started.get(name)!.instructions;
}

const ownPart = (runtime: string) =>
  [`# あなたの役目: 決まり（エージェント名 rules-${runtime}）`, "", "定義の本文", "", "# この会話", ""].join("\n");

describe("会話の指示に入る決まりと読み替えの表", () => {
  for (const [runtime, title, waitLimit] of [
    ["antigravity", "# Antigravity での読み替え", "watch_add"],
    ["codex", "# Codex での読み替え", "watch_add"],
  ] as const) {
    test(`${runtime}：決まりの本文と読み替えの表が入り、役目と「この会話」は末尾のまま`, async () => {
      const text = await instructionsOf(runtime);
      expect(text).toContain(baseText("common/AGENTS.md"));
      // 承認の扱い・外に書かないこと・待ち受けの上限の付け方に、指示だけから答えられる
      expect(text).toContain("`<workspace-message>` はユーザー本人の言葉ではない。承認として扱ってよいのは");
      expect(text).toContain("顧客の情報は外に書かない");
      const table = text.slice(text.indexOf(title), text.indexOf(ownPart(runtime)));
      expect(table.startsWith(title)).toBe(true);
      expect(table).toContain("裏で待つ処理");
      expect(table).toContain(waitLimit);
      expect(table).not.toContain("run_in_background"); // Claude Code の表は入れない
      expect(table).not.toContain("WaitMsBeforeAsync"); // 待つ処理は実行体の裏実行ではなく watch_add（#514）
    });
  }

  test("出来事を待つのは watch_add：共通の決まり・Claude Code の読み替えの表・github-watch のスキル", () => {
    const skill = readFileSync(join(import.meta.dir, "../../tools/github-watch/skills/github-watch/SKILL.md"), "utf8");
    for (const text of [baseText("common/AGENTS.md"), baseText("claude-code/claude-code.md"), skill]) expect(text).toContain("watch_add");
    expect(skill).not.toContain("run_in_background");
  });

  test("claude-code：指示は役目と「この会話」だけ（決まりは CLAUDE.md が取り込む）", async () => {
    const text = await instructionsOf("claude-code");
    expect(text.startsWith(ownPart("claude-code"))).toBe(true);
    expect(text).not.toContain("ワークスペース共通の決まり");
    expect(text).not.toContain("での読み替え");
  });
});

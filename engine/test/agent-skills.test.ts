// Codex・Antigravity に渡すスキルの根（<ワークスペース>/.hisho/agent-skills/<エージェント名>/.agents/skills/）。
// 会話を起こしたときに実行体へ渡る起動の指定と、その根の中身で確かめる（実行体は偽物。codex・agy は起こさない）
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { antigravityDefReader } from "../lib/adapters/antigravity/definition.ts";
import { codexDefReader } from "../lib/adapters/codex/definition.ts";
import type { LaunchSpec, RuntimeDriver, RuntimeEvent, RuntimeSession } from "../lib/core/ports.ts";

const ws = process.env.HISHO_WORKSPACE!;
mkdirSync(join(ws, "data"), { recursive: true });
const A = await import("../lib/app/agents.ts");
const S = await import("../lib/app/session.ts");

const NOOP = { defChanged() {}, modelChanged() {}, procChanged() {}, removed() {} };
const RUNTIMES = [
  ["codex", codexDefReader],
  ["antigravity", antigravityDefReader],
] as const;

const started: LaunchSpec[] = [];
const talked = new Set<string>(); // 会話がもうある（起こすと再開になる）
for (const [id, reader] of RUNTIMES) {
  const driver: RuntimeDriver = {
    id,
    label: id,
    readTranscript: () => ({ items: [], next: "0" }),
    capabilities: { model: "actual", subagents: "separated", permission: "interactive", usage: { tokens: true, cost: true } },
    preflight: () => ({ ok: true }),
    checkDef: () => null,
    hasConversation: (sessionId) => talked.has(sessionId),
    reap() {},
    start(spec): RuntimeSession {
      started.push(spec);
      let end = () => {};
      const ended = new Promise<void>((r) => (end = r));
      return {
        events: (async function* (): AsyncGenerator<RuntimeEvent> {
          await ended;
        })(),
        send() {},
        withdraw() {},
        async interrupt() {},
        close: () => end(),
      };
    },
  };
  S.registerDriver(driver, reader);
}

function write(path: string, text: string) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}
const agentFile = (name: string, rel: string) => join(ws, "agents", name, rel);
const define = (name: string, runtime: string, front = "") => write(agentFile(name, "agent.md"), `---\nlabel: ${name}\nruntime: ${runtime}\n${front}---\n本文\n`);
const skill = (agent: string, name: string) => write(agentFile(agent, `skills/${name}/SKILL.md`), `---\nname: ${name}\ndescription: d\n---\n本文 ${name}\n`);

// 会話を起こして、実行体に渡った起動の指定を返し、閉じる
function launch(agent: string): LaunchSpec {
  A.loadAgents(NOOP, false);
  const s = S.sessionFor(agent);
  const before = started.length;
  s.deliver("こんにちは", { user: true });
  expect(started.length).toBe(before + 1);
  s.close();
  return started.at(-1)!;
}
const rootOf = (agent: string) => join(ws, ".hisho", "agent-skills", agent);
const skillsIn = (spec: LaunchSpec) => readdirSync(join(spec.agentSkills!, ".agents", "skills")).sort();
const skillText = (spec: LaunchSpec, name: string) => readFileSync(join(spec.agentSkills!, ".agents", "skills", name, "SKILL.md"), "utf8");

const COMMON = ["hisho-deck-making", "hisho-receivers", "hisho-review-and-test", "hisho-sources", "hisho-writing"];
const SECRETARY_ONLY = ["agents", "checkups", "knowledge", "onboarding", "scheduling"].map((n) => `hisho-secretary-${n}`);
const TOOLS = ["github-watch-github-watch", "render-diagram", "render-explainer-video", "render-render", "render-visual-design"];

for (const [runtime] of RUNTIMES) {
  describe(`${runtime} に渡すスキルの根`, () => {
    test("秘書の根には、共通・秘書だけ・道具・秘書自身のスキルが、渡す元の名前を頭に付けて入る", () => {
      define("secretary", runtime);
      skill("secretary", "premise-check");
      const spec = launch("secretary");
      expect(spec.agentSkills).toBe(rootOf("secretary"));
      expect(skillsIn(spec)).toEqual([...COMMON, ...SECRETARY_ONLY, ...TOOLS, "secretary-premise-check"].sort());
      for (const name of skillsIn(spec)) expect(skillText(spec, name)).toMatch(new RegExp(`^---\\n(.*\\n)*?name: ${name}\\n(.*\\n)*?---\\n`));
      expect(skillText(spec, "secretary-premise-check")).toContain("description: d");
      expect(skillText(spec, "secretary-premise-check")).toContain("本文 premise-check");
      expect(existsSync(join(spec.agentSkills!, ".agents", "skills", "hisho-deck-making", "assets", "4plan.html"))).toBe(true);
    });

    test("ほかのエージェントの根には、秘書だけのスキルも、別のエージェントのスキルも入らない", () => {
      define("secretary", runtime);
      skill("secretary", "premise-check");
      define(`${runtime}-bob`, runtime);
      skill(`${runtime}-bob`, "mine");
      define(`${runtime}-carol`, runtime);
      skill(`${runtime}-carol`, "theirs");
      launch("secretary");
      launch(`${runtime}-carol`);
      const spec = launch(`${runtime}-bob`);
      expect(spec.agentSkills).toBe(rootOf(`${runtime}-bob`));
      expect(skillsIn(spec)).toEqual([...COMMON, ...TOOLS, `${runtime}-bob-mine`].sort());
    });

    test("スキルを消すか道具を外すと、次に起こしたとき根からも消える", () => {
      const name = `${runtime}-dan`;
      define(name, runtime);
      skill(name, "old");
      skill(name, "kept");
      const first = launch(name);
      expect(first.agentSkills).toBe(rootOf(name));
      expect(skillsIn(first)).toEqual([...COMMON, ...TOOLS, `${name}-kept`, `${name}-old`].sort());
      rmSync(agentFile(name, "skills/old"), { recursive: true });
      define(name, runtime, "tools: [github-watch]\n");
      expect(skillsIn(launch(name))).toEqual([...COMMON, "github-watch-github-watch", `${name}-kept`].sort());
    });

    test("新規と再開の両方で、同じ根が渡る", () => {
      const name = `${runtime}-eve`;
      define(name, runtime);
      const fresh = launch(name);
      talked.add(fresh.sessionId!);
      const resumed = launch(name);
      expect([fresh.resume, resumed.resume]).toEqual([false, true]);
      expect([fresh.agentSkills, resumed.agentSkills]).toEqual([rootOf(name), rootOf(name)]);
    });
  });
}

describe.each(RUNTIMES)("%s のエージェントのスキルが変わったら起こし直す", (runtime, reader) => {
  test("定義の印は、skills/ の追加・変更・削除で変わる（控えからの組み立ても同じ）", () => {
    const name = `${runtime}-fay`;
    const dir = dirname(agentFile(name, "agent.md"));
    define(name, runtime);
    const sigs = () => [reader.read(dir, {}).sig, reader.restore(dir, { label: name, body: "" }).sig];
    const none = sigs();
    skill(name, "s");
    const added = sigs();
    write(agentFile(name, "skills/s/assets/a.txt"), "x");
    const changed = sigs();
    rmSync(agentFile(name, "skills"), { recursive: true });
    expect(added[0]).not.toBe(none[0]);
    expect(changed[0]).not.toBe(added[0]);
    expect(sigs()).toEqual(none);
    expect(added[1]).toBe(added[0]);
  });
});

// 実行体ごとの状況（lib/app/runtime-status.ts）と、秘書にだけ渡す道具 runtime_status の返り。
// 実行体の判定は PATH を毎回こちらで作って渡し、使用量の控えは一時フォルダに置く（この PC に何が入っているかに左右されない）
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { Desk } from "../lib/core/desk.ts";
import type { RuntimeReport, ToolContext } from "../lib/core/ports.ts";

const root = mkdtempSync(join(tmpdir(), "aw-runtime-status-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
process.env.HISHO_WORKSPACE = root; // 条件なしの代入（本物のワークスペースへ控えを書かないため）
mkdirSync(join(root, "data"), { recursive: true });
const { DATA } = await import("../lib/app/paths.ts");
if (!resolve(DATA).startsWith(resolve(tmpdir()))) throw new Error(`置き場所が一時フォルダでない（本物に書くので止める）: ${DATA}`);
const S = await import("../lib/app/spend.ts");
const R = await import("../lib/app/runtime-status.ts");
const { findExecutables } = await import("../lib/boot/executables.ts");
const { toolsFor } = await import("../lib/core/tools.ts");

const NOW = new Date("2026-11-23T10:00:00");
let n = 0;
// PATH に置く実行体のダミー（中身は読まれない。判定は stat だけ）。Windows は .exe を置く
const bin = (...names: string[]) => {
  const d = join(root, `bin${++n}`);
  mkdirSync(d, { recursive: true });
  for (const name of names) writeFileSync(join(d, process.platform === "win32" ? `${name}.exe` : name), "x");
  return d;
};
// 1 ターンの使用量（差分）。cost は控えには入るが、道具の返りには出ないこと
const turn = (input: number, cost: number) => ({ cumulative: false, byModel: { m: { input, output: 0, cacheRead: 0, cacheWrite: 0, cost } } });
const totalCost = 987654; // 返りに出てはいけない値（金額）

const ctxOf = (runtimeReport: () => RuntimeReport): ToolContext => ({
  self: { agent: "secretary", label: "秘書" },
  relay: () => {},
  has: () => false,
  names: () => ["secretary"],
  labelOf: (a) => a,
  listAgents: () => [],
  desk: {} as Desk,
  workspace: root,
  remind: { add: () => "", list: () => "", rm: () => "", offdayList: () => "", offdayAdd: () => "", offdayRm: () => "" },
  watch: { add: async () => "" },
  archive: { available: () => true, search: async () => "", read: async () => "" },
  takeUnseenChat: () => [],
  notifier: { notify: async () => ({ sent: 0, failed: 0 }) },
  work: () => ({ on: false, since: "" }),
  setWork: () => false,
  workTime: () => "",
  runtimeReport,
  changed: () => {},
  log: () => {},
});
const toolsOf = (ctx: ToolContext) => Object.fromEntries(toolsFor(ctx, ctx.self.agent === "secretary").map((t) => [t.name, t]));
// 本物の判定口と控えをつないだ道具（秘書の会話から呼ぶのと同じ道）
const runtimeTool = () => toolsOf(ctxOf(() => R.runtimeReport(NOW))).runtime_status;

describe("秘書の道具 runtime_status", () => {
  test("実行体ごとに、使えるか・今日と直近 1 時間の利用料・利用枠の割合を返す（金額は出ない）", async () => {
    S._reset();
    S.recordLimits("claude-code", 12, 34, NOW);
    S.recordUsage("secretary", "claude-code", "s1", turn(1000, totalCost), false, NOW);
    S.recordUsage("secretary", "claude-code", "s1", turn(400, 0), false, NOW);
    S.recordUsage("dev", "codex", "s2", turn(200, 0), false, NOW);
    const path = bin("claude", "codex");
    R.setExecutableFinder(() => findExecutables({ PATH: path }, process.platform));

    const r = await runtimeTool().handle({});
    expect(r.isError).toBeFalsy();
    expect(r.text).toContain("[claude-code] Claude Code（claude）: 使える");
    expect(r.text).toContain("[codex] Codex CLI（codex）: 使える");
    expect(r.text).toContain("[antigravity] Antigravity CLI（agy）: 見つからない（"); // 見つからない理由も、driver と同じ文で返る
    expect(r.text).toContain("今日 1,400 トークン"); // claude-code：同じエージェントの 2 ターン
    expect(r.text).toContain("直近 1 時間 1,400 トークン");
    expect(r.text).toContain("今日 200 トークン"); // codex：別のエージェントの分も、実行体ごとにまとまる
    expect(r.text).toContain("利用枠: 5 時間 12%・週間 34%");
    expect(r.text).toContain("claude-code の分"); // どの実行体の枠か（実行体ごとに控えるので、1 つとは限らない）
    expect(r.text).not.toContain(String(totalCost)); // 金額は渡さない
    expect(r.text).not.toMatch(/円|コスト|金額/);
  });

  test("実行体が 1 つも無いときは、3 つとも「見つからない」と返る（会話は止まらない）", async () => {
    S._reset();
    R.setExecutableFinder(() => findExecutables({ PATH: bin() }, process.platform));
    const r = await runtimeTool().handle({});
    expect(r.isError).toBeFalsy();
    expect(r.text).toContain("[claude-code] Claude Code（claude）: 見つからない（");
    expect(r.text).toContain("[antigravity] Antigravity CLI（agy）: 見つからない（");
    expect(r.text).toContain("[codex] Codex CLI（codex）: 見つからない（");
    expect(r.text).not.toContain(": 使える");
    expect(r.text).toContain("今日 0 トークン");
    expect(r.text).toContain("利用枠: まだ取れていない");
  });

  test("判定口が 1 つも返さないときは、その旨を返す", async () => {
    S._reset();
    R.setExecutableFinder(() => []);
    const r = await runtimeTool().handle({});
    expect(r.isError).toBeFalsy();
    expect(r.text).toContain("実行体が 1 つも無い");
  });

  test("秘書以外の会話には渡らない", () => {
    const dev = toolsOf({ ...ctxOf(() => R.runtimeReport(NOW)), self: { agent: "dev", label: "開発" } });
    expect(dev.runtime_status).toBeUndefined();
    expect(Object.keys(dev).sort()).toEqual(["archive_read", "archive_search", "list_agents", "remind_add", "remind_list", "remind_rm", "report", "send", "watch_add"]);
  });

  test("道具の中で判定や控えの読み取りが壊れても、isError を返すだけで会話は止まらない", async () => {
    const broken = () => {
      throw new Error("使用量の控えを読めない");
    };
    const r = await toolsOf(ctxOf(broken)).runtime_status.handle({});
    expect(r.isError).toBe(true);
    expect(r.text).toContain("使用量の控えを読めない");
  });
});

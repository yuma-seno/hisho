// 実機の通信記録（engine/test/fixtures/acp-capture/，hisho #386）を AcpTaskTracker に流して、
// 裏の子が親のターン終了後も残り、子の終わりで消えることを確かめる。通信そのものは再生するだけで、モックは使わない。
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { antigravityProfile } from "../lib/adapters/antigravity/driver.ts";
import { AcpTaskTracker } from "../lib/acp/tasks.ts";
import type { ProcessHost } from "../lib/core/ports.ts";

const dir = join(import.meta.dir, "fixtures/acp-capture");
const records = (file: string): any[] =>
  readFileSync(join(dir, file), "utf8")
    .split("\n")
    .filter((l) => l.trim().startsWith("{"))
    .map((l) => JSON.parse(l))
    .filter((r) => r.update);

const os: ProcessHost = {
  detached: true,
  tagEnv: (a) => ({ HISHO_TEST_PROC: `S/${a}` }),
  group: () => ({ add: () => true, kill() {} }),
  killTree() {},
  cmdlineOf: () => "",
};

describe("実機の通信記録の再生（AcpTaskTracker）", () => {
  test("agy: invoke_subagent が completed になっても子は残り、親の prompt が返ったとき（endTurn）に消える", () => {
    const detector = antigravityProfile({ os, find: () => ({ ok: true, path: "/usr/bin/agy" }) }).detectToolSubagent!;
    const tracker = new AcpTaskTracker(detector);
    const updates = records("f-antigravity-background.jsonl")
      .map((r) => r.update)
      .filter((u) => u.sessionUpdate === "tool_call" || u.sessionUpdate === "tool_call_update");
    const inProgress = updates.find((u) => u.status === "in_progress");
    const completed = updates.find((u) => u.status === "completed");
    expect(inProgress && completed).toBeTruthy();

    const started = tracker.feed(inProgress);
    expect(started?.map((t) => t.id)).toEqual([inProgress.toolCallId]);
    // 記録では約 40ms で completed になるが、子はまだ走っている（prompt は約 40 秒後まで返らない）
    expect(tracker.feed(completed)).toBeNull();
    expect(tracker.endTurn()).toEqual([]);
  });

  test("claude: 裏の子は prompt が終わったあとも running の間は残り、idle の知らせで消える", () => {
    const tracker = new AcpTaskTracker();
    const sub = records("b-claude-background.jsonl").map((r) => r.update).filter((u) => u.sessionUpdate === "subagent_update");
    const running = sub.find((u) => String(u.state?.state ?? u.state) === "running");
    const idle = sub.find((u) => String(u.state?.state ?? u.state) === "idle");
    expect(running && idle).toBeTruthy();

    const started = tracker.feed(running);
    expect(started).toHaveLength(1);
    const afterTurn = tracker.endTurn();
    expect(afterTurn).toMatchObject([{ id: running.sessionId, foreground: false, countsForIdle: true }]);
    expect(tracker.feed(idle)).toEqual([]);
  });
});

// 全エージェント停止中の控え（app/pause.ts）の試験：data/agents.paused の在る・無いと中身だけを見る（会話は起こさない）
import "./preload.ts";
import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { AGENTS_PAUSED } from "../lib/app/paths.ts";
import { pause, paused, setPaused } from "../lib/app/pause.ts";

afterEach(() => setPaused(false)); // どの試験も、止まっていない状態で終わる（同じプロセスのほかの試験を止めない）

describe("全エージェント停止中の控え", () => {
  test("止めると data/agents.paused に時刻を書き、再開すると消す。同じ状態への切り替えは false", () => {
    expect(paused()).toBe(false);
    expect(setPaused(true)).toBe(true);
    expect(paused()).toBe(true);
    const text = readFileSync(AGENTS_PAUSED, "utf8").trim();
    expect(isNaN(Date.parse(text))).toBe(false); // 止めた時刻（ISO 8601）
    expect(pause().since).toBe(text);
    expect(setPaused(true)).toBe(false); // もう止まっている
    expect(setPaused(false)).toBe(true);
    expect(existsSync(AGENTS_PAUSED)).toBe(false);
    expect(paused()).toBe(false);
    expect(pause().since).toBe("");
  });

  test("中身が時刻でなくても、在れば止まっていると見る（止まっているのに起こすほうが害が大きい）", async () => {
    writeFileSync(AGENTS_PAUSED, "こわれた");
    const fresh = await import("../lib/app/pause.ts?corrupt"); // 起動時の読み込み（モジュールを読み直す）
    expect(fresh.paused()).toBe(true);
    expect(fresh.pause().since).toBe("");
  });
});

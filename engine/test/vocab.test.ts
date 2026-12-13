// 画面（public/js）は Claude Code の言葉（task_type・mcp__ の名前・claude- のモデル ID）を読み解かない。サーバー（実行体）が、画面向けの形にして送る
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { effortLabel, modelLabel } from "../lib/adapters/claude-code/driver.ts";
import { Converter } from "../lib/adapters/claude-code/transcript.ts";
import { effortLabelOf, modelLabelOf, taskWire } from "../lib/web/model-label.ts";
import type { Task } from "../lib/core/delivery.ts";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? (n === "vendor" ? [] : files(p)) : p.endsWith(".js") ? [p] : [];
  });

describe("画面は Claude Code の言葉を知らない", () => {
  test("public/js に、task_type・mcp__ の接頭辞・claude- のモデル名が出てこない", () => {
    const hits = files(join(import.meta.dir, "../public/js")).flatMap((p) => (/local_bash|local_agent|local_workflow|remote_agent|mcp__|claude-/.test(readFileSync(p, "utf8")) ? [p] : []));
    expect(hits).toEqual([]);
  });
  test("public/js に、努力の度合い（effort）の値の表（xhigh など）がない。表示名はサーバーが付ける", () => {
    const hits = files(join(import.meta.dir, "../public/js")).flatMap((p) => (/xhigh|extra high/.test(readFileSync(p, "utf8")) ? [p] : []));
    expect(hits).toEqual([]);
  });
  test("画面は、サーバーが付けた modelLabel・effortLabel を並べるだけ（effort の値は読み解かない）", async () => {
    const { modelText } = await import("../public/js/state.js");
    expect(modelText({ modelLabel: "Opus 5.5", effortLabel: "extra high", effort: "xhigh" })).toBe("Opus 5.5 · extra high");
    expect(modelText({ modelLabel: "M", effort: "xhigh" })).toBe("M");
    expect(modelText({ effortLabel: "" })).toBe("");
  });
  test("一覧（snapshot）には effortLabel が載る", () => {
    expect(readFileSync(join(import.meta.dir, "../lib/web/view.ts"), "utf8")).toContain("effortLabel: effortLabelOf(");
  });
  test("一覧（snapshot）には実行体（runtime）が載る。画面はそれを一覧の行・見出しに出す", () => {
    expect(readFileSync(join(import.meta.dir, "../lib/web/view.ts"), "utf8")).toContain("runtime: a.runtime");
  });
});

describe("モデルの名前（実行体が付ける）", () => {
  test("Claude の ID を短くする", () => {
    expect(modelLabel("claude-opus-5-5")).toBe("Opus 5.5");
    expect(modelLabel("claude-sonnet-4-5[1m]")).toBe("Sonnet 4.5");
    expect(modelLabel("claude-haiku-4-5-20251001")).toBe("Haiku 4.5");
    expect(modelLabel("opus")).toBe("Opus");
    expect(modelLabel("")).toBe("");
  });
  test("実行体が名前を付けなければ ID のまま。空は空", () => {
    expect(modelLabelOf({ modelLabel: () => "短い名前" }, "x")).toBe("短い名前");
    expect(modelLabelOf({}, "gpt-x")).toBe("gpt-x");
    expect(modelLabelOf(undefined, "gpt-x")).toBe("gpt-x");
    expect(modelLabelOf({ modelLabel: () => "短い名前" }, "")).toBe("");
  });
  test("裏の処理：モデルのあるもの（使い捨ての子）だけ modelLabel を添える", () => {
    const drv = { modelLabel: (m: string) => `L:${m}` };
    const base: Task = { id: "1", kind: "agent", label: "サブエージェント", description: "d", ambient: false };
    expect(taskWire(drv, { ...base, model: "m1" })).toMatchObject({ model: "m1", modelLabel: "L:m1" });
    expect(taskWire(drv, base)).toEqual(base);
  });
});

describe("努力の度合いの名前（実行体が付ける）", () => {
  test("Claude：xhigh は extra high。知らない値はそのまま", () => {
    expect(effortLabel("xhigh")).toBe("extra high");
    expect(effortLabel("medium")).toBe("medium");
    expect(effortLabel("weird")).toBe("weird");
  });
  test("実行体が名前を付けなければ値のまま。空は空", () => {
    expect(effortLabelOf({ effortLabel: () => "名前" }, "x")).toBe("名前");
    expect(effortLabelOf({}, "high")).toBe("high");
    expect(effortLabelOf(undefined, "high")).toBe("high");
    expect(effortLabelOf({ effortLabel: () => "名前" }, "")).toBe("");
  });
});

describe("道具の名前（会話ファイルの読み取りが接頭辞を外す）", () => {
  test("tool には mcp__workspace__ を付けない", () => {
    const c = new Converter("秘書", (n) => n);
    const line = JSON.stringify({ type: "assistant", uuid: "u1", timestamp: "2026-11-23T00:00:00Z", message: { content: [{ type: "tool_use", id: "t1", name: "mcp__workspace__list_agents", input: {} }, { type: "tool_use", id: "t2", name: "Bash", input: { command: "ls" } }] } });
    const items = c.convert(JSON.parse(line));
    expect(items.map((i) => i.tool)).toEqual(["list_agents", "Bash"]);
  });
});

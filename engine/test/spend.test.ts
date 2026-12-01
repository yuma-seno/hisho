// 使用量の控え（lib/app/spend.ts）の recordUsage：累計（cumulative）と、ターンごとの分（差分）の数え方。置き場所は一時フォルダ
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = mkdtempSync(join(tmpdir(), "aw-spend-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
process.env.HISHO_WORKSPACE = root; // 条件なしの代入（本物のワークスペースへ控えを書かないため）
mkdirSync(join(root, "data"), { recursive: true });
const { DATA } = await import("../lib/app/paths.ts");
if (!resolve(DATA).startsWith(resolve(tmpdir()))) throw new Error(`置き場所が一時フォルダでない（本物に書くので止める）: ${DATA}`);
const S = await import("../lib/app/spend.ts");

const u = (input: number, cumulative: boolean, model = "m") => ({ cumulative, byModel: { [model]: { input, output: 0, cacheRead: 0, cacheWrite: 0, cost: input / 100 } } });
const NOW = new Date("2026-11-23T10:00:00");
const total = (agent = "a") => S._store().days[S.dayOf(NOW)]?.[agent]?.input ?? 0;

describe("使用量の控え（recordUsage）", () => {
  test("累計：新しく始めた会話は最初から足し、再開した会話は最初の累計を起点にするだけ。次からは差だけ足す。減ったら数え直しとみて、今の値をそのまま足す", () => {
    S._reset();
    S.recordUsage("a", "s1", u(100, true), true, NOW);
    expect(total()).toBe(100);
    S.recordUsage("a", "s1", u(130, true), true, NOW);
    expect(total()).toBe(130); // 差の 30 だけ
    S.recordUsage("a", "s1", u(20, true), true, NOW);
    expect(total()).toBe(150); // 減った：20 をそのまま足す
    S.recordUsage("a", "s2", u(500, true), false, NOW); // 再開した会話の最初：起点だけ
    expect(total()).toBe(150);
    S.recordUsage("a", "s2", u(520, true), false, NOW);
    expect(total()).toBe(170);
  });

  test("差分（cumulative が false）：渡された分をそのまま足し、会話ごとの控え（seen）は作らない。再開した会話でも最初から足す", () => {
    S._reset();
    S.recordUsage("a", "s1", u(40, false), false, NOW);
    S.recordUsage("a", "s1", u(40, false), false, NOW);
    expect(total()).toBe(80);
    expect(S._store().seen).toEqual({});
  });

  test("全部 0 の結果と、会話 ID のない結果は、見なかったことにする（起点を 0 にしないため）", () => {
    S._reset();
    S.recordUsage("a", "s1", u(0, true), true, NOW);
    S.recordUsage("a", "", u(10, true), true, NOW);
    expect(S._store().seen).toEqual({});
    expect(total()).toBe(0);
    S.recordUsage("a", "s1", u(50, true), false, NOW); // 0 を起点にしていないので、ここが再開の最初（起点だけ）
    expect(total()).toBe(0);
  });
});

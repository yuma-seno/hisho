import "./preload.ts";
// 試験の置き場所の点検（test/dir-guard.ts：preload が一時フォルダの外を指していたら止める）の試験
import { describe, expect, test } from "bun:test";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assertTestDirs } from "./dir-guard.ts";

describe("試験の置き場所の点検（preload）", () => {
  test("置き場所・設定が一時フォルダの中なら通し、外（本物の LOCALAPPDATA など）や空なら投げる", () => {
    const tmp = tmpdir();
    expect(() => assertTestDirs([join(tmp, "a"), join(tmp, "a", "settings.json")], tmp)).not.toThrow();
    expect(() => assertTestDirs([join(tmp, "a"), "C:/Users/x/AppData/Local/chat-archive/settings.json"], tmp)).toThrow(/一時フォルダでない/);
    expect(() => assertTestDirs(["C:/Users/x/AppData/Local/chat-archive"], tmp)).toThrow();
    expect(() => assertTestDirs([""], tmp)).toThrow();
    expect(() => assertTestDirs([tmp + "-other/x"], tmp)).toThrow(); // 前方一致だけでは通さない
  });
});

// データの形の番号の共通部品（lib/core/form.ts）の試験。ファイルは一時フォルダに作る
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { backupBeforeMigrate, backupSuffix, classify } from "../lib/core/form.ts";

const root = mkdtempSync(join(tmpdir(), "aw-form-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("classify", () => {
  test("同じ番号は ok、小さいと migrate、大きいと newer", () => {
    expect(classify(2, 2)).toBe("ok");
    expect(classify(1, 2)).toBe("migrate");
    expect(classify(0, 2)).toBe("migrate");
    expect(classify(3, 2)).toBe("newer");
    expect(classify(99, 2)).toBe("newer");
  });
  test("番号がない（undefined・null）のは 1。知る番号が 1 なら ok、2 以上なら migrate", () => {
    expect(classify(undefined, 1)).toBe("ok");
    expect(classify(null, 1)).toBe("ok");
    expect(classify(undefined, 2)).toBe("migrate");
  });
  test("整数でない番号（文字・小数・真偽・配列）は newer（形が分からないので触らない）", () => {
    for (const v of ["2", "3", 2.5, NaN, Infinity, true, [], {}]) expect(classify(v, 2)).toBe("newer");
  });
});

describe("控え", () => {
  const AT = new Date("2026-11-30T01:02:03.456Z");
  test("名前は bak-v<旧>-to-v<新>-<時刻>", () => {
    expect(backupSuffix(1, 2, AT)).toBe("bak-v1-to-v2-20261130T010203");
  });
  test("写しは <名>.bak-v<旧>-to-v<新>-<時刻> に、中身そのままで作る。名前（パス）を返す", () => {
    const f = join(root, "todo.json");
    writeFileSync(f, '{"a":1}');
    const out = backupBeforeMigrate(f, 1, 2, AT);
    expect(out).toBe(`${f}.bak-v1-to-v2-20261130T010203`);
    expect(readFileSync(out!, "utf8")).toBe('{"a":1}');
    expect(readFileSync(f, "utf8")).toBe('{"a":1}'); // 元は触らない
  });
  test("元のファイルが無ければ null（何も作らない）", () => {
    const d = join(root, "empty");
    mkdirSync(d);
    expect(backupBeforeMigrate(join(d, "x.json"), 1, 2)).toBeNull();
    expect(readdirSync(d)).toEqual([]);
  });
  test("写せなければ投げる（呼び出し側が移さず読み取り専用にする）", () => {
    const d = join(root, "nodir");
    mkdirSync(d);
    const f = join(d, "x.json");
    writeFileSync(f, "{}");
    mkdirSync(`${f}.${backupSuffix(1, 2, AT)}`); // 控えの名前に同名のフォルダがあって書けない
    expect(() => backupBeforeMigrate(f, 1, 2, AT)).toThrow();
    expect(existsSync(f)).toBe(true);
  });
});

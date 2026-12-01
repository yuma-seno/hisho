// session.json の形の番号（version）の試験：新しい版が書いた控えは、読んで使う（会話 ID を残し、会話を新しく始めない）が、保存・しまう・片付けのどれでも書き換えない。
// record.ts の関数を直接呼ぶ（場所は preload が向けた一時フォルダ。この試験のエージェント名はほかの試験と重ならない名前にする）
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { agentDir } from "../lib/app/paths.ts";
import { flush, forget, isNewer, peek, rec, retireFile, save, scrubFile, sessionNewerNotes } from "../lib/app/record.ts";

let n = 0;
const made: string[] = [];
afterAll(() => {
  for (const a of made) forget(a), rmSync(agentDir(a), { recursive: true, force: true }); // ほかの試験（同じ一時フォルダ・同じプロセス）の起動に、控えの残りを見せない
});
const mk = (body: unknown) => {
  const a = `rn-${++n}`;
  made.push(a);
  mkdirSync(agentDir(a), { recursive: true });
  const text = typeof body === "string" ? body : JSON.stringify(body, null, 1);
  writeFileSync(join(agentDir(a), "session.json"), text);
  return { a, f: join(agentDir(a), "session.json"), text };
};
const files = (a: string) => readdirSync(agentDir(a)).sort();

describe("session.json の version", () => {
  test("version が無い・今と同じ・古い控えは、今までどおり読んで書く（新しい版の知らせも出ない）", () => {
    for (const v of [undefined, 1]) {
      const { a, f } = mk({ id: "s1", ...(v ? { version: v } : {}), pending: [{ id: "p1" }] });
      expect(isNewer(rec(a))).toBe(false);
      rec(a).lastTs = "2026-11-01T00:00:00.000Z";
      save(a);
      expect(JSON.parse(readFileSync(f, "utf8")).lastTs).toBe("2026-11-01T00:00:00.000Z");
      expect(sessionNewerNotes().some((s) => s.startsWith(`${a} `))).toBe(false);
      forget(a);
    }
  });

  test("新しい版（version 2・整数でない）の控えは、読めて（会話 ID が残る）、save・flush で書き換えない。秘書への知らせが出る", () => {
    for (const v of [2, "2", 1.5]) {
      const { a, f, text } = mk({ version: v, id: "keep-id", pending: [{ id: "p1", text: "x" }], future: { x: 1 } });
      const r = rec(a);
      expect(isNewer(r)).toBe(true);
      expect(r.id).toBe("keep-id"); // 会話を新しく始めない
      r.lastTs = "2026-11-01T00:00:00.000Z";
      r.pending = undefined;
      save(a);
      flush();
      expect(readFileSync(f, "utf8")).toBe(text);
      expect(files(a)).toEqual(["session.json"]); // 一時ファイルも控えも作らない
      const notes = sessionNewerNotes().filter((s) => s.startsWith(`${a} `));
      expect(notes).toHaveLength(1);
      expect(notes[0]).toContain(JSON.stringify(v));
      expect(notes[0]).toContain("繰り返されることがある");
      forget(a);
    }
  });

  test("新しい版の控えは、しまう（retireFile）・起動時の片付け（scrubFile）でも書き換えない。今の版の控えは、今までどおり片付く", () => {
    const body = { version: 2, id: "s9", pending: [{ id: "p1" }], busy: true };
    const a = mk(body);
    retireFile(a.f, "s9");
    scrubFile(a.f);
    expect(readFileSync(a.f, "utf8")).toBe(a.text);
    expect(peek(a.a).id).toBe("s9"); // 読むだけなら読める
    // 同じ形で version が無いもの（今の版）は片付く
    const b = mk({ id: "s9", pending: [{ id: "p1" }], busy: true });
    retireFile(b.f, "s9");
    const after = JSON.parse(readFileSync(b.f, "utf8"));
    expect(after.pending).toBeUndefined();
    expect(typeof after.retiredAt).toBe("string");
    const c = mk({ id: "s9", pending: [{ id: "p1" }] });
    scrubFile(c.f);
    expect(JSON.parse(readFileSync(c.f, "utf8")).pending).toBeUndefined();
  });

  test("読めない控え（壊れた JSON）は、新しい版ではない（今までどおり空として扱う）", () => {
    const { a } = mk("{壊れた");
    expect(isNewer(rec(a))).toBe(false);
    expect(existsSync(agentDir(a))).toBe(true);
    forget(a);
  });
});

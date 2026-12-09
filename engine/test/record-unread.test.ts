// session.json が読めないとき（OneDrive などの未ダウンロードのプレースホルダー）の試験：起動が落ちない・空の控えで書き戻さない（届け途中・作業中を失わない）・
// 読めるようになったら読み直す。読めないファイルは chmod 000 で作る（root では読めてしまうので、そのときは飛ばす）
// record.ts の関数を直接呼ぶ（場所は preload が向けた一時フォルダ。この試験のエージェント名はほかの試験と重ならない名前にする）
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { chmodSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { agentDir } from "../lib/app/paths.ts";
import { flush, forget, rec, retryUnreadRecs, save, sessionUnreadNotes } from "../lib/app/record.ts";

const asRoot = typeof process.getuid === "function" && process.getuid() === 0; // root は chmod 000 でも読めるので、確かめられない
let n = 0;
const made: string[] = [];
afterAll(() => {
  for (const a of made) {
    try {
      chmodSync(join(agentDir(a), "session.json"), 0o600); // 試験が途中で落ちても片付けられる
    } catch {}
    forget(a);
    rmSync(agentDir(a), { recursive: true, force: true });
  }
});
// 読めない session.json を持つエージェントを作る（中身は先に書いてから、読めなくする）
const mk = (body: unknown) => {
  const a = `ru-${++n}`;
  made.push(a);
  mkdirSync(agentDir(a), { recursive: true });
  const f = join(agentDir(a), "session.json");
  const text = JSON.stringify(body, null, 1);
  writeFileSync(f, text);
  chmodSync(f, 0o000);
  return { a, f, text };
};

describe("読めない session.json", () => {
  test.skipIf(asRoot)("空の控えとして扱うが、書き戻さない（読めないあいだに作った控えで上書きしない）。秘書への知らせが出る", () => {
    const { a, f, text } = mk({ id: "keep-id", pending: [{ id: "p1", text: "届け途中" }], busy: true });
    const r = rec(a);
    expect(r.id).toBeUndefined(); // 読めないので、会話 ID も分からない
    expect(sessionUnreadNotes().filter((s) => s.startsWith(`${a} `))).toHaveLength(1);
    expect(sessionUnreadNotes().find((s) => s.startsWith(`${a} `))).toContain("未ダウンロード");

    r.id = "new-id"; // 読めないあいだに会話を始めた（この控えは書き戻さない）
    r.busy = true;
    save(a);
    flush();
    expect(readdirSync(agentDir(a))).toEqual(["session.json"]); // 一時ファイルも控えも作らない
    chmodSync(f, 0o600);
    expect(readFileSync(f, "utf8")).toBe(text); // 中身もそのまま
  });

  test.skipIf(asRoot)("読めるようになったら読み直す：読めた中身が手元の控えになり、以後は普通に書く", () => {
    const { a, f, text } = mk({ id: "keep-id", pending: [{ id: "p1", text: "届け途中" }] });
    const r = rec(a);
    expect(r.id).toBeUndefined();
    expect(retryUnreadRecs()).not.toContain(a); // まだ読めない

    chmodSync(f, 0o600);
    expect(retryUnreadRecs()).toContain(a);
    expect(rec(a)).toBe(r); // 同じ控え（呼び先が持っているものを差し替える）
    expect(r.id).toBe("keep-id"); // 読めた中身になる
    expect(r.pending?.[0]?.id).toBe("p1");
    expect(sessionUnreadNotes().filter((s) => s.startsWith(`${a} `))).toEqual([]);
    expect(retryUnreadRecs()).not.toContain(a); // もう読み直さない

    rec(a).lastTs = "2026-11-01T00:00:00.000Z";
    save(a);
    flush();
    expect(JSON.parse(readFileSync(f, "utf8")).lastTs).toBe("2026-11-01T00:00:00.000Z"); // 以後は書く
    expect(text).toContain("keep-id");
  });

  test.skipIf(asRoot)("しまわれた（forget）控えは、読み直しの対象から外れる", () => {
    const { a } = mk({ id: "keep-id" });
    expect(rec(a).id).toBeUndefined();
    forget(a);
    expect(sessionUnreadNotes().filter((s) => s.startsWith(`${a} `))).toEqual([]);
  });
});

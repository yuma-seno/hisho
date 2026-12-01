// hisho status の「通知を受ける端末：n 台」：push.json を読むだけで数える（ファイルが無くても鍵を作らない・書かない。鍵・送り先は出さない）。一時フォルダの中だけで動かす
import "./preload.ts";
import { afterAll, expect, test } from "bun:test";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DATA } from "../lib/app/paths.ts";
import { pushStatusLine } from "../lib/web/push.ts";

const dir = mkdtempSync(join(tmpdir(), "aw-push-status-test-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const sub = (n: number) => ({ endpoint: `https://push.example/${n}`, keys: { p256dh: `p${n}`, auth: `a${n}` }, addedAt: "2026-01-01T00:00:00.000Z" });

test("端末が 2 件登録されていれば「2 台」。鍵・送り先の URL は出さない", () => {
  const f = join(dir, "two.json");
  writeFileSync(f, JSON.stringify({ vapid: { publicKey: "PUBKEY", privateJwk: { d: "SECRET" } }, subs: [sub(1), sub(2)] }));
  const line = pushStatusLine(f);
  expect(line).toBe("通知を受ける端末：2 台");
  for (const s of ["PUBKEY", "SECRET", "push.example", "p1", "a2"]) expect(line).not.toContain(s);
});

test("push.json が無ければ「0 台」で、ファイルも鍵も作らない", () => {
  const sub0 = join(dir, "none");
  const f = join(sub0, "push.json");
  expect(pushStatusLine(f)).toBe("通知を受ける端末：0 台");
  expect(existsSync(f)).toBe(false);
  expect(existsSync(sub0)).toBe(false);
  expect(pushStatusLine()).toBe("通知を受ける端末：0 台"); // 既定の場所（試験用の data/push.json）でも、読むだけで作らない
  expect(existsSync(join(DATA, "push.json"))).toBe(false);
});

test("push.json が壊れている（JSON でない・subs が配列でない・空）ときは「0 台」で、落ちない", () => {
  for (const [name, text] of [["bad.json", "{not json"], ["shape.json", JSON.stringify({ subs: "x" })], ["null.json", "null"], ["empty.json", ""]]) {
    const f = join(dir, name);
    writeFileSync(f, text);
    expect(pushStatusLine(f), name).toBe("通知を受ける端末：0 台");
  }
});

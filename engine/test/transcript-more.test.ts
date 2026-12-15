// 共通トランスクリプト（core/transcript.ts）の「押すと全文を開く（readMoreInFile）」と「検索・変換」の試験。
import { afterAll, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { appendEntry, limitText, LIMIT, readMoreInFile, readTranscriptFile, type TranscriptEntry } from "../lib/core/transcript.ts";

const dir = mkdtempSync(join(tmpdir(), "more-test-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
let seq = 0;

function writeRun(entries: TranscriptEntry[]) {
  const path = join(dir, `t${++seq}.jsonl`);
  for (const e of entries) appendEntry(path, e);
  const { items } = readTranscriptFile(path, undefined, undefined, { label: "テスト", labelOf: (x) => `L-${x}` });
  return { path, items, open: (it: (typeof items)[number]) => readMoreInFile(path, it) };
}

const ts = "2026-01-01T00:00:00.000Z";

describe("共通トランスクリプトの全文（more）", () => {
  test("サーバーの知らせ：120 字以下・1 行は開かない。121 字・複数行は開ける", () => {
    const L = (n: number) => "あ".repeat(n);
    const r = writeRun([
      { k: "u", id: "u1", ts, text: `<workspace-message from="サーバー">\n短い\n</workspace-message>` },
      { k: "u", id: "u2", ts, text: `<workspace-message from="サーバー">\n${L(120)}\n</workspace-message>` },
      { k: "u", id: "u3", ts, text: `<workspace-message from="サーバー">\n${L(121)}\n</workspace-message>` },
      { k: "u", id: "u4", ts, text: `<workspace-message from="サーバー">\n1 行目\n2 行目\n3 行目\n</workspace-message>` },
    ]);
    expect(r.items[0].more).toBeUndefined();
    expect(r.items[1].more).toBeUndefined();
    expect(r.items[2].more).toBeDefined();
    expect(r.open(r.items[2])).toEqual({ md: L(121) });
    expect(r.items[3].text).toBe("1 行目");
    expect(r.open(r.items[3])).toEqual({ md: "2 行目\n3 行目" });
  });

  test("道具（t）：入力・結果・失敗・パスが返り、上限で切る。send は peer-out になる", () => {
    const r = writeRun([
      { k: "t", id: "t1", ts, tool: "mcp__workspace__Read", summary: "Read: a.ts", input: "file_path: a.ts", result: "x".repeat(LIMIT.tool + 50), path: "a.ts" },
      { k: "t", id: "t2", ts, tool: "Bash", summary: "Bash: false", input: "command: false", result: "fail", error: true },
      { k: "t", id: "t3", ts, tool: "mcp__workspace__send", summary: "send: dev", peerTo: "dev", peerMsg: "お願い" },
    ]);
    expect(r.items[0].tool).toBe("Read");
    expect(r.items[0].more).toBeDefined();
    const m0 = r.open(r.items[0]) as any;
    expect(m0.path).toBe("a.ts");
    expect(m0.result).toBe(limitText("x".repeat(LIMIT.tool + 50), LIMIT.tool));
    expect(r.open(r.items[1])).toEqual({ input: "command: false", result: "fail", error: true });
    expect(r.items[2]).toMatchObject({ kind: "peer-out", from: "テスト", to: "L-dev", text: "お願い" });
  });

  test("お知らせ（n）：md があるときだけ more が付き、開くと md が返る", () => {
    const r = writeRun([
      { k: "n", id: "n1", ts, text: "要ること", tone: "info" },
      { k: "n", id: "n2", ts, text: "会話を要約", tone: "info", md: "# まとめ\n\n長い本文" },
    ]);
    expect(r.items[0].more).toBeUndefined();
    expect(r.items[1].more).toBeDefined();
    expect(r.open(r.items[1])).toEqual({ md: "# まとめ\n\n長い本文" });
  });
});

// 古い形のワークスペース・受け取り手 0 人のとき、起動が既定で黙って動かず、止まって知らせること。
// 本物の入口（main.ts）を子プロセスで動かす（start・restart・run・supervise の全部が同じ判定を通ることを、コマンドごとに見る）
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { noRecipientNotice, oldShapeNotice } from "../lib/boot/shape-guard.ts";

const MAIN = join(import.meta.dir, "..", "main.ts");
const root = mkdtempSync(join(tmpdir(), "aw-shape-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

let n = 0;
const put = (ws: string, rel: string, text: string) => {
  mkdirSync(dirname(join(ws, rel)), { recursive: true });
  writeFileSync(join(ws, rel), text);
};
const NOTIFY = "---\nlabel: 秘書\narchive: notify\n---\n本文\n";
const PLAIN = "---\nlabel: 秘書\n---\n本文\n";
// 場面ごとのワークスペースと環境（保存庫の設定は CHAT_ARCHIVE_SETTINGS が指す。あるときだけ「保存庫あり」）
const scene = (o: { old?: boolean; secretary?: string; archive?: boolean }) => {
  const d = join(root, `s${++n}`);
  const ws = join(d, "ws");
  mkdirSync(ws, { recursive: true });
  if (o.old) put(ws, "secretary/agent.md", NOTIFY);
  if (o.secretary !== undefined) put(ws, "agents/secretary/agent.md", o.secretary);
  const settings = join(d, "archive-settings.json");
  if (o.archive) writeFileSync(settings, "{}");
  const env: Record<string, string | undefined> = { ...process.env, HISHO_NO_TRAY: "1", LOCALAPPDATA: join(d, "local"), XDG_DATA_HOME: join(d, "local"), CHAT_ARCHIVE_SETTINGS: settings };
  delete env.HISHO_WORKSPACE;
  return { ws, env };
};
const hisho = (s: ReturnType<typeof scene>, ...args: string[]) => {
  const r = Bun.spawnSync([process.execPath, MAIN, ...args, "--workspace", s.ws, "--port", "48791"], { env: s.env, stdout: "pipe", stderr: "pipe", windowsHide: true });
  return { code: r.exitCode, out: r.stdout.toString(), err: r.stderr.toString() };
};
const log = (ws: string) => (existsSync(join(ws, "data", "server.log")) ? readFileSync(join(ws, "data", "server.log"), "utf8") : "");
const GUARDED = ["start", "restart", "run", "supervise"];

describe("古い形のワークスペース", () => {
  for (const cmd of GUARDED)
    test(`${cmd}：既定の秘書で起動せず、足りないものと移行の手順を標準エラーと server.log に出して止まる`, () => {
      const s = scene({ old: true });
      const r = hisho(s, cmd);
      expect(r.code).toBe(2);
      for (const text of [r.err, log(s.ws)]) {
        expect(text).toContain("agents/secretary/agent.md");
        expect(text).toContain("secretary/ を agents/secretary/ へ移す");
        expect(text).toContain("archive: notify");
      }
      expect(r.out).toBe("");
      expect(existsSync(join(s.ws, "data", "server.pid"))).toBe(false); // 起きていない
    });

  test("判定：直下に secretary/agent.md があり agents/secretary/agent.md が無いときだけ（新しい形・空のフォルダは止めない）", () => {
    expect(oldShapeNotice(scene({ old: true }).ws)).not.toBeNull();
    expect(oldShapeNotice(scene({ old: true, secretary: NOTIFY }).ws)).toBeNull();
    expect(oldShapeNotice(scene({ secretary: NOTIFY }).ws)).toBeNull();
    expect(oldShapeNotice(scene({}).ws)).toBeNull();
  });
});

describe("保存庫ありで archive: notify が 0 人", () => {
  for (const cmd of GUARDED)
    test(`${cmd}：どこに archive: notify を足すかを知らせて止まる`, () => {
      const s = scene({ secretary: PLAIN, archive: true });
      const r = hisho(s, cmd);
      expect(r.code).toBe(2);
      for (const text of [r.err, log(s.ws)]) {
        expect(text).toContain("archive: notify");
        expect(text).toContain("agents/secretary/agent.md");
      }
      expect(existsSync(join(s.ws, "data", "server.pid"))).toBe(false);
    });

  test("判定：保存庫が無ければ止めない／誰かが notify なら止めない／notify 以外の値・agents/_retired は数えない", () => {
    expect(noRecipientNotice(scene({ secretary: PLAIN }).ws, false)).toBeNull();
    expect(noRecipientNotice(scene({ secretary: PLAIN }).ws, true)).not.toBeNull();
    expect(noRecipientNotice(scene({ secretary: NOTIFY }).ws, true)).toBeNull();
    const w = scene({ secretary: PLAIN }).ws;
    put(w, "agents/keeper/agent.md", NOTIFY);
    expect(noRecipientNotice(w, true)).toBeNull();
    const x = scene({ secretary: "---\narchive: yes\n---\n" }).ws;
    put(x, "agents/_retired/old/agent.md", NOTIFY);
    expect(noRecipientNotice(x, true)).not.toBeNull();
  });
});

describe("新しい形", () => {
  test("保存庫あり・受け取り手ありなら、これまでどおり起動する（止めない）。起こしたあとは止める", () => {
    const s = scene({ secretary: NOTIFY, archive: true });
    try {
      const r = hisho(s, "start");
      expect(r.err).toBe("");
      expect(r.code).toBe(0);
      expect(r.out).toContain("起動した");
    } finally {
      hisho(s, "stop");
    }
  });

  test("保存庫が無ければ、受け取り手が 0 人でも起動する（新着が無いので届ける先は要らない）", () => {
    const s = scene({ secretary: PLAIN });
    try {
      const r = hisho(s, "start");
      expect(r.code).toBe(0);
      expect(r.out).toContain("起動した");
    } finally {
      hisho(s, "stop");
    }
  });
});

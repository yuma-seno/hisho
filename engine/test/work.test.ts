// 業務中かどうかの控えは、時計の家（CLOCK_HOME）の work.json に書く。ワークスペースの中には書かない
import { afterAll, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = mkdtempSync(join(tmpdir(), "aw-work-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
process.env.CLOCK_HOME = join(root, "clock"); // 読み込む前に決める
process.env.HISHO_WORKSPACE = join(root, "ws");

test("setWork・seenNow は時計の家の work.json に書く。同じ状態への切り替えは書かない", async () => {
  const { setWork, seenNow, readWork, WORK_FILE } = await import("../lib/app/work.ts?work-test"); // 別の試験（session.test.ts）が同じ処理の中で先に読み込んでいても、この試験の環境変数で読み直す
  expect(WORK_FILE).toBe(join(root, "clock", "work.json"));
  expect(existsSync(WORK_FILE)).toBe(false);
  expect(setWork(true)).toBe(false); // 初めから業務中。変わらない
  expect(existsSync(WORK_FILE)).toBe(false);
  expect(setWork(false)).toBe(true);
  expect(JSON.parse(readFileSync(WORK_FILE, "utf8")).on).toBe(false);
  seenNow();
  const w = readWork(WORK_FILE);
  expect(w.on).toBe(false);
  expect(w.lastSeen).not.toBe("");
  expect(existsSync(join(root, "ws"))).toBe(false); // ワークスペースには書かない
});

test("書く work.json には版 v:1 が付く。v の無い古い控えは v1 として読み、知らない版は業務中・時刻なしで読む", async () => {
  const { readWork, seenNow, WORK_FILE, WORK_VERSION } = await import("../lib/app/work.ts?work-test-v1");
  const { writeFileSync } = await import("node:fs");
  expect(WORK_VERSION).toBe(1);
  seenNow(); // 1 本目に頼らず、ここで書く
  expect(JSON.parse(readFileSync(WORK_FILE, "utf8")).v).toBe(1);
  const t = "2026-11-20T00:00:00.000Z";
  const f = join(root, "w.json");
  writeFileSync(f, JSON.stringify({ on: false, since: t, lastSeen: t })); // v なし
  expect(readWork(f)).toEqual({ on: false, since: t, lastSeen: t });
  writeFileSync(f, JSON.stringify({ v: 1, on: false, since: t, lastSeen: t }));
  expect(readWork(f)).toEqual({ on: false, since: t, lastSeen: t });
  for (const v of [2, 0, "1", null, -1, 1.5]) {
    writeFileSync(f, JSON.stringify({ v, on: false, since: t, lastSeen: t }));
    expect(readWork(f)).toEqual({ on: true, since: "", lastSeen: "" });
  }
});

test("新しい版（v2）の控えを読んで始めても落ちず（業務中・時刻なし）、書き換えない（v2 のまま・on:false も残る）", async () => {
  // 読み込みのとき（let cur = readWork()）の控えを決めるため、別の置き場所に v2 の控えを置いてから、別のモジュールとして読み込む
  const { mkdirSync, writeFileSync } = await import("node:fs");
  const home = join(root, "clock-v2");
  mkdirSync(home, { recursive: true });
  writeFileSync(join(home, "work.json"), JSON.stringify({ v: 2, on: false, since: "2026-11-20T00:00:00.000Z", lastSeen: "2026-11-20T00:00:00.000Z" }));
  const before = process.env.CLOCK_HOME;
  process.env.CLOCK_HOME = home;
  const W = await import("../lib/app/work.ts?v2");
  process.env.CLOCK_HOME = before;
  expect(W.WORK_FILE).toBe(join(home, "work.json"));
  expect(W.work()).toEqual({ on: true, since: "", lastSeen: "" }); // 読み替えて始める（v2 の on:false を引き継がない）
  W.seenNow();
  const saved = JSON.parse(readFileSync(W.WORK_FILE, "utf8"));
  expect(saved.v).toBe(2);
  expect(saved.on).toBe(false);
  expect(saved.lastSeen).toBe("2026-11-20T00:00:00.000Z");
});

test("新しい版（v2・整数でない v）の work.json は、読んでも・切り替えても書き換えない。状態の行は実際の状態に「保存しない」を添える。起動の知らせ（workNewer・newerFormNotes）に出る。v が 0 以下・null は読めないだけで、次に書くとき v1 で上書きする", async () => {
  const { mkdirSync, writeFileSync } = await import("node:fs");
  const load = async (v: unknown, tag: string) => {
    const home = join(root, `clock-${tag}`);
    mkdirSync(home, { recursive: true });
    const body = JSON.stringify({ v, on: false, since: "2026-11-20T00:00:00.000Z", lastSeen: "2026-11-20T00:00:00.000Z", future: 1 });
    writeFileSync(join(home, "work.json"), body);
    const before = process.env.CLOCK_HOME;
    process.env.CLOCK_HOME = home;
    const W = await import(`../lib/app/work.ts?newer-${tag}`);
    process.env.CLOCK_HOME = before;
    return { W, body, file: join(home, "work.json") };
  };
  for (const [v, tag] of [[2, "a"], [99, "b"], ["1", "c"], [1.5, "d"]] as const) {
    const { W, body, file } = await load(v, tag);
    expect(W.loadWork(file).newer).toBe(`v${JSON.stringify(v)}`);
    expect(W.setWork(false)).toBe(true); // 読み替えて始めた業務中から、手元では切り替わる（書かない）
    expect(W.workLine()).toContain("業務外"); // 状態の行は、手元の実際の状態を出し、保存しないことを添える
    expect(W.workLine()).toContain("保存しない");
    expect(W.workNewer(file)).toContain(`v${JSON.stringify(v)}`);
    W.setWork(true);
    W.seenNow();
    expect(readFileSync(file, "utf8")).toBe(body);
    expect(W.workLine()).toContain("業務中");
    expect(W.workLine()).toContain("新しい版");
  }
  for (const [v, tag] of [[0, "e"], [null, "f"], [-1, "g"]] as const) {
    const { W, file } = await load(v, tag);
    expect(W.loadWork(file).newer).toBeUndefined();
    W.seenNow();
    expect(JSON.parse(readFileSync(file, "utf8")).v).toBe(1);
    expect(W.workLine()).toContain("業務中");
  }
});

test("起動の知らせ（newerFormNotes）：新しい版の work.json は秘書への知らせに入り、ふつうの版・無いときは入らない", async () => {
  const { mkdirSync, writeFileSync } = await import("node:fs");
  const { newerFormNotes } = await import("../lib/boot/startup-notes.ts");
  const dir = join(root, "notes");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "work.json");
  const none = join(dir, "none.json");
  expect(newerFormNotes({ work: file, config: none }).filter((x) => x.includes("work.json"))).toEqual([]); // 無い
  writeFileSync(file, JSON.stringify({ v: 1, on: false }));
  expect(newerFormNotes({ work: file, config: none }).filter((x) => x.includes("work.json"))).toEqual([]);
  writeFileSync(file, JSON.stringify({ v: 2, on: false }));
  const n = newerFormNotes({ work: file, config: none }).filter((x) => x.includes("work.json"));
  expect(n.length).toBe(1);
  expect(n[0]).toContain("新しい版");
  writeFileSync(join(dir, "config.json"), JSON.stringify({ version: 2 }));
  expect(newerFormNotes({ work: none, config: join(dir, "config.json") }).some((x) => x.includes("config.json"))).toBe(true);
});

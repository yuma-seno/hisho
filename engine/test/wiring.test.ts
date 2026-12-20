// サーバーの組み立て（boot）：本物の口を偽物に替えて、組み立てが守る点（--wait・決着まで待つ配送・volatile・位置の写し・起動の最後に始めるもの）を確かめる
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, rmdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import * as stage from "../../install/stage.cjs";
import { inboxDeps, receiverDeps, type ArchiveIo } from "../lib/boot/archive-patrol.ts";
import { dueToday, pendingOf, quietOf, realQuietSources, remindDeps, type RemindIo } from "../lib/boot/remind-patrol.ts";
import { onAgentRemoved, wireAfterReady, type WireIo } from "../lib/boot/wiring.ts";
import { coreTarget } from "../lib/archive/lib/core-link.ts";
import { DB_MARKER_KEY, Db } from "../lib/archive/lib/db.ts";
import { DB_PATH, SETTINGS_PATH } from "../lib/archive/lib/paths.ts";
import { setAcked } from "../lib/archive/lib/state.ts";
import { INBOX_FILE } from "../lib/app/paths.ts";
import { SECRETARY } from "../lib/remind/store.ts";

const stream = (s: string) => new Response(s).body!;

function archiveIo() {
  const notes: { to: string; text: string; o: unknown }[] = [];
  const settle: ((ok: boolean) => void)[] = [];
  const spawned: { cmd: string[]; o: { cwd: string; env: Record<string, string> } }[] = [];
  const freed: { exe: string; args: string[] }[] = [];
  const io: ArchiveIo = {
    notify: (to, text, o) => {
      notes.push({ to, text, o });
      if (o?.onSettled) settle.push(o.onSettled);
    },
    spawn: (cmd, o) => (spawned.push({ cmd, o }), { pid: 321, stdout: stream("out"), stderr: stream("err"), exited: Promise.resolve(0) }),
    spawnFree: (exe, args) => (freed.push({ exe, args }), { pid: 77, breakaway: true }),
    alerts: { raise: () => true, resolve: () => true },
    recipients: () => [SECRETARY],
  };
  return { io, notes, settle, spawned, freed };
}

describe("保存庫の組み立て", () => {
  test("新着の子は --wait で起こす（待たずに終わる子だと、新着を取りこぼす）。出力は読めて、子の pid が取れる", async () => {
    const a = archiveIo();
    const run = inboxDeps(a.io).spawn(["--from", "5"]);
    expect(a.spawned[0].cmd).toContain("--wait");
    expect(a.spawned[0].cmd.slice(-2)).toEqual(["--from", "5"]);
    expect(a.spawned[0].cmd.some((c) => c.endsWith("notify.ts"))).toBe(true);
    expect(run.pid).toBe(321);
    expect(await run.done).toEqual({ code: 0, stdout: "out", stderr: "err" });
  });

  test("受け取り手への配送は、取り込み（onSettled）の決着まで終わらない。届けば true・届かなければ false。控えに入れない（volatile）", async () => {
    const a = archiveIo();
    const deliver = inboxDeps(a.io).deliver;
    let got: boolean | undefined;
    const p = deliver("新着").then((v) => (got = v));
    await Promise.resolve();
    expect(got, "決着前に進まない").toBeUndefined();
    expect(a.notes[0]).toMatchObject({ to: SECRETARY, text: "新着" });
    expect((a.notes[0].o as { volatile?: boolean }).volatile).toBe(true);
    a.settle[0](true);
    await p;
    expect(got).toBe(true);
    const q = deliver("新着 2");
    a.settle[1](false);
    expect(await q).toBe(false);
  });

  test("events の位置は、保存庫の控え（setAcked）にそのまま写す", () => {
    expect(inboxDeps(archiveIo().io).ackEvents).toBe(setAcked);
  });

  test("受信機の親は切り離して起こす（spawnFree。ジョブに入れると、サーバーと一緒に止まる）", () => {
    const a = archiveIo();
    const d = receiverDeps(a.io);
    const r = d.start();
    expect(d.myVersion, "比べる先は .core の解いた先").toBe(coreTarget);
    expect(r.pid).toBe(77);
    expect(a.freed.length).toBe(1);
    expect(a.freed[0].args.some((x) => x.endsWith("supervise.ts") || x.includes("supervis"))).toBe(true);
  });

  test("受信の部品の .core は、hisho の家の記録のワークスペースの receivers/ にだけ、今の版の道具の根へ張る（見回りの口 parts）", () => {
    const ws = mkdtempSync(join(tmpdir(), "wiring-ws-"));
    const cfg = join(stage.hishoHome(), "config.json");
    const link = join(ws, "receivers", ".core");
    try {
      const d = receiverDeps(archiveIo().io);
      d.parts(); // 記録がない
      mkdirSync(join(ws, "receivers"));
      mkdirSync(join(ws, "empty"));
      mkdirSync(stage.hishoHome(), { recursive: true });
      writeFileSync(cfg, JSON.stringify({ workspace: join(ws, "empty") }));
      d.parts(); // 記録の先に receivers/ がない
      expect(existsSync(link)).toBe(false);
      writeFileSync(cfg, JSON.stringify({ workspace: ws }));
      d.parts();
      expect(lstatSync(link).isSymbolicLink()).toBe(true);
      expect(realpathSync(link).toLowerCase()).toBe(realpathSync(coreTarget()).toLowerCase());
      expect(existsSync(join(ws, "empty", "receivers"))).toBe(false);
    } finally {
      try { rmdirSync(link); } catch {}
      rmSync(cfg, { force: true });
      rmSync(ws, { recursive: true, force: true });
    }
  });
});

describe("リマインドの組み立て", () => {
  function io() {
    const notes: { to: string; text: string; o: { volatile?: boolean; onSettled?: (ok: boolean) => void } }[] = [];
    const raised: [string, string][] = [];
    const resolved: [string, string | undefined][] = [];
    const r: RemindIo = {
      notify: (to, text, o) => void notes.push({ to, text, o: o as never }),
      has: (a) => a === "dev",
      alerts: { raise: (k, m) => (raised.push([k, m]), true), resolve: (k, m) => (resolved.push([k, m]), true) },
    };
    return { r, notes, raised, resolved };
  }
  test("渡しは取り込み（onSettled）の決着まで終わらない（ng なら false で、表に「鳴った」を書かない）。控えに入れない（volatile）", async () => {
    const x = io();
    const d = remindDeps(x.r);
    let got: boolean | undefined;
    const p = d.deliver("dev", "時間です").then((v) => (got = v));
    await Promise.resolve();
    expect(got, "決着前に進まない").toBeUndefined();
    expect(x.notes[0]).toMatchObject({ to: "dev", text: "時間です" });
    expect(x.notes[0].o.volatile).toBe(true);
    x.notes[0].o.onSettled!(false);
    await p;
    expect(got).toBe(false);
  });
  test("[異常]・[直った] は remind: の鍵で上げ下げ。宛先の有無は agents に聞く", () => {
    const x = io();
    const d = remindDeps(x.r);
    d.alert("deliver", true, "止まった");
    d.alert("deliver", false, "直った");
    expect(x.raised).toEqual([["remind:deliver", "止まった"]]);
    expect(x.resolved).toEqual([["remind:deliver", "直った"]]);
    expect(d.has("dev")).toBe(true);
    expect(d.has("gone")).toBe(false);
  });
  test("pendingOf：位置と DB の最大 rowid の差。位置が無い・印が違う（作り直された）は分からない（null）", () => {
    expect(pendingOf({ pos: null, max: 10, marker: "a" })).toBeNull();
    expect(pendingOf({ pos: { rowid: 4, marker: "a" }, max: 10, marker: "b" })).toBeNull();
    expect(pendingOf({ pos: { rowid: 4, marker: "a" }, max: 10, marker: null })).toBe(6); // 印の無い古い DB は比べない
    expect(pendingOf({ pos: { rowid: 4, marker: "" }, max: 10, marker: "b" })).toBe(6);
    expect(pendingOf({ pos: { rowid: 10, marker: "a" }, max: 10, marker: "a" })).toBe(0);
    expect(pendingOf({ pos: { rowid: 12, marker: "a" }, max: 10, marker: "a" })).toBe(0); // 位置が先でも負にしない
  });
  test("quietOf：2 つとも「変化なし」のときだけ true。新着が分からない（保存庫を使っていない等）ときは飛ばさない", () => {
    const q = (pending: number | null, due: boolean) => quietOf({ pending: () => pending, due: () => due })();
    expect([q(0, false), q(0, true), q(3, false), q(null, false)]).toEqual([true, false, false, false]);
  });
  test("dueToday：済んでいない TODO・作業の、日本時間で今日までの期限を見る（明日・期限なし・読めない値・済んだものは見ない）", () => {
    const now = Date.parse("2026-11-17T00:00:00Z"); // 日本時間 11/17 09:00
    const d = (x: { due?: string; doneAt?: string }[]) => dueToday(x, now);
    expect([d([]), d([{ due: "2026-11-17" }]), d([{ due: "2026-11-16" }]), d([{ due: "2026-11-18" }]), d([{}])]).toEqual([false, true, true, false, false]);
    expect(d([{ due: "2026-11-17", doneAt: "2026-11-17T00:00:00.000Z" }])).toBe(false);
    expect(d([{ due: "2026-02-30" }])).toBe(false);
    // 日本時間の今日で見る（UTC ではまだ 11/16。日本時間は 11/17 0:30）
    expect(dueToday([{ due: "2026-11-17" }, { due: "2026-11-18" }], Date.parse("2026-11-16T15:30:00Z"))).toBe(true);
    expect(dueToday([{ due: "2026-11-18" }], Date.parse("2026-11-16T15:30:00Z"))).toBe(false);
  });
  test("保存庫を使っていない PC（settings.json が無い）では、材料は「分からない」（null）で、飛ばさない。設定があれば位置と DB から数え、印が違えば分からない", () => {
    // 試験の sandbox は preload が LOCALAPPDATA・ワークスペースを一時フォルダへ向ける。DB と位置を置いても、設定が無ければ「分からない」＝飛ばさない
    const db = new Db(DB_PATH);
    for (const id of ["x1", "x2"]) db.put("src", "p", { id, version: 1, type: "msg", sender: null, senderName: null, composeMs: null, arrivalMs: null, editedMs: null, deleted: false, text: id, raw: {} }, Date.now());
    const marker = db.getMeta("", DB_MARKER_KEY)!;
    db.close();
    mkdirSync(dirname(INBOX_FILE), { recursive: true });
    const putPos = (rowid: number, m = marker) => writeFileSync(INBOX_FILE, JSON.stringify({ rowid, marker: m, events: 0, downSince: 0, collectorDown: false }));
    putPos(0);
    rmSync(SETTINGS_PATH, { force: true });
    expect(existsSync(SETTINGS_PATH)).toBe(false);
    expect(realQuietSources().pending(), "設定が無い＝分からない").toBeNull();
    mkdirSync(dirname(SETTINGS_PATH), { recursive: true });
    writeFileSync(SETTINGS_PATH, "{}");
    expect(realQuietSources().pending(), "位置 0 より後が 2 件").toBe(2);
    putPos(2);
    expect(realQuietSources().pending(), "追いついた").toBe(0);
    putPos(1, "別の印");
    expect(realQuietSources().pending(), "DB が作り直された").toBeNull();
    expect(readFileSync(INBOX_FILE, "utf8")).toContain("別の印"); // 位置は書き換えていない（読むだけ）
  });
  test("remindDeps の quiet は、材料のとおり（分からないときは飛ばさない）。材料を渡さなければ本物（保存庫を使っていない PC では pending が null）", () => {
    const x = io();
    const q = (pending: number | null, due: boolean) => remindDeps(x.r, { pending: () => pending, due: () => due }).quiet?.();
    expect([q(0, false), q(0, true), q(null, false)]).toEqual([true, false, false]);
    expect(typeof remindDeps(x.r).quiet).toBe("function");
  });
});

describe("起動の最後の組み立て", () => {
  function wire() {
    const calls: string[] = [];
    const every: [string, number][] = [];
    const patrol = { stop: () => void calls.push("stop") };
    const fn = (name: string) => () => void calls.push(name);
    const io: WireIo = {
      startArchivePatrol: () => (calls.push("archive"), patrol),
      startRemindPatrol: () => void calls.push("remind"),
      every: (f, ms) => {
        f();
        every.push([calls[calls.length - 1], ms]);
      },
      poll: fn("poll"),
      updateTick: fn("update"),
      releaseTick: fn("release"),
      refreshUsage: fn("usage"),
      claudeTick: fn("claude"),
      updateMs: 4000,
    };
    return { io, calls, every, patrol };
  }
  test("保存庫の見回り・リマインドの見回りを始め、止める口（保存庫の見回り）を返す。poll は 1.5 秒ごと、更新・Release の確かめは更新の間隔、使用量・Claude Code の有無は 1 分", () => {
    const w = wire();
    const got = wireAfterReady(w.io);
    expect(w.calls).toEqual(["archive", "poll", "remind", "update", "release", "usage", "claude"]);
    expect(w.every).toEqual([["poll", 1500], ["update", 4000], ["release", 4000], ["usage", 60_000], ["claude", 60_000]]);
    expect(got).toBe(w.patrol);
  });
  test("エージェントをしまったら、宛てのリマインドを消す口を、しまった名前で呼ぶ（知らせは tell へ）", () => {
    const seen: string[] = [];
    const told: string[] = [];
    onAgentRemoved("dev", { dropForRetired: (n, tell) => (seen.push(n), tell("消した")), tell: (t) => void told.push(t) });
    expect(seen).toEqual(["dev"]);
    expect(told).toEqual(["消した"]);
  });
});

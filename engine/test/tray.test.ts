// タスクトレイの試験：メニューの中身（純粋な tray-menu.ts）・メニューの操作（頼みのファイルを置く・消す）・アイコンの書き出し。
// systray2 に出す部分（tray-systray.ts）は、実物の補助プロセスが要るので試験しない。
// 置き場所（act の頼みのファイル・アイコン）は、tray.ts が paths.ts を読まず引数で受けるので、一時フォルダを渡す（本物のワークスペースには触れない）
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { openArgs, trayIconFormat } from "../lib/os/desktop.ts";
import { type Agent, BADGE, byLastActive, menuOf, type Phase, statusLine, stopped, uptime } from "../lib/os/tray/menu.ts";

const root = mkdtempSync(join(tmpdir(), "aw-tray-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
import { publicFile } from "../lib/boot/assets.ts";
import { act, fetchAgents, type Places, startTray, writeIcons } from "../lib/os/tray/tray.ts";
const P: Places = { root: join(root, "ws"), data: join(root, "ws", "data"), log: join(root, "ws", "data", "server.log"), pause: join(root, "ws", "data", "pause.request"), restart: join(root, "ws", "data", "restart.request"), stop: join(root, "ws", "data", "stop.request"), publicFile };

const A = (name: string, activity: string, extra: Partial<Agent> = {}): Agent => ({ name, label: name, activity, ...extra });
const ids = (m: ReturnType<typeof menuOf>) => m.map((i) => i.id ?? (i.sep ? "-" : i.label));

describe("menu（純粋）", () => {
  test("稼働時間：1 分未満・分・時間と分", () => {
    expect(uptime(59_999)).toBe("1 分未満");
    expect(uptime(60_000)).toBe("1 分");
    expect(uptime(59 * 60_000)).toBe("59 分");
    expect(uptime(60 * 60_000)).toBe("1 時間 0 分");
    expect(uptime((2 * 60 + 14) * 60_000 + 30_000)).toBe("2 時間 14 分");
  });
  test("状態の行：動作中だけ稼働時間を添える", () => {
    expect(statusLine("running", 0, 14 * 60_000)).toBe("● 動作中（稼働 14 分）");
    expect(statusLine("paused", 0)).toBe("一時停止中");
    expect(statusLine("crashed", 0)).toBe("落ちています");
    expect(statusLine("restarting", 0)).toBe("起こし直し中");
    expect(statusLine("starting", 0)).toBe("起動中");
  });
  test("止まっている状態は、一時停止と落ちただけ。アイコンの印は起動中も「起こし直し」", () => {
    const phases: Phase[] = ["starting", "running", "restarting", "paused", "crashed"];
    expect(phases.filter(stopped)).toEqual(["paused", "crashed"]);
    expect(phases.map((p) => BADGE[p])).toEqual(["restarting", "running", "restarting", "paused", "crashed"]);
  });
  test("メニュー：動作中は「一時停止」・止まっているときは「再開」。画面を開くのは動作中だけ押せる", () => {
    const up = menuOf("running", 0, [], 60_000);
    expect(ids(up)).toEqual(["● 動作中（稼働 1 分）", "-", "open", "log", "folder", "-", "pause", "restart", "quit"]);
    expect(up.find((i) => i.id === "open")?.disabled).toBe(false);
    for (const p of ["paused", "crashed"] as Phase[]) {
      const m = menuOf(p, 0, []);
      expect(ids(m)).toContain("resume");
      expect(ids(m)).not.toContain("pause");
      expect(m.find((i) => i.id === "open")?.disabled).toBe(true);
      expect(m.find((i) => i.id === "log")?.disabled).toBeUndefined(); // ログとフォルダは止まっていても開ける
    }
    expect(ids(menuOf("starting", 0, []))).toContain("pause");
    expect(menuOf("restarting", 0, []).find((i) => i.id === "open")?.disabled).toBe(true);
  });
  test("エージェントの行：秘書を上に固定し、残りは最後に動いた順。固定と残りの間にだけ区切り。押せない行", () => {
    const m = menuOf("running", 0, byLastActive([A("bob", "idle", { lastTs: "2026-01-01" }), A("secretary", "busy"), A("carol", "busy", { lastTs: "2026-02-01" })]), 0);
    expect(ids(m).slice(0, 7)).toEqual(["● 動作中（稼働 1 分未満）", "-", "● secretary（作業中）", "-", "● carol（作業中）", "○ bob（待機中）", "-"]);
    expect(m[2]).toMatchObject({ pinned: true, disabled: true });
    expect(m[4].pinned).toBeUndefined();
    expect(m[4].disabled).toBe(true);
    const only = menuOf("running", 0, [A("secretary", "busy")], 0);
    expect(ids(only).slice(0, 5)).toEqual(["● 動作中（稼働 1 分未満）", "-", "● secretary（作業中）", "-", "open"]); // 残りがいなければ間の区切りなし
  });
  test("エージェントの行：状態の記号と言葉・裏の処理の数。止まっている間は全員「休止」", () => {
    const row = (a: Agent, phase: Phase = "running") => menuOf(phase, 0, [a])[2].label;
    expect(row(A("a", "busy"))).toBe("● a（作業中）");
    expect(row(A("a", "bg", { tasks: 1 }))).toBe("◎ a（裏で処理中・1 件）");
    expect(row(A("a", "busy", { tasks: 2 }))).toBe("● a（作業中・裏 2 件）");
    expect(row(A("a", "waiting"))).toBe("◆ a（返事待ち）");
    expect(row(A("a", "queued"))).toBe("○ a（待機中）");
    expect(row(A("a", "closed", { tasks: 3 }))).toBe("－ a（休止・裏 3 件）");
    expect(row(A("a", "unknown", { tasks: 3 }))).toBe("－ a（休止）"); // 知らない状態は件数を出さない
    expect(row(A("a", "unknown"))).toBe("－ a（休止）");
    expect(row(A("a", "busy", { tasks: 2 }), "paused")).toBe("－ a（休止）"); // 止まっている間は、件数も出さない
    expect(row({ ...A("a", "busy"), label: "" })).toBe("● a（作業中）"); // 表示名がなければ名前
    expect(row({ ...A("a", "busy"), label: "秘書" })).toBe("● 秘書（作業中）");
  });
  test("並び：まだ動いていないもの（lastTs なし）は最後に、名前の順", () => {
    const names = byLastActive([A("z", "idle"), A("a", "idle"), A("m", "idle", { lastTs: "2026-03-01" }), A("secretary", "idle")]).map((a) => a.name);
    expect(names).toEqual(["secretary", "m", "a", "z"]);
  });
  test("開く命令：OS ごと。ログは文字のファイルとして開く", () => {
    expect(openArgs("http://x/", false, "win32")).toEqual(["cmd", ["/c", "start", "", "http://x/"]]);
    expect(openArgs("C:\\a.log", true, "win32")).toEqual(["notepad.exe", ["C:\\a.log"]]);
    expect(openArgs("http://x/", false, "darwin")).toEqual(["open", ["http://x/"]]);
    expect(openArgs("/a.log", true, "darwin")).toEqual(["open", ["-t", "/a.log"]]);
    expect(openArgs("/a", false, "linux")).toEqual(["xdg-open", ["/a"]]);
    expect(openArgs("/a.log", true, "linux")).toEqual(["xdg-open", ["/a.log"]]);
  });
  test("トレイのアイコンの形式：Windows は ico、ほかは png", () => {
    expect(trayIconFormat("win32")).toBe("ico");
    expect(trayIconFormat("darwin")).toBe("png");
    expect(trayIconFormat("linux")).toBe("png");
  });
});

describe("act（メニューの操作）", () => {
  const clear = () => {
    mkdirSync(P.data, { recursive: true });
    for (const f of [P.pause, P.restart, P.stop]) rmSync(f, { force: true });
  };
  const opened: [string, boolean | undefined][] = [];
  const open = (t: string, text?: boolean) => void opened.push([t, text]);
  test("開く：画面は URL・ログは文字として・フォルダはワークスペース", () => {
    opened.length = 0;
    act("open", "running", "http://127.0.0.1:1/", P, open);
    act("log", "running", "http://127.0.0.1:1/", P, open);
    act("folder", "running", "http://127.0.0.1:1/", P, open);
    expect(opened).toEqual([["http://127.0.0.1:1/", undefined], [P.log, true], [P.root, undefined]]);
  });
  test("一時停止は頼みを置き、再開は消す。終了は止める頼みを置く", () => {
    clear();
    act("pause", "running", "", P, open);
    expect(existsSync(P.pause)).toBe(true);
    act("resume", "paused", "", P, open);
    expect(existsSync(P.pause)).toBe(false);
    act("quit", "running", "", P, open);
    expect(existsSync(P.stop)).toBe(true);
    clear();
  });
  test("起こし直す：動いているときは起こし直す頼み・止まっているときは再開（一時停止の頼みを消す）", () => {
    clear();
    act("restart", "running", "", P, open);
    expect(existsSync(P.restart)).toBe(true);
    expect(existsSync(P.pause)).toBe(false);
    clear();
    for (const phase of ["paused", "crashed"] as Phase[]) {
      act("pause", phase, "", P, open);
      expect(existsSync(P.pause), phase).toBe(true);
      act("restart", phase, "", P, open);
      expect(existsSync(P.pause), phase).toBe(false);
      expect(existsSync(P.restart), phase).toBe(false);
    }
    clear();
  });
  test("知らない id は何もしない", () => {
    clear();
    act("nothing", "running", "", P, open);
    expect([P.pause, P.restart, P.stop].some(existsSync)).toBe(false);
  });
});

describe("アイコンの書き出し", () => {
  test("画面のファイル（publicFile）の絵から、状態ごとの .ico と PNG を書く", async () => {
    const dir = join(root, "icons");
    const files = await writeIcons(dir, publicFile);
    expect(Object.keys(files).sort()).toEqual(["crashed", "paused", "restarting", "running"]);
    for (const [b, f] of Object.entries(files)) {
      expect(dirname(f.ico)).toBe(dir);
      const ico = readFileSync(f.ico);
      expect([...ico.subarray(0, 4)], b).toEqual([0, 0, 1, 0]); // ICO の頭
      const png = readFileSync(f.png);
      expect(png.subarray(1, 4).toString(), b).toBe("PNG");
    }
    expect(readFileSync(files.running.png).equals(readFileSync(files.crashed.png))).toBe(false); // 印が違えば絵も違う
  });
});

describe("サーバーからの読み取り（fetchAgents）", () => {
  const serve = (handler: (path: string) => Response) => Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: (req) => handler(new URL(req.url).pathname) });
  test("エージェントの一覧を、秘書を上に・最後に動いた順にして返す。裏の処理は、会話が待っているもの（fg）を数えない", async () => {
    const srv = serve((p) =>
      p === "/api/sessions"
        ? Response.json({ agents: [{ name: "b", label: "B", activity: "busy", lastTs: "1", tasks: [{ fg: true }, { fg: false }, {}, null] }, { name: "secretary", label: "秘書", activity: "idle" }, { name: "c", label: "C", activity: "idle", lastTs: "2", tasks: "x" }] })
        : new Response("", { status: 404 }),
    );
    try {
      const got = await fetchAgents(`http://127.0.0.1:${srv.port}/`);
      expect(got?.map((a) => [a.name, a.tasks])).toEqual([["secretary", 0], ["c", 0], ["b", 3]]);
    } finally {
      srv.stop(true);
    }
  });
  test("読めないとき（エラーの応答・つながらない）は null（呼ぶ側が前の一覧を残す）", async () => {
    const srv = serve(() => Response.json({ agents: [{ name: "a", activity: "idle" }] }, { status: 500 })); // 中身は読める JSON でも、エラーの応答なら使わない
    const url = `http://127.0.0.1:${srv.port}/`;
    try {
      expect(await fetchAgents(url)).toBeNull();
    } finally {
      srv.stop(true);
    }
    expect(await fetchAgents(url)).toBeNull(); // 止めたあと
  });
});

describe("startTray（偽の補助プロセス）", () => {
  const fake = () => {
    const log = { started: 0, stopped: 0 };
    const start = (async () => (log.started++, { show() {}, stop: async () => void log.stopped++ })) as unknown as Parameters<typeof startTray>[2];
    return { log, start };
  };
  const places = (name: string): Places => ({ ...P, data: join(root, name) });
  const until = async (f: () => boolean) => {
    for (let i = 0; i < 200 && !f(); i++) await Bun.sleep(10);
  };
  test("アイコンを書いたあと、補助プロセスを起こす。止めると補助プロセスも止める", async () => {
    const { log, start } = fake();
    const t = startTray("http://127.0.0.1:1/", places("t1"), start);
    await until(() => log.started === 1);
    expect(log.started).toBe(1);
    expect(existsSync(join(root, "t1", "tray", "running.png"))).toBe(true); // 置き場所は data/tray/
    await t.stop();
    expect(log.stopped).toBe(1);
  });
  test("helperPid：補助プロセスが起きていればその pid、起きる前・pid を持たない補助プロセスなら undefined（止まらないときに、呼ぶ側が止める）", async () => {
    const log = { started: 0 };
    const start = (async () => (log.started++, { show() {}, stop: async () => {}, pid: () => 4321 })) as unknown as Parameters<typeof startTray>[2];
    const t = startTray("http://127.0.0.1:1/", places("t3"), start);
    expect(t.helperPid?.()).toBeUndefined();
    await until(() => log.started === 1);
    await Bun.sleep(20);
    expect(t.helperPid?.()).toBe(4321);
    await t.stop();
    const { log: l2, start: s2 } = fake();
    const t2 = startTray("http://127.0.0.1:1/", places("t4"), s2);
    await until(() => l2.started === 1);
    await Bun.sleep(20);
    expect(t2.helperPid?.()).toBeUndefined();
    await t2.stop();
  });
  test("アイコンを書いている間に止められたら、補助プロセスを起こさない", async () => {
    const { log, start } = fake();
    const t = startTray("http://127.0.0.1:1/", places("t2"), start);
    await t.stop(); // writeIcons が終わる前
    await Bun.sleep(300);
    expect(log.started).toBe(0);
  });
});

// 自動起動の試験：OS ごとの実装が組み立てる命令（plist・systemd のユニット・Windows のタスクの値）と、登録・解除・確認の流れ。
// 本物の登録（launchctl・systemctl・タスク スケジューラ）は呼ばない：命令を走らせる関数（run）を偽物に差し替えた makeDarwin・makeLinux・makeWin32 で試し、呼ばれた命令を記録で確かめる。
// 登録のファイルは、差し替えの場所（HISHO_AUTOSTART_DIR・または dir）の一時フォルダにだけ書く
import { afterAll, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { selfCommand } from "../lib/boot/self-cmd.ts";
import { autostartFor } from "../lib/os/autostart.ts";
import { darwin, makeDarwin, plist } from "../lib/os/autostart/darwin.ts";
import { linux, makeLinux, unit } from "../lib/os/autostart/linux.ts";
import type { Run } from "../lib/os/autostart/shared.ts";
import { makeWin32, REGISTER_SCRIPT, registerEnv, statusText, taskFolder, taskFolderOf, taskName, win32 } from "../lib/os/autostart/win32.ts";

const root = mkdtempSync(join(tmpdir(), "aw-autostart-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let dir = "";
let n = 0;
beforeEach(() => {
  dir = join(root, `d${++n}`);
  process.env.HISHO_AUTOSTART_DIR = dir;
});
afterAll(() => delete process.env.HISHO_AUTOSTART_DIR);

// 偽の run：呼ばれた命令を記録する（reply の返したものを返す）
const recorder = (reply: (cmd: string[]) => { code: number; text: string } = () => ({ code: 0, text: "" })) => {
  const calls: string[][] = [];
  const run: Run = (cmd) => (calls.push(cmd), reply(cmd));
  return { calls, run };
};
// process.exit（die が呼ぶ）を投げるものに差し替える。出した文は err に残る
const exitThrows = () => {
  const exit = spyOn(process, "exit").mockImplementation((() => {
    throw new Error("exit");
  }) as never);
  const err = spyOn(console, "error").mockImplementation(() => {});
  return { err, restore: () => (exit.mockRestore(), err.mockRestore()) };
};

describe("OS の選び方", () => {
  test("win32・darwin はそれぞれ、それ以外（linux など）は systemd", () => {
    expect(autostartFor("win32")).toBe(win32);
    expect(autostartFor("darwin")).toBe(darwin);
    expect(autostartFor("linux")).toBe(linux);
    expect(autostartFor("freebsd")).toBe(linux);
  });
});

describe("Mac の plist", () => {
  const o = { label: "com.hisho-1", start: ["/usr/bin/hisho", "start", "--workspace", "/ws/a&b"], ws: "/ws/a&b", log: "/ws/a&b/data/autostart.log", path: "/usr/bin:/bin", home: "/Users/u" };
  test("ログイン時に start を動かす（命令・作業場所・ログ・環境・窓を残す設定）", () => {
    const x = plist(o);
    expect(x).toContain("<key>Label</key><string>com.hisho-1</string>");
    expect(x).toContain("<array><string>/usr/bin/hisho</string><string>start</string><string>--workspace</string><string>/ws/a&amp;b</string></array>");
    expect(x).toContain("<key>WorkingDirectory</key><string>/ws/a&amp;b</string>");
    expect(x).toContain("<key>RunAtLoad</key><true/>");
    expect(x).toContain("<key>AbandonProcessGroup</key><true/>"); // start が子として起こしたサーバーを、plist の終了で止めない
    expect(x).toContain("<key>PATH</key><string>/usr/bin:/bin</string><key>HOME</key><string>/Users/u</string>");
    expect(x).toContain("<key>StandardOutPath</key><string>/ws/a&amp;b/data/autostart.log</string>");
    expect(x).toContain("<key>StandardErrorPath</key><string>/ws/a&amp;b/data/autostart.log</string>");
  });
  test("値の中の < > \" & を逃がす", () => {
    expect(plist({ ...o, path: `<a>"&` })).toContain("<string>&lt;a&gt;&quot;&amp;</string>");
  });
});

describe("Linux の systemd ユニット", () => {
  test("start を動かし、止めるときは stop。値は引用する（空白・引用符・バックスラッシュ）", () => {
    const x = unit({ description: "説明", ws: "/ws/my dir", path: "/usr/bin", start: ["/bin/hisho", "start", "--workspace", '/ws/my "dir"'], stop: ["/bin/hisho", "stop"] });
    expect(x).toContain("Description=説明");
    expect(x).toContain("Type=oneshot\nRemainAfterExit=yes");
    expect(x).toContain('WorkingDirectory="/ws/my dir"');
    expect(x).toContain('Environment="PATH=/usr/bin"');
    expect(x).toContain('ExecStart="/bin/hisho" "start" "--workspace" "/ws/my \\"dir\\""');
    expect(x).toContain('ExecStop="/bin/hisho" "stop"');
    expect(x).toContain("WantedBy=default.target");
    expect(unit({ description: "d", ws: "C:\\w", path: "", start: [], stop: [] })).toContain('WorkingDirectory="C:\\\\w"');
  });
});

describe("Windows のタスクの値", () => {
  test("タスクの場所：試験用に差し替えているときは別のフォルダ（本物のタスクと混ざらない）", () => {
    expect(taskFolder()).toBe("\\hisho-test\\"); // 環境は beforeEach が差し替えている
    expect(taskName("C:\\ws\\a")).toMatch(/^\\hisho-test\\hisho-[0-9a-f]{8}$/);
    expect(taskFolderOf(undefined)).toBe("\\hisho\\");
    expect(taskFolderOf("/x")).toBe("\\hisho-test\\");
  });
  test("動かす命令は conhost の --headless に 1 本にまとめ、各語を引用する。作業場所・名前・説明を渡す", () => {
    const e = registerEnv("C:\\ws\\a b", ["C:\\hisho.exe", "start", "--workspace", "C:\\ws\\a b"]);
    expect(e.AW_ARGS).toBe('--headless "C:\\hisho.exe" "start" "--workspace" "C:\\ws\\a b"');
    expect(e.AW_WS).toBe("C:\\ws\\a b");
    expect(e.AW_NAME).toMatch(/^hisho-[0-9a-f]{8}$/);
    expect(e.AW_DESC).toBe("hisho（a b）");
    expect(e.AW_FOLDER).toBe("\\hisho-test\\");
  });
  test("確認の表示：無ければ空・あればタスク名・無効なら（無効）・前のやり方のショートカットが残っていれば並べる", () => {
    const name = taskName("/ws/a");
    expect(statusText("/ws/a", "", "")).toBe("");
    expect(statusText("/ws/a", "Ready", "")).toBe(`タスク ${name}`);
    expect(statusText("/ws/a", "Disabled", "")).toBe(`タスク ${name}（無効）`);
    expect(statusText("/ws/a", "Ready", "/x.lnk")).toBe(`タスク ${name}・/x.lnk`);
    expect(statusText("/ws/a", "", "/x.lnk")).toBe("/x.lnk");
  });
  test("登録の命令：ログオン時・20 秒待つ・優先度は通常・実行の上限なし・自分だけ・管理者権限なし・二重に動かさない", () => {
    expect(REGISTER_SCRIPT).toContain("-AtLogOn -User $me");
    expect(REGISTER_SCRIPT).toContain("$t.Delay='PT20S'");
    expect(REGISTER_SCRIPT).toContain("-Priority 4");
    expect(REGISTER_SCRIPT).toContain("-ExecutionTimeLimit ([TimeSpan]::Zero)");
    expect(REGISTER_SCRIPT).toContain("-MultipleInstances IgnoreNew");
    expect(REGISTER_SCRIPT).toContain("-RunLevel Limited");
    expect(REGISTER_SCRIPT).toContain("-Argument $env:AW_ARGS -WorkingDirectory $env:AW_WS");
    expect(REGISTER_SCRIPT).toContain("-Force");
  });
});

// Mac・Linux：登録のファイルを差し替えの場所に書く。run は偽物（どの OS の上でも動く）
describe.each([
  ["darwin", (run: Run) => makeDarwin({ run, uid: () => 501 }), /^com\.hisho-[0-9a-f]{8}\.plist$/],
  ["linux", (run: Run) => makeLinux({ run }), /^hisho-[0-9a-f]{8}\.service$/],
] as const)("%s の登録・解除・確認", (_name, make, fileRe) => {
  const ws = join(root, "ws");
  test("登録するとファイルができ、確認で見え、解除で消える。登録がなければ解除・確認は空", () => {
    const impl = make(recorder().run);
    expect(impl.status(ws)).toBe("");
    expect(impl.off(ws)).toBe("");
    const file = impl.on(ws, selfCommand);
    expect(readdirSync(dir)).toHaveLength(1);
    expect(file.startsWith(dir)).toBe(true);
    expect(readdirSync(dir)[0]).toMatch(fileRe);
    expect(existsSync(file)).toBe(true);
    expect(impl.status(ws)).toBe(file);
    const text = readFileSync(file, "utf8");
    expect(text).toContain("start");
    expect(text).toContain("--workspace");
    expect(impl.off(ws)).toBe(file);
    expect(existsSync(file)).toBe(false);
    expect(impl.status(ws)).toBe("");
    expect(impl.off(ws)).toBe("");
  });
  test("ワークスペースごとに別のファイル。登録し直しても 1 つ", () => {
    const impl = make(recorder().run);
    impl.on(join(root, "a"), selfCommand);
    impl.on(join(root, "b"), selfCommand);
    impl.on(join(root, "a"), selfCommand);
    expect(readdirSync(dir)).toHaveLength(2);
  });
  test("試験の差し替え中（HISHO_AUTOSTART_DIR）は、OS の登録の命令を 1 つも走らせない（本物の launchctl・systemctl に触れない）", () => {
    const { calls, run } = recorder();
    const impl = make(run);
    impl.on(ws, selfCommand);
    impl.off(ws);
    expect(calls).toEqual([]);
  });
});

describe("OS の登録の命令（差し替えの環境変数を使わないとき。dir で一時フォルダに書き、命令は偽物の記録で見る）", () => {
  const ws = join(root, "ws");
  beforeEach(() => delete process.env.HISHO_AUTOSTART_DIR); // この中は dir を必ず渡す（本物の置き場所へ書かない）。次の試験の beforeEach が立て直す
  test("Mac：登録は launchctl bootstrap gui/<uid> <plist>、解除は bootout gui/<uid>/<ラベル>（解除は登録があるときだけ）", () => {
    const { calls, run } = recorder();
    const impl = makeDarwin({ run, uid: () => 501, dir });
    impl.off(ws);
    expect(calls).toEqual([]);
    const file = impl.on(ws, selfCommand);
    expect(calls).toEqual([["launchctl", "bootstrap", "gui/501", file]]);
    impl.off(ws);
    expect(calls).toHaveLength(2);
    expect(calls[1].slice(0, 2)).toEqual(["launchctl", "bootout"]);
    expect(calls[1][2]).toMatch(/^gui\/501\/com\.hisho-[0-9a-f]{8}$/);
  });
  test("Linux：登録は daemon-reload のあと enable、解除は disable のあと daemon-reload（解除は登録があるときだけ）", () => {
    const { calls, run } = recorder();
    const impl = makeLinux({ run, dir });
    impl.off(ws);
    expect(calls).toEqual([]);
    const file = impl.on(ws, selfCommand);
    const unitName = file.slice(dir.length + 1);
    expect(calls).toEqual([
      ["systemctl", "--user", "daemon-reload"],
      ["systemctl", "--user", "enable", unitName],
    ]);
    calls.length = 0;
    impl.off(ws);
    expect(calls).toEqual([
      ["systemctl", "--user", "disable", unitName],
      ["systemctl", "--user", "daemon-reload"],
    ]);
  });
  test("置き場所は、渡した dir が環境変数の差し替えより先（環境変数があっても、渡した場所に書く）", () => {
    const other = join(root, "other");
    process.env.HISHO_AUTOSTART_DIR = other;
    for (const impl of [makeDarwin({ run: recorder().run, dir }), makeLinux({ run: recorder().run, dir })]) expect(impl.on(ws, selfCommand).startsWith(dir)).toBe(true);
    expect(existsSync(other)).toBe(false);
  });
  test("Linux：enable が失敗したら、止める（登録できたことにしない）", () => {
    const { run } = recorder((cmd) => (cmd.includes("enable") ? { code: 1, text: "no" } : { code: 0, text: "" }));
    const e = exitThrows();
    try {
      expect(() => makeLinux({ run, dir }).on(ws, selfCommand)).toThrow("exit");
      expect(e.err.mock.calls[0][0]).toContain("systemd に登録できなかった");
    } finally {
      e.restore();
    }
  });
});

describe("Windows の登録・解除・確認の流れ（偽の PowerShell。タスクの状態を覚える）", () => {
  const ws = join(root, "ws");
  // 偽のタスク スケジューラ：登録の命令で Ready になり、解除の命令で消える。状態の問い合わせは、無ければ終了コード 3
  const task = (opts: { failRegister?: boolean; keepOnUnregister?: boolean } = {}) => {
    let state = "";
    const calls: { kind: string; env?: Record<string, string> }[] = [];
    const run: Run = (cmd, env) => {
      const script = cmd[cmd.length - 1];
      if (script.includes("Unregister-ScheduledTask")) {
        calls.push({ kind: "unregister", env });
        if (!opts.keepOnUnregister) state = "";
        return { code: 0, text: "" };
      }
      if (script.includes("Register-ScheduledTask")) {
        calls.push({ kind: "register", env });
        if (opts.failRegister) return { code: 1, text: "拒否された" };
        state = "Ready";
        return { code: 0, text: "" };
      }
      calls.push({ kind: "state", env });
      return state ? { code: 0, text: state } : { code: 3, text: "" };
    };
    return { calls, run };
  };
  test("登録：タスクを作り、前のやり方のショートカットを消し、名前を返す。確認で見え、解除で消える", () => {
    const t = task();
    const impl = makeWin32({ run: t.run, dir });
    mkdirSync(dir, { recursive: true });
    const name = taskName(ws).split("\\").pop()!;
    const lnk = join(dir, `${name}.lnk`);
    writeFileSync(lnk, "");
    expect(impl.status(ws)).toBe(lnk); // タスクはまだ無く、前のやり方のショートカットだけ
    expect(impl.on(ws, selfCommand)).toBe(`タスク ${taskName(ws)}`);
    expect(existsSync(lnk)).toBe(false);
    const reg = t.calls.find((c) => c.kind === "register")!;
    expect(reg.env!.AW_WS).toBe(ws);
    expect(reg.env!.AW_NAME).toBe(name);
    expect(impl.status(ws)).toBe(`タスク ${taskName(ws)}`);
    expect(impl.off(ws)).toBe(`タスク ${taskName(ws)}`);
    expect(impl.status(ws)).toBe("");
    expect(impl.off(ws)).toBe("");
  });
  test("解除：タスクと一緒に、前のやり方のショートカットも消す", () => {
    const impl = makeWin32({ run: task().run, dir });
    impl.on(ws, selfCommand);
    mkdirSync(dir, { recursive: true });
    const lnk = join(dir, `${taskName(ws).split("\\").pop()}.lnk`);
    writeFileSync(lnk, "");
    expect(impl.status(ws)).toBe(`タスク ${taskName(ws)}・${lnk}`);
    impl.off(ws);
    expect(existsSync(lnk)).toBe(false);
  });
  test("登録できなかったら止める", () => {
    const e = exitThrows();
    try {
      expect(() => makeWin32({ run: task({ failRegister: true }).run, dir }).on(ws, selfCommand)).toThrow("exit");
      expect(e.err.mock.calls[0][0]).toContain("ログオン時のタスクを作れなかった");
    } finally {
      e.restore();
    }
  });
  test("命令は成功したのにタスクが見つからないときも、登録できたことにしない", () => {
    const e = exitThrows();
    try {
      const run: Run = (cmd) => (cmd[cmd.length - 1].includes("Register-ScheduledTask") ? { code: 0, text: "" } : { code: 3, text: "" });
      expect(() => makeWin32({ run, dir }).on(ws, selfCommand)).toThrow("exit");
      expect(e.err.mock.calls[0][0]).toContain("ログオン時のタスクを作れなかった");
    } finally {
      e.restore();
    }
  });
  test("解除したのにタスクが残っていたら、止める（消したことにしない）", () => {
    const impl = makeWin32({ run: task({ keepOnUnregister: true }).run, dir });
    impl.on(ws, selfCommand);
    const e = exitThrows();
    try {
      expect(() => impl.off(ws)).toThrow("exit");
      expect(e.err.mock.calls[0][0]).toContain("ログオン時のタスクを消せなかった");
    } finally {
      e.restore();
    }
  });
  test("状態を確かめられない（終了コード 3 以外の失敗）ときは、無いことにせず止める", () => {
    const e = exitThrows();
    try {
      const impl = makeWin32({ run: () => ({ code: 1, text: "動かない" }), dir });
      expect(() => impl.status(ws)).toThrow("exit");
      expect(e.err.mock.calls[0][0]).toContain("ログオン時のタスクを確かめられなかった");
    } finally {
      e.restore();
    }
  });
});

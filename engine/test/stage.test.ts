// install/stage.cjs（current の向け直し・片づけ・入れ役の鍵・使用中の印・drifted・悪い版の控え・入れた元の控え）。版の写しを作る側は setup.test.ts。
// 一時フォルダの本物の fs で動かす（junction も本物）。bun は 1.1MB の空ファイルと、実行を差し替えた run で済ませる。時計・platform・fs の一部は差し替える
import "./preload.ts";
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { spawn, spawnSync } from "node:child_process";
import * as nodeFs from "node:fs";
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { appHome } from "../lib/os/app-home.ts";
import * as stage from "../../install/stage.cjs";

const REPO = resolve(import.meta.dir, "..", "..");
const WIN = process.platform === "win32";
const EXE = stage.bunName();

let base = "";
let n = 0;
beforeAll(() => void (base = mkdtempSync(join(tmpdir(), "stage-test-"))));
afterAll(() => rmSync(base, { recursive: true, force: true }));
const fresh = (name: string) => {
  const d = join(base, `${name}-${++n}`);
  mkdirSync(d, { recursive: true });
  return d;
};

describe("家のパス：stage.cjs の hishoHome は engine の appHome(\"hisho\") と同じ", () => {
  const cases: [string, Record<string, string>][] = [
    ["win32", { LOCALAPPDATA: "C:\\Users\\u\\AppData\\Local" }],
    ["win32", {}],
    ["linux", { XDG_DATA_HOME: "/x/share" }],
    ["linux", {}],
    ["darwin", { XDG_DATA_HOME: "/x/share", LOCALAPPDATA: "C:\\ignored" }],
    ["darwin", {}],
  ];
  for (const [platform, env] of cases)
    test(`${platform} ${JSON.stringify(env)}`, () => {
      expect(stage.hishoHome(env, platform, homedir())).toBe(appHome("hisho", env, platform));
    });
  test("既定（環境変数・OS そのまま）も同じ", () => {
    expect(stage.hishoHome()).toBe(appHome("hisho"));
  });
});

describe("flipCurrent：current の向け直し", () => {
  const staged = (home: string, version: string) => makeVersion(home, version, Date.now());

  test("初めて向ける → 別の版へ向け直す。先の版の中身は残り、current.tmp・current.old は残らない", () => {
    const home = fresh("home");
    const v1 = staged(home, "1.0.0");
    const v2 = staged(home, "2.0.0");
    stage.flipCurrent(home, "1.0.0");
    expect(realpathSync(join(home, "current"))).toBe(realpathSync(v1));
    stage.flipCurrent(home, "2.0.0");
    expect(realpathSync(join(home, "current"))).toBe(realpathSync(v2));
    expect(existsSync(join(v1, ".complete"))).toBe(true); // 退けた junction を外しても、先は残る
    expect(existsSync(join(v1, "engine.txt"))).toBe(true);
    expect(readdirSync(home).sort()).toEqual(["current", "current.prev", "versions"]); // current.prev は、前に向けていた版の名前（m602）
    expect(readFileSync(join(home, "current.prev"), "utf8").trim()).toBe("1.0.0");
  });
  test(".complete の無い版・無い版には向けない。current はそのまま", () => {
    const home = fresh("home");
    staged(home, "1.0.0");
    stage.flipCurrent(home, "1.0.0");
    mkdirSync(join(home, "versions", "9.9.9"));
    expect(() => stage.flipCurrent(home, "9.9.9")).toThrow(/揃っていない/);
    expect(() => stage.flipCurrent(home, "8.8.8")).toThrow(/揃っていない/);
    expect(basename(realpathSync(join(home, "current")))).toBe("1.0.0");
  });
  test("bun が欠けた版（.complete だけある）にも向けない", () => {
    const home = fresh("home");
    const v = staged(home, "1.0.0");
    rmSync(join(v, "bin", EXE));
    expect(() => stage.flipCurrent(home, "1.0.0")).toThrow(/揃っていない/);
  });
  test("前の向け直しが途中で止まって current が無く current.old-* だけあっても、向け直せる（残り物は、1 時間後の片づけで消える）", () => {
    const home = fresh("home");
    staged(home, "1.0.0");
    staged(home, "2.0.0");
    stage.flipCurrent(home, "1.0.0");
    nodeFs.renameSync(join(home, "current"), join(home, "current.old-99-dead"));
    stage.flipCurrent(home, "2.0.0");
    expect(basename(realpathSync(join(home, "current")))).toBe("2.0.0");
    expect(readdirSync(home).sort()).toEqual(["current", "current.old-99-dead", "versions"]);
    stage.cleanupVersions(home, { keep: 2 }, { now: () => Date.now() + 2 * 3600 * 1000, procs: () => [] });
    expect(readdirSync(home).sort()).toEqual(["current", "versions"]);
  });
  test("一時の名前に pid と乱数が入る：別の pid・別の乱数の向け直しは、互いの一時ファイルを消さない（M5）", () => {
    const home = fresh("home");
    staged(home, "1.0.0");
    staged(home, "2.0.0");
    const names: string[] = [];
    const fake: any = { ...nodeFs, symlinkSync: (t: string, p: string, ty: string) => (names.push(basename(p)), nodeFs.symlinkSync(t, p, ty as any)) };
    stage.flipCurrent(home, "1.0.0", { fs: fake, pid: 111, rand: () => "aaaa" });
    stage.flipCurrent(home, "2.0.0", { fs: fake, pid: 222, rand: () => "bbbb" });
    expect(names).toEqual(["current.tmp-111-aaaa", "current.tmp-222-bbbb"]);
    // 同じ pid でも乱数が違えば別の名前（実の乱数）
    const seen = new Set<string>();
    const fake2: any = { ...nodeFs, symlinkSync: (t: string, p: string, ty: string) => (seen.add(basename(p)), nodeFs.symlinkSync(t, p, ty as any)) };
    for (let i = 0; i < 6; i++) stage.flipCurrent(home, i % 2 ? "1.0.0" : "2.0.0", { fs: fake2 });
    expect(seen.size).toBe(6);
    // 別の者の一時ファイルは、向け直しの後も残る
    nodeFs.symlinkSync(join(home, "versions", "1.0.0"), join(home, "current.tmp-333-other"), "junction");
    stage.flipCurrent(home, "2.0.0");
    expect(existsSync(join(home, "current.tmp-333-other"))).toBe(true);
    nodeFs.rmSync(join(home, "current.tmp-333-other"), { recursive: true, force: true });
  });
  test("同時の向け直し（別の者が、rename の合間に current を置く・退ける）でも、最後は揃った版を指す。current が無いまま終わらない（M5）", () => {
    const home = fresh("home");
    staged(home, "1.0.0");
    staged(home, "2.0.0");
    staged(home, "3.0.0");
    stage.flipCurrent(home, "1.0.0");
    // 自分が current を退けた直後に、別の者が先に current を置く → 自分の置きは断られる → 横に退けてやり直す
    let injected = 0;
    const fake: any = {
      ...nodeFs,
      renameSync: (a: string, b: string) => {
        if (basename(a).startsWith("current.tmp-") && basename(b) === "current" && injected++ === 0) stage.flipCurrent(home, "2.0.0", { pid: 999, rand: () => "rival", platform: process.platform });
        return nodeFs.renameSync(a, b);
      },
    };
    stage.flipCurrent(home, "3.0.0", { fs: fake, pid: 1, rand: () => "me" });
    expect(injected).toBeGreaterThan(0);
    expect(stage.currentUsable(home)).toBe(true);
    expect(["2.0.0", "3.0.0"]).toContain(basename(realpathSync(join(home, "current"))));
    expect(readdirSync(home).filter((x) => x.startsWith("current.tmp-"))).toEqual([]); // 自分の一時ファイルは残らない
  });
  test("Windows の向け直し：退けた current は、新しい current を置けてから消す（置く前に消すと、置きに失敗したとき current が無いまま残る）", () => {
    const home = fresh("home");
    staged(home, "1.0.0");
    staged(home, "2.0.0");
    stage.flipCurrent(home, "1.0.0");
    const log: string[] = [];
    const fake: any = {
      ...nodeFs,
      renameSync: (a: string, b: string) => (log.push(`rename ${basename(a).split("-")[0]} ${basename(b).split("-")[0]}`), nodeFs.renameSync(a, b)),
      rmSync: (p: string, o: any) => (log.push(`rm ${basename(p).split("-")[0]}`), nodeFs.rmSync(p, o)),
    };
    stage.flipCurrent(home, "2.0.0", { fs: fake, platform: "win32", pid: 1, rand: () => "x" });
    const placed = log.indexOf("rename current.tmp current");
    const dropped = log.indexOf("rm current.old");
    expect(placed).toBeGreaterThan(-1);
    expect(dropped).toBeGreaterThan(placed);
    expect(basename(realpathSync(join(home, "current")))).toBe("2.0.0");
    expect(readdirSync(home).sort()).toEqual(["current", "current.prev", "versions"]);
  });
  test("Windows の向け直し：新しい current を置けずに失敗したら、退けた current を戻す。current は元の版を指したまま、一時のものは残らない", () => {
    const home = fresh("home");
    staged(home, "1.0.0");
    staged(home, "2.0.0");
    stage.flipCurrent(home, "1.0.0");
    const fake: any = {
      ...nodeFs,
      renameSync: (a: string, b: string) => {
        if (basename(a).startsWith("current.tmp-") && basename(b) === "current") throw Object.assign(new Error("ENOSPC"), { code: "ENOSPC" });
        return nodeFs.renameSync(a, b);
      },
    };
    expect(() => stage.flipCurrent(home, "2.0.0", { fs: fake, platform: "win32", pid: 1, rand: () => "x" })).toThrow("ENOSPC");
    expect(basename(realpathSync(join(home, "current")))).toBe("1.0.0");
    expect(stage.currentUsable(home)).toBe(true);
    expect(readdirSync(home).sort()).toEqual(["current", "versions"]);
    expect(existsSync(join(home, "versions", "1.0.0", ".complete"))).toBe(true); // 退けた junction を外しても、先は残る
  });
  test("Windows の向け直し：置けず、戻すのも失敗したら、退けたもの（current.old-*）は消さずに残す（手で戻せる）", () => {
    const home = fresh("home");
    staged(home, "1.0.0");
    staged(home, "2.0.0");
    stage.flipCurrent(home, "1.0.0");
    const fake: any = {
      ...nodeFs,
      renameSync: (a: string, b: string) => {
        if (basename(b) === "current") throw Object.assign(new Error("ENOSPC"), { code: "ENOSPC" });
        return nodeFs.renameSync(a, b);
      },
    };
    expect(() => stage.flipCurrent(home, "2.0.0", { fs: fake, platform: "win32", pid: 1, rand: () => "x" })).toThrow("ENOSPC");
    expect(readdirSync(home).sort()).toEqual(["current.old-1-x", "versions"]);
    expect(existsSync(join(home, "current.old-1-x", ".complete"))).toBe(true); // 向け先は無傷
  });
  test("同時の向け直し：交互に何度向け直しても、current は常に揃った版を指し、全部の版の中身が残る（M5）", () => {
    const home = fresh("home");
    staged(home, "1.0.0");
    staged(home, "2.0.0");
    for (let i = 0; i < 20; i++) {
      stage.flipCurrent(home, i % 2 ? "1.0.0" : "2.0.0", { pid: i % 3, rand: () => String(i % 2) });
      expect(stage.currentUsable(home)).toBe(true);
    }
    expect(existsSync(join(home, "versions", "1.0.0", ".complete"))).toBe(true);
    expect(existsSync(join(home, "versions", "2.0.0", ".complete"))).toBe(true);
  });
  test("posix：current.tmp-<pid>-<乱数> に symlink を張って rename で置き換える（fs の呼び出しの記録）", () => {
    const home = "/h";
    const vdir = join(home, "versions", "1.0.0");
    const calls: string[] = [];
    const fake: any = {
      ...nodeFs,
      readFileSync: () => JSON.stringify({ version: "1.0.0" }),
      lstatSync: (p: string) => {
        if (p === join(vdir, "bin", "bun")) return {};
        throw new Error("ENOENT");
      },
      rmSync: () => {},
      symlinkSync: (t: string, p: string, type: string) => calls.push(`symlink ${t} ${p} ${type}`),
      renameSync: (a: string, b: string) => calls.push(`rename ${a} ${b}`),
    };
    stage.flipCurrent(home, "1.0.0", { fs: fake, platform: "linux", pid: 42, rand: () => "r1" });
    const tmp = join(home, "current.tmp-42-r1");
    expect(calls).toEqual([`symlink ${vdir} ${tmp} dir`, `rename ${tmp} ${join(home, "current")}`]);
  });
});

// ---------------- 片づけ ----------------
function makeVersion(home: string, name: string, at: number, opts: { incomplete?: boolean } = {}) {
  const v = join(home, "versions", name);
  mkdirSync(join(v, "bin"), { recursive: true });
  mkdirSync(join(v, "node_modules", "@anthropic-ai", "claude-agent-sdk-win32-x64"), { recursive: true });
  writeFileSync(join(v, "bin", EXE), "bun");
  // 「Windows の向け直し」の試験は platform を差し替えて Linux でも動くので、bun.exe（Windows の bun の名前）も作っておく
  if (EXE !== "bun.exe") writeFileSync(join(v, "bin", "bun.exe"), "bun");
  writeFileSync(join(v, "node_modules", "@anthropic-ai", "claude-agent-sdk-win32-x64", "claude.exe"), "claude");
  writeFileSync(join(v, "engine.txt"), "e");
  if (!opts.incomplete) writeFileSync(join(v, ".complete"), JSON.stringify({ version: name, hash: "h", at }));
  return v;
}
const versionsOf = (home: string) => readdirSync(join(home, "versions")).filter((x) => !x.startsWith(".")).sort();
const point = (home: string, name: string) => {
  rmSync(join(home, "current"), { recursive: true, force: true });
  stage.flipCurrent(home, name);
};

describe("cleanupVersions：current・current.prev・使用中の版を残して消す（m602）", () => {
  // Windows の使用中は、動いているプロセスの一覧（procs）で決める。ほかは印。試験は、どちらも差し替える（本物の PowerShell は呼ばない）
  type P = { pid: number; exe: string; cmd: string };
  const W = (procs: P[] | null = []) => ({ platform: "win32", procs: () => procs });
  const L = (alive: (pid: number) => boolean = () => true) => ({ platform: "linux", alive });
  const proc = (home: string, name: string, tail = ["bin", EXE]): P => ({ pid: 4242, exe: join(home, "versions", name, ...tail), cmd: "" });
  const mark = (home: string, name: string, pid: number, at = Date.now()) => {
    const d = join(home, "versions", name, ".inuse");
    mkdirSync(d, { recursive: true });
    writeFileSync(join(d, String(pid)), String(at));
  };
  const setup3 = () => {
    const home = fresh("home");
    for (const [i, v] of ["1.0.0", "2.0.0", "3.0.0"].entries()) makeVersion(home, v, i + 1);
    point(home, "3.0.0");
    return home;
  };

  describe("残す数（current.prev が無いときは、写した時刻が新しい順）", () => {
    test("keep=2：4 つあれば current と、いちばん新しく写した 1 つだけ残る（残す数が 1 ずれない）", () => {
      const home = fresh("home");
      for (const [i, v] of ["1.0.0", "2.0.0", "3.0.0", "4.0.0"].entries()) makeVersion(home, v, i + 1);
      point(home, "4.0.0");
      const r = stage.cleanupVersions(home, { keep: 2 }, W());
      expect(versionsOf(home)).toEqual(["3.0.0", "4.0.0"]);
      expect(r.removed.sort()).toEqual(["1.0.0", "2.0.0"]);
      expect(r.skipped).toBeNull();
    });
    test("2 つなら消さない。3 つなら 1 つだけ消す", () => {
      const home = fresh("home");
      makeVersion(home, "1.0.0", 1);
      makeVersion(home, "2.0.0", 2);
      point(home, "2.0.0");
      expect(stage.cleanupVersions(home, { keep: 2 }, W()).removed).toEqual([]);
      makeVersion(home, "3.0.0", 3);
      point(home, "3.0.0");
      expect(stage.cleanupVersions(home, { keep: 2 }, W()).removed).toEqual(["1.0.0"]);
      expect(versionsOf(home)).toEqual(["2.0.0", "3.0.0"]);
    });
    test("keep=1 でも current は消さない。protect の版も残す", () => {
      const home = setup3();
      stage.cleanupVersions(home, { keep: 1, protect: ["2.0.0"] }, W());
      expect(versionsOf(home)).toEqual(["2.0.0", "3.0.0"]);
    });
    test(".complete の無い版は、残す数に数えず、消す（current でなければ）", () => {
      const home = fresh("home");
      makeVersion(home, "1.0.0", 1);
      makeVersion(home, "2.0.0", 2);
      makeVersion(home, "9.0.0", 0, { incomplete: true });
      point(home, "2.0.0");
      stage.cleanupVersions(home, { keep: 2 }, W());
      expect(versionsOf(home)).toEqual(["1.0.0", "2.0.0"]);
    });
    test("同じ版のハッシュ違いの置き場 <版>-<hash 8 文字> も、普通の版として片づく・current になれる（M3）", () => {
      const home = fresh("home");
      makeVersion(home, "1.0.0", 1);
      makeVersion(home, "1.0.0-abcd1234", 2);
      makeVersion(home, "1.0.0-ffff0000", 3);
      point(home, "1.0.0-ffff0000");
      stage.cleanupVersions(home, { keep: 2 }, W());
      expect(versionsOf(home)).toEqual(["1.0.0-abcd1234", "1.0.0-ffff0000"]);
    });
  });

  describe("何も消さないとき（skipped に理由）", () => {
    test("current が無い（まだ向けていない・向け直しの途中）：何も消さない", () => {
      const home = fresh("home");
      for (const [i, v] of ["1.0.0", "2.0.0", "3.0.0"].entries()) makeVersion(home, v, i + 1);
      const r = stage.cleanupVersions(home, { keep: 2 }, W());
      expect(r.skipped).toContain("current");
      expect(r.removed).toEqual([]);
      expect(versionsOf(home)).toEqual(["1.0.0", "2.0.0", "3.0.0"]);
    });
    test("current の版が揃っていない（.complete が無い）：何も消さない", () => {
      const home = setup3();
      rmSync(join(home, "versions", "3.0.0", ".complete"));
      const r = stage.cleanupVersions(home, { keep: 1 }, W());
      expect(r.skipped).not.toBeNull();
      expect(versionsOf(home)).toEqual(["1.0.0", "2.0.0", "3.0.0"]);
    });
    test("current.old-* が残っている（向け直しの途中か、失敗の残り）：何も消さない。1 時間たって片づいたら、消す", () => {
      const home = setup3();
      mkdirSync(join(home, "current.old-1-2"));
      const r = stage.cleanupVersions(home, { keep: 1 }, W());
      expect(r.skipped).toContain("current.old");
      expect(versionsOf(home)).toEqual(["1.0.0", "2.0.0", "3.0.0"]);
      const later = stage.cleanupVersions(home, { keep: 1 }, { ...W(), now: () => Date.now() + 2 * 3600 * 1000 });
      expect(later.skipped).toBeNull();
      expect(existsSync(join(home, "current.old-1-2"))).toBe(false);
      expect(versionsOf(home)).toEqual(["3.0.0"]);
    });
    test("Windows でプロセスの一覧が取れない（null）：何も消さない。取れれば消す", () => {
      const home = setup3();
      const r = stage.cleanupVersions(home, { keep: 1 }, W(null));
      expect(r.skipped).toContain("プロセス");
      expect(r.removed).toEqual([]);
      expect(versionsOf(home)).toEqual(["1.0.0", "2.0.0", "3.0.0"]);
      expect(stage.cleanupVersions(home, { keep: 1 }, W([])).removed.sort()).toEqual(["1.0.0", "2.0.0"]);
    });
    test("versions が無い家でも投げない", () => {
      expect(stage.cleanupVersions(fresh("home"), { keep: 2 })).toEqual({ removed: [], kept: [], inUse: [], toRemove: [], skipped: null });
    });
  });

  describe("current より新しく写した版は消さない（古い見守り役が、向け直しの前の版を消さない・競合）", () => {
    test("current が古い版のまま、新しい版が写し終わっている：keep=1 でも消さない", () => {
      const home = fresh("home");
      makeVersion(home, "1.0.0", 1);
      makeVersion(home, "2.0.0", 2);
      makeVersion(home, "3.0.0", 3);
      point(home, "1.0.0"); // 3.0.0 を写し終えて、current を向ける前
      const r = stage.cleanupVersions(home, { keep: 1 }, W());
      expect(r.removed).toEqual([]);
      expect(versionsOf(home)).toEqual(["1.0.0", "2.0.0", "3.0.0"]);
    });
    test("向け直したあとは、同じ版が普通に片づく対象になる", () => {
      const home = fresh("home");
      makeVersion(home, "1.0.0", 1);
      makeVersion(home, "2.0.0", 2);
      makeVersion(home, "3.0.0", 3);
      point(home, "1.0.0");
      stage.cleanupVersions(home, { keep: 1 }, W());
      stage.flipCurrent(home, "3.0.0"); // prev は 1.0.0
      const r = stage.cleanupVersions(home, { keep: 2 }, W());
      expect(r.removed).toEqual(["2.0.0"]);
      expect(versionsOf(home)).toEqual(["1.0.0", "3.0.0"]);
    });
    test("消す直前に current が向き直っていても、その先は消さない（M4・M5）", () => {
      const home = setup3();
      // 消す候補 2.0.0 を判定する直前（current を読む 2 回目）に、別の者が current を 2.0.0 に向け直す
      let calls = 0;
      const fake: any = {
        ...nodeFs,
        realpathSync: (p: string) => {
          if (basename(p) === "current" && ++calls === 2) point(home, "2.0.0");
          return nodeFs.realpathSync(p);
        },
      };
      stage.cleanupVersions(home, { keep: 1 }, { ...W(), fs: fake });
      expect(calls).toBeGreaterThanOrEqual(2);
      expect(basename(realpathSync(join(home, "current")))).toBe("2.0.0");
      expect(versionsOf(home)).toContain("2.0.0"); // 古い判定のまま消してしまうと、current が空を指す
      expect(stage.currentUsable(home)).toBe(true);
    });
  });

  describe("current.prev（1 つ前に使っていた版）は、写した時刻に関係なく残る", () => {
    test("flipCurrent が、向け直す前の版の名前を current.prev に書く。同じ版へ向け直しても書き換えない", () => {
      const home = fresh("home");
      for (const [i, v] of ["1.0.0", "2.0.0"].entries()) makeVersion(home, v, i + 1);
      stage.flipCurrent(home, "1.0.0");
      expect(existsSync(join(home, "current.prev"))).toBe(false); // 初めて：前が無い
      stage.flipCurrent(home, "2.0.0");
      expect(readFileSync(join(home, "current.prev"), "utf8").trim()).toBe("1.0.0");
      stage.flipCurrent(home, "2.0.0");
      expect(readFileSync(join(home, "current.prev"), "utf8").trim()).toBe("1.0.0");
    });
    test("古い版へ戻したあと：戻る前の版（current.prev）を残し、写した時刻が 1 つ新しいだけの別の版は消す", () => {
      const home = fresh("home");
      for (const [i, v] of ["1.0.0", "2.0.0", "3.0.0", "4.0.0"].entries()) makeVersion(home, v, i + 1);
      point(home, "2.0.0");
      stage.flipCurrent(home, "4.0.0"); // prev は 2.0.0
      const r = stage.cleanupVersions(home, { keep: 2 }, W());
      expect(versionsOf(home)).toEqual(["2.0.0", "4.0.0"]); // 時刻で 1 つ前を選ぶと 3.0.0 が残り、使っていた 2.0.0 が消える
      expect(r.removed.sort()).toEqual(["1.0.0", "3.0.0"]);
    });
    test("current.prev の先がもう無いときは、写した時刻で 1 つ前を選ぶ", () => {
      const home = fresh("home");
      for (const [i, v] of ["1.0.0", "2.0.0", "3.0.0", "4.0.0"].entries()) makeVersion(home, v, i + 1);
      point(home, "2.0.0");
      stage.flipCurrent(home, "4.0.0");
      rmSync(join(home, "versions", "2.0.0"), { recursive: true });
      stage.cleanupVersions(home, { keep: 2 }, W());
      expect(versionsOf(home)).toEqual(["3.0.0", "4.0.0"]);
    });
  });

  describe("使用中の版は、数に関係なく残す", () => {
    test("Windows：動いているプロセスの実行ファイルが版のフォルダの下にあれば残す。なくなれば次の回で消える（rm は呼ばない）", () => {
      const home = setup3();
      const rmCalls: string[] = [];
      const fake: any = { ...nodeFs, rmSync: (p: string, o: any) => (rmCalls.push(p), nodeFs.rmSync(p, o)) };
      const r = stage.cleanupVersions(home, { keep: 1 }, { ...W([proc(home, "1.0.0")]), fs: fake });
      expect(r.inUse).toEqual(["1.0.0"]);
      expect(r.removed).toEqual(["2.0.0"]);
      const v1 = join(home, "versions", "1.0.0");
      expect(existsSync(join(v1, ".complete"))).toBe(true);
      expect(existsSync(join(v1, "bin", EXE))).toBe(true);
      expect(existsSync(join(v1, "node_modules", "@anthropic-ai", "claude-agent-sdk-win32-x64", "claude.exe"))).toBe(true);
      expect(rmCalls.some((p) => p.startsWith(v1) && !p.includes(".inuse"))).toBe(false); // 使用中の版の中身には触らない
      expect(versionsOf(home)).toEqual(["1.0.0", "3.0.0"]);
      expect(stage.cleanupVersions(home, { keep: 1 }, W([])).removed).toEqual(["1.0.0"]);
      expect(versionsOf(home)).toEqual(["3.0.0"]);
    });
    test("使用中の版は、2 つ残る枠からあふれても消さない（current・prev と合わせて 3 つ以上残る）", () => {
      const home = fresh("home");
      for (const [i, v] of ["1.0.0", "2.0.0", "3.0.0", "4.0.0"].entries()) makeVersion(home, v, i + 1);
      point(home, "3.0.0");
      stage.flipCurrent(home, "4.0.0");
      const r = stage.cleanupVersions(home, { keep: 2 }, W([proc(home, "1.0.0")]));
      expect(r.inUse).toEqual(["1.0.0"]);
      expect(versionsOf(home)).toEqual(["1.0.0", "3.0.0", "4.0.0"]);
    });
    test("コマンドラインに版のフォルダが載っていても使用中（bun が、版の下のスクリプトを動かしている）。大文字小文字と / \\ は区別しない", () => {
      const home = setup3();
      const cmd = join(home, "versions", "1.0.0", "engine", "main.ts").toUpperCase().replace(/\\/g, "/");
      const r = stage.cleanupVersions(home, { keep: 1 }, W([{ pid: 1, exe: "C:\\other\\bun.exe", cmd: `bun "${cmd}" run` }]));
      expect(r.inUse).toEqual(["1.0.0"]);
      expect(versionsOf(home)).toEqual(["1.0.0", "3.0.0"]);
    });
    test("名前の前半だけ同じ別の版（1.0.0 と 1.0.0-abcd1234）は取り違えない", () => {
      const home = fresh("home");
      makeVersion(home, "1.0.0", 1);
      makeVersion(home, "1.0.0-abcd1234", 2);
      makeVersion(home, "2.0.0", 3);
      point(home, "2.0.0");
      const r = stage.cleanupVersions(home, { keep: 1 }, W([proc(home, "1.0.0-abcd1234")]));
      expect(r.inUse).toEqual(["1.0.0-abcd1234"]);
      expect(versionsOf(home)).toEqual(["1.0.0-abcd1234", "2.0.0"]);
    });
    test("Windows でも、プロセスの一覧には出ないが生きている印がある版は消さない（junction 経由の current・.core から動くプロセスは、一覧では版に一致しない）", () => {
      const home = setup3();
      mark(home, "1.0.0", process.pid); // 生きている pid の印
      const r = stage.cleanupVersions(home, { keep: 1 }, W([{ pid: process.pid, exe: join(home, "current", "bin", EXE), cmd: "" }]));
      expect(r.inUse).toEqual(["1.0.0"]);
      expect(versionsOf(home)).toEqual(["1.0.0", "3.0.0"]);
      expect(existsSync(join(home, "versions", "1.0.0", "bin", EXE))).toBe(true);
    });
    test("Windows：印は、死んだ pid・OS の起動より前のものは無視する。プロセスの一覧が取れないときは、印があっても何も消さない", () => {
      const home = setup3();
      mark(home, "1.0.0", 4242);
      mark(home, "2.0.0", 5353, 1000);
      const dead = { ...W([]), alive: (pid: number) => pid !== 4242, bootMs: () => 5000 };
      const r = stage.cleanupVersions(home, { keep: 1 }, dead);
      expect(r.inUse).toEqual([]);
      expect(versionsOf(home)).toEqual(["3.0.0"]);
      const home2 = setup3();
      mark(home2, "1.0.0", process.pid);
      expect(stage.cleanupVersions(home2, { keep: 1 }, W(null)).skipped).toContain("プロセス");
      expect(versionsOf(home2)).toEqual(["1.0.0", "2.0.0", "3.0.0"]);
    });
    test("Windows 以外：生きている pid の印がある版は残し、死んだ pid の印は無視して外す。pid でない名前は数えない", () => {
      const home = setup3();
      mark(home, "1.0.0", 4242);
      mark(home, "2.0.0", 5353);
      nodeFs.writeFileSync(join(home, "versions", "3.0.0", ".inuse"), "ファイル（印のフォルダではない）");
      const r = stage.cleanupVersions(home, { keep: 1 }, L((pid) => pid === 4242));
      expect(r.inUse).toEqual(["1.0.0"]);
      expect(versionsOf(home)).toEqual(["1.0.0", "3.0.0"]);
      expect(existsSync(join(home, "versions", "1.0.0", "bin", EXE))).toBe(true);
    });
    test("Windows 以外：OS の起動より前の印は、pid が生きて見えても無視する（再起動で pid が使い回される）", () => {
      const home = setup3();
      mark(home, "1.0.0", 4242, 1000);
      const r = stage.cleanupVersions(home, { keep: 1 }, { ...L(), bootMs: () => 5000 });
      expect(r.inUse).toEqual([]);
      expect(versionsOf(home)).toEqual(["3.0.0"]);
      expect(existsSync(join(home, "versions", "1.0.0"))).toBe(false);
    });
    test("Windows 以外：印の判定は、本物の process.kill(pid, 0)。自分の pid は生きていて、止まった子の pid は死んでいる", async () => {
      const home = setup3();
      const child = spawn(process.execPath, ["-e", "setTimeout(() => {}, 20000)"], { stdio: "ignore" });
      try {
        mark(home, "1.0.0", child.pid!);
        mark(home, "2.0.0", process.pid);
        expect(stage.cleanupVersions(home, { keep: 1 }, { platform: "linux" }).inUse.sort()).toEqual(["1.0.0", "2.0.0"]);
      } finally {
        child.kill();
        await new Promise((r) => child.once("exit", r));
      }
      const r = stage.cleanupVersions(home, { keep: 1 }, { platform: "linux" });
      expect(r.inUse).toEqual(["2.0.0"]); // 子は止まったので、1.0.0 の印は無視して外す
      expect(versionsOf(home)).toEqual(["2.0.0", "3.0.0"]);
    });
    test("markInUse：写しの中から呼ぶと <版>\\.inuse\\<pid> を置き、終わりで外す。写しの外（リポジトリ）では何も置かない（M2）", () => {
      const home = setup3();
      const v1 = join(home, "versions", "1.0.0");
      const exits: (() => void)[] = [];
      const release = stage.markInUse(home, v1, { pid: 777, onExit: (f: () => void) => exits.push(f) });
      expect(typeof release).toBe("function");
      expect(readdirSync(join(v1, ".inuse"))).toEqual(["777"]);
      expect(exits).toHaveLength(1);
      expect(stage.cleanupVersions(home, { keep: 1 }, L()).inUse).toEqual(["1.0.0"]);
      exits[0]();
      expect(readdirSync(join(v1, ".inuse"))).toEqual([]);
      // 写しの外
      const exits2: (() => void)[] = [];
      expect(stage.markInUse(home, REPO, { pid: 777, onExit: (f: () => void) => exits2.push(f) })).toBeNull();
      expect(exits2).toEqual([]);
      expect(existsSync(join(REPO, ".inuse"))).toBe(false);
      // current 経由で渡しても、実の版に置く
      stage.markInUse(home, join(home, "current"), { pid: 778, onExit: () => {} });
      expect(readdirSync(join(home, "versions", "3.0.0", ".inuse"))).toEqual(["778"]);
    });
    test("markInUse：本物の process.on('exit') で外れる（子のプロセスが終わると印が消える）", async () => {
      const home = setup3();
      const v2 = join(home, "versions", "2.0.0");
      const code = `const s=require(${JSON.stringify(join(REPO, "install", "stage.cjs"))});s.markInUse(${JSON.stringify(home)},${JSON.stringify(v2)});console.log(require("fs").readdirSync(${JSON.stringify(join(v2, ".inuse"))}).join(","))`;
      const r = spawnSync(process.execPath, ["-e", code], { encoding: "utf8" });
      expect(r.status).toBe(0);
      expect(r.stdout.trim()).toMatch(/^\d+$/); // 動いている間は、自分の pid の印がある
      expect(readdirSync(join(v2, ".inuse"))).toEqual([]); // 終わったら外れている
    });
  });

  describe("消し方", () => {
    test("protect の版は、どんなに古くても消さない", () => {
      const home = setup3();
      const r = stage.cleanupVersions(home, { keep: 1, protect: ["1.0.0"] }, W());
      expect(r.removed).toEqual(["2.0.0"]);
      expect(versionsOf(home)).toEqual(["1.0.0", "3.0.0"]);
    });
    test("消せなかった版は残し、投げずに残りの片づけを続ける。次の回で消せれば消える", () => {
      const home = setup3();
      makeVersion(home, "4.0.0", 4);
      point(home, "4.0.0");
      let failing = true;
      const fake: any = {
        ...nodeFs,
        renameSync: (a: string, b: string) => {
          if (failing && basename(a) === "1.0.0") throw Object.assign(new Error("EBUSY"), { code: "EBUSY" });
          return nodeFs.renameSync(a, b);
        },
        rmSync: (p: string, o: any) => {
          if (failing && basename(p) === "1.0.0") throw Object.assign(new Error("EBUSY"), { code: "EBUSY" });
          return nodeFs.rmSync(p, o);
        },
      };
      const r = stage.cleanupVersions(home, { keep: 2 }, { ...W(), fs: fake });
      expect(r.removed).toEqual(["2.0.0"]); // 1.0.0 で止まらず、2.0.0 は消す
      expect(r.kept).toContain("1.0.0");
      expect(versionsOf(home)).toContain("1.0.0");
      failing = false;
      stage.cleanupVersions(home, { keep: 2 }, { ...W(), fs: fake }); // 失敗のとき .complete は先に消してあるので、2 回目は「揃っていない版」として片づく
      expect(versionsOf(home)).toEqual(["3.0.0", "4.0.0"]);
    });
    test("deferRemove：消す版は .trash-* に退けて .complete を外すだけ。中身は消さず、道を toRemove に返す（見守り役が非同期で消す）", () => {
      const home = setup3();
      const rmCalls: string[] = [];
      const fake: any = { ...nodeFs, rmSync: (p: string, o: any) => (rmCalls.push(p), nodeFs.rmSync(p, o)) };
      const r = stage.cleanupVersions(home, { keep: 1, deferRemove: true }, { ...W(), fs: fake });
      expect(r.removed.sort()).toEqual(["1.0.0", "2.0.0"]);
      expect(r.toRemove).toHaveLength(2);
      expect(r.toRemove.every((p: string) => basename(p).startsWith(".trash-") && existsSync(p) && !existsSync(join(p, ".complete")))).toBe(true);
      expect(versionsOf(home)).toEqual(["3.0.0"]); // 版としては、もう見えない
      expect(rmCalls.filter((p) => basename(p).startsWith(".trash-"))).toEqual([]);
      for (const p of r.toRemove) rmSync(p, { recursive: true, force: true });
    });
    test("消すとき、先に .complete を消す（中身を消している最中の版が、揃った写しに見えない）", () => {
      const home = setup3();
      const seen: boolean[] = [];
      const fake: any = {
        ...nodeFs,
        rmSync: (p: string, o: any) => {
          if (basename(p).startsWith(".trash-")) seen.push(existsSync(join(p, ".complete")));
          return nodeFs.rmSync(p, o);
        },
      };
      stage.cleanupVersions(home, { keep: 1 }, { ...W(), fs: fake });
      expect(seen.length).toBeGreaterThan(0);
      expect(seen.every((x) => x === false)).toBe(true);
    });
    const dots = (home: string) => readdirSync(join(home, "versions")).filter((x) => x.startsWith(".")).sort();
    const litter = (home: string) => {
      for (const d of [".tmp-1.0.0-5", ".trash-0.9.0-5-1"]) {
        mkdirSync(join(home, "versions", d));
        writeFileSync(join(home, "versions", d, "f"), "x");
      }
    };
    test(".trash-* は 1 時間たつまで残し、過ぎたら消す。時計は差し替え。.tmp-*（入れ役の作りかけ）は、生きた入れ役の鍵が無ければ、新しくても消す", () => {
      const home = fresh("home");
      makeVersion(home, "1.0.0", 1);
      point(home, "1.0.0");
      litter(home);
      stage.cleanupVersions(home, { keep: 2 }, { ...W(), now: () => Date.now() + 30 * 60 * 1000 });
      expect(dots(home)).toEqual([".trash-0.9.0-5-1"]);
      stage.cleanupVersions(home, { keep: 2 }, { ...W(), now: () => Date.now() + 2 * 3600 * 1000 });
      expect(dots(home)).toEqual([]);
    });
    test(".tmp-* は、生きた入れ役の鍵（update.lock に、生きている自分以外の pid）があれば、古くても残す。鍵の持ち主が死んでいれば消す（落ちた残り）", () => {
      const home = fresh("home");
      makeVersion(home, "1.0.0", 1);
      point(home, "1.0.0");
      litter(home);
      writeFileSync(join(home, "update.lock"), "4242");
      stage.cleanupVersions(home, { keep: 2 }, { ...W(), pid: 1, alive: (p: number) => p === 4242, now: () => Date.now() + 5 * 3600 * 1000 });
      expect(dots(home)).toEqual([".tmp-1.0.0-5"]); // .trash は年齢で消え、.tmp は鍵が生きているので残る
      stage.cleanupVersions(home, { keep: 2 }, { ...W(), pid: 1, alive: () => false });
      expect(dots(home)).toEqual([]);
    });
  });
});

describe("listProcesses の出力の読み方（parseProcesses）", () => {
  test("PowerShell の JSON（配列・1 件だけのとき）を { pid, exe, cmd } に。値が null でも空文字。BOM は外す", () => {
    const a = stage.parseProcesses(JSON.stringify([{ ProcessId: 4, ExecutablePath: null, CommandLine: null }, { ProcessId: 9, ExecutablePath: "C:\\a\\b.exe", CommandLine: "b --x" }]));
    expect(a).toEqual([{ pid: 4, exe: "", cmd: "" }, { pid: 9, exe: "C:\\a\\b.exe", cmd: "b --x" }]);
    expect(stage.parseProcesses("\uFEFF" + JSON.stringify({ ProcessId: 1, ExecutablePath: "x", CommandLine: "y" }))).toEqual([{ pid: 1, exe: "x", cmd: "y" }]);
  });
  test("壊れた出力・空は、取れなかったもの（null）", () => {
    expect(stage.parseProcesses("")).toBeNull();
    expect(stage.parseProcesses("not json")).toBeNull();
    expect(stage.parseProcesses("[]")).toBeNull();
  });
});

describe("drifted：current の実の先が、自分の版と違うか", () => {
  const setup = () => {
    const home = fresh("home");
    const v1 = makeVersion(home, "1.0.0", 1);
    const v2 = makeVersion(home, "2.0.0", 2);
    return { home, v1, v2 };
  };
  test("current が別の版を指していれば true、自分の版なら false", () => {
    const { home, v1, v2 } = setup();
    point(home, "2.0.0");
    expect(stage.drifted(home, v1)).toBe(true);
    expect(stage.drifted(home, v2)).toBe(false);
    point(home, "1.0.0");
    expect(stage.drifted(home, v1)).toBe(false);
    expect(stage.drifted(home, v2)).toBe(true);
  });
  test("読めない（current が無い・壊れた）ときは、ずれていない", () => {
    const { home, v1 } = setup();
    expect(stage.drifted(home, v1)).toBe(false);
    point(home, "2.0.0");
    rmSync(join(home, "versions", "2.0.0"), { recursive: true });
    expect(stage.drifted(home, v1)).toBe(false);
  });
  test("悪い版として控えたものを指していれば、ずれていない。ほかの版なら true", () => {
    const { home, v1 } = setup();
    point(home, "2.0.0");
    expect(stage.drifted(home, v1, ["2.0.0"])).toBe(false);
    expect(stage.drifted(home, v1, ["3.0.0"])).toBe(true);
  });
  test("版の写しの外（リポジトリから動かしている）では見ない", () => {
    const { home } = setup();
    point(home, "2.0.0");
    expect(stage.drifted(home, REPO)).toBe(false);
    expect(stage.isVersionCopy(home, REPO)).toBe(false);
    expect(stage.isVersionCopy(home, join(home, "versions", "1.0.0"))).toBe(true);
  });
  test("<版>-<hash 8 文字> の置き場所でも、ずれの判定・悪い版の控え・写しの判定が効く（M3）", () => {
    const home = fresh("home");
    const a = makeVersion(home, "1.0.0", 1);
    const b = makeVersion(home, "1.0.0-abcd1234", 2); // 同じ版で中身が違う写し
    point(home, "1.0.0-abcd1234");
    expect(stage.drifted(home, a)).toBe(true);
    expect(stage.drifted(home, b)).toBe(false);
    expect(stage.drifted(home, a, ["1.0.0-abcd1234"])).toBe(false);
    expect(stage.drifted(home, a, ["1.0.0"])).toBe(true);
    expect(stage.isVersionCopy(home, b)).toBe(true);
  });
  test("current 経由（junction をたどった実の先）で自分を渡しても、同じ版なら false", () => {
    const { home } = setup();
    point(home, "1.0.0");
    expect(stage.drifted(home, join(home, "current"))).toBe(false);
  });
});

describe("current の版と、悪い版の控え", () => {
  test("currentVersion：current の .complete の version。current が無ければ null", () => {
    const home = fresh("home");
    expect(stage.currentVersion(home)).toBeNull();
    makeVersion(home, "3.1.4", 1);
    stage.flipCurrent(home, "3.1.4");
    expect(stage.currentVersion(home)).toBe("3.1.4");
  });
  test("removeBadVersion：その版の悪い版の控えを外す。ほかの版の控えは残す", () => {
    const home = fresh("home");
    stage.addBadVersion(home, "2.0.0");
    stage.addBadVersion(home, "3.0.0");
    stage.removeBadVersion(home, "2.0.0");
    expect(stage.readBadVersions(home)).toEqual(["3.0.0"]);
  });
  test("isBadVersion：版と、版-<hash 8 文字> の名前に当たる。別の版（0.2.01・10.2.0）・. を任意の 1 文字とした一致には当たらない", () => {
    expect(stage.isBadVersion("0.2.0", ["0.2.0"])).toBe(true);
    expect(stage.isBadVersion("0.2.0", ["0.1.0", "0.2.0-abcd1234"])).toBe(true);
    expect(stage.isBadVersion("0.2.0", ["0.2.01", "10.2.0", "0x2x0", "0.2.0-xyz", "0.2.0-abcd12345"])).toBe(false);
    expect(stage.isBadVersion("0.2.0", [])).toBe(false);
  });
});

describe("acquireLock：入れ役の鍵（update.lock）。setup.ts と hisho update --to が取る", () => {
  const lockFile = (home: string) => join(home, "update.lock");
  const dep = (pid: number, alive: (p: number) => boolean = () => true, now?: () => number) => ({ fs: nodeFs, pid, alive, ...(now ? { now } : {}) }) as any;
  test("無ければ wx で作って自分の pid を書く。外すと消える。持ち主が自分でなければ消さない", () => {
    const home = fresh("home");
    const unlock = stage.acquireLock(home, dep(100));
    expect(readFileSync(lockFile(home), "utf8")).toBe("100");
    writeFileSync(lockFile(home), "200"); // 別の者に取られた
    unlock();
    expect(existsSync(lockFile(home))).toBe(true);
    writeFileSync(lockFile(home), "100");
    unlock();
    expect(existsSync(lockFile(home))).toBe(false);
  });
  test("生きている自分以外の pid の鍵があれば、止める（理由に pid と消し方）。鍵はそのまま", () => {
    const home = fresh("home");
    writeFileSync(lockFile(home), "4242");
    expect(() => stage.acquireLock(home, dep(1, (p) => p === 4242))).toThrow(/ほかの更新が動いている（pid 4242/);
    expect(readFileSync(lockFile(home), "utf8")).toBe("4242");
  });
  test("死んだ pid・自分の pid の鍵（落ちた残り）は消して取り直す", () => {
    const home = fresh("home");
    writeFileSync(lockFile(home), "4242");
    stage.acquireLock(home, dep(1, () => false))();
    writeFileSync(lockFile(home), "77");
    const unlock = stage.acquireLock(home, dep(77));
    expect(readFileSync(lockFile(home), "utf8")).toBe("77");
    unlock();
  });
  test("pid が読めない鍵（作った直後で、まだ書いていない）は、1 分は生きているものとして止め、過ぎたら落ちた残りとして取り直す。pid でない中身も、過ぎれば残り", () => {
    const home = fresh("home");
    writeFileSync(lockFile(home), "");
    expect(() => stage.acquireLock(home, dep(1, () => false, () => Date.now() + 30_000))).toThrow(/ほかの更新が動いている/);
    stage.acquireLock(home, dep(1, () => false, () => Date.now() + 120_000))();
    writeFileSync(lockFile(home), "ゴミ");
    stage.acquireLock(home, dep(1, () => false, () => Date.now() + 120_000))();
  });
});

describe("renameRetry：一時的な EPERM だけ、待って繰り返す", () => {
  test("EPERM が続いても tries 回まで繰り返し、通れば true。ずっと断られれば投げる。EPERM 以外は繰り返さない", () => {
    let calls = 0;
    const flaky = (until: number, code = "EPERM"): any => ({ ...nodeFs, renameSync: () => { if (++calls <= until) throw Object.assign(new Error(code), { code }); } });
    const sleep = () => {};
    calls = 0;
    expect(stage.renameRetry({ fs: flaky(3), sleep }, "a", "b", () => false)).toBe(true);
    expect(calls).toBe(4);
    calls = 0;
    expect(() => stage.renameRetry({ fs: flaky(99), sleep }, "a", "b", () => false, 5)).toThrow();
    expect(calls).toBe(5);
    calls = 0;
    expect(() => stage.renameRetry({ fs: flaky(99, "ENOENT"), sleep }, "a", "b", () => false)).toThrow();
    expect(calls).toBe(1);
    calls = 0;
    expect(stage.renameRetry({ fs: flaky(99), sleep }, "a", "b", () => true)).toBe(false); // 先に別の者が作り終えた
  });
});

// CI の test が終わらないときの見張り（dev/ci/watchdog.sh）。
//   bash dev/ci/watchdog.sh <秒> <コマンド> [引数…]
// ps と /proc を読むので、試すのは CI と同じ Linux だけ。
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SCRIPT = join(import.meta.dir, "watchdog.sh");

let dir = "";
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "hisho-watchdog-"));
});
afterEach(() => {
  for (const name of ["child", "detached", "orphan", "bystander"]) {
    const pid = pidOf(name);
    if (pid && alive(pid)) process.kill(pid, "SIGKILL");
  }
  rmSync(dir, { recursive: true, force: true });
});

function pidOf(name: string): number | null {
  const file = join(dir, name);
  return existsSync(file) ? Number(readFileSync(file, "utf8").trim()) : null;
}

/** 回収待ち（Z）は、止まったものとして数える */
function alive(pid: number): boolean {
  try {
    const stat = readFileSync(`/proc/${pid}/stat`, "utf8");
    return stat.slice(stat.lastIndexOf(")") + 2)[0] !== "Z";
  } catch {
    return false;
  }
}

async function watch(seconds: number, shell: string) {
  const proc = Bun.spawn(["bash", SCRIPT, String(seconds), "bash", "-c", shell], {
    cwd: dir,
    stdout: "pipe",
    stderr: "pipe",
  });
  const [out, err, code] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  return { code, log: out + err };
}

describe.skipIf(process.platform !== "linux")("時間内に終わるコマンド", () => {
  test("出力と終了コード 0 がそのまま返り、プロセスの一覧は出ない", async () => {
    const { code, log } = await watch(20, "echo 出力A; echo 出力B >&2");
    expect(code).toBe(0);
    expect(log).toContain("出力A");
    expect(log).toContain("出力B");
    expect(log).not.toContain("WCHAN");
  }, 30_000);

  test("失敗の終了コードもそのまま返る", async () => {
    const { code } = await watch(20, "exit 3");
    expect(code).toBe(3);
  }, 30_000);
});

describe.skipIf(process.platform !== "linux")("時間内に終わらないコマンド", () => {
  test("残っている子プロセスと待ちの状態を出してから、終了コード 124 で打ち切る", async () => {
    const { code, log } = await watch(3, "echo 途中まで; sleep 97531 & echo $! > child; wait");
    expect(code).toBe(124);
    expect(log).toContain("途中まで");
    expect(log).toContain("STAT");
    expect(log).toContain("WCHAN");
    expect(log).toContain("sleep 97531");
    expect(alive(pidOf("child")!)).toBe(false);
  }, 30_000);

  test("別のセッションに移った子と、親が先に終わった子も、出して止める", async () => {
    const quiet = "</dev/null >/dev/null 2>&1";
    const { code, log } = await watch(
      3,
      [
        `setsid sleep 97532 ${quiet} & echo $! > detached`,
        `bash -c 'setsid sleep 97533 ${quiet} & echo $! > orphan'`,
        "sleep 97531",
      ].join("; "),
    );
    expect(code).toBe(124);
    expect(log).toContain("sleep 97532");
    expect(log).toContain("sleep 97533");
    expect(alive(pidOf("detached")!)).toBe(false);
    expect(alive(pidOf("orphan")!)).toBe(false);
  }, 30_000);

  test("自分が起こしていないプロセスは止めない", async () => {
    const bystander = Bun.spawn(["sleep", "97534"]);
    await Bun.write(join(dir, "bystander"), String(bystander.pid));
    const { code } = await watch(3, "sleep 97531");
    expect(code).toBe(124);
    expect(alive(bystander.pid)).toBe(true);
  }, 30_000);
});

// プロセスの扱い（設計 5 章）。会話 1 本の実行体と、それが起こしたもの（裏の処理・時計・MCP など）を、まとめて止める。
// OS の差（ジョブ・印・taskkill・ps）だけを持つ。置き場所（paths.ts）も実行体（Claude Code）の語も知らない：印の範囲（scope）は呼ぶ側が渡す
// - Windows：ジョブ。会話ごとにジョブを作って実行体を入れる。中のプロセスが起こしたものは、親が先に終わっても同じジョブに残る（試験 41）。
//   サーバーも自分をジョブに入れる。サーバーが落ちると持ち主がいなくなり、Windows が中を全部止める（KILL_ON_JOB_CLOSE）。
// - Mac・Linux：実行体に印（環境変数 CLAUDE_WORKSPACE_PROC）を付けて起こす。印は子孫に引き継がれるので、印を持つものを探して止める。
//   サーバーが落ちたときは、見守り役（hisho supervise）が止める。見守り役ごと落ちたら、次の起動で止める。
import { dlopen, FFIType, ptr, type Pointer } from "bun:ffi";
import { readdirSync, readFileSync } from "node:fs";
import { freemem } from "node:os";

export const WIN = process.platform === "win32";

export function alive(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

// 新しく起こしてよいだけの空きメモリがあるか（Mac の空きメモリは、すぐ使える分を含まず小さく出るので見ない）
export const lowMemory = (min: number) => process.platform !== "darwin" && freemem() < min;

// プロセスのコマンドライン（番号が使い回されていないかを確かめるのに使う）
export function cmdlineOf(pid: number) {
  if (!Number.isInteger(pid) || pid <= 0 || !alive(pid)) return "";
  return WIN
    ? Bun.spawnSync(["powershell", "-NoProfile", "-Command", `[Console]::OutputEncoding=[Text.Encoding]::UTF8; (Get-CimInstance Win32_Process -Filter 'ProcessId=${pid}').CommandLine`], { windowsHide: true }).stdout.toString()
    : Bun.spawnSync(["ps", "-o", "args=", "-p", String(pid)]).stdout.toString();
}

// ---------------- 印（Mac・Linux） ----------------

export const TAG_ENV = "CLAUDE_WORKSPACE_PROC";
// 印の値：<scope>/<エージェント>。scope は、このワークスペースのこのサーバー（同じ PC のほかのものを止めないための範囲）。呼ぶ側が決める
export const tagOf = (scope: string, agent: string) => `${scope}/${agent}`;
// 子に引き継がせたくないとき（会話の中から起こしても、その会話の印を引き継がない。引き継ぐと、会話のプロセスとして一緒に止められる）
export function untagged(env: Record<string, string | undefined> = process.env) {
  const out = { ...env };
  delete out[TAG_ENV];
  return out;
}

// 印を持つプロセスを探す（Linux は /proc、Mac は ps の環境変数の表示）
function tagged(match: (tag: string) => boolean): number[] {
  const out: number[] = [];
  if (process.platform === "linux") {
    let ids: string[] = [];
    try {
      ids = readdirSync("/proc").filter((d) => /^\d+$/.test(d));
    } catch {}
    for (const d of ids) {
      try {
        const env = readFileSync(`/proc/${d}/environ`, "latin1").split("\0");
        const v = env.find((e) => e.startsWith(`${TAG_ENV}=`));
        if (v && match(v.slice(TAG_ENV.length + 1))) out.push(Number(d));
      } catch {}
    }
  } else if (!WIN) {
    const text = Bun.spawnSync(["ps", "-Eww", "-axo", "pid=,command="]).stdout.toString();
    for (const line of text.split("\n")) {
      const m = line.match(new RegExp(`^\\s*(\\d+)\\s.*\\s${TAG_ENV}=(\\S+)`));
      if (m && match(m[2])) out.push(Number(m[1]));
    }
  }
  return out.filter((p) => p !== process.pid);
}

function killTagged(match: (tag: string) => boolean) {
  // 止めている間に起きたものも拾うため、2 回まわす
  for (let i = 0; i < 2; i++)
    for (const pid of tagged(match))
      try {
        process.kill(pid, "SIGKILL");
      } catch {}
}

// このワークスペースの会話のプロセスを全部止める（見守り役・起動時の片付け。Windows ではジョブが止めるので何もしない）
export const inScope = (scope: string, tag: string) => tag.startsWith(`${scope}/`); // tagOf の印が、その範囲のものか
export const killScope = (scope: string) => !WIN && killTagged((t) => inScope(scope, t));

// ---------------- ジョブ（Windows） ----------------

const k = WIN
  ? dlopen("kernel32.dll", {
      CreateJobObjectW: { args: [FFIType.ptr, FFIType.ptr], returns: FFIType.ptr },
      SetInformationJobObject: { args: [FFIType.ptr, FFIType.i32, FFIType.ptr, FFIType.u32], returns: FFIType.i32 },
      AssignProcessToJobObject: { args: [FFIType.ptr, FFIType.ptr], returns: FFIType.i32 },
      CreateProcessW: { args: [FFIType.ptr, FFIType.ptr, FFIType.ptr, FFIType.ptr, FFIType.i32, FFIType.u32, FFIType.ptr, FFIType.ptr, FFIType.ptr, FFIType.ptr], returns: FFIType.i32 },
      TerminateJobObject: { args: [FFIType.ptr, FFIType.u32], returns: FFIType.i32 },
      GetCurrentProcess: { args: [], returns: FFIType.ptr },
      OpenProcess: { args: [FFIType.u32, FFIType.i32, FFIType.u32], returns: FFIType.ptr },
      CloseHandle: { args: [FFIType.ptr], returns: FFIType.i32 },
    }).symbols
  : null;

// 持ち主（このプロセス）がいなくなったら、中を全部止めるジョブ
// breakaway：中から CREATE_BREAKAWAY_FROM_JOB で起こしたものだけは、ジョブに入れない（サーバー自身のジョブだけ。spawnFree が使う）
function newJob(breakaway = false): Pointer | null {
  if (!k) return null;
  const h = k.CreateJobObjectW(null, null);
  if (!h) return null;
  const info = new Uint8Array(144); // JOBOBJECT_EXTENDED_LIMIT_INFORMATION（64 ビット）
  new DataView(info.buffer).setUint32(16, 0x2000 | (breakaway ? 0x800 : 0), true); // LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE（| JOB_OBJECT_LIMIT_BREAKAWAY_OK）
  if (k.SetInformationJobObject(h, 9, ptr(info), info.length)) return h;
  k.CloseHandle(h);
  return null;
}

function assign(job: Pointer, pid: number) {
  const p = pid === process.pid ? k!.GetCurrentProcess() : k!.OpenProcess(0x0101, 0, pid); // PROCESS_SET_QUOTA | PROCESS_TERMINATE
  if (!p) return false;
  const ok = !!k!.AssignProcessToJobObject(job, p);
  if (pid !== process.pid) k!.CloseHandle(p);
  return ok;
}

// サーバー自身をジョブに入れる（ハンドルは閉じずに持ち続ける。閉じるのはサーバーが終わるとき）
let selfJob: Pointer | null = null;
export function bindSelf(): boolean {
  if (!WIN) return true;
  selfJob = newJob(true);
  return !!selfJob && assign(selfJob, process.pid);
}

// サーバーが落ちても生き残るプロセスを起こす（サーバーの見回りが起こす保存庫の親。Edge と収集役を道連れにしない）。pid（取れなければ undefined）。
// Windows：サーバーのジョブから切り離して起こす（CREATE_BREAKAWAY_FROM_JOB。bindSelf のジョブだけが許している）。外側のジョブが許さないなどで切り離せないときは、普通に切り離して起こす（サーバーと一緒に止まる。次のサーバーの見回りが起こし直す）。
// Mac・Linux：新しいプロセスグループで起こし、会話の印は引き継がない（サーバーの起動時の片付けで止められないように）。
// 出力は捨てる（起こされる側が自分でログを書く）
export function spawnFree(exe: string, args: string[], o: { cwd?: string; env?: Record<string, string | undefined> } = {}): { pid?: number; breakaway: boolean } {
  const env = untagged({ ...process.env, ...o.env });
  if (WIN && k) {
    const quote = (a: string) => (/[\s"]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a);
    const cmd = Buffer.from([exe, ...args].map(quote).join(" ") + "\0", "utf16le");
    const cwd = o.cwd ? Buffer.from(o.cwd + "\0", "utf16le") : null;
    // 環境は、ここで組んだものを渡す（印を外すため）。UNICODE の環境ブロック：名前=値\0…\0\0
    const block = Buffer.from(Object.entries(env).filter(([, v]) => v !== undefined).map(([n, v]) => `${n}=${v}\0`).join("") + "\0", "utf16le");
    const NO_WINDOW = 0x08000000, NEW_GROUP = 0x200, BREAKAWAY = 0x01000000, UNICODE_ENV = 0x400;
    for (const breakaway of [true, false]) {
      const si = new Uint8Array(104);
      new DataView(si.buffer).setUint32(0, 104, true); // STARTUPINFOW.cb
      const pi = new Uint8Array(24);
      const ok = k.CreateProcessW(null, ptr(cmd), null, null, 0, NO_WINDOW | NEW_GROUP | UNICODE_ENV | (breakaway ? BREAKAWAY : 0), ptr(block), cwd ? ptr(cwd) : null, ptr(si), ptr(pi));
      if (!ok) continue;
      const dv = new DataView(pi.buffer);
      const pid = dv.getUint32(16, true);
      // hProcess・hThread は要らない（閉じても子は動き続ける）
      for (const off of [0, 8]) {
        const h = Number(dv.getBigUint64(off, true));
        if (h) k.CloseHandle(h as unknown as Pointer);
      }
      return { pid, breakaway };
    }
    return { breakaway: false };
  }
  const p = Bun.spawn([exe, ...args], { cwd: o.cwd, env: env as Record<string, string>, stdin: "ignore", stdout: "ignore", stderr: "ignore", windowsHide: true, detached: true });
  p.unref();
  return { pid: p.pid, breakaway: true };
}

// ---------------- 会話 1 本分のプロセス ----------------

export class ProcGroup {
  private job: Pointer | null = null;
  private pid = 0;
  constructor(readonly scope: string, readonly agent: string) {}

  // Claude Code を起こしたらすぐ入れる（入れたあとに起こしたものも、まとめて止められる）
  add(pid: number) {
    this.pid = pid;
    if (!WIN) return true;
    this.job = newJob();
    if (this.job && assign(this.job, pid)) return true;
    if (this.job) k!.CloseHandle(this.job);
    this.job = null;
    return false;
  }

  // 全部止める
  kill() {
    if (WIN) {
      if (this.job) {
        k!.TerminateJobObject(this.job, 1);
        k!.CloseHandle(this.job);
        this.job = null;
      } else if (this.pid) Bun.spawnSync(["taskkill", "/PID", String(this.pid), "/T", "/F"], { windowsHide: true, stdout: "ignore", stderr: "ignore" }); // ジョブに入れられなかったとき
    } else {
      if (this.pid)
        try {
          process.kill(-this.pid, "SIGKILL"); // 起こしたときのプロセスグループ
        } catch {}
      const tag = tagOf(this.scope, this.agent);
      killTagged((t) => t === tag);
    }
    this.pid = 0;
  }
}

// pid ファイルにある、このワークスペースのサーバー（run）か見守り役（supervise）の番号。いない・番号が使い回されていれば 0
export function servicePid(file: string, role: "run" | "supervise") {
  let raw = "";
  try {
    raw = readFileSync(file, "utf8").trim();
  } catch {}
  const pid = /^\d+$/.test(raw) ? Number(raw) : 0;
  // 「bun main.ts <role>」で動いている
  return pid && new RegExp(`main\\.ts["']?\\s+${role}\\b`, "i").test(cmdlineOf(pid)) ? pid : 0;
}

export function killTree(pid: number) {
  if (!Number.isInteger(pid) || pid <= 0) return;
  if (WIN) Bun.spawnSync(["taskkill", "/PID", String(pid), "/T", "/F"], { windowsHide: true, stdout: "ignore", stderr: "ignore" });
  else
    try {
      process.kill(-pid, "SIGKILL");
    } catch {
      try {
        process.kill(pid, "SIGKILL");
      } catch {}
    }
}

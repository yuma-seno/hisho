// Codex CLI（codex）で会話を動かす実行体（RuntimeDriver）。1 ターン 1 プロセス：
// send のたびに `codex exec`（初回）か `codex exec resume <thread_id>`（続き）を起こし、本文を stdin に書く。
// codex exec は 1 ターンで終わるので、常駐するセッションは作らない。stdout の JSONL（--json）を核の出来事に訳す。
// 会話の写しは hisho 自前の JSONL（transcript.ts）に残す。hisho の道具はまだ渡さない（親で決めた方針。中継は別のリーフ）
import { spawn } from "node:child_process";
import { StringDecoder } from "node:string_decoder";
import type { LaunchSpec, ProcessHost, RuntimeDriver, RuntimeEvent, RuntimeHost, RuntimeSession, TurnUsage } from "../../core/ports.ts";
import { findCodex, type CodexResult } from "./codex-path.ts";

import { EFFORTS, MODEL_RE, type CodexConfig } from "./definition.ts";
import { appendLine, findTranscript, newReadState, readTranscript as readConv, seenInTranscript, threadIn, transcriptIn, type ReadState } from "./transcript.ts";

// ---------------- 子のプロセス（試験で差し替える） ----------------

export type Spawned = {
  pid?: number;
  stdin: { write(chunk: string): unknown; end(): unknown } | null;
  stdout: { on(e: string, f: (chunk: any) => void): unknown } | null;
  stderr?: { on(e: string, f: (chunk: any) => void): unknown } | null;
  on(e: string, f: (a?: any) => void): unknown;
};
export type SpawnFn = (cmd: string, args: string[], o: { cwd: string; env: NodeJS.ProcessEnv; stdio: ["pipe", "pipe", "pipe"]; detached: boolean; windowsHide: boolean }) => Spawned;
// Windows の npm shim は、本体が JS（bin/codex.js）なら node を実行役にして起こす。node が無いままの子は作れないので、 Spawned ではなく理由を返す
export type Spawner = (launch: { path: string; node?: string }, args: string[], o: { cwd: string; env: NodeJS.ProcessEnv; stdio: ["pipe", "pipe", "pipe"]; detached: boolean; windowsHide: boolean }) => Spawned;


// turn.completed.usage は、そのターン（プロセス）の分。TurnUsage には cumulative:false で写す（足し込みは核がする）
function usageOf(u: any, model: string): TurnUsage | undefined {
  if (!u || typeof u !== "object") return undefined;
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0);
  const t = { input: num(u.input_tokens), output: num(u.output_tokens), cacheRead: num(u.cached_input_tokens), cacheWrite: 0, reasoning: num(u.reasoning_output_tokens) };
  if (!t.input && !t.output && !t.cacheRead) return undefined;
  return { cumulative: false, byModel: { [model]: t } };
}

const whyOf = (v: unknown) => {
  const s = String(v ?? "").replace(/\s+/g, " ").slice(0, 160);
  return s ? `: ${s}` : "";
};

type Out = { m: RuntimeEvent } | { err: unknown };

class CodexSession implements RuntimeSession {
  private out: Out[] = [];
  private wake: (() => void) | null = null;
  private ended = false;
  private closed = false;
  private killing = false; // こちらから止めた（落ちたのではない）
  private child: Spawned | null = null;
  private procs: ReturnType<ProcessHost["group"]>;
  private queue: { id: string; text: string }[] = []; // まだ起こしていない配送
  private writing: { id: string; text: string } | null = null; // 今のプロセスに書いた配送（取り込みの印が来たら消す）
  private turn: string[] = []; // 今のターンが取り込んだ配送
  private turnDone = false; // 今のプロセスがターンの終わりを出した
  private errText = "";
  private connected = false;
  private path: string;
  private thread = ""; // 続きに渡す codex の thread_id
  private cfg: CodexConfig;
  readonly events: AsyncIterable<RuntimeEvent>;

  constructor(
    private spec: LaunchSpec,
    private host: RuntimeHost,
    private spawnFn: Spawner,
    private os: ProcessHost,
    private find: () => CodexResult,
  ) {
    this.path = transcriptIn(spec.agentHome, spec.sessionId ?? "");
    this.procs = os.group(spec.agent);
    this.cfg = (spec.driverConfig ?? {}) as CodexConfig;
    // 続きは前のプロセスの thread_id で開く（hisho の会話 ID は codex には通じない）
    this.thread = spec.resume ? threadIn(this.path) : "";
    if (spec.resume && !this.thread) host.log("前の会話の codex の thread_id が無いので、新しい会話として起こす");
    const self = this;
    this.events = {
      [Symbol.asyncIterator]() {
        return {
          async next(): Promise<IteratorResult<RuntimeEvent>> {
            for (;;) {
              const it = self.out.shift();
              if (it) {
                if ("m" in it) return { value: it.m, done: false };
                throw it.err;
              }
              if (self.ended) return { value: undefined, done: true };
              await new Promise<void>((r) => (self.wake = r));
              self.wake = null;
            }
          },
          async return(): Promise<IteratorResult<RuntimeEvent>> {
            return { value: undefined, done: true };
          },
        };
      },
    };
  }

  private put(it: Out) {
    if (this.ended) return;
    this.out.push(it);
    if ("err" in it) this.ended = true;
    this.wake?.();
  }
  private emit(m: RuntimeEvent) {
    this.put({ m });
  }
  private finish() {
    if (this.ended) return;
    this.ended = true;
    this.wake?.();
  }

  send(m: { id: string; text: string; fromHuman: boolean }) {
    if (this.closed || this.ended) throw new Error("codex の会話が閉じている");
    this.queue.push({ id: m.id, text: m.text });
    this.run();
  }

  // 起こす引数。許可は既定で渡さない（渡すと承認なしでワークスペースの外まで書ける）。定義に書かれたときだけ渡す
  private args(): string[] {
    // --skip-git-repo-check は常に渡す：hisho のワークスペースが git リポジトリとは限らないため
    const args = ["exec", "--json", "--skip-git-repo-check"];
    if (this.spec.model) args.push("-m", this.spec.model);
    if (this.spec.effort) args.push("-c", `model_reasoning_effort="${this.spec.effort}"`);
    if (this.cfg.yolo === true) args.push("--dangerously-bypass-approvals-and-sandbox");
    else if (this.cfg.sandbox) args.push("--sandbox", this.cfg.sandbox);
    if (this.thread) args.push("resume", this.thread);
    args.push("-"); // 本文はプロンプト引数ではなく stdin から読ませる
    return args;
  }

  // 手すきなら、次の配送のためにプロセスを 1 本起こす。起こせなかった配送は、失敗の turnEnd に訳す
  // （列から消したまま例外だけ返すと、核がその配送を inflight に残し、次の成功 turnEnd で「処理済み」にしてしまう）
  private run() {
    if (this.closed || this.ended || this.child || !this.queue.length) return;
    const m = this.queue.shift()!;
    this.writing = m;
    this.turnDone = false;
    const found = this.find();
    if (!found.ok) {
      this.writing = null;
      return this.onTurnEnd(false, found.message, undefined, [m.id]);
    }
    let child: Spawned;
    try {
      child = this.spawnFn(found.launch, this.args(), {
        cwd: this.spec.cwd,
        env: { ...process.env, ...this.os.tagEnv(this.spec.agent) },
        stdio: ["pipe", "pipe", "pipe"],
        detached: this.os.detached,
        windowsHide: true,
      });
    } catch (e) {
      this.writing = null;
      return this.onTurnEnd(false, `codex を起こせなかった${whyOf(e)}`, undefined, [m.id]);
    }
    this.child = child;
    if (child.pid && !this.procs.add(child.pid)) this.host.log("codex をジョブに入れられなかった（閉じるときは、プロセスの親子をたどって止める）");
    if (this.closed) this.procs.kill(); // 起こしている間に閉じられた
    else if (child.pid) this.host.onSpawn(child.pid);
    // stdin は起動時に 1 回だけ読まれる。書き終えたら閉じる（開いたままだと、codex が本文を待ち続ける）
    try {
      child.stdin?.write(m.text);
      child.stdin?.end();
    } catch (e) {
      this.host.log(`codex に本文を書けなかった: ${String(e).slice(0, 200)}`);
    }
    // パイプのチャンクは文字の途中で切れる（日本語の 3 バイトが割れる）。StringDecoder が端数を持ち越すので、
    // 化けた文字（U+FFFD）を自前の会話ファイルに書かない
    const dec = new StringDecoder("utf8");
    let buf = "";
    child.stdout?.on("data", (d) => {
      buf += typeof d === "string" ? d : dec.write(d);
      for (;;) {
        const nl = buf.indexOf("\n");
        if (nl < 0) break;
        const line = buf.slice(0, nl);
        buf = buf.slice(nl + 1);
        this.onLine(line);
      }
    });
    child.stderr?.on("data", (d) => {
      const t = String(d).trim();
      if (!t) return;
      this.errText = `${this.errText}\n${t}`.slice(-2000);
      this.host.log(t.slice(0, 500)); // 許可の拒否などは、ここにだけ出る
    });
    child.on("error", (e) => this.fail(e));
    child.on("close", (code) => this.onExit(code));
  }

  // codex の stream を止める手段は無いので、プロセスを止める。次に送るときは thread_id で続きを起こす
  async interrupt() {
    if (this.closed) return;
    this.killing = true;
    this.procs.kill();
    const ids = this.turn;
    this.turn = [];
    this.queue = [];
    this.writing = null;
    this.emit({ t: "turnEnd", ok: false, interrupted: true, ...(ids.length ? { ids } : {}) });
    this.emit({ t: "state", busy: false });
    this.finish();
  }

  close() {
    this.closed = true;
    this.procs.kill();
    try {
      this.child?.stdin?.end();
    } catch {}
    this.finish();
  }

  private onExit(code: number | null) {
    this.child = null;
    this.writing = null;
    if (this.ended) return;
    if (this.killing || this.closed) return this.finish();
    if (code) {
      const tail = this.errText.trim().split("\n").slice(-3).join(" / ").slice(0, 400);
      return this.fail(new Error(`codex が終了コード ${code} で終わった${tail ? `: ${tail}` : ""}`));
    }
    // ターンの終わりを出さずに終わった（結果が分からないので、失敗として知らせる）
    if (!this.turnDone) this.onTurnEnd(false, "codex がターンの終わりを出さずに終わった");
    this.run(); // 次の配送があれば、続きのプロセスを起こす
  }
  private fail(e: unknown) {
    this.put({ err: e });
  }

  // ---- 出来事の 1 行 → 核の出来事 ----
  private onLine(raw: string) {
    if (this.ended) return; // 閉じたあとに届いた行は、取り込まないし書かない
    const line = raw.trim();
    if (!line) return;
    let o: any;
    try {
      o = JSON.parse(line);
    } catch {
      this.host.log(`codex の出力を JSON として読めない: ${line.slice(0, 200)}`);
      return;
    }
    if (!o || typeof o !== "object") return;
    const at = Date.now();
    const ev = String(o.type ?? "");
    if (ev === "thread.started") {
      appendLine(this.path, o, { at });
      if (typeof o.thread_id === "string" && o.thread_id) this.thread = o.thread_id; // 続きに渡す（自前 JSONL にも残る）
      if (!this.connected) {
        this.connected = true;
        this.emit({ t: "connected", sessionId: this.spec.sessionId ?? "", ...(this.spec.model ? { model: this.spec.model } : {}) });
      }
      // thread.started は「会話が始まった」の知らせで、本文を読んだ印ではない。取り込みは次の行で出す
      return;
    }
    // 配送を取り込んだ印。turn.started か item.* が来たなら、本文は読まれている（stdin は起動時に 1 回だけ読まれる）。
    // 送った本文は、その出来事より先に会話ファイルへ（画面でも、その順に並ぶ）
    if (ev === "turn.started" || ev.startsWith("item.")) this.take(at);
    appendLine(this.path, o, { at });
    if (ev === "turn.completed") this.onTurnEnd(true, undefined, o.usage);
    else if (ev === "turn.failed") this.onTurnEnd(false, `codex のターン異常終了${whyOf(o.error?.message)}`);
    else if (ev === "error") this.onTurnEnd(false, `codex の流れが切れた${whyOf(o.message)}`);
  }

  // 書いた本文を自前 JSONL に写し、届いたことを知らせる（本文は codex の出力に無いので、ここで残さないと消える）
  private take(at: number) {
    const m = this.writing;
    if (!m) return;
    this.writing = null;
    appendLine(this.path, { type: "user_input" }, { at, id: m.id, text: m.text });
    this.turn.push(m.id);
    this.emit({ t: "taken", ids: [m.id] });
  }

  private onTurnEnd(ok: boolean, message?: string, usage?: any, extraIds?: string[]) {
    if (this.turnDone) return; // 1 プロセス 1 ターン。二重には出さない
    this.turnDone = true;
    const ids = [...this.turn, ...(extraIds ?? [])];
    this.turn = [];
    const u = ok ? usageOf(usage, this.spec.model ?? "codex") : undefined;
    this.emit({ t: "turnEnd", ok, ...(message ? { message } : {}), ...(u ? { usage: u } : {}), ...(ids.length ? { ids } : {}) });
    // 続けて書いたもの（次のターンの配送）が残っていれば、まだ手すきではない
    if (!this.queue.length) this.emit({ t: "state", busy: false });
  }
}

// ---------------- ドライバー ----------------

// エージェントの家（会話ファイルを探す順）と OS の口は組み立てる側（boot）が渡す
export type CodexDeps = { homes: () => string[]; os: ProcessHost; spawn?: SpawnFn; find?: () => CodexResult };

export function codexDriver(deps: CodexDeps): RuntimeDriver {
  const rawSpawn: SpawnFn = deps.spawn ?? ((cmd, args, o) => spawn(cmd, args, o));
  // 本体が JS のときは node で起こす（Windows の npm shim から引いた bin/codex.js など）
  const spawnFn: Spawner = (launch, args, o) => (launch.node ? rawSpawn(launch.node, [launch.path, ...args], o) : rawSpawn(launch.path, args, o));
  const find = deps.find ?? (() => findCodex());
  const reads = new Map<string, ReadState>(); // 会話 ID ごとの読み進み（バイト位置）
  const pathOf = (id: string) => findTranscript(deps.homes(), id);
  return {
    id: "codex",
    preflight() {
      const r = find();
      return r.ok ? { ok: true } : { ok: false, message: r.message };
    },
    checkDef(d) {
      if (d.model !== undefined && !MODEL_RE.test(d.model)) return `model「${d.model}」の形が違う（codex の model の名前を書く）`;
      if (d.effort !== undefined && !EFFORTS.includes(d.effort)) return `effort「${d.effort}」は ${EFFORTS.join("・")} のどれか`;
      if (d.driverConfig !== undefined && (typeof d.driverConfig !== "object" || d.driverConfig === null)) return "driverConfig は { yolo: true } か { sandbox: \"workspace-write\" } の形";
      return null;
    },
    hasConversation: (id) => !!pathOf(id),
    confirmDelivered(id, inputIds) {
      const path = pathOf(id);
      return path ? seenInTranscript(path, inputIds) : new Set<string>();
    },
    // readMarks・readMore は付けない（核はどちらも省略できる：取り込みの確かめは「断らない」側に倒れ、全文を開く手が無くなるだけ）
    // view（画面に出す名前）は使わない：codex の JSONL はモデルの表示名を持たず、読み替える相手がいない
    readTranscript(id, cursor) {
      const path = pathOf(id);
      if (!path) return { items: [], next: cursor ?? "0" };
      let st = reads.get(id);
      if (cursor === undefined || !st || String(st.offset) !== cursor) reads.set(id, (st = newReadState(cursor === undefined ? 0 : Number(cursor) || 0)));
      return { items: readConv(path, id, st), next: String(st.offset) };
    },
    release: (id) => void reads.delete(id),
    start(spec, host) {
      return new CodexSession(spec, host, spawnFn, deps.os, find);
    },
    reap(saved) {
      // 番号が使い回されていないことをコマンドラインで確かめる。codex のコマンドラインには hisho の会話 ID が無い（codex 自身の thread_id だけ）ので、形で見る
      const cmd = saved.pid ? deps.os.cmdlineOf(saved.pid) : "";
      if (saved.pid && cmd.includes("codex") && cmd.includes("exec")) deps.os.killTree(saved.pid);
    },
    // codex に hisho のメモリの置き場所を教える口は無い（codex は AGENTS.md を自分で読む）。道具を渡すリーフで決め直す
    async attachMemory() {},
  };
}

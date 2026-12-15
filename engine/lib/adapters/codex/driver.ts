// Codex CLI（codex）で会話を動かす実行体（RuntimeDriver）。1 ターン 1 プロセス：
// send のたびに `codex exec`（初回）か `codex exec resume <thread_id>`（続き）を起こし、本文を stdin に書く。
// codex exec は 1 ターンで終わるので、常駐するセッションは作らない。stdout の JSONL（--json）を核の出来事に訳す。
// 会話の写しは hisho 自前の JSONL（transcript.ts）に残す。
// hisho の道具は MCP ブリッジで渡す：Antigravity と同じ端点（lib/mcp/endpoint.ts）と橋（lib/mcp/bridge.ts）を、
// 会話ごとの控え（トークン）付きで codex に渡す。codex の MCP サーバの設定は config.toml に置くのが本則だが、
// 控えは会話ごとに作り直すので、利用者の ~/.codex/config.toml は触らず起動引数（-c）でこのプロセスにだけ渡す（mcpArgs）。
// 道具の使い方（toolInstructions）は、橋が MCP の instructions として返す。プラグイン（LaunchSpec.toolKits の根）は渡さない
// （codex にプラグインの口は無い。どれがどの実行体かは app/tool-kits.ts の toolRouteOf）。
import { spawn } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { StringDecoder } from "node:string_decoder";
import type { LaunchSpec, ProcessHost, RuntimeDriver, RuntimeEvent, RuntimeHost, RuntimeSession, TurnUsage, UsageWindow } from "../../core/ports.ts";
import { SERVER_NAME, type BridgeHandle, type McpBridge } from "../../mcp/endpoint.ts";
import { findCodex, type CodexResult } from "./codex-path.ts";

import { EFFORTS, MODEL_RE, type CodexConfig } from "./definition.ts";
import { modelInRollout, rateLimitsInRollout } from "./rollout.ts";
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
  // OpenAI の usage では input_tokens が cached_input_tokens の内数を含む（実測 codex-cli 0.177.4: total_tokens = input_tokens + output_tokens。
  // docs/codex-verification.md の確認 7）。Claude Code と同じ「input は非キャッシュの入力」に揃えて、
  // spend.ts の重み（input + output + cacheRead + cacheWrite）が同じトークンを 2 回数えないようにする（#333）。
  // cache_write_input_tokens は実測で 0 で、内数かどうか確かめられていない。input に含む（OpenAI API の prompt_tokens と同じ扱い）として写さない
  const t = {
    input: num(u.input_tokens) - num(u.cached_input_tokens),
    output: num(u.output_tokens),
    cacheRead: num(u.cached_input_tokens),
    cacheWrite: 0,
    reasoning: num(u.reasoning_output_tokens),
  };
  if (!t.input && !t.output && !t.cacheRead && !t.cacheWrite) return undefined;
  return { cumulative: false, byModel: { [model]: t } };
}

const whyOf = (v: unknown) => {
  const s = String(v ?? "").replace(/\s+/g, " ").slice(0, 160);
  return s ? `: ${s}` : "";
};

type Out = { m: RuntimeEvent } | { err: unknown };

// 道具を codex に渡す起動引数。codex の MCP サーバの設定は config.toml（[mcp_servers.<名前>]）に置くのが本則で、
// -c はその 1 回だけの上書き（公式 docs: Config basics の Configuration precedence が「CLI flags and --config overrides」を最優先に置き、
// Advanced Configuration の One-off overrides が「入れ子はドット記法・値は TOML」と書いている）。
// 控え（トークン）は会話ごとに作り直すので、利用者の config.toml には書かず、このプロセスにだけ渡す。
// 値の文字列と配列は JSON と同じ綴りで囲める（TOML の基本文字列・配列は \ と " の逃がし方が同じなので、Windows のパスもそのまま入る）。
// env_vars は、codex の環境にある HISHO_MCP_RECORD を橋に渡すため（控えの場所は引数に埋めず、agy と同じく環境で渡す）。
// default_tools_approval_mode="approve" は、codex exec には承認を聞く相手がいないため（既定の prompt では道具が呼ばれない）。
// agy の mcp_config.json に mcp(hisho-bridge/*) を許可しているのと同じ理由（docs/antigravity-verification.md）
function mcpArgs(command: string[]): string[] {
  const k = `mcp_servers.${SERVER_NAME}`;
  return [
    "-c", `${k}.command=${JSON.stringify(command[0] ?? "")}`,
    "-c", `${k}.args=${JSON.stringify(command.slice(1))}`,
    "-c", `${k}.env_vars=["HISHO_MCP_RECORD"]`,
    "-c", `${k}.default_tools_approval_mode="approve"`,
  ];
}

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
  private rolloutLogged = false; // 控えから実モデルを読めなかったことを、この会話で 1 行だけ残した
  private path: string;
  private thread = ""; // 続きに渡す codex の thread_id
  private cfg: CodexConfig;
  private bridge: BridgeHandle | null; // この会話の道具の中継（渡す道具が無ければ null）
  private command: string[] = []; // 橋を起こすコマンド（codex の起動引数に書く）
  readonly events: AsyncIterable<RuntimeEvent>;

  constructor(
    private spec: LaunchSpec,
    private host: RuntimeHost,
    private spawnFn: Spawner,
    private os: ProcessHost,
    private find: () => CodexResult,
    bring: McpBridge | undefined,
    private sessions: () => string, // codex 自身の控え（~/.codex/sessions）の置き場所。実モデルをここから読む
  ) {
    this.path = transcriptIn(spec.agentHome, spec.sessionId ?? "");
    this.procs = os.group(spec.agent);
    this.cfg = (spec.driverConfig ?? {}) as CodexConfig;
    // 道具の中継：この会話に結び付いた端点と控えをエンジンに立ててもらい、控えの場所を codex（と、codex が起こす橋）に渡す。
    // 渡す道具が無い会話（spawn の子）では中継しない。使い方は MCP の instructions として橋が返す（codex の口がそこだけ）
    this.bridge = bring && spec.tools.length ? bring.open({ agent: spec.agent, tools: spec.tools, instructions: spec.toolInstructions }) : null;
    this.command = bring?.command ?? [];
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
    this.releaseBridge(); // 終わった会話のトークンは、残った codex や橋からも使えないようにする
    this.wake?.();
  }
  private releaseBridge() {
    this.bridge?.close();
    this.bridge = null;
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
    if (this.bridge) args.push(...mcpArgs(this.command));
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
        env: { ...process.env, ...this.os.tagEnv(this.spec.agent), ...(this.bridge?.env ?? {}) },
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
    this.releaseBridge();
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
    // 控えから実モデルが読めたら、要求値ではなくそれを画面と使用量の鍵に使う（turnEnd より先に出す）
    const model = ok ? this.actualModel() : "";
    if (model) this.emit({ t: "model", model });
    const u = ok ? usageOf(usage, model || this.spec.model || "codex") : undefined;
    this.emit({ t: "turnEnd", ok, ...(message ? { message } : {}), ...(u ? { usage: u } : {}), ...(ids.length ? { ids } : {}) });
    // 続けて書いたもの（次のターンの配送）が残っていれば、まだ手すきではない
    if (!this.queue.length) this.emit({ t: "state", busy: false });
  }

  // 実際に走ったモデル。codex exec --json のイベントには実モデルが無いので、codex 自身の控えを thread_id で引く。
  // 読めなければ空を返し、呼び側は要求したモデルのまま動く（無言縮退。ログは会話ごとに 1 行まで）
  private actualModel(): string {
    if (!this.thread) return ""; // 控えは thread_id で探す（まだ thread.started が来ていない）
    const model = modelInRollout(this.sessions(), this.thread);
    if (model) return model;
    if (!this.rolloutLogged) {
      this.rolloutLogged = true;
      this.host.log("codex の控えから実モデルを読めないので、要求したモデルのまま報告する（docs/codex-verification.md の確認 4）");
    }
    return "";
  }

  // 利用枠（rate limits）。`codex exec --json` の出来事には乗らず、会話の控え（rollout）の event_msg/token_count にだけ残る
  // （実測: codex-cli 0.177.4。docs/codex-verification.md の確認 7）ので、actualModel と同じく控えを thread_id で引く。
  // 控えがまだ無い・rate_limits が無いときは窓を空で返す（「取れなかった」ではなく「まだ無い」。枠は会話が 1 ターン動くと書かれる）
  usage(): Promise<{ windows: UsageWindow[] }> {
    return Promise.resolve(this.usageWindows());
  }
  private usageWindows(): { windows: UsageWindow[] } {
    if (!this.thread) return { windows: [] };
    const rl = rateLimitsInRollout(this.sessions(), this.thread);
    if (!rl) return { windows: [] };
    // 枠の id は window_minutes から写す。推移の控え（app/spend.ts の recordLimits）は five_hour・seven_day の
    // id だけを控えるので、その窓（300 分・10080 分）だけをその id にする。ほかの窓（free プランの 30 日など）は
    // その id のまま（window_<分>）出す。30 日の値を週間の線に載せると嘘の線になるので、推移には控えない
    // （3 本目の線は #329 の画面が 30 日の線を描くと決めたときに、spend.ts の Limit から足す）
    const idOf = (minutes: number) => (minutes === 300 ? "five_hour" : minutes === 10080 ? "seven_day" : `window_${minutes}`);
    const labelOf = (minutes: number) => (minutes === 300 ? "5 時間" : minutes === 10080 ? "7 日" : minutes === 43200 ? "30 日" : `${minutes} 分`);
    const windowOf = (w: any): UsageWindow | null => {
      const minutes = typeof w?.window_minutes === "number" && Number.isFinite(w.window_minutes) ? w.window_minutes : null;
      const used = typeof w?.used_percent === "number" && Number.isFinite(w.used_percent) ? w.used_percent : null;
      if (minutes === null && used === null) return null;
      return {
        id: minutes !== null ? idOf(minutes) : "codex",
        label: minutes !== null ? labelOf(minutes) : undefined,
        usedPercent: used,
        // resets_at は UNIX 秒（実測）。ISO に直して出す
        resetsAt: typeof w?.resets_at === "number" && Number.isFinite(w.resets_at) ? new Date(w.resets_at * 1000).toISOString() : null,
        windowMinutes: minutes ?? undefined,
      };
    };
    const windows = [windowOf(rl.primary), windowOf(rl.secondary)].filter((w): w is UsageWindow => !!w && (w.usedPercent !== null || w.resetsAt !== null));
    return { windows };
  }
}

// ---------------- ドライバー ----------------

// エージェントの家（会話ファイルを探す順）と OS の口は組み立てる側（boot）が渡す。
// bridge は、この会話の道具を見せるエンジン側の端点（lib/mcp/endpoint.ts）。渡さなければ道具の中継はしない。
// sessions は codex 自身の控えの置き場所（既定 ~/.codex/sessions）。実モデルはそこからしか読めない
export type CodexDeps = { homes: () => string[]; os: ProcessHost; spawn?: SpawnFn; find?: () => CodexResult; bridge?: McpBridge; sessions?: () => string };

export function codexDriver(deps: CodexDeps): RuntimeDriver {
  const rawSpawn: SpawnFn = deps.spawn ?? ((cmd, args, o) => spawn(cmd, args, o));
  // 本体が JS のときは node で起こす（Windows の npm shim から引いた bin/codex.js など）
  const spawnFn: Spawner = (launch, args, o) => (launch.node ? rawSpawn(launch.node, [launch.path, ...args], o) : rawSpawn(launch.path, args, o));
  const find = deps.find ?? (() => findCodex());
  const sessions = deps.sessions ?? (() => join(homedir(), ".codex", "sessions"));
  const reads = new Map<string, ReadState>(); // 会話 ID ごとの読み進み（バイト位置）
  const pathOf = (id: string) => findTranscript(deps.homes(), id);
  return {
    id: "codex",
    label: "Codex",
    // 利用枠は codex exec --json の出来事に乗らず、会話の控え（rollout）の event_msg/token_count の rate_limits にだけ残る
    // （実測: codex-cli 0.177.4。docs/codex-verification.md の確認 7）。読む口（RuntimeSession.usage）があるので quota は名乗らない
    // 子の発言は codex exec の出力に載らない（親の thread の item だけが出る）ので、会話表示には混ざらない。
    // 分ける処理は要らない（transcript.ts の itemOf の注記）。model は codex exec --json のイベントに実モデルが無く
    // （ソースで確認。この環境に codex は無く実行はしていない）、codex 自身の控えの turn_context にだけ残る。アダプタはそれを読む
    // （rollout.ts）が、codex exec が控えを書くことは実機で確かめていないので requested のまま。ほかの軸の理由は gaps のとおり
    capabilities: {
      model: "requested",
      subagents: "separated",
      permission: "preapproved",
      usage: { tokens: true, cost: false },
      gaps: {
        model: { by: "hisho", text: "読み取りの実装は入れた（codex 自身の控えの turn_context を読む。rollout.ts）が、codex exec が控えにモデルを残すことを実機で確かめていない（docs/codex-verification.md の確認 4）。確かめられれば actual に上げる" },
        permission: { by: "cli", text: "headless には承認を聞く相手がいないので、default_tools_approval_mode=\"approve\" と yolo・sandbox の設定で通す。許可は設定ファイルではなく、起動のたびにそのプロセスの引数で渡す" },
        usage: { by: "cli", text: "金額を報告しないので、トークン数だけで重みを付ける。turn.completed.usage の input_tokens は cached_input_tokens を含む内数（実測: codex-cli 0.177.4、docs/codex-verification.md の確認 7）なので、非キャッシュの入力に直して写す（input + output が total_tokens と一致する）。cache_write_input_tokens は内数か未確認のため写さない。利用枠（rate limits）は codex exec --json の出来事に乗らず（実測: codex-cli 0.177.4。docs/codex-verification.md の確認 7）、会話の控え（rollout）の event_msg/token_count の rate_limits から読む（rollout.ts・実装 #331）。控えに rate_limits が無い（会話がまだ 1 ターンも動いていない）ときは窓を空で返す" },
      },
    },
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
      return new CodexSession(spec, host, spawnFn, deps.os, find, deps.bridge, sessions);
    },
    reap(saved) {
      // 番号が使い回されていないことをコマンドラインで確かめる。codex のコマンドラインには hisho の会話 ID が無い（codex 自身の thread_id だけ）ので、形で見る
      const cmd = saved.pid ? deps.os.cmdlineOf(saved.pid) : "";
      if (saved.pid && cmd.includes("codex") && cmd.includes("exec")) deps.os.killTree(saved.pid);
    },
    // codex に hisho のメモリの置き場所を教える口は無い（codex は AGENTS.md を自分で読む）。
    // 道具は MCP ブリッジで渡すが、役目（LaunchSpec.instructions）はまだ codex に届いていない（stdin には本文だけを書いている）
    async attachMemory() {},
  };
}

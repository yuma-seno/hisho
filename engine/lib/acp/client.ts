// 3 つの実行体（Claude Code・Antigravity・Codex）に共通の ACP（Agent Client Protocol）クライアント実装。
// 子プロセスの起動・Streamable HTTP MCP の接続・session/new と session/resume・session/prompt の待ち行列・
// session/update の共通トランスクリプト書き出し・サブエージェント表示（tasks）・許可カード・使用量/利用枠を 1 か所で担う。
import { spawn, type ChildProcess } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { appendEntry, createTranscriptOps, LIMIT, limitText, transcriptIn, type TranscriptEntry } from "../core/transcript.ts";
import type {
  LaunchSpec,
  ProcessHost,
  RuntimeDriver,
  RuntimeEvent,
  RuntimeHost,
  RuntimeSession,
  TurnUsage,
  UsageWindow,
} from "../core/ports.ts";
import type { McpEndpoint, McpHandle, McpServerHttp } from "../mcp/endpoint.ts";
import { ClientApp, ndJsonStream, type AgentApp, type ClientConnection, type Stream } from "@agentclientprotocol/sdk/unstable";
import pkg from "../../../package.json" with { type: "json" };
import { serverNote } from "../core/envelope.ts";
import { agentMcpServers, type McpServerStdio } from "./agent-mcp.ts";
import { handleAcpPermission, type WriteGuard } from "./permission.ts";
import { parseAcpTurnError, windowsFromQuotaStatus } from "./quota.ts";
import { AcpTaskTracker, type ToolSubagentDetector } from "./tasks.ts";

export type AcpLaunchConfig = {
  command: string;
  args: string[];
  env: NodeJS.ProcessEnv;
  newSessionParams: Record<string, unknown>;
  resumeSessionParams?: Record<string, unknown>;
  initialMode?: string;
  initialConfigOptions?: { configId: string; value: string }[];
  backText?: { limit: string; auth: string };
  accountScopes?: string[];
  modelScopes?: (model: string) => string[];
  cumulativeUsage?: boolean; // PromptResponse.usage / cost がプロセス内累計か（claude-agent-acp は true）
};

export interface AcpProfile {
  id: string;
  label: string;
  capabilities: RuntimeDriver["capabilities"];
  preflight(): { ok: true } | { ok: false; message: string };
  modelLabel(m: string): string;
  effortLabel(e: string): string;
  effortConfigId: string; // effort を指定する configOption の id。実行体ごとに違う
  checkDef(a: { model?: string; effort?: string }): string | null;
  launch(spec: LaunchSpec, mcpServers: (McpServerHttp | McpServerStdio)[]): AcpLaunchConfig;
  agentMcp?: boolean; // エージェントのフォルダの .mcp.json の道具を mcpServers に足す実行体（Claude Code はプラグインとして自分で読むので、足さない）
  modeFor?(spec: LaunchSpec, autoApprove: boolean): { mode?: string; configId?: string; value?: string };
  detectToolSubagent?: ToolSubagentDetector;
  readQuota?(): Promise<{ windows: UsageWindow[]; unavailable?: string }>; // quota/status の代わりに CLI で読む実行体（Antigravity）。会話の接続も一時接続も使わない
  quotaNeedsNewSession?: boolean; // 一時接続に session/new が要る実行体（Claude Code）。動いている query が無いと枠を返さない
  guardWrite?: (spec: LaunchSpec) => WriteGuard;
  reap(saved: { pid?: number; sessionId?: string }, os: ProcessHost): void;
}

export type AcpTransportFactory = (cfg: AcpLaunchConfig, spec: LaunchSpec, host: RuntimeHost, procs: ReturnType<ProcessHost["group"]>) => {
  stream: Stream | AgentApp;
  close(): void;
};

const INITIALIZE_PARAMS = {
  protocolVersion: 1,
  clientCapabilities: {
    fs: { readTextFile: false, writeTextFile: false },
    terminal: false,
    subagents: { native: {} },
  } as any,
  clientInfo: { name: "hisho", version: String(pkg.version ?? "0.1.0") },
};

type QueuedPrompt = { id: string; text: string; fromHuman: boolean };
// 書き込みで会話を割り込んだあと、次のプロンプトに添える一文（前の作業はここで止めた、と秘書に伝える）
const INTERRUPT_NOTE = "（前の作業は、この書き込みを先に処理するため、ここで止めた。どこまで済んだかは会話に残っている。この書き込みに答えたあと、要るなら続ける）";

// 画面の「中断」のあと、次のプロンプトに添える一文。INTERRUPT_NOTE は使わない（「要るなら続ける」と読めて、人が止めた作業を再開しうる）
const STOP_NOTE = "（前のターンは、人が中断した。どこまで済んだかは会話に残っている。止めた作業は、頼まれるまで再開しない）";
// 「/compact」などのコマンドは、前に文を足すとコマンドとして通らない
const SLASH_COMMAND = /^\/[\w:-]+(\s|$)/;

// 割り込みの区切り。running の道具が次のどれかなら、終わるのを待つ：
//   hisho 自身の道具・書き込み系（edit・delete・move）は、途中で止めると壊れるので終わるまで待つ。
//   execute は、上限（HISHO_INTERRUPT_EXECUTE_MS。ミリ秒）まで待つ。ほかの道具（read・search・fetch・think など）と、考え中・文の生成中・許可待ちは、すぐ止める。
const DEFAULT_INTERRUPT_EXECUTE_MS = 120_000;
const interruptExecuteMs = () => {
  const n = Number(process.env.HISHO_INTERRUPT_EXECUTE_MS);
  return Number.isFinite(n) && n >= 0 && process.env.HISHO_INTERRUPT_EXECUTE_MS ? n : DEFAULT_INTERRUPT_EXECUTE_MS;
};
const ownTool = (st: { name: string; title?: string }) => /^mcp__(?:hisho|workspace)__/.test(st.name) || /^mcp__(?:hisho|workspace)__/.test(st.title ?? "");
function interruptHold(st: { name: string; title?: string; kind?: string }): "wait" | "execute" | null {
  if (ownTool(st) || st.kind === "edit" || st.kind === "delete" || st.kind === "move") return "wait";
  if (st.kind === "execute") return "execute";
  return null;
}

type OutItem = { m: RuntimeEvent } | { err: unknown } | { done: true };

type ToolCallState = {
  id: string;
  name: string;
  rawInput?: Record<string, unknown>;
  title?: string;
  kind?: string;
  status?: string;
  content?: unknown;
  rawOutput?: unknown;
  termOut?: string; // 実行中に _meta.terminal_output_delta で届いた出力（codex-acp は出力をこれでしか送らない）
  termDropped?: number; // 上限を超えて termOut の先頭から捨てた字数
  terminal?: boolean; // _meta.terminal_info を名乗ったコマンド（codex-acp）
  background?: boolean; // 始めたターンが終わっても動いていた（終わったら会話に知らせる）
  ts?: string; // 始まった時刻（伸びている途中の行に付ける）
  flushed?: boolean;
};

const TERM_OUT_MAX = 64 << 10; // 貯めておく出力の上限（超えたら末尾を残す）
const BG_TAIL_MAX = 4000; // 裏のコマンドの終わりの知らせに載せる出力の末尾
const BG_COMMAND_MAX = 500;
const finished = (st: { status?: string }) => st.status === "completed" || st.status === "failed";
const isMcpStartupError = (u: any) =>
  u?.sessionUpdate === "tool_call" &&
  u?.status === "failed" &&
  typeof u?.title === "string" &&
  /^mcp__.+__startup$/.test(u.title);
// 伸びている途中の行（書いている途中の文・動いている道具）を画面へ送る間合い（チャンクごとに送らず、まとめて送る）
const LIVE_MS = 300;
const LIVE_TEXT = "\0text"; // liveDirty の中で「書いている途中の文」を指す印
// 途中の結果は末尾を見せる（動いているコマンドは新しい出力ほど知りたい）
const tailText = (s: string, max: number) => (s.length <= max ? s : `…${s.slice(s.length - max + 1)}`);

function spawnToStream(
  cfg: AcpLaunchConfig,
  spec: LaunchSpec,
  host: RuntimeHost,
  procs: ReturnType<ProcessHost["group"]>,
  os: ProcessHost,
): { stream: Stream; close(): void } {
  const bins = spec.toolKits.map((k) => join(k.root, "bin"));
  let env = cfg.env;
  if (bins.length) {
    const key = Object.keys(env).find((k) => k.toLowerCase() === "path") ?? "PATH";
    env = { ...env, [key]: [...bins, env[key] ?? ""].filter(Boolean).join(delimiter) };
  }
  const child: ChildProcess = spawn(cfg.command, cfg.args, {
    cwd: spec.cwd,
    env,
    stdio: ["pipe", "pipe", "pipe"],
    detached: os.detached,
    windowsHide: true,
  });
  if (child.pid) {
    if (!procs.add(child.pid)) host.log(`${spec.agent} のプロセスをジョブに入れられなかった`);
    host.onSpawn(child.pid);
  }
  child.stderr?.on("data", (d) => {
    const t = String(d).trim();
    if (t) host.log(t.slice(0, 500));
  });

  const stdin = child.stdin!;
  const stdout = child.stdout!;

  const output = new WritableStream<Uint8Array>({
    write(chunk) {
      if (stdin.destroyed || !stdin.writable) return;
      return new Promise<void>((resolve, reject) => {
        stdin.write(chunk, (err) => (err ? reject(err) : resolve()));
      });
    },
    close() {
      if (!stdin.destroyed) stdin.end();
    },
    abort() {
      if (!stdin.destroyed) stdin.destroy();
    },
  });

  const input = new ReadableStream<Uint8Array>({
    start(controller) {
      stdout.on("data", (d: Buffer | Uint8Array | string) => {
        try {
          controller.enqueue(typeof d === "string" ? Buffer.from(d) : new Uint8Array(d));
        } catch {}
      });
      stdout.on("end", () => {
        try {
          controller.close();
        } catch {}
      });
      stdout.on("error", (err) => {
        try {
          controller.error(err);
        } catch {}
      });
      child.on("error", (err) => {
        try {
          controller.error(err);
        } catch {}
      });
    },
    cancel() {
      stdout.destroy();
    },
  });

  return {
    stream: ndJsonStream(output, input),
    close() {
      try {
        stdin.end();
      } catch {}
      try {
        child.kill();
      } catch {}
    },
  };
}

const SUBAGENT_TOOLS = new Set(["Agent", "Task"]);
const ACTIVE_STATES = new Set(["running", "requires_action", "pending", "unknown"]);

function stateKind(state: unknown): string {
  if (typeof state === "string") return state;
  return typeof (state as any)?.state === "string" ? (state as any).state : "";
}

// 子の tool_call を 1 つの呼び出しにつき 1 行にする（入力は更新のたびに届くので、あるものを採る）。
function childSteps(updates: any[]): string[] {
  const calls = new Map<string, { name: string; input?: unknown }>();
  for (const u of updates) {
    if (u.sessionUpdate !== "tool_call" && u.sessionUpdate !== "tool_call_update") continue;
    const id = String(u.toolCallId ?? "");
    const prev = calls.get(id);
    calls.set(id, { name: String(u.name ?? u._meta?.claudeCode?.toolName ?? prev?.name ?? u.title ?? "tool"), input: u.rawInput ?? u.args ?? prev?.input });
  }
  return [...calls.values()].map((c) => summarizeInput(c.name, c.input ?? ""));
}

function summarizeInput(name: string, input: any): string {
  if (!input || typeof input !== "object") return typeof input === "string" ? input : "";
  const pick = input.command ?? input.CommandLine ?? input.file_path ?? input.path ?? input.TargetFile ?? input.pattern ?? input.query ?? input.url ?? input.skill ?? input.description ?? input.summary ?? input.text ?? input.title;
  const s = typeof pick === "string" ? pick : JSON.stringify(input);
  return `${name.replace(/^mcp__(?:hisho|workspace)__/, "")}: ${s.replace(/\s+/g, " ").slice(0, 160)}`;
}

function formatInputText(input: any): string {
  if (!input || typeof input !== "object" || Array.isArray(input)) return input === undefined ? "" : JSON.stringify(input);
  return Object.entries(input)
    .map(([k, v]) => `${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`)
    .join("\n");
}

// 出力の前後の空行だけを落とす（先頭の行の字下げは残す）
const trimOut = (s: string) => s.replace(/^(?:[ \t]*\r?\n)+/, "").trimEnd();

function extractToolContent(content: unknown, rawOutput: unknown, termOut?: string): string {
  if (Array.isArray(content)) {
    const parts = content
      .map((item: any) => {
        if (item?.type === "content" && item.content) {
          if (item.content.type === "text") return String(item.content.text ?? "");
          if (item.content.type === "image") return "（画像）";
        }
        if (item?.type === "diff") return `${item.path ?? ""}\n--- 前\n${item.oldText ?? ""}\n+++ 後\n${item.newText ?? ""}`;
        if (item?.type === "terminal") return termOut ? trimOut(termOut) : `terminal: ${item.terminalId ?? ""}`;
        return "";
      })
      .filter(Boolean);
    if (parts.length) return parts.join("\n");
  }
  if (typeof rawOutput === "string") return rawOutput;
  if (rawOutput && typeof rawOutput === "object") {
    if (typeof (rawOutput as any).stdout === "string" || typeof (rawOutput as any).stderr === "string") {
      return [String((rawOutput as any).stdout ?? ""), String((rawOutput as any).stderr ?? "")].filter(Boolean).join("\n");
    }
    return JSON.stringify(rawOutput, null, 2);
  }
  return "";
}

function extractPathFromInput(input: any): string | undefined {
  const p = input?.file_path ?? input?.path ?? input?.TargetFile ?? input?.notebook_path;
  return typeof p === "string" ? p : undefined;
}

const NOTIFY_TURN_QUIET_MS = 1500; // 通知のターンが終わったとみなす、親宛ての更新の途切れ

// 断られた指定の知らせ。configOptions の選択肢は、まとまり（group）に入っていることもある
function refusedNotice(opt: { configId: string; value: string }, configOptions: any[]): string {
  const name = opt.configId === "model" ? "model" : "effort";
  const found = configOptions.find((c) => c?.id === opt.configId);
  const values = (found?.options ?? []).flatMap((o: any) => o.options ?? [o]).map((o: any) => o.value);
  return `定義の ${name}「${opt.value}」は使えない値なので既定で動いている${values.length ? `（使える値：${values.join("・")}）` : ""}`;
}

export class AcpSession implements RuntimeSession {
  private out: OutItem[] = [];
  private wake: (() => void) | null = null;
  private ended = false;
  private closed = false;
  private procs: ReturnType<ProcessHost["group"]>;
  private mcpHandle: McpHandle | null = null;
  private conn: ClientConnection | null = null;
  private stopTransport: (() => void) | null = null;
  private sessionId: string;
  private currentModel = "";
  private autoApprove: boolean;
  private pendingPrompts: QueuedPrompt[] = [];
  private runningPrompt = false;
  private wantCancel = false; // 走行中のターンに、ユーザーの書き込みが待っている（区切りが来たら cancel する）
  private cancelSent = false; // このターンには cancel を送った
  private cancelledByUs = false; // 前のターンを書き込みの割り込みで止めた（次のユーザーの書き込みに一文を添える）
  private stopRequested = false; // このターンの間に、画面の「中断」が押された
  private cancelTimer: ReturnType<typeof setTimeout> | null = null;
  private replaying = false;
  private ready = false;
  private connLost = false; // 接続（ACP の conn）が閉じた。prompt のエラーが切断によるものかを見分ける
  // 書いている途中の文。行の ID（textId）は実行体の messageId（textSrc）を使い、閉じたあと同じ messageId で続きが来たら新しい ID の行にする
  private textBuf = "";
  private textId = "";
  private textSrc = "";
  private textTs = "";
  private usedTextIds = new Set<string>();
  // 伸びている途中の行で、まだ画面へ送っていない変化（文は LIVE_TEXT、道具は toolCallId）。閉じた行は記録ファイルに 1 行で書く
  private liveDirty = new Set<string>();
  private liveTimer?: ReturnType<typeof setTimeout>;
  private toolCalls = new Map<string, ToolCallState>();
  // subagent_update で名乗った子のセッション ID。これ宛ての発言・ツール呼び出しは秘書の会話ファイルに書かない。
  private childSessions = new Set<string>();
  // 子宛ての更新を子のセッション ID ごとに保持する（Agent ツールの行への結び付けは後続で行う）。
  private childUpdates = new Map<string, any[]>();
  private childOfCall = new Map<string, string>(); // 子のセッション ID → 依頼（Agent ツール）の toolCallId
  private childTitles = new Map<string, string>();
  private childRunning = new Set<string>();
  private tasks: AcpTaskTracker;
  private latestCostAmount = 0;
  private reportedCostAmount = 0;
  private prevModelUsage: Record<string, { input: number; output: number; cacheRead: number; cacheWrite: number; reasoning: number }> = {};
  private launchCfg: AcpLaunchConfig | null = null;
  readonly events: AsyncIterable<RuntimeEvent>;

  constructor(
    private profile: AcpProfile,
    private spec: LaunchSpec,
    private host: RuntimeHost,
    private os: ProcessHost,
    mcp: McpEndpoint | undefined,
    private transportFactory?: AcpTransportFactory,
  ) {
    this.sessionId = spec.sessionId ?? randomUUID();
    this.autoApprove = spec.autoApprove !== false;
    this.procs = os.group(spec.agent);
    this.tasks = new AcpTaskTracker(profile.detectToolSubagent);

    if (mcp && spec.tools.length > 0) {
      this.mcpHandle = mcp.open({ agent: spec.agent, tools: spec.tools, instructions: spec.toolInstructions || undefined });
    }

    const self = this;
    this.events = {
      [Symbol.asyncIterator]() {
        return {
          async next(): Promise<IteratorResult<RuntimeEvent>> {
            for (;;) {
              const it = self.out.shift();
              if (it) {
                if ("m" in it) return { value: it.m, done: false };
                if ("err" in it) throw it.err;
                return { value: undefined, done: true };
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

    void this.boot();
  }

  private put(it: OutItem) {
    if (this.ended) return;
    this.out.push(it);
    if ("err" in it || "done" in it) this.ended = true;
    this.wake?.();
  }
  private emit(m: RuntimeEvent) {
    this.put({ m });
  }

  private transcriptFile() {
    return transcriptIn(this.spec.agentHome, this.sessionId);
  }

  // 会話の記録を 1 行足す。エージェントのフォルダがしまわれて移ったあとは書かない：appendEntry は親を作るので、
  // 書くとフォルダが agents/<名前>/transcripts/ から作り直され、session.json も続けて書かれてしまう（ターンの最後の返事が来るのは、send で返した後）。
  // 移った後の最後の 1 行は捨てる（しまった先の記録は、移す時点までのもの）
  private appendTranscript(entry: Parameters<typeof appendEntry>[1]) {
    if (!existsSync(this.spec.agentHome)) return;
    appendEntry(this.transcriptFile(), entry);
  }

  // 「中断」の知らせをまだ渡していない印。会話のプロセスを閉じて開き直しても残るよう、会話ファイルの隣に置く
  private stopMark() {
    return this.transcriptFile().replace(/\.jsonl$/, ".stopped");
  }

  private recordStop() {
    this.appendTranscript({ k: "n", id: randomUUID(), ts: new Date().toISOString(), text: "中断されました" });
    this.emit({ t: "transcript" });
    if (this.stopRequested && existsSync(this.spec.agentHome)) writeFileSync(this.stopMark(), "");
  }

  // 書いている途中の文を閉じて、記録に 1 行で書く（次の項目が始まった・messageId が変わった・ターンが終わったとき）
  private flushAssistant() {
    this.liveDirty.delete(LIVE_TEXT);
    const { textBuf: text, textId: id, textTs: ts } = this;
    this.textBuf = this.textId = this.textSrc = this.textTs = "";
    if (!text.trim()) return;
    this.appendTranscript({ k: "a", id: id || randomUUID(), ts: ts || new Date().toISOString(), text });
    this.emit({ t: "transcript" });
  }

  // 最初の 1 通はすぐ出し、続きは LIVE_MS ごとにまとめて出す（出力が細かく届いても送りすぎない）
  private markLive(key: string) {
    this.liveDirty.add(key);
    if (this.liveTimer) return;
    this.flushLive();
    const tick = () => {
      this.liveTimer = undefined;
      if (!this.liveDirty.size || this.closed) return;
      this.flushLive();
      this.liveTimer = setTimeout(tick, LIVE_MS);
    };
    this.liveTimer = setTimeout(tick, LIVE_MS);
  }

  // 伸びている途中の行を画面へ送る（記録ファイルには書かない。閉じたときに書く 1 行が、同じ ID でこれを置き換える）
  private flushLive() {
    const keys = [...this.liveDirty];
    this.liveDirty.clear();
    if (this.closed) return;
    for (const key of keys) {
      if (key === LIVE_TEXT) {
        if (this.textBuf.trim()) this.emit({ t: "live", entry: { k: "a", id: this.textId, ts: this.textTs, text: this.textBuf } });
        continue;
      }
      const st = this.toolCalls.get(key);
      if (st && !st.flushed) this.emit({ t: "live", entry: this.toolEntry(st, true) });
    }
  }

  // 道具の行。時刻は始まった時刻（途中の行と同じ位置に並ぶ。伝言・依頼は途中の行にしないので終わった時刻）。
  // live は伸びている途中：結果はコマンドの出力の末尾だけ（Claude は動いている間 content に道具の説明を入れるので使わない）
  private toolEntry(st: ToolCallState, live = false): Extract<TranscriptEntry, { k: "t" }> {
    const rawName = st.name || st.title || st.kind || "tool";
    const short = rawName.replace(/^mcp__(?:hisho|workspace)__/, "");
    const inputObj = st.rawInput;
    const isSend = short === "send" && inputObj && typeof inputObj.to === "string";
    const result = live ? tailText(trimOut(st.termOut ?? ""), LIMIT.tool) : st.content || st.rawOutput || st.termOut ? extractToolContent(st.content, st.rawOutput, st.termOut) || trimOut(st.termOut ?? "") : "";
    return {
      k: "t",
      id: st.id,
      ts: st.ts && this.isLiveTool(st) ? st.ts : new Date().toISOString(),
      tool: rawName,
      summary: summarizeInput(rawName, inputObj ?? st.title ?? ""),
      ...(isSend ? { peerTo: String(inputObj!.to), peerMsg: String(inputObj!.message ?? "") } : {}),
      ...(inputObj ? { input: formatInputText(inputObj) } : {}),
      ...(result ? { result } : {}),
      ...(st.status === "failed" ? { error: true } : {}),
      ...(extractPathFromInput(inputObj) ? { path: extractPathFromInput(inputObj) } : {}),
    };
  }

  // 依頼の行（サブエージェント）とエージェントへの伝言は、終わったときに 1 行で出す（途中の行にしない）
  private isLiveTool(st: ToolCallState): boolean {
    const short = (st.name || st.title || st.kind || "tool").replace(/^mcp__(?:hisho|workspace)__/, "");
    return !SUBAGENT_TOOLS.has(short) && short !== "send";
  }

  private flushToolCall(st: ToolCallState) {
    if (st.flushed) return;
    st.flushed = true;
    this.liveDirty.delete(st.id);
    this.flushAssistant();
    const short = (st.name || st.title || st.kind || "tool").replace(/^mcp__(?:hisho|workspace)__/, "");
    const inputObj = st.rawInput;
    if (SUBAGENT_TOOLS.has(short) && inputObj) return this.flushSubagentRequest(st, inputObj);
    this.appendTranscript(this.toolEntry(st));
    if (!st.background) st.termOut = undefined; // 書いたら貯めた出力は要らない（道具の控えは 500 件まで残る）。裏で動くものは終わりの知らせに使う
    this.emit({ t: "transcript" });
  }

  // サブエージェントへの依頼は 1 行（依頼 → 返った結果）にし、子の手順はその行を開いたときの中身に畳む。
  // 画面に Agent の名は出さない。
  private flushSubagentRequest(st: ToolCallState, input: Record<string, unknown>) {
    const ask = String(input.description ?? input.subagent_type ?? "").replace(/\s+/g, " ").trim();
    const prompt = typeof input.prompt === "string" ? input.prompt : "";
    const result = extractToolContent(st.content, st.rawOutput);
    const children = [...this.childOfCall.entries()].filter(([, call]) => call === st.id).map(([child]) => child);
    const steps = children.flatMap((child) => childSteps(this.childUpdates.get(child) ?? []));
    // 依頼の行を書いたあとで終わる子（裏で動く子）の手順は行に載らない。終わった時点の通知行が知らせる。
    for (const child of children) if (!this.childRunning.has(child)) this.forgetChild(child);
    const head = result.replace(/\s+/g, " ").trim().slice(0, 80);
    this.appendTranscript({
      k: "t",
      id: st.id,
      ts: new Date().toISOString(),
      tool: "サブエージェント",
      summary: `サブエージェントへの依頼：${ask.slice(0, 80)}${head ? ` → ${head}` : ""}`,
      input: [ask, prompt].filter(Boolean).join("\n\n"),
      result: [result, steps.length ? `子の手順：\n${steps.map((s) => `・${s}`).join("\n")}` : ""].filter(Boolean).join("\n\n"),
      ...(st.status === "failed" ? { error: true } : {}),
    });
    this.emit({ t: "transcript" });
  }

  private forgetChild(child: string) {
    this.childOfCall.delete(child);
    this.childUpdates.delete(child);
    this.childTitles.delete(child);
    this.childRunning.delete(child);
  }

  // 子が終わったとき、依頼の行がすでに返っている（裏で動いていた）子だけ、履歴に終了を知らせる行を足す。
  // 依頼の行がまだ返っていない子は、その行が結果と手順を持つので、ここでは何も書かない。
  private onChildEnd(child: string, update: any) {
    this.childRunning.delete(child);
    const call = this.childOfCall.get(child);
    if (!call || !this.toolCalls.get(call)?.flushed) return;
    const title = this.childTitles.get(child) ?? "";
    const failed = /fail|error|cancel|abort/i.test(JSON.stringify(update.state ?? update.outcome ?? ""));
    this.appendTranscript({
      k: "n",
      id: randomUUID(),
      ts: new Date().toISOString(),
      text: `サブエージェント${title ? `「${title}」` : ""}が終わった（${failed ? "失敗" : "成功"}）`,
      tone: failed ? "err" : "ok",
    });
    this.emit({ t: "transcript" });
    this.forgetChild(child);
  }

  // 通知で始まるターン（子の完了など。hisho の session/prompt を通らない）は、始まりと終わりの知らせが来ない。
  // 始まりは usage_update の origin、終わりは親宛ての更新が途切れたこと。
  private notifyTurn = false;
  private notifyTimer?: ReturnType<typeof setTimeout>;
  private noteNotifyTurn(update: any, sessionId?: string) {
    if (this.runningPrompt || this.closed || (sessionId && sessionId !== this.sessionId)) return;
    if (!this.notifyTurn) {
      if (update.sessionUpdate !== "usage_update" || update._meta?.["_claude/origin"]?.kind !== "task-notification") return;
      this.notifyTurn = true;
      this.emit({ t: "state", busy: true });
    }
    clearTimeout(this.notifyTimer);
    this.notifyTimer = setTimeout(() => this.endNotifyTurn(true), NOTIFY_TURN_QUIET_MS);
  }
  private endNotifyTurn(emitEnd: boolean) {
    clearTimeout(this.notifyTimer);
    if (!this.notifyTurn) return;
    this.notifyTurn = false;
    this.flushAssistant(); // 知らせで始まったターンの文も、ここで閉じる（次の依頼の行より前に書く）
    if (this.closed || !emitEnd) return; // 続けて hisho のターンが始まるときは、busy を落とさない
    this.emit({ t: "turnEnd", ok: true, ids: [] });
    this.emit({ t: "state", busy: false });
  }

  // ターンの終わりの道具の後始末。まだ動いているターミナルのコマンドは裏に回ったものとして覚え、裏の処理に数える
  // （数えないと、手すきの会話は閉じられ、コマンドも終わりの知らせも失われる）。人が中断したターンのコマンドは覚えない。
  private endTurnTools(dropTasks: boolean) {
    const emitTasks = (list: ReturnType<AcpTaskTracker["endTurn"]>) => list && this.emit({ t: "tasks", list });
    emitTasks(dropTasks ? this.tasks.clearAll() : this.tasks.endTurn());
    for (const st of this.toolCalls.values()) {
      if (st.terminal && !finished(st) && !this.closed && !this.connLost) {
        if (!this.stopRequested) st.background = true;
        if (st.background) emitTasks(this.tasks.startCommand(st.id, st.title ?? st.name));
      }
      if (!st.flushed) this.flushToolCall(st); // 途中の行を出した道具も、閉じた 1 行にする
    }
  }

  // Codex は裏のコマンドが終わっても自分でターンを始めないので、こちらから依頼を 1 通送る。
  // 終了コードが無いのは codex-acp が打ち切った後始末なので、知らせない。
  private onBackgroundExit(st: ToolCallState, code: unknown) {
    st.background = false;
    const list = this.tasks.endCommand(st.id);
    if (list) this.emit({ t: "tasks", list });
    const out = trimOut(st.termOut ?? "");
    let tail = out.slice(-BG_TAIL_MAX);
    if ((tail.charCodeAt(0) & 0xfc00) === 0xdc00) tail = tail.slice(1); // サロゲートの片割れから始めない
    const omitted = (st.termDropped ?? 0) + out.length - tail.length;
    st.termOut = undefined;
    if (typeof code !== "number" || this.closed || this.ended) return;
    const command = String(st.rawInput?.command ?? st.title ?? st.name);
    const head = `裏で動かしていたコマンドが終わった（終了コード: ${code}）。結果を読んで、続きを進める。\nコマンド: ${limitText(command, BG_COMMAND_MAX)}`;
    const body = tail ? `出力の末尾${omitted ? `（先頭の ${omitted} 字を略）` : ""}:\n${tail}` : "出力はない。";
    this.send({ id: randomUUID(), text: serverNote(`${head}\n${body}`), fromHuman: false });
  }

  private onSessionUpdate(update: any, sessionId?: string) {
    // codex-acp は session/resume で beginSessionSetup を省くため、MCP 起動失敗の tool_call が replaying 中に届きうる
    if (!update || typeof update !== "object" || (this.replaying && !isMcpStartupError(update))) return;
    this.noteNotifyTurn(update, sessionId);
    const taskList = this.tasks.feed(update);
    if (taskList) this.emit({ t: "tasks", list: taskList });

    if (update.sessionUpdate === "subagent_update" && typeof update.sessionId === "string" && update.sessionId) {
      const child = update.sessionId as string;
      if (!this.childSessions.has(child)) {
        // 子と依頼（Agent ツール）の結び付けは、子が名乗った時点でまだ返っていない依頼のうち一番新しいもの。
        // 実機の記録で子が親の呼び出し ID を名乗ると分かれば、それを優先する。
        const open = [...this.toolCalls.values()].filter((c) => SUBAGENT_TOOLS.has(c.name) && !c.flushed).pop();
        const call = typeof update.toolCallId === "string" ? update.toolCallId : open?.id;
        if (call) this.childOfCall.set(child, call);
      }
      this.childSessions.add(child);
      if (typeof update.title === "string" && update.title) this.childTitles.set(child, update.title);
      const st = stateKind(update.state);
      if (st && !ACTIVE_STATES.has(st)) this.onChildEnd(child, update);
      else this.childRunning.add(child);
    }
    if (
      sessionId &&
      sessionId !== this.sessionId &&
      this.childSessions.has(sessionId) &&
      (update.sessionUpdate === "tool_call" || update.sessionUpdate === "tool_call_update" || update.sessionUpdate === "agent_message_chunk")
    ) {
      const list = this.childUpdates.get(sessionId) ?? [];
      list.push(update);
      if (list.length > 500) list.shift();
      this.childUpdates.set(sessionId, list);
      return;
    }

    switch (update.sessionUpdate) {
      case "agent_message_chunk": {
        if (update.content?.type === "text" && typeof update.content.text === "string") {
          // 同じ messageId の文は 1 行に足していく。別の文（messageId が変わった）が始まったら、前の文を閉じる
          const mid = typeof update.messageId === "string" && update.messageId ? update.messageId : "";
          if (mid && this.textId && mid !== this.textSrc) this.flushAssistant();
          if (!this.textId) {
            this.textSrc = mid;
            this.textId = mid && !this.usedTextIds.has(mid) ? mid : randomUUID();
            this.textTs = new Date().toISOString();
            for (const u of [mid, this.textId]) if (u) this.usedTextIds.add(u);
            while (this.usedTextIds.size > 500) this.usedTextIds.delete(this.usedTextIds.values().next().value!);
          }
          this.textBuf += update.content.text;
          this.markLive(LIVE_TEXT);
        }
        break;
      }
      case "tool_call":
      case "tool_call_update": {
        const id = String(update.toolCallId ?? "");
        if (!id) break;
        const known = this.toolCalls.get(id);
        if (!known) this.flushAssistant(); // 道具が始まったら、それまでの文を閉じる
        const prev = known ?? { id, name: "", ts: new Date().toISOString() };
        const delta = update._meta?.terminal_output_delta?.data;
        const grown = typeof delta === "string" && (!prev.flushed || prev.background) ? (prev.termOut ?? "") + delta : undefined;
        const termOut = grown?.slice(-TERM_OUT_MAX) ?? prev.termOut;
        const termDropped = (prev.termDropped ?? 0) + Math.max(0, (grown?.length ?? 0) - TERM_OUT_MAX);
        const claudeName = update._meta?.claudeCode?.toolName;
        const next: ToolCallState = {
          ...prev,
          name: String(update.name ?? claudeName ?? prev.name ?? update.title ?? update.kind ?? "tool"),
          rawInput: update.rawInput ?? update.args ?? prev.rawInput,
          title: update.title ?? prev.title,
          kind: update.kind ?? prev.kind,
          status: update.status ?? prev.status,
          content: update.content ?? prev.content,
          rawOutput: update.rawOutput ?? prev.rawOutput,
          ...(termOut !== undefined ? { termOut } : {}),
          ...(termDropped ? { termDropped } : {}),
          ...(update._meta?.terminal_info ? { terminal: true } : {}),
        };
        this.toolCalls.set(id, next);
        if (this.toolCalls.size > 500) this.toolCalls.delete(this.toolCalls.keys().next().value!);
        const exit = update._meta?.terminal_exit;
        if (next.background && exit && finished(next)) this.onBackgroundExit(next, exit.exit_code);
        if (finished(next)) this.flushToolCall(next);
        else if (!next.flushed && this.isLiveTool(next)) this.markLive(id); // 呼んだ時点で行を出し、出力が来るたびに伸ばす
        this.maybeCancel();
        break;
      }
      case "config_option_update": {
        const opts = Array.isArray(update.configOptions) ? update.configOptions : [];
        const modelOpt = opts.find((c: any) => c?.category === "model" && typeof c.currentValue === "string");
        if (modelOpt && modelOpt.currentValue !== this.currentModel) {
          this.currentModel = modelOpt.currentValue;
          this.emit({ t: "model", model: this.currentModel });
        }
        break;
      }
      case "session_info_update": {
        const m = update?._meta?.antigravity?.model;
        if (typeof m === "string" && m && m !== this.currentModel) {
          this.currentModel = m;
          this.emit({ t: "model", model: m });
        }
        break;
      }
      case "usage_update": {
        const amt = update?.cost?.amount;
        if (typeof amt === "number" && Number.isFinite(amt)) {
          this.latestCostAmount = amt;
        }
        const m = update?._meta?.["_claude/model"] ?? update?._meta?.antigravity?.model;
        if (typeof m === "string" && m && m !== this.currentModel) {
          this.currentModel = m;
          this.emit({ t: "model", model: m });
        }
        break;
      }
    }
  }

  private async boot() {
    try {
      const mcpServers = [
        ...(this.mcpHandle ? [this.mcpHandle.server] : []),
        ...(this.profile.agentMcp ? agentMcpServers(this.spec.agentHome, (m) => this.host.log(`[${this.profile.id}] ${m}`)) : []),
      ];
      const cfg = this.profile.launch(this.spec, mcpServers);
      this.launchCfg = cfg;
      const transport = this.transportFactory ? this.transportFactory(cfg, this.spec, this.host, this.procs) : spawnToStream(cfg, this.spec, this.host, this.procs, this.os);
      this.stopTransport = transport.close;
      if (this.closed) {
        transport.close();
        this.put({ done: true });
        return;
      }

      const guard = this.profile.guardWrite?.(this.spec);
      const app = new ClientApp({ name: "hisho-acp-client" })
        .onRequest("session/request_permission", async (ctx) => {
          return await handleAcpPermission(ctx.params, ctx.signal, {
            autoApprove: this.autoApprove,
            host: this.host,
            guardWrite: guard,
          });
        })
        .onNotification("session/update", (ctx) => {
          this.onSessionUpdate(ctx.params.update, ctx.params.sessionId);
        });

      const conn = app.connect(transport.stream as any);
      this.conn = conn;
      conn.closed.then(() => {
        this.connLost = true;
        if (!this.closed) this.put({ done: true });
      });

      await conn.agent.request("initialize", INITIALIZE_PARAMS);

      let sessRes: any;
      if (this.spec.resume && cfg.resumeSessionParams) {
        try {
          this.replaying = true;
          sessRes = await conn.agent.request("session/resume" as any, cfg.resumeSessionParams);
        } catch {
          this.replaying = false;
          this.host.log(`[${this.profile.id}] session/resume できなかったため新規会話で開始`);
          sessRes = await conn.agent.request("session/new", cfg.newSessionParams as any);
        } finally {
          this.replaying = false;
        }
      } else {
        sessRes = await conn.agent.request("session/new", cfg.newSessionParams as any);
      }

      if (typeof sessRes?.sessionId === "string" && sessRes.sessionId) {
        this.sessionId = sessRes.sessionId;
      }

      const modelFromRes =
        (typeof sessRes?.models?.currentModelId === "string" && sessRes.models.currentModelId) ||
        (Array.isArray(sessRes?.configOptions) ? sessRes.configOptions.find((c: any) => c?.category === "model")?.currentValue : "") ||
        this.spec.model ||
        "";
      this.currentModel = String(modelFromRes);

      if (cfg.initialMode) {
        await this.applyMode(cfg.initialMode).catch(() => {});
      }
      // 定義の model・effort が使えるかは、実行体の断りで決める（使える値はモデルや版で変わるので、こちらの固定の一覧では分からない）
      let configOptions: any[] = sessRes?.configOptions ?? [];
      const refused: string[] = [];
      for (const opt of cfg.initialConfigOptions ?? []) {
        try {
          const res: any = await conn.agent.request("session/set_config_option", { sessionId: this.sessionId, configId: opt.configId, value: opt.value });
          configOptions = res?.configOptions ?? configOptions; // モデルを変えると、使える effort の一覧も変わる
        } catch (e) {
          // 断られても会話は始める（既定の値で動く）。黙ると、定義が効いていないことに誰も気づけない
          this.host.log(`[${this.profile.id}] ${opt.configId} = ${opt.value} を指定できなかった: ${String(e).slice(0, 200)}`);
          if (opt.configId !== "mode") refused.push(refusedNotice(opt, configOptions));
        }
      }

      this.ready = true;
      this.emit({ t: "connected", sessionId: this.sessionId, ...(this.currentModel ? { model: this.currentModel } : {}) });
      // connected のあとに出す（会話 ID が変わる接続では、核が connected で画面の会話を読み直すため）
      for (const text of refused) this.emit({ t: "notice", text });
      void this.drainPrompts();
    } catch (err) {
      if (!this.closed) this.put({ err });
    }
  }

  private async applyMode(modeId: string) {
    if (!this.conn) return;
    try {
      await this.conn.agent.request("session/set_config_option", { sessionId: this.sessionId, configId: "mode", value: modeId });
    } catch {
      await this.conn.agent.request("session/set_mode", { sessionId: this.sessionId, modeId });
    }
  }

  send(m: { id: string; text: string; fromHuman: boolean }) {
    if (this.closed || this.ended) throw new Error(`${this.profile.label} の会話が閉じている`);
    this.pendingPrompts.push(m);
    if (this.ready && !this.runningPrompt) void this.drainPrompts();
    else if (m.fromHuman && this.runningPrompt) {
      this.wantCancel = true;
      this.maybeCancel();
    }
  }

  // ユーザーの書き込みが待っているとき、区切りが来ていれば走行中のターンを cancel する。
  // 待つ必要のある道具（interruptHold）が走っている間は待ち、道具の状態が変わるたびに呼び直す。execute だけは上限で打ち切る
  private maybeCancel() {
    if (!this.wantCancel || this.cancelSent || !this.runningPrompt) return;
    // chat_post の断り（takeUnseenChat）が書き込みを待ち行列から取り下げたら、割り込みは要らない
    if (!this.pendingPrompts.some((p) => p.fromHuman)) return this.clearCancelWant();
    const holds = [...this.toolCalls.values()].filter((st) => st.status !== "completed" && st.status !== "failed" && !st.flushed).map(interruptHold);
    if (holds.includes("wait")) return;
    if (holds.includes("execute")) {
      this.cancelTimer ??= setTimeout(() => ((this.cancelTimer = null), this.fireCancel()), interruptExecuteMs());
      return;
    }
    this.fireCancel();
  }

  private fireCancel() {
    if (!this.wantCancel || this.cancelSent || !this.runningPrompt || !this.pendingPrompts.some((p) => p.fromHuman)) return;
    this.cancelSent = true;
    this.cancelledByUs = true;
    this.clearCancelWant();
    void this.sendCancel();
  }

  private clearCancelWant() {
    this.wantCancel = false;
    if (this.cancelTimer) clearTimeout(this.cancelTimer);
    this.cancelTimer = null;
  }

  withdraw(id: string) {
    const at = this.pendingPrompts.findIndex((m) => m.id === id);
    if (at >= 0) this.pendingPrompts.splice(at, 1);
  }

  private async drainPrompts() {
    if (this.runningPrompt || !this.ready || !this.conn || this.closed) return;
    this.runningPrompt = true;
    try {
      while (this.pendingPrompts.length && !this.closed && this.conn) {
        const m = this.pendingPrompts.shift()!;
        // 止めたあとのプロンプトには、一文を添えて渡す（会話の記録は書き込みのまま）。
        // 画面の「中断」は次のプロンプトが何であっても添え、書き込みの割り込みは最初のユーザーの書き込みに添える
        const stopped = !SLASH_COMMAND.test(m.text) && existsSync(this.stopMark());
        const note = stopped ? STOP_NOTE : m.fromHuman && this.cancelledByUs ? INTERRUPT_NOTE : "";
        if (note) this.cancelledByUs = false;
        this.stopRequested = false;
        this.cancelSent = false;
        this.clearCancelWant();
        this.wantCancel = this.pendingPrompts.some((p) => p.fromHuman); // 先頭が人の書き込みでなく、後ろに待っているときは、このターンも区切りで止める
        this.appendTranscript({ k: "u", id: randomUUID(), ts: new Date().toISOString(), text: m.text, dId: m.id });
        this.emit({ t: "taken", ids: [m.id] });
        this.emit({ t: "transcript" });
        this.endNotifyTurn(false);
        this.emit({ t: "state", busy: true });

        try {
          const res: any = await this.conn.agent.request("session/prompt", {
            sessionId: this.sessionId,
            prompt: [{ type: "text", text: note ? `${note}\n\n${m.text}` : m.text }],
          });
          this.flushAssistant();
          const cancelled = res?.stopReason === "cancelled";
          this.endTurnTools(cancelled);
          // 返事が来たなら一文は届いている。エラーのときは届いたか分からないので、印を残す
          if (stopped) rmSync(this.stopMark(), { force: true });
          if (!cancelled) this.cancelledByUs = false;
          if (cancelled) this.recordStop();
          const usage = this.extractTurnUsage(res);
          const clears = !cancelled && this.launchCfg?.accountScopes ? [...this.launchCfg.accountScopes, ...(this.currentModel && this.launchCfg.modelScopes ? this.launchCfg.modelScopes(this.currentModel) : [])] : undefined;
          this.emit({
            t: "turnEnd",
            ok: !cancelled,
            ...(cancelled ? { interrupted: true } : {}),
            ...(usage ? { usage } : {}),
            ids: [m.id],
            ...(clears ? { clears } : {}),
            ...(this.launchCfg?.backText ? { backText: this.launchCfg.backText } : {}),
          });
        } catch (err) {
          this.flushAssistant();
          // 切断のときだけ裏の子を消す。応答のエラー（上限など）では子は走ったままなので、正常終了と同じく残す
          this.endTurnTools(this.closed || this.connLost);
          const parsed = parseAcpTurnError(err, this.profile.label);
          // 取り消しをエラーで返す CLI もある。こちらが cancel を送っていない打ち切りは、中断と数えない
          if (parsed.interrupted && (this.stopRequested || this.cancelSent)) this.recordStop();
          this.emit({
            t: "turnEnd",
            ok: false,
            interrupted: parsed.interrupted,
            message: parsed.message,
            ids: [m.id],
            ...(parsed.cause ? { cause: parsed.cause } : {}),
          });
        }
      }
    } finally {
      this.runningPrompt = false;
      this.clearCancelWant();
      if (!this.closed) this.emit({ t: "state", busy: false });
    }
  }

  private extractTurnUsage(res: any): TurnUsage | undefined {
    const rawByModel: Record<string, { input: number; output: number; cacheRead: number; cacheWrite: number; reasoning: number }> = {};
    const quotaModels = res?._meta?.quota?.model_usage;
    if (Array.isArray(quotaModels) && quotaModels.length) {
      for (const entry of quotaModels) {
        const model = String(entry?.model ?? (this.currentModel || "unknown"));
        const tc = entry?.token_count ?? {};
        rawByModel[model] = {
          input: Number(tc.inputTokens ?? 0) || 0,
          output: Number(tc.outputTokens ?? 0) || 0,
          cacheRead: Number(tc.cachedInputTokens ?? 0) || 0,
          cacheWrite: Number(tc.cachedWriteTokens ?? 0) || 0,
          reasoning: Number(tc.reasoningOutputTokens ?? 0) || 0,
        };
      }
    } else if (res?.usage && typeof res.usage === "object") {
      const u = res.usage;
      const model = this.currentModel || this.spec.model || this.profile.id;
      rawByModel[model] = {
        input: Number(u.inputTokens ?? 0) || 0,
        output: Number(u.outputTokens ?? 0) || 0,
        cacheRead: Number(u.cachedReadTokens ?? 0) || 0,
        cacheWrite: Number(u.cachedWriteTokens ?? 0) || 0,
        reasoning: Number(u.thoughtTokens ?? 0) || 0,
      };
    }

    const byModel: TurnUsage["byModel"] = {};
    const isCum = !!this.launchCfg?.cumulativeUsage;
    for (const [model, cur] of Object.entries(rawByModel)) {
      const prev = isCum ? this.prevModelUsage[model] : undefined;
      if (isCum) this.prevModelUsage[model] = cur;
      const rewound = prev && (cur.input < prev.input || cur.output < prev.output || cur.cacheRead < prev.cacheRead || cur.cacheWrite < prev.cacheWrite);
      const d = !prev || rewound
        ? cur
        : {
            input: cur.input - prev.input,
            output: cur.output - prev.output,
            cacheRead: cur.cacheRead - prev.cacheRead,
            cacheWrite: cur.cacheWrite - prev.cacheWrite,
            reasoning: Math.max(0, cur.reasoning - prev.reasoning),
          };
      if (d.input || d.output || d.cacheRead || d.cacheWrite) {
        byModel[model] = {
          input: d.input,
          output: d.output,
          cacheRead: d.cacheRead,
          cacheWrite: d.cacheWrite,
          ...(d.reasoning ? { reasoning: d.reasoning } : {}),
        };
      }
    }

    // cost（claude-agent-acp は total_cost_usd をプロセス内累計で送る）
    if (this.latestCostAmount > 0 && Object.keys(byModel).length) {
      const deltaCost = isCum
        ? (this.latestCostAmount < this.reportedCostAmount ? this.latestCostAmount : this.latestCostAmount - this.reportedCostAmount)
        : this.latestCostAmount;
      this.reportedCostAmount = this.latestCostAmount;
      if (!isCum) this.latestCostAmount = 0;
      if (deltaCost > 0) {
        const firstKey = Object.keys(byModel)[0];
        byModel[firstKey].cost = deltaCost;
      }
    }

    return Object.keys(byModel).length ? { cumulative: false, byModel } : undefined;
  }

  // 取り消すのは動いているターンだけ。待ち行列は捨てない（捨てると、ターン中に打った書き込みが知らせなく失われる）
  async interrupt() {
    if (this.runningPrompt) {
      this.stopRequested = true;
      this.cancelledByUs = false; // 人が止めたので、書き込みの割り込みの一文は添えない
    }
    await this.sendCancel();
  }

  private async sendCancel() {
    if (!this.conn || this.closed) return;
    await this.conn.agent.notify("session/cancel", { sessionId: this.sessionId }).catch(() => {});
  }

  async compact() {
    this.send({ id: randomUUID(), text: "/compact", fromHuman: false });
  }

  async setModel(m?: string) {
    if (!this.conn || !m) return;
    try {
      await this.conn.agent.request("session/set_config_option", { sessionId: this.sessionId, configId: "model", value: m });
    } catch {
      await this.conn.agent.request("session/set_model" as any, { sessionId: this.sessionId, modelId: m });
    }
    this.currentModel = m;
    this.emit({ t: "model", model: m });
  }

  async setEffort(e?: string) {
    if (!this.conn || !e) return;
    await this.conn.agent.request("session/set_config_option", { sessionId: this.sessionId, configId: this.profile.effortConfigId, value: e });
  }

  async setAutoApprove(on: boolean) {
    this.autoApprove = on;
    const m = this.profile.modeFor?.(this.spec, on);
    if (!m || !this.conn || !this.ready) return;
    if (m.configId && m.value) {
      await this.conn.agent.request("session/set_config_option", { sessionId: this.sessionId, configId: m.configId, value: m.value }).catch(() => {});
    } else if (m.mode) {
      await this.applyMode(m.mode).catch(() => {});
    }
  }

  // 動いている会話の接続で quota/status を聞く（会話がまだ立っていない・閉じたあとは使えない）
  get canAskQuota() {
    return !!this.conn && this.ready && !this.closed && !this.connLost;
  }
  async askQuota(): Promise<{ windows: UsageWindow[]; unavailable?: string }> {
    try {
      return windowsFromQuotaStatus(await this.conn!.agent.request("quota/status" as any, {}));
    } catch (e: any) {
      return { windows: [], unavailable: String(e?.message ?? "利用枠を取れなかった").slice(0, 120) };
    }
  }
  get isClosed() {
    return this.closed;
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    clearTimeout(this.notifyTimer);
    clearTimeout(this.liveTimer);
    try {
      if (this.conn && this.ready) void this.conn.agent.request("session/close" as any, { sessionId: this.sessionId }).catch(() => {});
    } catch {}
    try {
      this.conn?.close();
    } catch {}
    try {
      this.stopTransport?.();
    } catch {}
    this.procs.kill();
    try {
      this.mcpHandle?.close();
    } catch {}
    this.mcpHandle = null;
    this.put({ done: true });
  }
}

export type AcpDriverDeps = {
  quotaDir: string; // 利用枠を会話なしで聞く一時接続の作業場所（エージェントの作業場所とは別。会話ファイルが出来ても、エージェントの会話一覧には混ざらない）
  homes: () => string[];
  os: ProcessHost;
  mcp?: McpEndpoint;
  transport?: AcpTransportFactory;
  transcriptOps?: Pick<RuntimeDriver, "hasConversation" | "confirmDelivered" | "readMarks" | "readTranscript" | "readMore" | "release">;
};

const QUOTA_TIMEOUT_MS = 30_000;

// 会話なしで利用枠を聞く一時接続（initialize → quota/status。quotaNeedsNewSession の実行体は、間に session/new を挟み、最後に session/close）。
// session/new は会話ファイルを残しうるので、cwd は専用の quotaDir に閉じ込める。
// プロセスは quota:<実行体> の group に入れ、終わり・時間切れで止める。サーバーが落ちて残ったものは、起動時に同じ group を止める（boot/wire.ts）
async function quotaByTempConnection(profile: AcpProfile, deps: AcpDriverDeps): Promise<{ windows: UsageWindow[]; unavailable?: string }> {
  const procs = deps.os.group(`quota:${profile.id}`);
  const cwd = deps.quotaDir;
  const spec: LaunchSpec = {
    agent: `quota:${profile.id}`,
    resume: false,
    title: "quota",
    cwd,
    instructions: "",
    tools: [],
    toolInstructions: "",
    toolKits: [],
    agentHome: cwd,
    hishoHome: cwd,
  };
  const host: RuntimeHost = { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} };
  let transport: { stream: Stream | AgentApp; close(): void } | undefined;
  let conn: ClientConnection | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    mkdirSync(cwd, { recursive: true });
    const cfg = profile.launch(spec, []);
    transport = deps.transport ? deps.transport(cfg, spec, host, procs) : spawnToStream(cfg, spec, host, procs, deps.os);
    const c = (conn = new ClientApp({ name: "hisho-acp-client" }).connect(transport.stream as any));
    const ask = (async () => {
      await c.agent.request("initialize", INITIALIZE_PARAMS);
      if (!profile.quotaNeedsNewSession) return windowsFromQuotaStatus(await c.agent.request("quota/status" as any, {}));
      const sess: any = await c.agent.request("session/new", cfg.newSessionParams as any);
      try {
        return windowsFromQuotaStatus(await c.agent.request("quota/status" as any, {}));
      } finally {
        await c.agent.request("session/close" as any, { sessionId: sess?.sessionId }).catch(() => {});
      }
    })();
    ask.catch(() => {}); // 時間切れで先に抜けたあとの失敗は、誰も待たない
    const timeout = new Promise<never>((_, reject) => (timer = setTimeout(() => reject(new Error("利用枠を取れなかった（応答がない）")), QUOTA_TIMEOUT_MS)));
    return await Promise.race([ask, timeout]);
  } catch (e: any) {
    return { windows: [], unavailable: String(e?.message ?? "利用枠を取れなかった").slice(0, 120) };
  } finally {
    clearTimeout(timer);
    try {
      conn?.close();
    } catch {}
    try {
      transport?.close();
    } catch {}
    procs.kill();
  }
}

export function acpDriver(profile: AcpProfile, deps: AcpDriverDeps): RuntimeDriver {
  // 共通トランスクリプトストア（core/transcript.ts）を使う
  const tx = deps.transcriptOps ?? createTranscriptOps(deps.homes);
  // 動いている会話。利用枠は、その接続があれば使い回し、無ければ一時接続で聞く（呼ぶ側には 1 つの口に見える）
  const sessions = new Set<AcpSession>();
  const liveSession = () => {
    for (const x of sessions) if (x.isClosed) sessions.delete(x);
    return [...sessions].find((x) => x.canAskQuota);
  };
  const usage: RuntimeDriver["usage"] = async () => {
    if (profile.readQuota) return profile.readQuota();
    const live = liveSession();
    if (live) return live.askQuota();
    return quotaByTempConnection(profile, deps);
  };
  return {
    id: profile.id,
    label: profile.label,
    capabilities: profile.capabilities,
    preflight: () => profile.preflight(),
    modelLabel: (m) => profile.modelLabel(m),
    effortLabel: (e) => profile.effortLabel(e),
    checkDef: (a) => profile.checkDef(a),
    hasConversation: tx.hasConversation,
    confirmDelivered: tx.confirmDelivered,
    readMarks: tx.readMarks,
    readTranscript: tx.readTranscript,
    readMore: tx.readMore,
    release: tx.release,
    ...(profile.readQuota || profile.capabilities.usage.tokens ? { usage } : {}),
    start(spec, host) {
      const x = new AcpSession(profile, spec, host, deps.os, deps.mcp, deps.transport);
      sessions.add(x);
      return x;
    },
    reap: (saved) => profile.reap(saved, deps.os),
  };
}

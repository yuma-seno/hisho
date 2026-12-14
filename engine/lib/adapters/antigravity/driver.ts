// Antigravity CLI（agy）で会話を動かす実行体（RuntimeDriver）。
// 1 会話 1 プロセスで agy を起こし、stdin に user イベントを書く。stdout の stream-json を核の出来事に訳す。
// 会話の写しは hisho 自前の JSONL（transcript.ts）に残し、次は --conversation で続きから開く。
// hisho の道具は、このプロセスの中ではなく、agy が stdio で起こす橋（lib/mcp/bridge.ts）から localhost の端点（lib/mcp/endpoint.ts）に届く
// （渡し方は MCP ブリッジ。プラグイン（LaunchSpec.toolKits の根）は agy に渡す口が無いので渡さない。どれがどの実行体かは app/tool-kits.ts の toolRouteOf）。
// 会話ごとのトークンで結び付けるので、agy や橋が名乗る名前では道具を選べない
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { StringDecoder } from "node:string_decoder";
import { fileURLToPath } from "node:url";
import type { LaunchSpec, ProcessHost, RuntimeDriver, RuntimeEvent, RuntimeHost, RuntimeSession, TurnUsage } from "../../core/ports.ts";
import type { BridgeHandle, McpBridge } from "../../mcp/endpoint.ts";
import { findAgy, type AgyResult } from "./agy-path.ts";
import { EFFORTS, MODEL_RE, type AntigravityConfig } from "./definition.ts";
import { agyConversationIn, appendLine, findTranscript, newReadState, readTranscript as readConv, seenInTranscript, transcriptIn, type ReadState } from "./transcript.ts";


// ---------------- 画面に出す名前 ----------------

// モデルの slug を短く（gemini-4-hydrogen-high → Gemini 4 Hydrogen High）。知らない語は頭だけ大文字に
const NAMES: Record<string, string> = { xhigh: "XHigh", high: "High", medium: "Medium", low: "Low", max: "Max" };
export function modelLabel(model: string): string {
  const out: string[] = [];
  for (const p of String(model ?? "").split("-").filter(Boolean)) {
    if (/^\d+(?:\.\d+)?$/.test(p) && out.length) out[out.length - 1] += ` ${p}`;
    else out.push(NAMES[p] ?? p.charAt(0).toUpperCase() + p.slice(1));
  }
  return out.join(" ");
}
export const effortLabel = (effort: string): string => NAMES[effort] ?? effort;

// ---------------- 子のプロセス（試験で差し替える） ----------------

export type Spawned = {
  pid?: number;
  stdin: { write(chunk: string): unknown; end(): unknown } | null;
  stdout: { on(e: string, f: (chunk: any) => void): unknown } | null;
  stderr?: { on(e: string, f: (chunk: any) => void): unknown } | null;
  on(e: string, f: (a?: any) => void): unknown;
};
export type SpawnFn = (cmd: string, args: string[], o: { cwd: string; env: NodeJS.ProcessEnv; stdio: ["pipe", "pipe", "pipe"]; detached: boolean; windowsHide: boolean }) => Spawned;

// agy の result.usage は会話（プロセス）ごとの累計。TurnUsage の累計に写す（金額は出さない）
function usageOf(u: any, model: string): TurnUsage | undefined {
  if (!u || typeof u !== "object") return undefined;
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0);
  const t = { input: num(u.input_tokens), output: num(u.output_tokens), cacheRead: num(u.cache_read_tokens), cacheWrite: 0, reasoning: num(u.thinking_tokens) };
  if (!t.input && !t.output && !t.cacheRead) return undefined;
  return { cumulative: true, byModel: { [model]: t } };
}

type Out = { m: RuntimeEvent } | { err: unknown } | { done: true };

class AgySession implements RuntimeSession {
  private out: Out[] = [];
  private wake: (() => void) | null = null;
  private ended = false;
  private closed = false;
  private killing = false; // こちらから止めた（落ちたのではない）
  private child: Spawned | null = null;
  private procs: ReturnType<ProcessHost["group"]>;
  private awaiting: { id: string; text: string }[] = []; // stdin に書いたが、まだ user_input が来ていない配送
  private turn: string[] = []; // 今のターンが取り込んだ配送
  private errText = "";
  private connected = false;
  private path: string;
  private bridge: BridgeHandle | null;
  private intro: string; // 新しい会話の 1 通目にだけ前置きする、役目と道具の使い方
  readonly events: AsyncIterable<RuntimeEvent>;

  constructor(
    private spec: LaunchSpec,
    private host: RuntimeHost,
    spawnFn: SpawnFn,
    os: ProcessHost,
    find: () => AgyResult,
    bring: McpBridge | undefined,
  ) {
    const id = spec.sessionId ?? "";
    this.path = transcriptIn(spec.agentHome, id);
    this.procs = os.group(spec.agent);
    // 道具の中継：この会話に結び付いた端点と控えをエンジンに立ててもらい、控えの場所を agy（と、agy が起こす橋）に渡す。
    // agy は橋の起動コマンドを global の設定から読むので、起こす前に 1 度書いてもらう（codex は起動引数で受け取るので要らない）
    bring?.register();
    // 道具の使い方は本文の前置きで届けるので、MCP の instructions には載せない（agy がそれを見せるか分からず、二重になる）
    this.bridge = bring?.open({ agent: spec.agent, tools: spec.tools }) ?? null;
    const cfg = (spec.driverConfig ?? {}) as AntigravityConfig;
    const args = ["--input-format", "stream-json", "--output-format", "stream-json"];
    if (spec.model) args.push("--model", spec.model);
    if (spec.effort) args.push("--effort", spec.effort);
    // 続きは前のプロセスの agy の会話 ID で開く（hisho の会話 ID は agy には通じない）
    const prev = spec.resume ? agyConversationIn(this.path) : "";
    if (prev) args.push("--conversation", prev);
    else if (spec.resume) host.log("前の会話の agy の ID が無いので、新しい会話として起こす");
    // 役目（spec.instructions）と道具の使い方（spec.toolInstructions）は、agy に渡す口が無い。
    // system prompt の指定は無く、MCP の instructions をモデルが見せるかも分かっていない。会話の本文だけが確実に届くので、
    // 新しい agy の会話（--conversation で続きを開かないとき）の 1 通目に 1 度だけ前置きする。
    // 続きでは、前に同じ会話で届いているので前置きしない
    this.intro = prev ? "" : [spec.instructions, spec.toolInstructions].filter((s) => s.trim()).join("\n\n");
    // 既定では渡さない：渡すとすべての道具が承認なしで動き、hishoHome への書き込みを断る制約も無くなる。
    // 明示されたときだけ渡す。agy の deny はこのフラグに勝たない（docs/antigravity-verification.md の確認 2）ので、
    // このとき hishoHome を守る手立ては無い（docs に明記。claude-code の version-guard に当たるものは agy に無い）
    if (cfg.skipPermissions === true) args.push("--dangerously-skip-permissions");
    const found = find();
    let child: Spawned;
    try {
      child = spawnFn(found.ok ? found.path : "agy", args, { cwd: spec.cwd, env: { ...process.env, ...os.tagEnv(spec.agent), ...(this.bridge?.env ?? {}) }, stdio: ["pipe", "pipe", "pipe"], detached: os.detached, windowsHide: true });
    } catch (e) {
      this.releaseBridge(); // 起こせなかった会話のトークンを残さない
      throw e;
    }
    this.child = child;
    if (child.pid && !this.procs.add(child.pid)) host.log("agy をジョブに入れられなかった（閉じるときは、プロセスの親子をたどって止める）");
    if (this.closed) this.procs.kill(); // 起こしている間に閉じられた
    else if (child.pid) host.onSpawn(child.pid);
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
      host.log(t.slice(0, 500)); // 許可のソフト拒否などは、ここにだけ出る
    });
    child.on("error", (e) => this.fail(e));
    child.on("close", (code) => this.onExit(code));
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
  }

  private put(it: Out) {
    if (this.ended) return;
    this.out.push(it);
    if ("err" in it || "done" in it) this.ended = true;
    this.wake?.();
  }
  private emit(m: RuntimeEvent) {
    this.put({ m });
  }
  private finish() {
    if (this.ended) return;
    this.ended = true;
    this.releaseBridge(); // 終わった会話のトークンは、残った agy や橋からも使えないようにする
    this.wake?.();
  }
  private releaseBridge() {
    this.bridge?.close();
    this.bridge = null;
  }

  send(m: { id: string; text: string; fromHuman: boolean }) {
    const stdin = this.child?.stdin;
    if (this.closed || !stdin) throw new Error("agy の会話が閉じている");
    this.awaiting.push({ id: m.id, text: m.text });
    // 前置きは agy にだけ渡す（会話の写しには、届けた本文 m.text だけを残す）
    const content = this.intro ? `${this.intro}\n\n---\n\n${m.text}` : m.text;
    stdin.write(`${JSON.stringify({ event: "user", message: { content } })}\n`);
    this.intro = "";
  }

  // agy の stream 入力に control は無いので、プロセスを止める。次に送るときは --conversation で続きから起こす。
  // 中断でターンが終わったことを、読み手にも分かるように会話ファイルに目印を書く（読みの切れ目で本文を確定させるため）
  async interrupt() {
    if (this.closed) return;
    this.killing = true;
    this.procs.kill();
    this.releaseBridge();
    const ids = this.turn;
    this.turn = [];
    this.awaiting = [];
    appendLine(this.path, { event: "hisho-turn-end" }, { at: Date.now() });
    this.emit({ t: "turnEnd", ok: false, interrupted: true, ...(ids.length ? { ids } : {}) });
    this.emit({ t: "state", busy: false });
    this.finish();
  }

  close() {
    this.closed = true;
    this.procs.kill();
    this.releaseBridge();
    try {
      this.child?.stdin?.end();
    } catch {}
    this.finish();
  }

  private onExit(code: number | null) {
    this.releaseBridge(); // agy が終わったら、この会話の中継の口も閉じる
    if (this.ended) return;
    if (this.killing || this.closed) return this.finish();
    if (code) {
      const tail = this.errText.trim().split("\n").slice(-3).join(" / ").slice(0, 400);
      return this.fail(new Error(`agy が終了コード ${code} で終わった${tail ? `: ${tail}` : ""}`));
    }
    this.finish();
  }
  private fail(e: unknown) {
    this.releaseBridge();
    this.put({ err: e });
  }

  // ---- stream-json の 1 行 → 出来事 ----
  private onLine(raw: string) {
    if (this.ended) return; // 閉じたあとに届いた行は、取り込まないし書かない
    const line = raw.trim();
    if (!line) return;
    let o: any;
    try {
      o = JSON.parse(line);
    } catch {
      this.host.log(`agy の出力を JSON として読めない: ${line.slice(0, 200)}`);
      return;
    }
    if (!o || typeof o !== "object") return;
    const ev = String(o.event ?? "");
    const at = Date.now();
    if (ev === "step_update" && o.step_update?.step_type === "user_input") {
      // user_input の step は本文を持たないので、書いた本文と配送の ID を hisho の欄に足して写す（届いたことの印にもなる）
      const m = this.awaiting.shift();
      appendLine(this.path, o, m ? { at, id: m.id, text: m.text } : { at });
      if (m) {
        this.turn.push(m.id);
        this.emit({ t: "taken", ids: [m.id] });
      }
      return;
    }
    appendLine(this.path, o, { at });
    if (ev === "init") {
      if (this.connected) return;
      this.connected = true;
      this.emit({ t: "connected", sessionId: this.spec.sessionId ?? "", ...(this.spec.model ? { model: this.spec.model } : {}) });
    } else if (ev === "result") this.onResult(o.result ?? {});
  }

  private onResult(r: any) {
    const ok = String(r?.status ?? "") === "SUCCESS";
    const usage = usageOf(r?.usage, this.spec.model ?? "antigravity");
    const ids = this.turn;
    this.turn = [];
    if (ok) this.emit({ t: "turnEnd", ok: true, ...(usage ? { usage } : {}), ...(ids.length ? { ids } : {}) });
    else {
      const why = String(r?.error ?? "").replace(/\s+/g, " ").slice(0, 160);
      this.emit({
        t: "turnEnd",
        ok: false,
        message: `agy のターン異常終了 · ${String(r?.status ?? "ERROR")}${why ? `: ${why}` : ""}`,
        ...(ids.length ? { ids } : {}),
        ...(usage ? { usage } : {}),
      });
    }
    // 続けて書いたもの（同時に届いた配送）が残っていれば、まだ手すきではない
    if (!this.awaiting.length) this.emit({ t: "state", busy: false });
  }
}

// ---------------- ドライバー ----------------

// エージェントの家（会話ファイルを探す順）と OS の口は組み立てる側（boot）が渡す。
// bridge は、この会話の道具を見せるエンジン側の端点（lib/mcp/endpoint.ts）。渡さなければ道具の中継はしない
export type AntigravityDeps = { homes: () => string[]; os: ProcessHost; spawn?: SpawnFn; find?: () => AgyResult; bridge?: McpBridge };

export function antigravityDriver(deps: AntigravityDeps): RuntimeDriver {
  const spawnFn: SpawnFn = deps.spawn ?? ((cmd, args, o) => spawn(cmd, args, o));
  const find = deps.find ?? (() => findAgy());
  const reads = new Map<string, ReadState>(); // 会話 ID ごとの読み進み（バイト位置）
  const pathOf = (id: string) => findTranscript(deps.homes(), id);
  return {
    id: "antigravity",
    // 子の発言は親の stream に載らない（agy は子を起こした歩と、子が終わった合図だけを出す）ので、会話表示には混ざらない。
    // 分ける処理は要らない（transcript.ts の itemOf の注記）。model は会話の出力に実モデルが無く（docs で確認。未サインインなので
    // 実行はしていない）、`agy -p /model` の別呼び出しは会話のモデルを答える保証も書式も無いので使わない。ほかの軸の理由は gaps のとおり
    capabilities: {
      model: "requested",
      subagents: "separated",
      permission: "preapproved",
      usage: { tokens: true, cost: false },
      gaps: {
        model: { by: "cli", text: "agy が init に実モデルを載せるのを待つ。会話ごとの `agy -p /model` は、その会話のモデルを答える保証がなく書式も未文書なので使わない（agy 自身の控えにモデルが残ることが分かれば、これを by:\"hisho\" に戻して読む）" },
        permission: { by: "cli", text: "headless には承認を聞く相手がいないので、事前設定（permissions.allow・trustedWorkspaces・skipPermissions）で通す。agy は子に許可の範囲と sandbox の設定を継承する（agy の docs）が、MCP の許可規則が子に届くかは未確認（docs/antigravity-verification.md の確認 7）" },
        usage: { by: "cli", text: "金額は報告せず、ターンごとの累計トークン数は result.usage（input_tokens・output_tokens・cache_read_tokens・thinking_tokens）に載る。実機 1.5.30 で確認済み（docs/antigravity-verification.md の確認 9）。利用枠（5 時間・週間）は agy が `agy -p /usage` で答えるが、hisho はまだ取っていない（usage の口が無い）" },
      },
    },
    preflight() {
      const r = find();
      return r.ok ? { ok: true } : { ok: false, message: r.message };
    },
    modelLabel,
    effortLabel,
    checkDef(d) {
      if (d.model !== undefined && !MODEL_RE.test(d.model)) return `model「${d.model}」の形が違う（agy models が出す slug を書く）`;
      if (d.effort !== undefined && !EFFORTS.includes(d.effort)) return `effort「${d.effort}」は ${EFFORTS.join("・")} のどれか`;
      if (d.driverConfig !== undefined && (typeof d.driverConfig !== "object" || d.driverConfig === null)) return "driverConfig は { skipPermissions: true } の形";
      return null;
    },
    hasConversation: (id) => !!pathOf(id),
    confirmDelivered(id, inputIds) {
      const path = pathOf(id);
      return path ? seenInTranscript(path, inputIds) : new Set<string>();
    },
    // readMarks・readMore は付けない（核はどちらも省略できる：取り込みの確かめは「断らない」側に倒れ、全文を開く手が無くなるだけ）
    // view（画面に出す名前）は使わない：agy の stream-json は名前を持たず、読み替える相手がいない
    readTranscript(id, cursor) {
      const path = pathOf(id);
      if (!path) return { items: [], next: cursor ?? "0" };
      let st = reads.get(id);
      if (cursor === undefined || !st || String(st.offset) !== cursor) reads.set(id, (st = newReadState(cursor === undefined ? 0 : Number(cursor) || 0)));
      return { items: readConv(path, id, st), next: String(st.offset) };
    },
    release: (id) => void reads.delete(id),
    start(spec, host) {
      return new AgySession(spec, host, spawnFn, deps.os, find, deps.bridge);
    },
    reap(saved) {
      // 番号が使い回されていないことをコマンドラインで確かめる。agy のコマンドラインには hisho の会話 ID が無い（agy 自身の会話 ID だけ）ので、形で見る
      const cmd = saved.pid ? deps.os.cmdlineOf(saved.pid) : "";
      if (saved.pid && cmd.includes("agy") && cmd.includes("--input-format")) deps.os.killTree(saved.pid);
    },
    // agy に hisho のメモリの置き場所を教える口は無い（agy のメモリは agy 側が持つ）。役目と道具の使い方は、
    // 新しい会話の 1 通目に前置きして届ける（intro。メモリはこの経路にも載せていない）
    async attachMemory() {},
  };
}

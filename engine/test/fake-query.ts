// session.test.ts 用の偽 ACP 実行体ドライバー。本物の claude-agent-acp / claude プロセスは起こさない。
// - 渡された送信用 send() / compact() の入力を received に積む
// - 試験が emit()・fail()・end() でイベント（connected / state / taken / turnEnd / tasks / model / sessionChanged）を流す
import { randomUUID } from "node:crypto";
import type { AcpDriverDeps, AcpLaunchConfig, AcpProfile } from "../lib/acp/client.ts";
import type { WriteGuard } from "../lib/acp/permission.ts";
import { AUTH_TEXT, limitText } from "../lib/adapters/claude-code/turn-text.ts";
import type { LaunchSpec, RuntimeDriver, RuntimeEvent, RuntimeHost, RuntimeSession } from "../lib/core/ports.ts";
import { createTranscriptOps } from "../lib/core/transcript.ts";
import type { McpHandle } from "../lib/mcp/endpoint.ts";

export const made: FakeQuery[] = [];

type OutItem = { m: RuntimeEvent } | { err: unknown } | { done: true };

export class FakeQuery implements RuntimeSession {
  agent: string;
  received: { uuid: string; message: { role: "user"; content: string }; priority?: string; origin?: { kind: "human" } }[] = [];
  closed = false;
  options: {
    systemPrompt: { append: string };
    plugins: { type: string; path: string }[];
    sessionId?: string;
    resume?: string;
    mcpServers: { workspace: McpHandle | null };
    guardWrite?: WriteGuard;
  };
  readonly events: AsyncIterable<RuntimeEvent>;

  private out: OutItem[] = [];
  private wake: (() => void) | null = null;
  private ended = false;
  private connected = false;
  private currentSessionId: string;
  private lastModel = "";
  private lastError?: string;
  private lastRateLimit?: { rateLimitType?: string; resetsAt?: number };

  constructor(
    readonly profile: AcpProfile,
    readonly spec: LaunchSpec,
    readonly host: RuntimeHost,
    readonly launchCfg: AcpLaunchConfig,
    readonly mcpHandle: McpHandle | null,
  ) {
    this.agent = spec.agent;
    this.currentSessionId = spec.sessionId ?? "";
    const meta = (launchCfg.newSessionParams._meta as any)?.claudeCode?.options ?? {};
    const sys = (launchCfg.newSessionParams.systemPrompt as any)?.content?.[0]?.text ?? "";
    this.options = {
      systemPrompt: { append: sys },
      plugins: Array.isArray(meta.plugins) ? meta.plugins : [],
      sessionId: spec.sessionId,
      resume: spec.resume ? spec.sessionId : undefined,
      mcpServers: { workspace: mcpHandle },
      guardWrite: profile.guardWrite?.(spec),
    };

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

  private put(it: OutItem) {
    if (this.ended) return;
    this.out.push(it);
    if ("err" in it || "done" in it) this.ended = true;
    this.wake?.();
  }

  private pushEvent(m: RuntimeEvent) {
    this.put({ m });
  }

  send(m: { id: string; text: string; fromHuman: boolean }) {
    this.received.push({ uuid: m.id, message: { role: "user", content: m.text }, ...(m.fromHuman ? { origin: { kind: "human" } } : {}) });
  }

  withdraw(id: string) {
    const at = this.received.findIndex((m) => m.uuid === id);
    if (at >= 0) this.received.splice(at, 1);
  }

  async interrupt() {}
  async setModel() {}
  async setEffort() {}
  async setAutoApprove() {}

  async compact() {
    this.received.push({ uuid: randomUUID(), message: { role: "user", content: "/compact" }, priority: "later" });
  }

  // テストから直接許可カードの確認・キャンセルを動かす補助
  askPermission(tool: string, input: Record<string, unknown>, signal: AbortSignal) {
    return this.host.requestPermission({ kind: "tool", tool, input, description: tool, signal });
  }

  emit(m: any) {
    if (!m || typeof m !== "object") return;
    if (m.type === "system" && m.subtype === "init") {
      if (this.connected && m.session_id && m.session_id !== this.currentSessionId) {
        this.currentSessionId = m.session_id;
        this.pushEvent({ t: "sessionChanged", sessionId: m.session_id });
      } else {
        this.connected = true;
        if (m.session_id) this.currentSessionId = m.session_id;
        this.pushEvent({ t: "connected", sessionId: this.currentSessionId, ...(m.model ? { model: m.model } : {}) });
      }
      return;
    }
    if (m.type === "system" && m.subtype === "session_state_changed") {
      this.pushEvent({ t: "state", busy: m.state === "running" });
      return;
    }
    if (m.type === "system" && m.subtype === "background_tasks_changed") {
      const list = (Array.isArray(m.tasks) ? m.tasks : [])
        .filter((x: any) => x?.task_type !== "local_agent")
        .map((x: any) => ({
          id: String(x.task_id ?? ""),
          title: String(x.description ?? ""),
          kind: x.task_type === "local_bash" ? ("shell" as const) : ("other" as const),
          foreground: !x.ambient,
          countsForIdle: !x.ambient,
          label: x.task_type === "local_bash" ? "シェル" : undefined,
        }));
      this.pushEvent({ t: "tasks", list });
      return;
    }
    if (m.type === "rate_limit_event") {
      this.lastRateLimit = m.rate_limit_info;
      return;
    }
    if (m.type === "assistant") {
      if (!m.parent_tool_use_id && m.error) this.lastError = m.error;
      const model = m.message?.model;
      if (!m.parent_tool_use_id && model && model !== "<synthetic>" && model !== this.lastModel) {
        this.lastModel = model;
        this.pushEvent({ t: "model", model });
      }
      if (Array.isArray(m.user_message_uuids) && m.user_message_uuids.length) {
        this.pushEvent({ t: "taken", ids: m.user_message_uuids });
      }
      return;
    }
    if (m.type === "result") {
      if (m.session_id && m.session_id !== this.currentSessionId) {
        this.currentSessionId = m.session_id;
        this.pushEvent({ t: "sessionChanged", sessionId: m.session_id });
      }
      const ack: string[] = Array.isArray(m.user_message_uuids)
        ? m.user_message_uuids
        : typeof m.user_message_uuid === "string"
          ? [m.user_message_uuid]
          : [];
      if (ack.length) this.pushEvent({ t: "taken", ids: ack });

      const interrupted = m.terminal_reason === "aborted_tools" || m.terminal_reason === "aborted_streaming";
      const ok = !m.is_error;
      let cause: Extract<RuntimeEvent, { t: "turnEnd" }>["cause"];
      if (!ok && !interrupted) {
        if (this.lastError === "rate_limit") {
          const scope = this.lastRateLimit?.rateLimitType;
          const resetsAt = this.lastRateLimit?.resetsAt;
          cause = {
            kind: "limit",
            ...(scope ? { scope } : {}),
            ...(typeof resetsAt === "number" ? { resetsAt } : {}),
            text: limitText(scope, resetsAt),
          };
        } else if (this.lastError === "authentication_failed") {
          cause = { kind: "auth", text: AUTH_TEXT };
        }
      }
      const clears =
        ok && this.launchCfg.accountScopes
          ? [...this.launchCfg.accountScopes, ...(this.lastModel && this.launchCfg.modelScopes ? this.launchCfg.modelScopes(this.lastModel) : [])]
          : undefined;
      this.pushEvent({
        t: "turnEnd",
        ok,
        ...(interrupted ? { interrupted: true } : {}),
        ...(ack.length ? { ids: ack } : {}),
        ...(cause ? { cause } : {}),
        ...(clears ? { clears } : {}),
        ...(ok && this.launchCfg.backText ? { backText: this.launchCfg.backText } : {}),
      });
      this.lastError = undefined;
      this.lastRateLimit = undefined;
    }
  }

  fail(e: unknown = new Error("boom")) {
    this.put({ err: e });
  }

  end() {
    this.put({ done: true });
  }

  close() {
    this.closed = true;
    try {
      this.mcpHandle?.close();
    } catch {}
    this.put({ done: true });
  }
}

export function fakeAcpDriver(profile: AcpProfile, deps: AcpDriverDeps): RuntimeDriver {
  const tx = deps.transcriptOps ?? createTranscriptOps(deps.homes);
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
    start(spec, host) {
      const mcpHandle = deps.mcp && spec.tools.length > 0 ? deps.mcp.open({ agent: spec.agent, tools: spec.tools, instructions: spec.toolInstructions || undefined }) : null;
      const launchCfg = profile.launch(spec, mcpHandle ? [mcpHandle.server] : []);
      const q = new FakeQuery(profile, spec, host, launchCfg, mcpHandle);
      made.push(q);
      return q;
    },
    reap: (saved) => profile.reap(saved, deps.os),
    attachMemory: (ws) => profile.attachMemory(ws),
  };
}

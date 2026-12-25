// ACP の subagent_update / subagent_state_update / state_update / サブエージェント系 tool_call から
// 画面上部のタスク一覧（BackgroundTask[]）を組み立てる。
// claude-code・codex は標準 ACP の subagent_update、agy は進行中の subagent 系 tool_call を同じ形にそろえる。
import type { BackgroundTask } from "../core/ports.ts";

export type ToolSubagentDetector = (update: any) => { id: string; title: string; label?: string; model?: string } | null;

const ACTIVE_TOOL_STATUSES = new Set(["pending", "in_progress"]);
const ACTIVE_SUBAGENT_STATES = new Set(["running", "requires_action", "pending", "unknown"]);

function stateKind(state: unknown): string {
  if (!state) return "";
  if (typeof state === "string") return state;
  if (typeof state === "object" && "state" in state && typeof (state as any).state === "string") return (state as any).state;
  return "";
}

export class AcpTaskTracker {
  private subagents = new Map<string, BackgroundTask>();
  private toolSubagents = new Map<string, BackgroundTask>();
  private background = new Map<string, BackgroundTask>();
  private commands = new Map<string, BackgroundTask>(); // ターンより長く動くコマンド。ターンが終わっても消さない
  private lastSig = "";

  constructor(private detectToolSubagent?: ToolSubagentDetector) {}

  feed(update: any): BackgroundTask[] | null {
    const kind = update?.sessionUpdate;
    if (kind === "subagent_update") {
      const id = String(update.sessionId ?? "");
      if (!id) return null;
      const st = stateKind(update.state);
      if (st && !ACTIVE_SUBAGENT_STATES.has(st)) {
        this.subagents.delete(id);
      } else if (update.capabilities === null && !st) {
        this.subagents.delete(id);
      } else {
        const prev = this.subagents.get(id);
        const title = String(update.title || update.description || prev?.title || "サブエージェント").slice(0, 200);
        this.subagents.set(id, {
          id,
          title,
          kind: "agent",
          foreground: prev?.foreground ?? true,
          countsForIdle: prev?.countsForIdle ?? false,
          label: prev?.label ?? "サブエージェント",
          startedAt: prev?.startedAt ?? Date.now(),
        });
      }
      return this.snapshotIfChanged();
    }

    if (kind === "subagent_state_update") {
      const id = String(update.subagentSessionId ?? update.sessionId ?? "");
      if (!id) return null;
      const st = stateKind(update.state);
      if (!st || !ACTIVE_SUBAGENT_STATES.has(st)) {
        this.subagents.delete(id);
        return this.snapshotIfChanged();
      }
      return null;
    }

    if (kind === "state_update" && Array.isArray(update.background)) {
      this.background.clear();
      for (const b of update.background) {
        if (!b || typeof b !== "object" || b.type === "subagent") continue;
        const id = String(b.terminalId ?? b.toolCallId ?? "");
        if (!id) continue;
        this.background.set(id, {
          id,
          title: String(b._meta?.description ?? b._meta?.title ?? b.type ?? id).slice(0, 200),
          kind: b.type === "terminal" ? "shell" : "other",
          foreground: false,
          countsForIdle: true,
          label: b.type === "terminal" ? "シェル" : "裏の処理",
        });
      }
      return this.snapshotIfChanged();
    }

    if ((kind === "tool_call" || kind === "tool_call_update") && this.detectToolSubagent) {
      const id = String(update.toolCallId ?? "");
      if (!id) return null;
      const status = String(update.status ?? "");
      // completed は残す: agy は子の終わりを tool_call では知らせず、子の完了は親の prompt が返るときに分かる（endTurn で消す）
      if (status === "completed") return null;
      if (status && !ACTIVE_TOOL_STATUSES.has(status)) {
        if (this.toolSubagents.delete(id)) return this.snapshotIfChanged();
        return null;
      }
      const info = this.detectToolSubagent(update);
      if (info) {
        const prev = this.toolSubagents.get(id);
        this.toolSubagents.set(id, {
          id,
          title: info.title.slice(0, 200),
          kind: "agent",
          foreground: true,
          countsForIdle: false,
          label: info.label ?? prev?.label ?? "サブエージェント",
          ...(info.model ? { model: info.model } : {}),
          startedAt: prev?.startedAt ?? Date.now(),
        });
        return this.snapshotIfChanged();
      }
    }
    return null;
  }

  startCommand(id: string, title: string): BackgroundTask[] | null {
    this.commands.set(id, { id, title: title.slice(0, 200), kind: "shell", foreground: false, countsForIdle: true, label: "シェル" });
    return this.snapshotIfChanged();
  }

  endCommand(id: string): BackgroundTask[] | null {
    this.commands.delete(id);
    return this.snapshotIfChanged();
  }

  // 親のターンが終わった。まだ走っている子は裏で動く子として残し（手すきに数える）、idle の知らせで消す。
  // 子の完了は親のターンより後に届くので、ここで消すと動いている間の一覧が空になる。
  endTurn(): BackgroundTask[] | null {
    for (const [id, t] of this.subagents) this.subagents.set(id, { ...t, foreground: false, countsForIdle: true });
    this.toolSubagents.clear();
    this.background.clear();
    return this.snapshotIfChanged();
  }

  clearAll(): BackgroundTask[] | null {
    this.subagents.clear();
    this.toolSubagents.clear();
    this.background.clear();
    this.commands.clear();
    return this.snapshotIfChanged();
  }

  private snapshotIfChanged(): BackgroundTask[] | null {
    const list = [...this.subagents.values(), ...this.toolSubagents.values(), ...this.background.values(), ...this.commands.values()];
    const sig = JSON.stringify(list);
    if (sig === this.lastSig) return null;
    this.lastSig = sig;
    return list;
  }
}

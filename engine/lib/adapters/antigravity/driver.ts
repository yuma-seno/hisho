// Antigravity CLI（agy acp --stdio）の ACP ドライバー定義。
// 共通の ACP クライアント（lib/acp/client.ts）上で動き、agy 特有の /usage 利用枠読み取りと
// invoke_subagent のツール進捗表示（tasks）を補う。
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { acpDriver, type AcpDriverDeps, type AcpProfile } from "../../acp/client.ts";
import type { ProcessHost, RuntimeDriver, UsageWindow } from "../../core/ports.ts";
import { findAgy, type AgyResult } from "./agy-path.ts";
import { EFFORTS, MODEL_RE, type AntigravityConfig } from "./definition.ts";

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

const QUOTA_TIMEOUT_MS = 20_000;
const QUOTA_WINDOWS: Record<string, { label: string; id: string; minutes: number }> = {
  "5h": { label: "5 時間", id: "five_hour", minutes: 5 * 60 },
  weekly: { label: "週間", id: "seven_day", minutes: 7 * 24 * 60 },
};

export function quotaOf(o: any): { windows: UsageWindow[]; unavailable?: string } {
  if (o?.status === "ERROR" || (typeof o?.error === "string" && o.error)) return { windows: [], unavailable: String(o?.error || "agy が利用枠を返さなかった") };
  const data = o?.command?.data;
  if (!data || typeof data !== "object" || !Array.isArray(data.groups)) return { windows: [], unavailable: "利用枠の形を読めなかった" };
  const rows = (data.groups as any[]).flatMap((g) =>
    (Array.isArray(g?.buckets) ? g.buckets : [])
      .filter((b: any) => b && typeof b === "object" && QUOTA_WINDOWS[String(b.window)] && typeof b.remaining_fraction === "number" && Number.isFinite(b.remaining_fraction))
      .map((b: any) => ({
        group: String(g?.name ?? ""),
        id: String(b.id ?? ""),
        window: String(b.window),
        used: Math.round((1 - Math.min(1, Math.max(0, b.remaining_fraction))) * 1000) / 10,
        resetsAt: typeof b.reset_time === "string" && b.reset_time ? b.reset_time : null,
      })),
  );
  const tightest = new Map<string, (typeof rows)[number]>();
  for (const r of rows) if (!tightest.has(r.window) || r.used > tightest.get(r.window)!.used) tightest.set(r.window, r);
  const windows = rows.map((r) => {
    const w = QUOTA_WINDOWS[r.window];
    const main = tightest.get(r.window) === r;
    return {
      id: main ? w.id : r.id || `${r.window}:${r.group}`,
      label: r.group ? `${w.label}（${r.group}）` : w.label,
      usedPercent: r.used,
      resetsAt: r.resetsAt,
      windowMinutes: w.minutes,
      ...(main ? { main } : {}),
    };
  });
  windows.sort((a, b) => (a.windowMinutes ?? 0) - (b.windowMinutes ?? 0));
  return { windows };
}

export type SpawnFn = (cmd: string, args: string[], o: { cwd: string; env: NodeJS.ProcessEnv; stdio: ["pipe", "pipe", "pipe"]; detached: boolean; windowsHide: boolean }) => any;

function readQuota(a: { spawnFn: SpawnFn; cmd: string; cwd: string; env: NodeJS.ProcessEnv; os: ProcessHost }): Promise<{ windows: UsageWindow[]; unavailable?: string }> {
  const procs = a.os.group("quota:antigravity"); // 会話の group とは別。時間切れ・終わりで止め、サーバーが落ちて残ったものは起動時に止める
  return new Promise((resolve) => {
    let out = "";
    let err = "";
    let done = false;
    let child: any;
    const fin = (r: { windows: UsageWindow[]; unavailable?: string }) => {
      if (done) return;
      done = true;
      procs.kill();
      clearTimeout(timer);
      resolve(r);
    };
    const timer = setTimeout(() => {
      try {
        child?.kill?.();
      } catch {}
      fin({ windows: [], unavailable: "利用枠を取れなかった（agy が答えない）" });
    }, QUOTA_TIMEOUT_MS);
    try {
      child = a.spawnFn(a.cmd, ["-p", "/usage", "--output-format", "json"], { cwd: a.cwd, env: a.env, stdio: ["pipe", "pipe", "pipe"], detached: a.os.detached, windowsHide: true });
      if (child.pid) procs.add(child.pid);
    } catch (e) {
      return fin({ windows: [], unavailable: `利用枠を取れなかった: ${String(e).slice(0, 120)}` });
    }
    try {
      child.stdin?.end();
    } catch {}
    child.stdout?.on("data", (d: any) => (out += String(d)));
    child.stderr?.on("data", (d: any) => (err += String(d)));
    child.on("error", (e: any) => fin({ windows: [], unavailable: `利用枠を取れなかった: ${String(e).slice(0, 120)}` }));
    child.on("close", () => {
      const text = out.trim();
      if (!text) return fin({ windows: [], unavailable: `利用枠を取れなかった: ${(err.trim() || "agy が何も返さない").slice(0, 200)}` });
      let o: any;
      try {
        o = JSON.parse(text);
      } catch {
        return fin({ windows: [], unavailable: `利用枠を取れなかった: ${text.slice(0, 200)}` });
      }
      const r = quotaOf(o);
      if (!r.windows.length) return fin({ windows: [], unavailable: r.unavailable ?? (err.trim().slice(0, 200) || "利用枠の情報が無い") });
      fin(r);
    });
  });
}

export type AntigravityDeps = AcpDriverDeps & {
  find?: () => AgyResult;
  spawn?: SpawnFn;
};

export function antigravityProfile(deps: Pick<AntigravityDeps, "find" | "spawn" | "quotaDir"> & { os: ProcessHost }): AcpProfile {
  const find = deps.find ?? (() => findAgy());
  const spawnFn: SpawnFn = deps.spawn ?? ((cmd, args, o) => spawn(cmd, args, o));
  return {
    id: "antigravity",
    label: "Antigravity",
    agentMcp: true,
    capabilities: {
      model: "actual",
      subagents: "separated",
      permission: "interactive",
      usage: { tokens: true, cost: false },
      gaps: {
        usage: { by: "cli", text: "Antigravity CLI が金額の見積もりを返さない（トークン数は取れる）" },
      },
    },
    preflight() {
      const r = find();
      return r.ok ? { ok: true } : { ok: false, message: r.message };
    },
    modelLabel,
    effortLabel,
    effortConfigId: "thought_level",
    checkDef({ model, effort }) {
      if (model && !MODEL_RE.test(model)) return `Antigravity の model の形が合っていない: ${model}`;
      if (effort && !EFFORTS.includes(effort)) return `Antigravity の effort が合っていない: ${effort}（使える値: ${EFFORTS.join("・")}）`;
      return null;
    },
    launch(spec, mcpServers) {
      const cfg = (spec.driverConfig ?? {}) as AntigravityConfig;
      const found = find();
      const autoApprove = spec.autoApprove !== false || cfg.skipPermissions === true;
      const args = ["acp", "--stdio"];
      if (autoApprove) args.push("--dangerously-skip-permissions");
      const mode = autoApprove ? "auto" : "default";
      const additionalDirectories = spec.agentSkills ? [spec.agentSkills] : [];
      const common = {
        cwd: spec.cwd,
        mcpServers,
        ...(additionalDirectories.length ? { additionalDirectories } : {}),
        _meta: {
          antigravity: {
            systemPrompt: { append: spec.instructions },
          },
        },
      };
      const initialConfigOptions: { configId: string; value: string }[] = [{ configId: "mode", value: mode }];
      if (spec.model) initialConfigOptions.push({ configId: "model", value: spec.model });
      if (spec.effort) initialConfigOptions.push({ configId: "thought_level", value: spec.effort });
      return {
        command: found.ok ? found.path : "agy",
        args,
        env: { ...process.env, ...deps.os.tagEnv(spec.agent) },
        newSessionParams: common,
        ...(spec.sessionId ? { resumeSessionParams: { ...common, sessionId: spec.sessionId } } : {}),
        initialMode: mode,
        initialConfigOptions,
      };
    },
    modeFor: (spec, autoApprove) => {
      const cfg = (spec.driverConfig ?? {}) as AntigravityConfig;
      return { configId: "mode", value: autoApprove || cfg.skipPermissions === true ? "auto" : "default" };
    },
    detectToolSubagent(update) {
      const name = String(update.name ?? update.title ?? "");
      if (!/subagent/i.test(name)) return null;
      const args = (update.rawInput ?? update.args ?? {}) as Record<string, unknown>;
      const role = typeof args.Role === "string" && args.Role ? args.Role : typeof args.TypeName === "string" && args.TypeName ? args.TypeName : "サブエージェント";
      return {
        id: String(update.toolCallId ?? ""),
        title: String(args.Prompt ?? update.title ?? role).slice(0, 200),
        label: role,
      };
    },
    readQuota() {
      const found = find();
      const cwd = deps.quotaDir;
      mkdirSync(cwd, { recursive: true });
      return readQuota({
        spawnFn,
        cmd: found.ok ? found.path : "agy",
        cwd,
        env: { ...process.env, ...deps.os.tagEnv("quota:antigravity") },
        os: deps.os,
      });
    },
    reap(saved, os) {
      if (saved.pid && os.cmdlineOf(saved.pid).includes("agy")) os.killTree(saved.pid);
    },
  };
}

export function antigravityDriver(deps: AntigravityDeps): RuntimeDriver {
  return acpDriver(antigravityProfile(deps), deps);
}

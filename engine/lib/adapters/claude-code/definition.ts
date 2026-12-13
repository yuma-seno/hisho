// Claude Code のエージェント定義の読み方：model・effort の検証と既定、フォルダの settings.json（その会話にだけ効く設定）と skills\ などの部品
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type { DefReader, DefText } from "../../core/agent-types.ts";
import { readJson } from "../../core/read-text.ts";
import { sha } from "../../core/util.ts";

// Claude Code に渡す、エージェントごとの欄
export type ClaudeAgentConfig = { settings?: Record<string, unknown>; plugin: boolean };

const EFFORTS = ["low", "medium", "high", "xhigh", "max"];
// model は opus・sonnet・haiku などの別名かモデル ID、effort は low〜max。書かなければ Claude Code の既定
const modelOf = (v: unknown) => (typeof v === "string" && /^[A-Za-z0-9._\[\]-]{1,80}$/.test(v.trim()) ? v.trim() : undefined);
const effortOf = (v: unknown) => (typeof v === "string" && EFFORTS.includes(v.trim().toLowerCase()) ? v.trim().toLowerCase() : undefined);
// フォルダのうち、プラグインとして読まれるもの
const PLUGIN_PARTS = ["skills", "commands", "agents", "hooks", ".mcp.json"];

// skills\ などの中身の印（ファイルの大きさと更新時刻）
function partsSig(dir: string) {
  const rows: string[] = [];
  for (const p of PLUGIN_PARTS) {
    const abs = join(dir, p);
    try {
      if (statSync(abs).isFile()) {
        const s = statSync(abs);
        rows.push(`${p}:${s.size}:${s.mtimeMs}`);
        continue;
      }
      for (const f of readdirSync(abs, { recursive: true }) as string[]) {
        const s = statSync(join(abs, f));
        if (s.isFile()) rows.push(`${p}/${f}:${s.size}:${s.mtimeMs}`);
      }
    } catch {}
  }
  return { plugin: rows.length > 0, sig: rows.sort().join("\n") };
}

const sigOf = (settings: unknown, parts: string) => sha(`${JSON.stringify(settings ?? null)}\n${parts}`);

export const claudeDefReader: DefReader = {
  watched: ["settings.json"],
  empty: { driverConfig: { plugin: false } satisfies ClaudeAgentConfig, sig: "" },
  secretaryDefault: { model: "opus", effort: "medium" },
  read(dir, meta) {
    let settings: Record<string, unknown> | undefined;
    const sFile = join(dir, "settings.json");
    if (existsSync(sFile)) {
      try {
        settings = readJson(sFile) as Record<string, unknown>;
      } catch (e) {
        throw new Error(`settings.json を読めない: ${e}`);
      }
      if (!settings || typeof settings !== "object" || Array.isArray(settings)) throw new Error("settings.json が { ... } の形になっていない");
    }
    const parts = partsSig(dir);
    return { model: modelOf(meta.model), effort: effortOf(meta.effort), driverConfig: { settings, plugin: parts.plugin } satisfies ClaudeAgentConfig, sig: sigOf(settings, parts.sig) };
  },
  restore(dir, saved: DefText) {
    const settings = (saved.driverConfig as { settings?: Record<string, unknown> } | undefined)?.settings ?? saved.settings;
    const parts = partsSig(dir);
    return { driverConfig: { settings, plugin: parts.plugin } satisfies ClaudeAgentConfig, sig: sigOf(settings, parts.sig) };
  },
  persist(c) {
    const settings = (c as ClaudeAgentConfig | undefined)?.settings;
    return settings === undefined ? { driverConfig: {} } : { driverConfig: { settings } };
  },
};

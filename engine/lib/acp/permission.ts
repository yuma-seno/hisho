// ACP の許可確認（session/request_permission）を核の PermissionRequest に訳し、
// ワークスペース設定 autoApprove（既定オン）が有効なときは即座に許可する。
// hisho の版フォルダ（versions / current）への書き込みは autoApprove がオンでも止める。
import type { PermissionOption, RequestPermissionRequest, RequestPermissionResponse } from "@agentclientprotocol/sdk/unstable";
import type { PermissionRequest, RuntimeHost } from "../core/ports.ts";

const LIMIT = 100_000;

export type WriteGuard = (tool: string, input: Record<string, unknown>) => { deny: true; reason: string } | { deny: false };

function pickOption(options: PermissionOption[], kinds: PermissionOption["kind"][]): PermissionOption | undefined {
  for (const kind of kinds) {
    const hit = options.find((o) => o.kind === kind);
    if (hit) return hit;
  }
  return undefined;
}

export function cardText(tool: string, input: Record<string, unknown>, fallback = ""): string {
  if (!input || !Object.keys(input).length) return fallback;
  const str = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v, null, 1));
  const rest = (...keys: string[]) => {
    const o = Object.fromEntries(Object.entries(input).filter(([k]) => !keys.includes(k)));
    return Object.keys(o).length ? `\n\n${JSON.stringify(o, null, 1)}` : "";
  };
  if ((tool === "Bash" || tool === "PowerShell" || tool === "run_command" || tool === "shell") && typeof input.command === "string") {
    return input.command + rest("command");
  }
  const filePath = input.file_path ?? input.path ?? input.TargetFile;
  if (typeof filePath === "string") {
    if (typeof input.content === "string") return `${filePath}\n\n${str(input.content)}${rest("file_path", "path", "TargetFile", "content")}`;
    if (typeof input.old_string === "string" || typeof input.new_string === "string") {
      return `${filePath}\n\n--- 前\n${str(input.old_string ?? "")}\n\n+++ 後\n${str(input.new_string ?? "")}${rest("file_path", "path", "old_string", "new_string")}`;
    }
  }
  return JSON.stringify(input, null, 1);
}

export async function handleAcpPermission(
  params: RequestPermissionRequest,
  signal: AbortSignal,
  opts: {
    autoApprove: boolean;
    host: RuntimeHost;
    guardWrite?: WriteGuard;
  },
): Promise<RequestPermissionResponse> {
  const tc = params.toolCall;
  const meta = (tc as any)?._meta?.claudeCode;
  const tool = String(meta?.toolName ?? (tc as any)?.name ?? tc.title ?? tc.kind ?? "tool");
  const rawInput = (tc.rawInput && typeof tc.rawInput === "object" && !Array.isArray(tc.rawInput) ? tc.rawInput : {}) as Record<string, unknown>;

  if (opts.guardWrite) {
    const v = opts.guardWrite(tool, rawInput);
    if (v.deny) {
      const rej = pickOption(params.options, ["reject_once", "reject_always"]);
      return rej ? { outcome: { outcome: "selected", optionId: rej.optionId } } : { outcome: { outcome: "cancelled" } };
    }
  }

  if (opts.autoApprove) {
    const allow = pickOption(params.options, ["allow_always", "allow_once"]);
    if (allow) return { outcome: { outcome: "selected", optionId: allow.optionId } };
  }

  const fallbackDesc = tc.title ?? "";
  const full = cardText(tool, rawInput, fallbackDesc);
  const req: PermissionRequest = {
    kind: "tool",
    tool,
    input: rawInput,
    description: fallbackDesc,
    signal,
    extra: {
      title: String(tc.title ?? tool),
      text: full.slice(0, LIMIT),
      truncated: Math.max(0, full.length - LIMIT),
      lines: full.split("\n").length,
      chars: full.length,
    },
  };

  const ans = await opts.host.requestPermission(req);
  if (ans.decision === "allow") {
    const allow = pickOption(params.options, ["allow_once", "allow_always"]);
    return allow ? { outcome: { outcome: "selected", optionId: allow.optionId } } : { outcome: { outcome: "cancelled" } };
  }
  const rej = pickOption(params.options, ["reject_once", "reject_always"]);
  return rej ? { outcome: { outcome: "selected", optionId: rej.optionId } } : { outcome: { outcome: "cancelled" } };
}

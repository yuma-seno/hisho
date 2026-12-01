// Claude Code の許可の求め（canUseTool）を、核の PermissionRequest にする。カードに出す中身（text）もここで作る
import type { PermissionResult } from "@anthropic-ai/claude-agent-sdk";
import type { PermissionAnswer, PermissionRequest } from "../../core/ports.ts";

// 許可のカードに出す中身。コマンド・書き込む中身は JSON の \n ではなく本当の改行で見せ、ほかの項目は後ろに JSON で添える
export function cardText(tool: string, input: Record<string, unknown>): string {
  const str = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v, null, 1));
  const rest = (...keys: string[]) => {
    const o = Object.fromEntries(Object.entries(input).filter(([k]) => !keys.includes(k)));
    return Object.keys(o).length ? `\n\n${JSON.stringify(o, null, 1)}` : "";
  };
  if ((tool === "Bash" || tool === "PowerShell") && typeof input.command === "string") return input.command + rest("command");
  if (tool === "Write" && typeof input.file_path === "string") return `${input.file_path}\n\n${str(input.content ?? "")}${rest("file_path", "content")}`;
  if (tool === "Edit" && typeof input.file_path === "string")
    return `${input.file_path}\n\n--- 前\n${str(input.old_string ?? "")}\n\n+++ 後\n${str(input.new_string ?? "")}${rest("file_path", "old_string", "new_string")}`;
  return JSON.stringify(input, null, 1);
}

const LIMIT = 100_000; // 大きすぎるものは切って印を付ける

export type CanUseOpts = { signal: AbortSignal; decisionReason?: string; blockedPath?: string; title?: string; description?: string };

export function requestOf(toolName: string, input: Record<string, unknown>, opts: CanUseOpts): PermissionRequest {
  const full = cardText(toolName, input);
  return {
    kind: "tool",
    tool: toolName,
    input,
    description: String(opts.description ?? ""),
    signal: opts.signal,
    extra: {
      title: String(opts.title ?? ""),
      text: full.slice(0, LIMIT),
      descByAgent: !!opts.description && opts.description === input.description, // エージェント自身が書いた説明（中身と食い違っていても信じない）
      reason: opts.decisionReason ?? "",
      path: opts.blockedPath ?? "",
      truncated: Math.max(0, full.length - LIMIT),
      lines: full.split("\n").length,
      chars: full.length,
    },
  };
}

export const resultOf = (a: PermissionAnswer, input: Record<string, unknown>): PermissionResult => (a.decision === "allow" ? { behavior: "allow", updatedInput: input } : { behavior: "deny", message: a.message ?? "" });

// 核の道具（ToolDef）を、Claude Code の SDK が受け取る MCP サーバーの形にする
import { createSdkMcpServer, tool } from "@anthropic-ai/claude-agent-sdk";
import type { ToolDef } from "../../core/ports.ts";

export function workspaceMcp(defs: ToolDef[], instructions: string) {
  return createSdkMcpServer({
    name: "workspace",
    version: "1",
    instructions,
    tools: defs.map((d) =>
      tool(d.name, d.description, d.input.shape, async (a) => {
        const r = await d.handle(a);
        return { content: [{ type: "text" as const, text: r.text }], ...(r.isError ? { isError: true } : {}) };
      }),
    ),
  });
}

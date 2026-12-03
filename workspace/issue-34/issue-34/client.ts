// Minimal MCP stdio client: spawn a server file with bun, speak JSON-RPC, print the tool result text.
// Usage: bun client.ts <server-file.ts> <tool> <json-args>
import { spawn } from "node:child_process";

const [serverFile, tool, argsJson] = process.argv.slice(2);
const child = spawn("bun", [serverFile], { stdio: ["pipe", "pipe", "inherit"] });

let buf = "";
const pending = new Map();
child.stdout.on("data", (d) => {
  buf += d.toString();
  let idx;
  while ((idx = buf.indexOf("\n")) >= 0) {
    const line = buf.slice(0, idx).trim();
    buf = buf.slice(idx + 1);
    if (!line) continue;
    let msg;
    try { msg = JSON.parse(line); } catch { continue; }
    if (msg.id !== undefined && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  }
});

function request(id, method, params) {
  return new Promise((resolve) => {
    pending.set(id, resolve);
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
  });
}

const init = await request(1, "initialize", {
  protocolVersion: "2024-11-05",
  capabilities: {},
  clientInfo: { name: "probe", version: "0.0.0" }
});
if (!init.result) { console.error("init failed:", JSON.stringify(init)); process.exit(1); }
child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");

const res = await request(2, "tools/call", { name: tool, arguments: JSON.parse(argsJson) });
const text = res.result?.content?.[0]?.text ?? JSON.stringify(res);
console.log("=== RESULT ===");
console.log(text);
console.log("=== isError:", res.result?.isError);
child.kill();
process.exit(0);

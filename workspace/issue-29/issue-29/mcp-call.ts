// Minimal MCP stdio client: spawn a server, mark initialized, call one tool, print the text.
import { spawn } from "child_process";

const [serverPath, cwd, toolName, ...toolArgParts] = process.argv.slice(2);
const toolArgs = JSON.parse(toolArgParts.join(" "));

const child = spawn("bun", [serverPath], { cwd, stdio: ["pipe", "pipe", "pipe"] });
child.stdout.setEncoding("utf8");
child.stderr.on("data", (d) => process.stderr.write(`[server-stderr] ${d}`));

let buffer = "";
const pending = new Map();
let nextId = 1;

function parseFrame(chunk) {
  buffer += chunk;
  let sep;
  while ((sep = buffer.indexOf("\n")) >= 0) {
    const line = buffer.slice(0, sep).trim();
    buffer = buffer.slice(sep + 1);
    if (line.length > 0 && line.startsWith("{")) {
      try {
        deliver(JSON.parse(line));
      } catch (e) {
        // tolerate non-framed noise
      }
    }
  }
}

function deliver(msg) {
  const p = pending.get(msg.id);
  if (p) {
    pending.delete(msg.id);
    p(msg);
  }
}

child.stdout.on("data", parseFrame);

function request(method, params) {
  const id = nextId++;
  const payload = JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n";
  return new Promise((resolve, reject) => {
    pending.set(id, resolve);
    child.stdin.write(payload);
    setTimeout(() => reject(new Error(`timeout waiting for ${method}`)), 20000);
  });
}

await request("initialize", {
  protocolVersion: "2024-11-05",
  capabilities: {},
  clientInfo: { name: "repro", version: "0.0.1" }
});
child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized", params: {} }) + "\n");

const call = await request("tools/call", { name: toolName, arguments: toolArgs });
const isError = call.result.isError === true;
const text = call.result.content.map((c) => c.text).join("\n");
process.stderr.write(`--- isError: ${isError} ---\n`);
process.stdout.write(text);
child.kill();
process.exit(0);

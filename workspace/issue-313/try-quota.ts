import { antigravityDriver } from "/home/runner/work/hisho/hisho/engine/lib/adapters/antigravity/driver.ts";
const AGY = "/home/runner/work/_temp/antigravity-bin/agy";
const os = { detached: true, tagEnv: () => ({}), group: () => ({ add: () => true, kill() {} }), killTree() {}, cmdlineOf: () => "" } as any;
const d = antigravityDriver({ homes: () => [], os, find: () => ({ ok: true, path: AGY }) as any });
const rt = d.start({ agent: "a", sessionId: "s1", resume: false, title: "t", cwd: "/tmp", instructions: "", model: "gemini-4-hydrogen-high", tools: [], toolInstructions: "", toolKits: [], memoryDir: "/tmp/m", agentHome: "/tmp/ah", hishoHome: "/tmp/hh" } as any, { requestPermission: async () => ({ decision: "deny" }), log: (s: string) => console.error("log:", s), onSpawn() {} } as any);
const t0 = Date.now();
const r = await rt.usage!();
console.log(JSON.stringify({ ms: Date.now() - t0, ...r }, null, 1));
rt.close();

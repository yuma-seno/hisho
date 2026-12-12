// 実プロセスで確かめる（偽の codex を HISHO_CODEX に指す。本物の spawn を通す）
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { codexDriver } from "/home/runner/work/hisho/hisho/engine/lib/adapters/codex/driver.ts";
import { findCodex } from "/home/runner/work/hisho/hisho/engine/lib/adapters/codex/codex-path.ts";
import { processHost } from "/home/runner/work/hisho/hisho/engine/lib/boot/os-host.ts";

const home = mkdtempSync(join(tmpdir(), "codex-e2e-"));
process.env.HISHO_CODEX = "/tmp/atomaton-workspace/fake-codex";
process.env.HISHO_FAKE_OUT = join(home, "stdin.txt");

const d = codexDriver({ homes: () => [home], os: { ...processHost, kill: undefined } as any });
const find = () => findCodex();
console.log("preflight:", find());
const d2 = codexDriver({ homes: () => [home], os: processHost });
const logs: string[] = [];
const rt = d2.start(
  { agent: "e2e", sessionId: "c-1", resume: false, title: "t", cwd: home, instructions: "", tools: [], toolInstructions: "", toolKits: [], memoryDir: home, agentHome: home, hishoHome: home },
  { requestPermission: async () => ({ decision: "deny" }), log: (s) => logs.push(s), onSpawn: (pid) => console.log("spawned:", pid) },
);
rt.send({ id: "d-1", text: "こんにちは\n2 行目", fromHuman: true });
const evs: any[] = [];
for await (const e of rt.events) {
  evs.push(e);
  if (e.t === "state" && !e.busy) break;
}
console.log("events:", JSON.stringify(evs));
console.log("stdin delivered:", JSON.stringify(readFileSync(join(home, "stdin.txt"), "utf8")));
console.log("transcript:", readFileSync(join(home, "codex", "c-1.jsonl"), "utf8"));
await new Promise((r) => setTimeout(r, 200));
console.log("after exit events:", JSON.stringify(evs));
rt.close();

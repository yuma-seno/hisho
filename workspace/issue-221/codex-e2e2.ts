import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { codexDriver } from "/home/runner/work/hisho/hisho/engine/lib/adapters/codex/driver.ts";
import { processHost } from "/home/runner/work/hisho/hisho/engine/lib/boot/os-host.ts";

const home = mkdtempSync(join(tmpdir(), "codex-e2e2-"));
process.env.HISHO_CODEX = "/tmp/atomaton-workspace/fake-codex";
process.env.HISHO_FAKE_ARGS = join(home, "args.txt");
process.env.HISHO_FAKE_OUT = join(home, "stdin.txt");

const d = codexDriver({ homes: () => [home], os: processHost });
const rt = d.start(
  { agent: "e2e", sessionId: "c-2", resume: false, title: "t", cwd: home, instructions: "", tools: [], toolInstructions: "", toolKits: [], memoryDir: home, agentHome: home, hishoHome: home, model: "gpt-5-codex", effort: "high", driverConfig: { sandbox: "workspace-write" } },
  { requestPermission: async () => ({ decision: "deny" }), log: (s) => console.log("LOG", s), onSpawn: (pid) => console.log("spawned:", pid) },
);
const it = rt.events[Symbol.asyncIterator]();
rt.send({ id: "d-1", text: "1 通目", fromHuman: true });
for (;;) { const r = await it.next(); console.log("ev", JSON.stringify(r.value)); if (r.value?.t === "state") break; }
rt.send({ id: "d-2", text: "2 通目", fromHuman: true });
for (;;) { const r = await it.next(); console.log("ev", JSON.stringify(r.value)); if (r.value?.t === "state") break; }
console.log("args:\n" + readFileSync(join(home, "args.txt"), "utf8"));
console.log("stdin:\n" + readFileSync(join(home, "stdin.txt"), "utf8"));
console.log("hasConversation:", d.hasConversation("c-2"), "delivered:", [...d.confirmDelivered("c-2", ["d-1", "d-2"])]);
console.log("items:", d.readTranscript("c-2", undefined, { label: "x", labelOf: (n: string) => n }).items.map((i) => [i.kind, i.text]));
rt.close();

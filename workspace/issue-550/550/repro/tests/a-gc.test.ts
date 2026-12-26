import { test, expect, afterAll } from "bun:test";
globalThis.writers = [];
for (let i = 0; i < 3; i++) { const w = Bun.stderr.writer(); w.write(""); w.flush(); globalThis.writers.push(w); }
test("passes", async () => {
  await Bun.sleep(0);
  Bun.spawnSync({ cmd: ["true"], stdout: "pipe", stderr: "ignore", get maxBuffer() { Bun.gc(true); globalThis.writers = null; return undefined; } });
  expect(1).toBe(1);
});
test("spawnSync after GC", () => {
  const r = Bun.spawnSync({ cmd: ["sh", "-c", "sleep 0.2; echo hi"], stdout: "pipe", stderr: "pipe" });
  expect(r.stdout.toString()).toBe("hi\n");
}, 5000);

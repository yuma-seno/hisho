import { test } from "bun:test";
test("self", () => {
  const r = Bun.spawnSync(["ps", "-o", "args=", "-p", String(process.pid)], { stdout: "pipe" });
  console.log("SELFPS", JSON.stringify(r.stdout.toString()));
  const c = Bun.spawnSync(["cat", `/proc/${process.pid}/cmdline`], { stdout: "pipe" });
  console.log("SELFCMD", JSON.stringify(c.stdout.toString()));
});

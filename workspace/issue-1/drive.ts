// publish() を、gh だけ差し替えて最後まで流す（git・tar・pack・npx は本物）
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { publish, type Deps, type Run } from "/home/runner/work/hisho/hisho/dev/release/release.ts";

const root = "/home/runner/work/hisho/hisho";
const real = (cmd: string, args: string[], cwd: string): Run => {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { code: r.status ?? 1, out: String(r.stdout ?? ""), err: String(r.stderr ?? "") + (r.error ? String(r.error) : "") };
};
const created: string[] = [];
const d: Deps = {
  root,
  pkg: JSON.parse(readFileSync(join(root, "package.json"), "utf8")),
  pack: (out) => {
    const r = real("bun", ["dev/release/pack.ts", out], root);
    if (r.code !== 0) throw new Error(r.err);
  },
  log: (l) => console.log("LOG:", l),
  sh: (cmd, args, o = {}) => {
    const cwd = o.cwd ?? root;
    const line = [cmd, ...args].join(" ");
    if (cmd === "gh" && args[0] === "release" && args[1] === "view") return { code: 1, out: "", err: "release not found" };
    if (cmd === "gh" && args[0] === "release" && args[1] === "create") {
      created.push(line);
      console.log("GH CREATE:", args.slice(2).join(" | "));
      return { code: 0, out: "https://example.invalid/release\n", err: "" };
    }
    console.log("SH:", line, "| cwd=", cwd);
    const r = real(cmd, args, cwd);
    console.log("   ->", r.code, (r.err || r.out).trim().split("\n").slice(-2).join(" / ").slice(0, 300));
    return r;
  },
};
publish(d);
console.log("PUBLISH_OK, created:", created.length);

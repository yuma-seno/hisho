// hisho archive <名前> [引数…] の中身（main.ts が呼ぶ）。bin/<名前>.ts・daemon/<名前>.ts か、取り込み口のスクリプトを子として動かし、出力と終了コードをそのまま返す
// （各 TS は自分で Bun.argv を読むので、並びを変えない）
import { resolveScript } from "./resolve-script.ts";

export async function archiveMain(argv: string[], io: { log: (s: string) => void; err: (s: string) => void } = { log: console.log, err: console.error }): Promise<number> {
  const [name, ...rest] = argv;
  const r = await resolveScript(name === "--help" || name === "-h" ? "" : (name ?? ""));
  if (!name || name === "--help" || name === "-h") {
    io.log(`使い方：hisho archive <名前> [引数…]\n名前：${"names" in r ? r.names.join("・") : ""}（supervise は restart か stop を付ける）`);
    return name ? 0 : 2;
  }
  if (name === "supervise" && !["restart", "stop"].includes(rest[0] ?? "")) {
    io.err("hisho archive supervise は restart か stop を付ける（親はサーバーが起こす。ここでは起こさない）");
    return 2;
  }
  if ("names" in r) {
    io.err(`hisho archive: 知らない名前（${name}）。あるのは ${r.names.join("・")}`);
    return 2;
  }
  const p = Bun.spawn([process.execPath, r.script, ...rest], { stdin: "inherit", stdout: "inherit", stderr: "inherit" });
  return await p.exited;
}

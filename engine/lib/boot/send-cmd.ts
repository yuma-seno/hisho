// hisho send <宛先> [本文…]：外（ほかの道具・端末のスクリプト）から、エージェントに依頼を送る（main.ts から呼ぶ。設計 5 章）。
// ワークスペースの data/send/ に 1 通置くだけで、サーバーへは HTTP を挟まない（届けるのはサーバーの見回り。止まっている間に置いたものは次の起動で届く）。
// 本文は引数、無ければ標準入力（- でも標準入力）。ワークスペースは main.ts が決めて HISHO_WORKSPACE に入れてある
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { AGENTS_DIR, agentDir, NAME_RE, SECRETARY } from "../app/paths.ts";
import { append } from "../app/send-queue.ts";

const USAGE = "使い方: hisho send <宛先> [本文…]（本文を省くか - にすると、標準入力から読む）";

// 今いるエージェント（秘書と、agents/ の定義のあるフォルダ）。宛先の確かめと、断り文の一覧に使う
function names(): string[] {
  const out: string[] = [];
  if (existsSync(join(agentDir(SECRETARY), "agent.md"))) out.push(SECRETARY);
  try {
    for (const d of readdirSync(AGENTS_DIR, { withFileTypes: true }))
      if (d.isDirectory() && NAME_RE.test(d.name) && d.name !== SECRETARY && existsSync(join(AGENTS_DIR, d.name, "agent.md"))) out.push(d.name);
  } catch {}
  return out;
}

// --workspace（とその値）は main.ts が使う。宛先・本文には数えない
function positional(argv: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--workspace") i++;
    else if (!argv[i].startsWith("--workspace=")) out.push(argv[i]);
  }
  return out;
}

export async function sendCommand(argv: string[]): Promise<number> {
  const [to, ...rest] = positional(argv);
  if (!to) {
    console.error(USAGE);
    return 1;
  }
  const here = names();
  if (!here.includes(to)) {
    console.error(`エージェントがない: ${to}（いるもの: ${here.join(", ")}）`);
    return 1;
  }
  // 本文：引数をつなぐ。無い・- のときは標準入力（パイプで渡せる）。前後の空白は落とす（echo の改行を本文にしない）
  const text = (rest.length === 0 || (rest.length === 1 && rest[0] === "-") ? await Bun.stdin.text() : rest.join(" ")).trim();
  if (!text) {
    console.error(`本文が空なので送らなかった。${USAGE}`);
    return 1;
  }
  append(to, text);
  console.log(`送った: ${to}（サーバーの見回りが届ける。サーバーが止まっていれば、次の起動で届く）`);
  return 0;
}

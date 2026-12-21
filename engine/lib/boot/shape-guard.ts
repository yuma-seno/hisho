// 起動の前に、ワークスペースの形が今の版で動かせるものかを見る（#446・#451 で形が変わった）。
// 足りないものを既定で補って黙って動くと、秘書が別の会話になり、保存庫の新着も誰にも届かない。だから止めて、直し方を知らせる。
// 自動では移さない：移行の手順 2・3 は、何を残し何をしまうかの判断が要り、それは秘書（と利用者）の仕事
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MIGRATION = [
  "移行の手順（PR #466）:",
  "  1. secretary/ を agents/secretary/ へ移す",
  "  2. 旧 memory/・自動メモリ・work/knowledge/ を shared/memory/ へ移すか、アーカイブへ移す",
  "  3. secretary/work/ の終わったファイルをアーカイブへ移す",
  "  4. 既存エージェントに memory/MEMORY.md と work/archive/ を足す",
  "  5. 旧パスの画像・リンクの表示を確かめる",
  "  6. agents/secretary/agent.md の先頭の設定に archive: notify を手で足す",
];

// 古い形：直下に secretary/agent.md があり、agents/secretary/agent.md が無い。知らせの本文（古い形でなければ null）
export function oldShapeNotice(ws: string): string | null {
  if (!existsSync(join(ws, "secretary", "agent.md")) || existsSync(join(ws, "agents", "secretary", "agent.md"))) return null;
  return ["古い形のワークスペースなので起動しない（agents/secretary/agent.md が無い）。このまま動かすと、秘書が既定の定義で別の会話になり、今までの会話・書き足し・設定が効かなくなる。", ...MIGRATION].join("\n");
}

// agent.md の先頭の設定に archive: notify があるか（agents.ts の読み方と同じ：notify だけを受け取りとみなす）
function notifies(file: string): boolean {
  try {
    const m = readFileSync(file, "utf8").replace(/^﻿/, "").replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---/);
    const y: any = m ? Bun.YAML.parse(m[1]) : null;
    return !!y && typeof y === "object" && y.archive === "notify";
  } catch {
    return false;
  }
}

// 保存庫が設定されているのに、新着の受け取り手（archive: notify のエージェント）が 0 人のとき、その知らせの本文（そうでなければ null）
export function noRecipientNotice(ws: string, archiveConfigured: boolean): string | null {
  if (!archiveConfigured) return null;
  const dir = join(ws, "agents");
  let any = false;
  try {
    for (const d of readdirSync(dir, { withFileTypes: true })) if (d.isDirectory() && !d.name.startsWith("_") && notifies(join(dir, d.name, "agent.md"))) any = true;
  } catch {}
  if (any) return null;
  return "保存庫が設定されているのに、新着を受け取るエージェントが 0 人なので起動しない（このまま動かすと、新着は誰にも届かない）。受け取らせるエージェントの agents/<名前>/agent.md の先頭の設定（--- の囲みの中）に archive: notify を足す（ふつうは agents/secretary/agent.md）。";
}

// 知らせを標準エラーと data/server.log に出して、終わりの印の 2 を返す
export function refuse(ws: string, msg: string): number {
  console.error(msg);
  try {
    mkdirSync(join(ws, "data"), { recursive: true });
    appendFileSync(join(ws, "data", "server.log"), `${new Date().toISOString()} ${msg}\n`);
  } catch {}
  return 2;
}

// 置いた agent.md を、各実行体の定義の読み方に通して、起動に渡る model・effort を見る（確認用の使い捨て）
import { readFileSync } from "node:fs";
import { codexDefReader } from "/home/runner/work/hisho/hisho/engine/lib/adapters/codex/definition.ts";
import { antigravityDefReader } from "/home/runner/work/hisho/hisho/engine/lib/adapters/antigravity/definition.ts";
import { claudeDefReader } from "/home/runner/work/hisho/hisho/engine/lib/adapters/claude-code/definition.ts";

const file = process.argv[2];
const raw = readFileSync(file, "utf8");
const settings = raw.slice(4, raw.indexOf("\n---", 3));
const meta = Bun.YAML.parse(settings);
console.log("meta:", JSON.stringify(meta));
for (const [name, r] of [["codex", codexDefReader], ["antigravity", antigravityDefReader], ["claude-code", claudeDefReader]] as const) {
  const c = r.read("/tmp", meta);
  console.log(`${name}: model=${JSON.stringify(c.model)} effort=${JSON.stringify(c.effort)}`);
}

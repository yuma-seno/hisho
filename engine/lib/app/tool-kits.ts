// 道具（tools\<名前>\ の「コマンド＋SKILL.md」）の選び方。一覧の正本は版のフォルダの package.json の "hisho.tools"（名前 → { default, os }）。
// エージェントは agent.md の先頭に `tools: [github-watch]` と書いて選ぶ。書かなければ default: true のもの。
// 知らない名前は定義の誤り（読めない定義と同じ扱い）。OS に合わない道具（os に入っていない）と、エンジンに組み込まれて無くなった道具（RETIRED。古い定義に残っている）は黙って外す
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import pkg from "../../../package.json" with { type: "json" };

export type ToolManifest = Record<string, { default?: boolean; os?: string[] }>;

const MANIFEST = ((pkg as { hisho?: { tools?: ToolManifest } }).hisho?.tools ?? {}) as ToolManifest;
const PACKAGE_ROOT = resolve(import.meta.dir, "..", "..", ".."); // このエンジンの版のフォルダの根（current ではない。起こし直しを待つ間に古いエンジンと新しい道具が混ざらない）

// エンジンに組み込まれて、道具でなくなったもの（時計・保存庫は t225 で組み込まれ、道具 remind_*・offday_*・archive_search になった）。定義の tools に書いてあっても、誤りにせず無いことにする
export const RETIRED = ["clock", "chat-archive"];
const usable = (m: ToolManifest, id: string, platform: string) => !m[id]?.os || m[id]!.os!.includes(platform);

// tools 欄を道具の名前の並びにする。欄が無ければ既定（default: true）のもの
export function toolsOf(raw: unknown, manifest: ToolManifest = MANIFEST, platform: string = process.platform): string[] {
  const ids = raw === undefined || raw === null ? Object.keys(manifest).filter((id) => manifest[id]!.default) : raw;
  if (!Array.isArray(ids)) throw new Error("tools が [名前, …] の形になっていない");
  const out: string[] = [];
  for (const v of ids) {
    const id = typeof v === "string" ? v.trim() : "";
    if (RETIRED.includes(id)) continue;
    if (!Object.hasOwn(manifest, id)) throw new Error(`tools に知らない道具「${String(v)}」がある（使えるのは: ${Object.keys(manifest).join("・") || "なし"}）`);
    if (usable(manifest, id, platform) && !out.includes(id)) out.push(id);
  }
  return out;
}

// 控えた道具の名前を今の一覧に合わせる（今は無い・この OS に合わないものは外す。誤りにはしない）
export const restoreTools = (saved: string[] | undefined, manifest: ToolManifest = MANIFEST, platform: string = process.platform): string[] =>
  saved === undefined ? toolsOf(undefined, manifest, platform) : saved.filter((id) => !RETIRED.includes(id) && Object.hasOwn(manifest, id) && usable(manifest, id, platform));

// この版の道具の根（Claude Code にはプラグインとして渡す）
export const toolRoot = (id: string) => join(PACKAGE_ROOT, "tools", id);

// エンジンが持つスキル（<パッケージ>/base/claude-code/plugins/<名前>/skills/…）。更新のたびに版のフォルダごと入れ替わる（ワークスペースには置かない）。
// 名前はフォルダ名：hisho（全員。hisho:deck-making・hisho:receivers・hisho:writing・hisho:review-and-test・hisho:sources）、hisho-secretary（秘書だけ。hisho-secretary:onboarding・hisho-secretary:scheduling・hisho-secretary:checkups・hisho-secretary:agents・hisho-secretary:knowledge）。
// ワークスペースの secretary/ フォルダ（プラグイン名 secretary）と名前が重ならないよう、secretary 名のプラグインにはしない
export const ENGINE_SKILL_PLUGINS = { all: "hisho", secretary: "hisho-secretary" } as const;
export const skillRoot = (id: string) => join(PACKAGE_ROOT, "base", "claude-code", "plugins", id);

// 渡す根：ワークスペースの skills-add/ に書き足しがあれば、起動のたびに boot/skill-adds.ts が .hisho/plugins/<名前>/ に合成して書き出すので、そちら。
// 書き足しが無ければ版のフォルダの根（そのまま）。ws はワークスペース（既定は動いているワークスペース）
export const engineSkillKits = (isSecretary: boolean, ws: string = process.env.HISHO_WORKSPACE ?? "") => {
  const ids: string[] = [ENGINE_SKILL_PLUGINS.all, ...(isSecretary ? [ENGINE_SKILL_PLUGINS.secretary] : [])];
  return ids.map((id) => ({ id, root: composedRoot(ws, id) ?? skillRoot(id) }));
};

// 道具の渡し方（実行体ごと）。plugin は根（ツールの tools/<名前>/ と、エンジンのスキル base/claude-code/plugins/<名前>/）を
// プラグインとして渡す。mcp は根を渡さず、ToolDef を MCP ブリッジ（lib/mcp/endpoint.ts・bridge.ts）越しに渡す。none は渡さない。
// 根を読めるのはプラグインの口がある実行体だけなので、渡す根を選ぶのもここ 1 か所で決める（各 driver の先頭のコメントが、自分の渡し方を名乗る）
export type ToolRoute = "plugin" | "mcp" | "none";
export const toolRouteOf = (runtime: string): ToolRoute => (runtime === "claude-code" ? "plugin" : runtime === "antigravity" || runtime === "codex" ? "mcp" : "none");

// この会話に渡す根（プラグインとして渡せる実行体だけ。MCP ブリッジの実行体は、根ではなく ToolDef を受け取る）
export const toolKitsFor = (runtime: string, isSecretary: boolean, tools: string[], ws?: string): { id: string; root: string }[] =>
  toolRouteOf(runtime) === "plugin" ? [...engineSkillKits(isSecretary, ws), ...tools.map((id) => ({ id, root: toolRoot(id) }))] : [];

const composedRoot = (ws: string, id: string) => {
  if (!ws) return undefined;
  const root = join(ws, ".hisho", "plugins", id);
  return existsSync(root) ? root : undefined;
};

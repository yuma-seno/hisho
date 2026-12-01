// 画面から添えた画像を、届け先のエージェントの uploads に置く（web.ts の分割：画像の保存）
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { agentDir, agentRel } from "../app/paths.ts";
import { log } from "../core/util.ts";

// 画面から添えた画像を、届け先のエージェントの uploads\ に置く（エージェントは、本文の [画像] のパスを Read で見る）。置けたもののパスを返す
const IMAGE_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
export function saveUploads(agent: string, list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  const out: string[] = [];
  for (const im of list.slice(0, 10)) {
    const ext = IMAGE_TYPES[String((im as any)?.type)];
    const data = String((im as any)?.data ?? "");
    if (!ext || !data || data.length > 12 * 1024 * 1024) continue;
    const d = new Date();
    const p2 = (n: number) => String(n).padStart(2, "0");
    const name = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}-${randomBytes(3).toString("hex")}.${ext}`;
    try {
      mkdirSync(join(agentDir(agent), "uploads"), { recursive: true });
      writeFileSync(join(agentDir(agent), "uploads", name), Buffer.from(data, "base64"));
      out.push(`${agentRel(agent)}/uploads/${name}`);
    } catch (e) {
      log(`画像を置けなかった: ${e}`);
    }
  }
  return out;
}

export const withImages = (text: unknown, imgs: string[]) => [typeof text === "string" ? text.trim() : "", ...imgs.map((p) => `[画像] ${p}`)].filter(Boolean).join("\n");

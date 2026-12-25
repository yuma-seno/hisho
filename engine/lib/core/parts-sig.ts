// 定義のフォルダの部品（skills/ など）の中身の印（ファイルの大きさと更新時刻）。部品が 1 つも無ければ空文字。
// 実行体の読み方（DefReader）の sig に混ぜて、部品が変わった会話を起こし直させる
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export function partsSig(dir: string, parts: string[]): string {
  const rows: string[] = [];
  for (const p of parts) {
    const abs = join(dir, p);
    try {
      if (statSync(abs).isFile()) {
        const s = statSync(abs);
        rows.push(`${p}:${s.size}:${s.mtimeMs}`);
        continue;
      }
      for (const f of readdirSync(abs, { recursive: true }) as string[]) {
        const s = statSync(join(abs, f));
        if (s.isFile()) rows.push(`${p}/${f}:${s.size}:${s.mtimeMs}`);
      }
    } catch {}
  }
  return rows.sort().join("\n");
}

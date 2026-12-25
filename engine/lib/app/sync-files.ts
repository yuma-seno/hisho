// エンジンが書き出すフォルダ（合成したスキル・エージェントごとのスキルの根）を、決まった中身にそろえる
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmdirSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// 書き出し先を files（dir からの相対 → 中身）のとおりにする：files に無いファイルと、空になったフォルダは消し、違うものだけ書く（tmp に書いてから rename）。
// 書いたものを返す
export function syncFiles(dir: string, files: Map<string, Buffer>): string[] {
  if (existsSync(dir)) {
    for (const rel of filesIn(dir)) if (!files.has(rel)) rmSync(join(dir, rel));
    removeEmptyDirs(dir);
  }
  const written: string[] = [];
  for (const [rel, bytes] of files) {
    const to = join(dir, rel);
    if (existsSync(to)) {
      try {
        if (readFileSync(to).equals(bytes)) continue;
      } catch {}
    }
    mkdirSync(dirname(to), { recursive: true });
    const tmp = `${to}.tmp-${process.pid}`;
    try {
      writeFileSync(tmp, bytes);
      renameSync(tmp, to);
    } catch (e) {
      try {
        unlinkSync(tmp);
      } catch {}
      throw e;
    }
    written.push(rel);
  }
  return written;
}

// フォルダの中のファイル（rel は / 区切り）
export function filesIn(root: string, rel = ""): string[] {
  const out: string[] = [];
  for (const d of readdirSync(rel ? join(root, rel) : root, { withFileTypes: true })) {
    const r = rel ? `${rel}/${d.name}` : d.name;
    if (d.isDirectory()) out.push(...filesIn(root, r));
    else if (d.isFile()) out.push(r);
  }
  return out;
}

function removeEmptyDirs(dir: string) {
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const sub = join(dir, d.name);
    removeEmptyDirs(sub);
    if (!readdirSync(sub).length) rmdirSync(sub);
  }
}

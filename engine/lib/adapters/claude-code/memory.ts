// 自動メモリをワークスペースの中（<ワークスペース>/memory/）に置く（hisho init から使う。設計は docs/dev/design.md の 3 章）
// 1. <ワークスペース>/.claude/settings.local.json の autoMemoryDirectory に、その絶対パスを書く（ほかのキーと字下げは残す）
//    書いた値は data/memory-dir.json に控える。今の値が控えと同じなら init が書いたものなので、
//    ワークスペースを移したあとの init し直しで、新しい場所に書き直す。控えと違う値は利用者が決めたものなので、書き換えない
// 2. 設定がまだ無く、前の置き場所（~/.claude/projects/<名前>/memory/）にメモリがあり、memory/ が空なら、写す（前の方は消さない）。
//    写すのは設定を書く前（途中で落ちたら、次の回で写し直せる）。前の置き場所を決められないときは、設定を書かない
// 何をしたか・しなかったかの文を返す（何もなければ空）。失敗しても投げず、設定を書かずに文で返す。
// claude には Claude Code の置き場所（~/.claude）を渡す（試験で差し替える）
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { memoryDir, same } from "../../core/memory-dir.ts"; // メモリの置き場所と「同じ場所か」はエンジンの考え（核）。ここは、それを Claude Code の設定に書く
import { projectName } from "./claude-home.ts";

export const settingsFile = (ws: string) => join(resolve(ws), ".claude", "settings.local.json");
export const recordFile = (ws: string) => join(resolve(ws), "data", "memory-dir.json"); // init が書いた値の控え（ワークスペースごと運ばれる）
const KEY = "autoMemoryDirectory";

// メモリの名前を決めるルート：git リポジトリの中なら git のルート（公式資料）、そうでなければワークスペース自身。
// worktree（.git がファイル）は、元のリポジトリから決まるので分からない（null）
export function projectRoot(ws: string): string | null {
  for (let d = resolve(ws); ; d = dirname(d)) {
    const g = join(d, ".git");
    if (existsSync(g)) return statSync(g).isDirectory() ? d : null;
    if (dirname(d) === d) return resolve(ws);
  }
}

// 前の置き場所（今は Claude Code の既定）。決められなければ null
export function oldMemoryDir(ws: string, claude: string): string | null {
  const root = projectRoot(ws);
  const name = root && projectName(root);
  return name ? join(claude, "projects", name, "memory") : null;
}

// フォルダの中身の名前。無い（ENOENT）ときだけ空。フォルダでなければ null。ほかのエラーは投げる（失敗として扱う）
export function entries(d: string): string[] | null {
  try {
    return statSync(d).isDirectory() ? readdirSync(d) : null;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}
export const hasEntries = (d: string) => (entries(d)?.length ?? 0) > 0;
const files = (d: string) => (readdirSync(d, { recursive: true }) as string[]).filter((f) => statSync(join(d, f)).isFile()).length;

// 一時ファイルに書いてから rename する（途中で止まっても元のファイルを壊さない）
function writeAtomic(file: string, text: string) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  try {
    writeFileSync(tmp, text);
    renameSync(tmp, file);
  } catch (e) {
    rmSync(tmp, { force: true });
    throw e;
  }
}

// JSON のオブジェクトを読む。無ければ {}、壊れている・オブジェクトでなければ null
function readObject(file: string): { obj: Record<string, unknown>; text: string } | null {
  if (!existsSync(file)) return { obj: {}, text: "" };
  const text = readFileSync(file, "utf8");
  try {
    const body = text.replace(/^﻿/, "");
    const j = body.trim() ? JSON.parse(body) : {};
    if (!j || typeof j !== "object" || Array.isArray(j)) return null;
    return { obj: j, text };
  } catch {
    return null;
  }
}

// 元のファイルの字下げ（最初の字下げのある行）に合わせる。分からなければ 2 字。BOM・末尾の改行の有無も元に合わせる
function writeSettings(file: string, obj: Record<string, unknown>, orig: string) {
  const indent = orig.match(/^([ \t]+)\S/m)?.[1] ?? "  ";
  const bom = orig.startsWith("﻿") ? "﻿" : "";
  const eol = orig && !orig.endsWith("\n") ? "" : "\n";
  writeAtomic(file, bom + JSON.stringify(obj, null, indent) + eol);
}

export function setupMemory(ws: string, claude: string): string[] {
  try {
    return run(ws, claude);
  } catch (e) {
    return [`メモリの置き場所を設定できなかったので、設定は書いていない（${e instanceof Error ? e.message : String(e)}）。原因を直してから入れ直す`];
  }
}

function run(ws: string, claude: string): string[] {
  const out: string[] = [];
  const want = memoryDir(ws);
  const file = settingsFile(ws);
  const rec = recordFile(ws);

  const s = readObject(file);
  if (!s) return [`${file} が JSON として読めないので、メモリの置き場所は書いていない（メモリは今の場所のまま）。直してから入れ直す`];
  const cfg = s.obj;
  const recorded = readObject(rec)?.obj[KEY]; // 控え：init が前に書いた値（無い・壊れていれば undefined）
  const write = () => {
    mkdirSync(want, { recursive: true });
    writeAtomic(rec, JSON.stringify({ [KEY]: want }, null, 2) + "\n"); // 控えが先（設定が書けなくても、控えだけなら害がない）
    cfg[KEY] = want;
    writeSettings(file, cfg, s.text);
  };

  if (Object.hasOwn(cfg, KEY)) {
    const cur = cfg[KEY];
    if (typeof cur === "string" && same(cur, want)) {
      // すでに今の場所。控えが違えば（手で書いたときなど）控えを合わせる
      mkdirSync(want, { recursive: true });
      if (typeof recorded !== "string" || !same(recorded, want)) writeAtomic(rec, JSON.stringify({ [KEY]: want }, null, 2) + "\n");
    } else if (typeof cur === "string" && typeof recorded === "string" && same(cur, recorded)) {
      // init が書いた値のまま、ワークスペースが移った。新しい場所に書き直す（メモリはワークスペースごと来ているので写さない）
      write();
      out.push(`ワークスペースの場所が変わっていたので、メモリの置き場所を書き直した: ${file}（autoMemoryDirectory = ${want}）`);
    } else {
      return [`${file} の autoMemoryDirectory に別の値が入っているので、書き換えていない（${JSON.stringify(cur)}）。この仕組みは ${want} に置く前提。そのままでよいか確かめる（メモリは写していない）`];
    }
    return out;
  }

  // 設定がまだ無い。前の置き場所が決められなければ、何も変えない
  const old = oldMemoryDir(ws, claude);
  if (!old)
    return [`前の置き場所が分からない（git の worktree の中か、パスが長すぎる）ので、メモリの置き場所は変えていない（設定を書いていない）。変えるなら手で、${want} に前のメモリを写し、${file} の ${KEY} に ${want} を書く`];

  const now = entries(want);
  if (!now) throw new Error(`${want} がフォルダではない`);
  if (hasEntries(old)) {
    if (now.length === 0) {
      // 途中で止まっても半端なものを残さない（前の回の .copying は消す）
      const tmp = `${want}.copying`;
      rmSync(tmp, { recursive: true, force: true });
      try {
        cpSync(old, tmp, { recursive: true });
        rmSync(want, { recursive: true, force: true });
        renameSync(tmp, want);
      } catch (e) {
        rmSync(tmp, { recursive: true, force: true });
        throw e;
      }
      out.push(`前のメモリを写した: ${old} → ${want}（${files(want)} ファイル。前の場所は消していない。直接 claude を起動するときは、フォルダを信頼したあとから前の場所は使われなくなる）`);
    } else out.push(`${want} が空でないので、前のメモリは写していない（前の置き場所: ${old}）。写すなら、中身を確かめて手で`);
  }
  write();
  out.push(`メモリの置き場所を設定した: ${file}（autoMemoryDirectory = ${want}）`);
  return out;
}

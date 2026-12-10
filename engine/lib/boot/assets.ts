// 画面（public/）とひな形（template/）、決まりの本文（base/）の読み出し。ディスクから読む
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import * as stage from "../../../install/stage.cjs";
import { appHome, chatArchiveHome } from "../os/app-home.ts";
import { applySections, type SectionContext } from "../core/sections.ts";

const ENGINE = resolve(import.meta.dir, "..", "..");
const PUBLIC_DIR = join(ENGINE, "public");
const TEMPLATE_DIR = join(ENGINE, "template");

// 画面のファイル。rel は public/ からの相対（"index.html"・"js/app.js"）。無ければ null。外へ出るパスは呼ぶ側が断る
export function publicFile(rel: string): Blob | null {
  rel = rel.replaceAll("\\", "/");
  try {
    const abs = join(PUBLIC_DIR, rel);
    return statSync(abs).isFile() ? Bun.file(abs) : null;
  } catch {
    return null;
  }
}

// 画面の /vendor/marked.js は public/vendor/ の普通のファイル（外の部品は mermaid と同じく public/vendor/ に置く）。
// 出どころ（mermaid の記録と同じ書き方）：npm の marked@18.1.3 の lib/marked.esm.js をそのまま置いた（tarball の sha512 は
// 9ChMH8EVVgjgID49nsL6IWxWk5c6GtAsq/xw7U1ggkjkU5AGuv68oLTVlFRtvcUYZtpbNyjyvGo3YDu0fGapiw==。npm の dist.integrity と一致、ファイルは tarball の中身とバイト単位で同じ）。LICENSE は marked-LICENSE.txt。
// 更新は、npm view marked version で新しい版が出ていないか見る → 同じ形で置き直し、この版と sha512・ファイル先頭の版を書き換える（過去に ReDoS の修正が出ている部品）

// ひな形のファイル一覧。相対パスは template/ から（層のフォルダ名・.tmpl 付きのまま。層を選んで置き先を決めるのは init.ts）。
export type TemplateFile = { rel: string; bytes: () => Promise<Uint8Array> };
export function templateFiles(): TemplateFile[] {
  const out: TemplateFile[] = [];
  for (const f of readdirSync(TEMPLATE_DIR, { recursive: true }) as string[]) {
    const abs = join(TEMPLATE_DIR, f);
    if (statSync(abs).isFile()) out.push({ rel: f.replaceAll("\\", "/"), bytes: () => Bun.file(abs).bytes() });
  }
  return out;
}

// エンジンが持つ共通の決まり（<パッケージ>/base/。engine/ の隣）。rel は base/ からの相対（"common/AGENTS.md"）。書き込みは base.ts
const BASE_DIR = resolve(ENGINE, "..", "base");

// 決まりの本文を出すときの文脈：OS と、使っている機能（保存庫の設定がある・受信の部品がある）。試験は引数で差し替える。
// 機能の有無は読むたびに確かめる（保存庫の設定は後から置けるので、一度決めたら変わらないものとして扱わない）
export function baseContext(platform: string = process.platform, ws: string = process.env.HISHO_WORKSPACE ?? ""): SectionContext {
  return { platform, archive: existsSync(archiveSettingsPath()), receivers: hasReceivers(ws) };
}

// 保存庫の設定の置き場所（archive/lib/paths.ts の SETTINGS_PATH と同じ。あちらの家の解き方は os/app-home.ts の chatArchiveHome と同じ約束）
const archiveSettingsPath = () => process.env.CHAT_ARCHIVE_SETTINGS || join(chatArchiveHome(), "settings.json");

// 受信の部品がワークスペースに置かれているか（receivers/adapters/<名前>/。保存庫の部品の置き場所）
function hasReceivers(ws: string): boolean {
  if (!ws) return false;
  try {
    return readdirSync(join(ws, "receivers", "adapters"), { withFileTypes: true }).some((d) => d.isDirectory());
  } catch {
    return false;
  }
}

// 決まりの本文。`<!-- if:条件 -->` の段は、今の OS と使っている機能で要らないものを外して返す（core/sections.ts）
export const baseText = (rel: string, ctx: SectionContext = baseContext()): string =>
  applySections(readFileSync(join(BASE_DIR, rel), "utf8").replace(/\r\n/g, "\n"), ctx, rel);

// base/ の中のファイルを、会話の中から開けるパスで。版の写しから動いているときは、版で変わらない <家>/current/base/…（更新で版が入れ替わっても同じ。版のフォルダのパスは古くなる）。リポジトリから動かしているときは base/ そのもの
export function baseOpenPath(rel: string, home: string = appHome("hisho"), baseDir: string = BASE_DIR): string {
  return stage.isVersionCopy(home, resolve(baseDir, "..")) ? join(home, "current", "base", rel) : join(baseDir, rel);
}

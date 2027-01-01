// HTML の Canvas に描いた説明動画を、mp4 か webm に書き出す。使い方は USAGE。
// ブラウザ・ffmpeg・edge-tts は同梱せず、入れもしない。無ければ OS ごとの入れ方を出して 2 で終わる。道具は描き始める前にすべて確かめる。
// ffprobe は使わない（長さは `ffmpeg -i` で読める。要る道具を増やさない）。
// ブラウザの探し方は render と同じ（findBrowser。HISHO_BROWSER も効く）。ページの描き方と時間割の検査は video-page.ts
import { constants, copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { findBrowser } from "./cli.ts";
import { CJK, japaneseFont, openPage, type Page } from "./video-page.ts";

export type Machine = {
  platform: string;
  env: Record<string, string | undefined>;
  exists: (path: string) => boolean; // ブラウザの置き場所を見る
  which: (name: string) => string | null;
  run: (cmd: string[]) => { code: number; stdout: string; stderr: string };
  japaneseFont: (browser: string) => Promise<boolean>; // ブラウザを起こせなければ投げる
};

const REAL: Machine = {
  platform: process.platform,
  env: process.env,
  exists: existsSync,
  which: (name) => Bun.which(name),
  run: (cmd) => {
    const r = Bun.spawnSync(cmd);
    return { code: r.exitCode, stdout: r.stdout.toString(), stderr: r.stderr.toString() };
  },
  japaneseFont,
};

export const USAGE = `使い方:
  video doctor                          要る道具があるか調べる
  video init  <ページ.html>              ひな形を書き出す
  video check <ページ.html> [--preview <フォルダ>]
  video make  <ページ.html> <出力.mp4|.webm> [--narrate] [--voice <edge-tts の声>]`;

const MAX_BYTES = 50 * 1024 * 1024; // 問いのカードの video の上限（engine/lib/core/card-media.ts）
const TEMPLATE = join(import.meta.dir, "..", "skills", "explainer-video", "template.html");
const VOICES = { cjk: "ja-JP-NanamiNeural", latin: "en-US-AriaNeural" };
const FORMATS = {
  ".mp4": { video: "libx264", audio: "aac", args: ["-preset", "veryfast", "-crf", "20", "-movflags", "+faststart"] },
  ".webm": { video: "libvpx-vp9", audio: "libopus", args: ["-deadline", "good", "-cpu-used", "4", "-row-mt", "1", "-b:v", "0", "-crf", "33"] },
};
type Format = (typeof FORMATS)[keyof typeof FORMATS];

const FFMPEG_INSTALL: Record<string, string> = { win32: "winget install --id Gyan.FFmpeg -e", darwin: "brew install ffmpeg", linux: "sudo apt-get install ffmpeg" };
const EDGE_INSTALL: Record<string, string> = { win32: "python -m pip install edge-tts", darwin: "pipx install edge-tts", linux: "pipx install edge-tts" };
const installHint = (table: Record<string, string>, platform: string) => `入れ方：${table[platform] ?? table.linux}（入れた後は、端末と hisho を起動し直す）`;
const ffmpegMissing = (platform: string) => `ffmpeg が見つかりません。${installHint(FFMPEG_INSTALL, platform)}`;
const edgeMissing = (platform: string) => `edge-tts が見つかりません。${installHint(EDGE_INSTALL, platform)}`;

// 失敗の理由。main が出して 2 で終わる
class Stop extends Error {}

const browserOf = (m: Machine) => findBrowser({ platform: m.platform, exists: m.exists, which: m.which }, m.env.HISHO_BROWSER);

// ffmpeg にある エンコーダーの名前
function encodersOf(m: Machine, ffmpeg: string): Set<string> {
  const r = m.run([ffmpeg, "-hide_banner", "-encoders"]);
  return new Set(r.stdout.split("\n").map((line) => line.trim().split(/\s+/)[1]));
}

// edge-tts を起こすコマンド。pipx は edge-tts だけが PATH に出て、pip は python -m でしか起こせないことがある
function edgeTtsOf(m: Machine): string[] | null {
  const own = m.which("edge-tts");
  const commands = own ? [[own]] : [];
  for (const name of ["py", "python3", "python"]) {
    const python = m.which(name);
    if (python) commands.push([python, "-m", "edge_tts"]);
  }
  return commands.find((c) => m.run([...c, "--version"]).code === 0) ?? null;
}

async function doctor(m: Machine): Promise<number> {
  let failed = false;
  const ok = (name: string, detail: string) => console.log(`✓ ${name}：${detail}`);
  const ng = (name: string, detail: string) => {
    failed = true;
    console.log(`✗ ${name}：${detail}`);
  };

  const browser = browserOf(m);
  if (browser.path === null) {
    ng("ブラウザ", browser.message);
    console.log("· 日本語の書体：ブラウザが無いので調べていない");
  } else {
    try {
      const japanese = await m.japaneseFont(browser.path);
      ok("ブラウザ", browser.path);
      if (japanese) ok("日本語の書体", "描ける");
      else ng("日本語の書体", "無い（日本語が □ になる）。Noto Sans JP などの日本語の書体を入れる（Linux は sudo apt-get install fonts-noto-cjk）");
    } catch (e) {
      ng("ブラウザ", `起動できない：${browser.path}：${(e as Error).message.split("\n")[0]}`);
    }
  }

  const ffmpeg = m.which("ffmpeg");
  if (!ffmpeg) ng("ffmpeg", ffmpegMissing(m.platform));
  else {
    ok("ffmpeg", ffmpeg);
    const have = encodersOf(m, ffmpeg);
    for (const [ext, f] of Object.entries(FORMATS)) {
      for (const encoder of [f.video, f.audio]) {
        if (have.has(encoder)) ok(encoder, `${ext} の書き出しに使う`);
        else if (ext === ".mp4") ng(encoder, `ffmpeg に無い。全部入りの ffmpeg を入れ直す。${installHint(FFMPEG_INSTALL, m.platform)}`);
        else console.log(`· ${encoder}（任意）：ffmpeg に無い。${ext} は書き出せない`);
      }
    }
  }

  const edge = edgeTtsOf(m);
  if (edge) ok("edge-tts（任意）", edge.join(" "));
  else console.log(`· edge-tts（任意。ナレーションを付けるときだけ）：${edgeMissing(m.platform)}`);
  return failed ? 2 : 0;
}

function init(out: string): number {
  mkdirSync(dirname(resolve(out)), { recursive: true });
  try {
    copyFileSync(TEMPLATE, out, constants.COPYFILE_EXCL);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
    throw new Stop(`すでにあるので上書きしません：${resolve(out)}`);
  }
  console.log(`ひな形を書きました：${resolve(out)}`);
  return 0;
}

const requirePage = (path: string) => {
  if (!existsSync(path)) throw new Stop(`ページが無い：${resolve(path)}`);
};

// ページを開いて時間割を確かめる。描けない・時間割がおかしいものは、理由を出して止まる
async function withPage<T>(m: Machine, browser: string, path: string, use: (page: Page) => Promise<T>): Promise<T> {
  const page = await openPage(browser, path);
  try {
    if (page.problems.length) throw new Stop(page.problems.join("\n"));
    if (page.meta.narration.some((line) => line.text.match(CJK)) && !(await m.japaneseFont(browser))) {
      throw new Stop("日本語の書体が無く、文字が □ になります。video doctor で確かめてください。");
    }
    return await use(page);
  } finally {
    await page.close();
  }
}

async function check(m: Machine, path: string, preview: string): Promise<number> {
  requirePage(path);
  const browser = browserOf(m);
  if (browser.path === null) throw new Stop(browser.message);
  return withPage(m, browser.path, path, async (page) => {
    const written = await page.preview(preview);
    const { width, height, duration, frames, segs } = page.meta;
    console.log(`${path}：${width}×${height}・${duration} 秒・${frames} コマ`);
    for (const s of segs) console.log(`  ${s.s}–${s.e}  ${s.cap || "（導入）"}`);
    console.log("全部のコマが描けました。書き出す前に、次の絵を見てください：");
    for (const file of written) console.log(`  ${file}`);
    return 0;
  });
}

// ナレーションを 1 行ずつ音にして、コマ数の長さの 1 本の音声にする ffmpeg の引数を返す。
// amix で重ねず、無音と声を順につなぐ（amix は入力の数で音量を割り、止める指定は古い ffmpeg に無い）
function narrationArgs(m: Machine, ffmpeg: string, edge: string[], voice: string | undefined, page: Page, work: string): { inputs: string[]; filter: string } {
  const { narration, duration } = page.meta;
  if (!narration.length) throw new Stop("ナレーションを頼まれましたが、ページの NARRATION が空です。");
  const speaker = voice ?? (narration.some((line) => line.text.match(CJK)) ? VOICES.cjk : VOICES.latin);
  const inputs: string[] = [];
  const filters: string[] = [];
  const parts: string[] = [];
  let cursor = 0;
  const silence = (seconds: number, label: string) => {
    if (seconds <= 0.001) return;
    filters.push(`aevalsrc=0:d=${seconds.toFixed(3)}:s=48000[${label}]`);
    parts.push(`[${label}]`);
  };
  narration.forEach((line, i) => {
    const file = join(work, `line-${i + 1}.mp3`);
    const spoken = m.run([...edge, "--voice", speaker, `--text=${line.text}`, "--write-media", file]);
    if (spoken.code !== 0) throw new Stop(`edge-tts が ${i + 1} 行目で失敗しました（通信できるか確かめる）：${spoken.stderr.trim().split("\n").at(-1)}`);
    const found = m.run([ffmpeg, "-hide_banner", "-i", file]).stderr.match(/Duration: (\d+):(\d+):([\d.]+)/);
    if (!found) throw new Stop(`${i + 1} 行目の音の長さが読めません（edge-tts の出力が音声でない）`);
    const length = Number(found[1]) * 3600 + Number(found[2]) * 60 + Number(found[3]);
    const limit = narration[i + 1]?.start ?? duration;
    if (line.start + length > limit) throw new Stop(`${i + 1} 行目の声が次の行か終わりを ${(line.start + length - limit).toFixed(2)} 秒越えます。短くするか、その SEG を長くしてください。`);
    inputs.push("-i", file);
    silence(line.start - cursor, `gap${i}`);
    filters.push(`[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=mono[voice${i}]`);
    parts.push(`[voice${i}]`);
    cursor = line.start + length;
  });
  silence(duration - cursor, "tail");
  filters.push(`${parts.join("")}concat=n=${parts.length}:v=0:a=1[a]`);
  return { inputs, filter: filters.join(";") };
}

async function make(m: Machine, path: string, out: string, narrate: boolean, voice: string | undefined): Promise<number> {
  const format: Format | undefined = FORMATS[extname(out).toLowerCase() as keyof typeof FORMATS];
  if (!format) throw new Stop(`出力は mp4 か webm にしてください（問いのカードの video が受け付ける形）：${out}`);
  requirePage(path);

  const missing: string[] = [];
  const browser = browserOf(m);
  if (browser.path === null) missing.push(browser.message);
  const ffmpeg = m.which("ffmpeg");
  if (!ffmpeg) missing.push(ffmpegMissing(m.platform));
  else {
    const have = encodersOf(m, ffmpeg);
    const lacking = [format.video, ...(narrate ? [format.audio] : [])].filter((e) => !have.has(e));
    if (lacking.length) missing.push(`ffmpeg にエンコーダー ${lacking.join("・")} がありません。全部入りの ffmpeg を入れ直してください。${installHint(FFMPEG_INSTALL, m.platform)}`);
  }
  const edge = narrate ? edgeTtsOf(m) : null;
  if (narrate && !edge) missing.push(edgeMissing(m.platform));
  if (browser.path === null || !ffmpeg || missing.length) throw new Stop(missing.join("\n"));

  const work = mkdtempSync(join(tmpdir(), "hisho-video-"));
  try {
    return await withPage(m, browser.path, path, async (page) => {
      // 声を先に作る（行が収まらないなら、コマを描く前に分かる）
      const audio = edge ? narrationArgs(m, ffmpeg, edge, voice, page, work) : null;
      await page.frames((index, jpeg) => writeFileSync(join(work, `${String(index + 1).padStart(6, "0")}.jpg`), jpeg));
      const made = join(work, `out${extname(out).toLowerCase()}`);
      const { fps, duration } = page.meta;
      const encoded = m.run([
        ffmpeg, "-y", "-hide_banner", "-loglevel", "error",
        "-framerate", String(fps), "-i", join(work, "%06d.jpg"),
        ...(audio ? [...audio.inputs, "-filter_complex", audio.filter, "-map", "0:v", "-map", "[a]", "-c:a", format.audio, "-b:a", "96k", "-ac", "1"] : []),
        "-c:v", format.video, ...format.args, "-pix_fmt", "yuv420p", "-t", String(duration),
        made,
      ]);
      if (encoded.code !== 0) throw new Stop(`ffmpeg が失敗しました：\n${encoded.stderr.trim().split("\n").slice(-8).join("\n")}`);
      const size = statSync(made).size;
      const mb = (size / 1024 / 1024).toFixed(1);
      if (size > MAX_BYTES) throw new Stop(`出来た動画が ${mb}MB で、問いのカードの上限 50MB を超えます。短くするか、動く部分を減らしてください。`);
      mkdirSync(dirname(resolve(out)), { recursive: true });
      copyFileSync(made, out);
      console.log(`書き出しました：${resolve(out)}（${duration} 秒・${page.meta.width}×${page.meta.height}・${mb}MB・${audio ? "ナレーションあり" : "無音"}）`);
      return 0;
    });
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

// 引数を読んで、そのコマンドを返す。誤りは null
function command(args: string[], m: Machine): (() => number | Promise<number>) | null {
  const [name, ...rest] = args;
  const pos: string[] = [];
  const options: Record<string, string> = {};
  let narrate = false;
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === "--narrate" && name === "make") narrate = true;
    else if ((a === "--voice" && name === "make") || (a === "--preview" && name === "check")) {
      const value = rest[++i];
      if (!value || value.startsWith("--")) return null;
      options[a] = value;
    } else if (a.startsWith("--")) return null;
    else pos.push(a);
  }
  const [page, out] = pos;
  if (name === "doctor" && pos.length === 0) return () => doctor(m);
  if (name === "init" && pos.length === 1) return () => init(page);
  if (name === "check" && pos.length === 1) return () => check(m, page, options["--preview"] ?? join(dirname(resolve(page)), "preview"));
  if (name === "make" && pos.length === 2) return () => make(m, page, out, narrate || "--voice" in options, options["--voice"]);
  return null;
}

// machine は実物との差分（試験が道具の有無を作る）。戻りは終了コード（0 できた・2 できない）
export async function main(args: string[], machine: Partial<Machine> = {}): Promise<number> {
  const run = command(args, { ...REAL, ...machine });
  if (!run) {
    console.error(USAGE);
    return 2;
  }
  try {
    return await run();
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error(e instanceof Stop ? message : `できませんでした：${message}`);
    return 2;
  }
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));

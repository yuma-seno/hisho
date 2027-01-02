// HTML の Canvas に描いた説明動画を、mp4 か webm に書き出す。使い方は USAGE。
// ブラウザは同梱せず、入れもしない。無ければ OS ごとの入れ方を出して 2 で終わる。道具は描き始める前にすべて確かめる。
// ffmpeg は PATH に使えるものが無ければ取得する（install/ffmpeg.ts）。声は、取得した sherpa-onnx と Supertonic 3 でこの PC の中で作る（install/tts.ts・video-speech.ts。文章は外へ出さない）。
// ffprobe は使わない（長さは `ffmpeg -i` で読める。要る道具を増やさない）。
// ブラウザの探し方は render と同じ（findBrowser。HISHO_BROWSER も効く）。ページの描き方と時間割の検査は video-page.ts
import { constants, copyFileSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import { encoderNames, fetchBuffer, fetchFfmpeg, FFMPEG_BUILDS, FFMPEG_INSTALL, ffmpegPath, usableForMp4, type FfmpegBuild } from "../../../install/ffmpeg.ts";
import * as stage from "../../../install/stage.cjs";
import { fetchTts, TTS_SOURCES, ttsPaths, ttsReady, VOICE_COUNT, type TtsPaths, type TtsSources } from "../../../install/tts.ts";
import { findBrowser } from "./cli.ts";
import { CJK, japaneseFont, openPage, type Page } from "./video-page.ts";
import { loadSpeech, spoken, trimmed, wav, type Sound, type Speak } from "./video-speech.ts";
import { fitTimeline } from "./video-timeline.ts";

export type Machine = {
  platform: string;
  arch: string;
  home: string; // hisho の家。取得した ffmpeg を <home>/ffmpeg に、読み上げの部品を <home>/tts に置く
  env: Record<string, string | undefined>;
  exists: (path: string) => boolean; // ブラウザの置き場所を見る
  which: (name: string) => string | null;
  run: (cmd: string[]) => { code: number; stdout: string; stderr: string };
  japaneseFont: (browser: string) => Promise<boolean>; // ブラウザを起こせなければ投げる
  download: (url: string) => Promise<Buffer>;
  speech: (paths: TtsPaths) => Speak;
  ffmpegBuilds?: Record<string, FfmpegBuild>; // 試験が取得元を差し替える
  ttsSources?: TtsSources; // 同上
};

// 家。入れた写し（<家>/versions/<版>）から動いていれば、その家（--home で入れた家も同じ所を見る）
function homeOf(env: Record<string, string | undefined>): string {
  const root = realpathSync(resolve(import.meta.dir, "..", "..", ".."));
  const versions = dirname(root);
  return basename(versions) === "versions" && existsSync(join(root, ".complete")) ? dirname(versions) : stage.hishoHome(env);
}

const REAL: Omit<Machine, "home"> = {
  platform: process.platform,
  arch: process.arch,
  env: process.env,
  exists: existsSync,
  which: (name) => Bun.which(name),
  run: (cmd) => {
    const r = Bun.spawnSync(cmd);
    return { code: r.exitCode, stdout: r.stdout.toString(), stderr: r.stderr.toString() };
  },
  japaneseFont,
  download: fetchBuffer,
  speech: loadSpeech,
};

export const USAGE = `使い方:
  video doctor                          要る道具があるか調べる
  video init  <ページ.html>              ひな形を書き出す
  video check <ページ.html> [--preview <フォルダ>]
  video make  <ページ.html> <出力.mp4|.webm> [--narrate] [--voice <0〜9>]
  ffmpeg は、PATH に無ければ初回の make が取得する（HISHO_FFMPEG で指定もできる）。--narrate はこの PC の中で声を作り、声の長さに合わせて尺を詰め、画面に「音声は合成です」を入れる（部品は初回の --narrate が取得する）`;

const MAX_BYTES = 50 * 1024 * 1024; // 問いのカードの video の上限（engine/lib/core/card-media.ts）
const TEMPLATE = join(import.meta.dir, "..", "skills", "explainer-video", "template.html");
// モデルのライセンス（OpenRAIL-M）は、機械が作った内容だと明示せずに公開することを禁じる。台本を書く側に任せず、声を付けたら必ず入れる
const SYNTHETIC = "音声は合成です";
const FORMATS = {
  ".mp4": { video: "libx264", audio: "aac", args: ["-preset", "veryfast", "-crf", "20", "-movflags", "+faststart"] },
  ".webm": { video: "libvpx-vp9", audio: "libopus", args: ["-deadline", "good", "-cpu-used", "4", "-row-mt", "1", "-b:v", "0", "-crf", "33"] },
};
type Format = (typeof FORMATS)[keyof typeof FORMATS];

const installHint = (platform: string) => `入れ方：${FFMPEG_INSTALL[platform] ?? FFMPEG_INSTALL.linux}（入れた後は、端末と hisho を起動し直す）`;

// 失敗の理由。main が出して 2 で終わる
class Stop extends Error {}

const browserOf = (m: Machine) => findBrowser({ platform: m.platform, exists: m.exists, which: m.which }, m.env.HISHO_BROWSER);

const encodersOf = (m: Machine, ffmpeg: string) => encoderNames(m.run([ffmpeg, "-hide_banner", "-encoders"]).stdout);

// 使う ffmpeg。順は HISHO_FFMPEG の指定 → PATH の mp4 を書けるもの → 取得済み。どれも無ければ path が null（build があれば取得できる）
type Ffmpeg = { path: string; source: "指定" | "PATH" | "取得分" } | { path: null; build: FfmpegBuild | undefined };
function ffmpegOf(m: Machine): Ffmpeg {
  const own = m.env.HISHO_FFMPEG;
  if (own) {
    // 指定が違うときに別の ffmpeg へ黙って替えない
    if (!m.exists(own)) throw new Stop(`HISHO_FFMPEG の指す先がありません：${own}`);
    return { path: own, source: "指定" };
  }
  const found = m.which("ffmpeg");
  if (found && usableForMp4(m.run([found, "-hide_banner", "-encoders"]).stdout)) return { path: found, source: "PATH" };
  const build = (m.ffmpegBuilds ?? FFMPEG_BUILDS)[`${m.platform}-${m.arch}`];
  if (build) {
    const cached = ffmpegPath(m.home, build, m.platform);
    if (m.exists(cached)) return { path: cached, source: "取得分" };
  }
  return { path: null, build };
}

// make が使う ffmpeg。無ければここで取得する
async function obtainFfmpeg(m: Machine): Promise<string> {
  const found = ffmpegOf(m);
  if (found.path !== null) return found.path;
  if (!found.build) throw new Stop(`ffmpeg が見つからず、この CPU（${m.platform}-${m.arch}）向けの取得元もありません。${installHint(m.platform)}`);
  console.log(`ffmpeg を取得します（初回だけ）：${found.build.url}`);
  try {
    return await fetchFfmpeg(m.home, found.build, m.platform, m.download);
  } catch (e) {
    throw new Stop(`ffmpeg を取得できませんでした：${(e as Error).message}\nプロキシの下では HTTPS_PROXY を設定して、もう一度。手で入れた ffmpeg は PATH に置くか、HISHO_FFMPEG に指定します。${installHint(m.platform)}`);
  }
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

  const ffmpeg = ffmpegOf(m);
  if (ffmpeg.path === null) {
    if (ffmpeg.build) console.log("· ffmpeg：未取得（最初の video make が取得する）");
    else ng("ffmpeg", `PATH に無く、この CPU 向けの取得元もありません。${installHint(m.platform)}`);
  } else {
    ok("ffmpeg", `${ffmpeg.path}（${ffmpeg.source}）`);
    const have = encodersOf(m, ffmpeg.path);
    for (const [ext, f] of Object.entries(FORMATS)) {
      for (const encoder of [f.video, f.audio]) {
        if (have.has(encoder)) ok(encoder, `${ext} の書き出しに使う`);
        else if (ext === ".mp4") ng(encoder, `ffmpeg に無い。全部入りの ffmpeg を入れ直す。${installHint(m.platform)}`);
        else console.log(`· ${encoder}（任意）：ffmpeg に無い。${ext} は書き出せない`);
      }
    }
  }

  const tts = m.ttsSources ?? TTS_SOURCES;
  if (ttsReady(m.home, tts, m.exists)) ok("読み上げ", `取得済み（${ttsPaths(m.home, tts).model}）`);
  else if (tts.libs[`${m.platform}-${m.arch}`]) console.log("· 読み上げ：未取得（最初の video make --narrate が約 157MB を取得する）");
  else console.log(`· 読み上げ（任意）：この CPU（${m.platform}-${m.arch}）向けの取得元がないので、--narrate は使えない`);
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
async function withPage<T>(m: Machine, browser: string, path: string, stamp: string | undefined, use: (page: Page) => Promise<T>): Promise<T> {
  const page = await openPage(browser, path, stamp);
  try {
    if (page.problems.length) throw new Stop(page.problems.join("\n"));
    if ((stamp || page.meta.narration.some((line) => line.text.match(CJK))) && !(await m.japaneseFont(browser))) {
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
  return withPage(m, browser.path, path, undefined, async (page) => {
    const written = await page.preview(preview);
    const { width, height, duration, frames, segs } = page.meta;
    console.log(`${path}：${width}×${height}・${duration} 秒・${frames} コマ`);
    for (const s of segs) console.log(`  ${s.s}–${s.e}  ${s.cap || "（導入）"}`);
    console.log("全部のコマが描けました。書き出す前に、次の絵を見てください：");
    for (const file of written) console.log(`  ${file}`);
    return 0;
  });
}

const withoutVoice = "声なしでよければ --narrate（と --voice）を外してください。";

// 読み上げの部品を用意する。無ければここで取得する
async function obtainSpeech(m: Machine): Promise<Speak> {
  const sources = m.ttsSources ?? TTS_SOURCES;
  if (!ttsReady(m.home, sources, m.exists)) console.log("読み上げの部品を取得します（初回だけ・約 157MB）：registry.npmjs.org と huggingface.co");
  let paths: TtsPaths;
  try {
    paths = await fetchTts(m.home, sources, m.platform, m.arch, m.download);
  } catch (e) {
    throw new Stop(`読み上げの部品を取得できませんでした：${(e as Error).message}\nプロキシの下では HTTPS_PROXY を設定して、もう一度。${withoutVoice}`);
  }
  try {
    return m.speech(paths);
  } catch (e) {
    throw new Stop(`読み上げを始められません：${(e as Error).message}\n${join(m.home, "tts")} を消すと取り直します。${withoutVoice}`);
  }
}

// ナレーションを 1 行ずつ声にして、前後の無音を削る
async function speakLines(m: Machine, voice: number, page: Page): Promise<Sound[]> {
  const { narration } = page.meta;
  if (!narration.length) throw new Stop("ナレーションを頼まれましたが、ページの NARRATION が空です。");
  const speak = await obtainSpeech(m);
  const lang = narration.some((line) => line.text.match(CJK)) ? "ja" : "en";
  return narration.map((line, i) => {
    const sound = trimmed(speak(spoken(line.text), voice, lang));
    // 空の音は、無音の動画にせず止まる
    if (!sound.samples.length) throw new Stop(`${i + 1} 行目の声が作れませんでした。文を直してください。${withoutVoice}`);
    return sound;
  });
}

// 声を starts の秒に置いた、duration 秒の 1 本の音声にする ffmpeg の引数を返す。
// amix で重ねず、無音と声を順につなぐ（amix は入力の数で音量を割り、止める指定は古い ffmpeg に無い）
function narrationArgs(sounds: Sound[], starts: number[], duration: number, work: string): { inputs: string[]; filter: string } {
  const inputs: string[] = [];
  const filters: string[] = [];
  const parts: string[] = [];
  let cursor = 0;
  const silence = (seconds: number, label: string) => {
    if (seconds <= 0.001) return;
    filters.push(`aevalsrc=0:d=${seconds.toFixed(3)}:s=48000[${label}]`);
    parts.push(`[${label}]`);
  };
  sounds.forEach((sound, i) => {
    const file = join(work, `line-${i + 1}.wav`);
    writeFileSync(file, wav(sound));
    inputs.push("-i", file);
    silence(starts[i] - cursor, `gap${i}`);
    filters.push(`[${i + 1}:a]aformat=sample_rates=48000:channel_layouts=mono[voice${i}]`);
    parts.push(`[voice${i}]`);
    cursor = starts[i] + sound.samples.length / sound.sampleRate;
  });
  silence(duration - cursor, "tail");
  filters.push(`${parts.join("")}concat=n=${parts.length}:v=0:a=1[a]`);
  return { inputs, filter: filters.join(";") };
}

async function make(m: Machine, path: string, out: string, narrate: boolean, voice: string): Promise<number> {
  if (!(Number(voice) < VOICE_COUNT && /^\d$/.test(voice))) throw new Stop(`--voice は 0〜${VOICE_COUNT - 1} の番号です：${voice}`);
  const format: Format | undefined = FORMATS[extname(out).toLowerCase() as keyof typeof FORMATS];
  if (!format) throw new Stop(`出力は mp4 か webm にしてください（問いのカードの video が受け付ける形）：${out}`);
  requirePage(path);

  const browser = browserOf(m);
  if (browser.path === null) throw new Stop(browser.message); // ブラウザが無いのに ffmpeg を取りに行かない
  const ffmpeg = await obtainFfmpeg(m);
  const have = encodersOf(m, ffmpeg);
  const lacking = [format.video, ...(narrate ? [format.audio] : [])].filter((e) => !have.has(e));
  if (lacking.length) throw new Stop(`ffmpeg にエンコーダー ${lacking.join("・")} がありません。全部入りの ffmpeg を入れ直してください。${installHint(m.platform)}`);

  const work = mkdtempSync(join(tmpdir(), "hisho-video-"));
  try {
    return await withPage(m, browser.path, path, narrate ? SYNTHETIC : undefined, async (page) => {
      // 声を先に作る（時間割は声の長さで決まる）
      const { fps, frames } = page.meta;
      const sounds = narrate ? await speakLines(m, Number(voice), page) : null;
      const timeline = sounds && fitTimeline(page.meta, sounds.map((s) => s.samples.length / s.sampleRate));
      const order = timeline ? timeline.frames : Array.from({ length: frames }, (_, i) => i);
      const duration = timeline ? order.length / fps : page.meta.duration;
      const audio = sounds && narrationArgs(sounds, timeline!.starts, duration, work);
      await page.frames(order, (index, jpeg) => writeFileSync(join(work, `${String(index + 1).padStart(6, "0")}.jpg`), jpeg));
      const made = join(work, `out${extname(out).toLowerCase()}`);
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
  if (name === "make" && pos.length === 2) return () => make(m, page, out, narrate || "--voice" in options, options["--voice"] ?? "0");
  return null;
}

// machine は実物との差分（試験が道具の有無を作る）。戻りは終了コード（0 できた・2 できない）
export async function main(args: string[], machine: Partial<Machine> = {}): Promise<number> {
  const env = machine.env ?? REAL.env;
  const run = command(args, { ...REAL, home: machine.home ?? homeOf(env), ...machine });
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

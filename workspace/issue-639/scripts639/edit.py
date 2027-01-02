import re,sys
def sub(path, old, new, count=1):
    s=open(path,encoding='utf-8').read()
    assert s.count(old)==count,(path,old,s.count(old))
    open(path,'w',encoding='utf-8').write(s.replace(old,new))

V='tools/render/src/video.ts'
sub(V,'''// ブラウザ・ffmpeg・edge-tts は同梱せず、入れもしない。無ければ OS ごとの入れ方を出して 2 で終わる。道具は描き始める前にすべて確かめる。
''','''// ブラウザは同梱せず、入れもしない。無ければ OS ごとの入れ方を出して 2 で終わる。道具は描き始める前にすべて確かめる。
// ffmpeg は PATH に使えるものが無ければ取得する（install/ffmpeg.ts）。声は内蔵の node-edge-tts が Microsoft の音声サービスに作らせる。
''')
sub(V,'''import { constants, copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
''','''import { constants, copyFileSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import { EdgeTTS } from "node-edge-tts";
import { encoderNames, fetchBuffer, fetchFfmpeg, FFMPEG_BUILDS, FFMPEG_INSTALL, ffmpegPath, usableForMp4, type FfmpegBuild } from "../../../install/ffmpeg.ts";
import * as stage from "../../../install/stage.cjs";
''')
sub(V,'''  platform: string;
  env''','''  platform: string;
  arch: string;
  home: string; // hisho の家。取得した ffmpeg を <home>/ffmpeg に置く
  env''')
sub(V,'''ブラウザを起こせなければ投げる
};''','''ブラウザを起こせなければ投げる
  download: (url: string) => Promise<Buffer>;
  speak: (text: string, voice: string, file: string, proxy: string | undefined) => Promise<void>;
  ffmpegBuilds?: Record<string, FfmpegBuild>; // 試験が取得元を差し替える
};

// 家。入れた写し（<家>/versions/<版>）から動いていれば、その家（--home で入れた家も同じ所を見る）
function homeOf(env: Record<string, string | undefined>): string {
  const root = realpathSync(resolve(import.meta.dir, "..", "..", ".."));
  const versions = dirname(root);
  return basename(versions) === "versions" && existsSync(join(root, ".complete")) ? dirname(versions) : stage.hishoHome(env);
}''')
sub(V,'''const REAL: Machine = {
  platform: process.platform,
  env''','''const REAL: Omit<Machine, "home"> = {
  platform: process.platform,
  arch: process.arch,
  env''')
sub(V,'''  japaneseFont,
};''','''  japaneseFont,
  download: fetchBuffer,
  speak: async (text, voice, file, proxy) => {
    const tts = new EdgeTTS({ voice, lang: voice.slice(0, 5), outputFormat: "audio-24khz-48kbitrate-mono-mp3", proxy, timeout: 60_000 });
    await tts.ttsPromise(text, file);
  },
};''')

s=open(V,encoding='utf-8').read()
a=s.index('const FFMPEG_INSTALL')
b=s.index('// 失敗の理由。main')
s=s[:a]+'''const installHint = (platform: string) => `入れ方：${FFMPEG_INSTALL[platform] ?? FFMPEG_INSTALL.linux}（入れた後は、端末と hisho を起動し直す）`;

'''+s[b:]
a=s.index('// ffmpeg にある エンコーダーの名前')
b=s.index('async function doctor(')
s=s[:a]+'''const encodersOf = (m: Machine, ffmpeg: string) => encoderNames(m.run([ffmpeg, "-hide_banner", "-encoders"]).stdout);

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
    throw new Stop(`ffmpeg を取得できませんでした：${(e as Error).message}\\nプロキシの下では HTTPS_PROXY を設定して、もう一度。手で入れた ffmpeg は PATH に置くか、HISHO_FFMPEG に指定します。${installHint(m.platform)}`);
  }
}

'''+s[b:]
a=s.index('  const ffmpeg = m.which("ffmpeg");\n  if (!ffmpeg) ng(')
b=s.index('function init(out')
s=s[:a]+'''  const ffmpeg = ffmpegOf(m);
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

  ok("edge-tts", "内蔵（--narrate は Microsoft の音声サービスに接続する）");
  return failed ? 2 : 0;
}

'''+s[b:]

a=s.index('// ナレーションを 1 行ずつ音にして')
b=s.index('  const inputs: string[] = [];\n  const filters')
s=s[:a]+'''// 1 行の声を作る。失敗や空の音は、無音の動画にせず止まる
async function voiceLine(m: Machine, ffmpeg: string, text: string, voice: string, file: string): Promise<number> {
  const refuse = (reason: string) =>
    new Stop(`音声サービスに接続できません：${reason}\\n通信とプロキシ（HTTPS_PROXY）を確かめ、直らなければ hisho update で新しい版にします。声なしでよければ --narrate（と --voice）を外してください。`);
  try {
    await m.speak(text, voice, file, m.env.HTTPS_PROXY ?? m.env.https_proxy);
  } catch (e) {
    throw refuse(e instanceof Error ? e.message : String(e)); // ライブラリは文字列で投げることがある
  }
  const found = m.run([ffmpeg, "-hide_banner", "-i", file]).stderr.match(/Duration: (\\d+):(\\d+):([\\d.]+)/);
  if (!found) throw refuse("音声が返らなかった");
  return Number(found[1]) * 3600 + Number(found[2]) * 60 + Number(found[3]);
}

// ナレーションを 1 行ずつ音にして、コマ数の長さの 1 本の音声にする ffmpeg の引数を返す。
// amix で重ねず、無音と声を順につなぐ（amix は入力の数で音量を割り、止める指定は古い ffmpeg に無い）
async function narrationArgs(m: Machine, ffmpeg: string, voice: string | undefined, page: Page, work: string): Promise<{ inputs: string[]; filter: string }> {
  const { narration, duration } = page.meta;
  if (!narration.length) throw new Stop("ナレーションを頼まれましたが、ページの NARRATION が空です。");
  const speaker = voice ?? (narration.some((line) => line.text.match(CJK)) ? VOICES.cjk : VOICES.latin);
'''+s[b:]

a=s.index('  narration.forEach((line, i) => {')
b=s.index('    const limit = narration[i + 1]')
s=s[:a]+'''  for (const [i, line] of narration.entries()) {
    const file = join(work, `line-${i + 1}.mp3`);
    const length = await voiceLine(m, ffmpeg, line.text, speaker, file);
'''+s[b:]
s=s.replace('''    cursor = line.start + length;
  });''','''    cursor = line.start + length;
  }''')

a=s.index('  const missing: string[] = [];')
b=s.index('  const work = mkdtempSync')
s=s[:a]+'''  const browser = browserOf(m);
  if (browser.path === null) throw new Stop(browser.message); // ブラウザが無いのに ffmpeg を取りに行かない

'''+s[b:]
s=s.replace('''    return await withPage(m, browser.path, path, async (page) => {
      // 声を先に作る''','''    return await withPage(m, browser.path, path, async (page) => {
      const ffmpeg = await obtainFfmpeg(m); // ページが描けると分かってから取る
      const have = encodersOf(m, ffmpeg);
      const lacking = [format.video, ...(narrate ? [format.audio] : [])].filter((e) => !have.has(e));
      if (lacking.length) throw new Stop(`ffmpeg にエンコーダー ${lacking.join("・")} がありません。全部入りの ffmpeg を入れ直してください。${installHint(m.platform)}`);
      // 声を先に作る''')
s=s.replace('const audio = edge ? narrationArgs(m, ffmpeg, edge, voice, page, work) : null;','const audio = narrate ? await narrationArgs(m, ffmpeg, voice, page, work) : null;')
s=s.replace('[--narrate] [--voice <edge-tts の声>]`','[--narrate] [--voice <edge-tts の声>]\n  ffmpeg は、PATH に無ければ初回の make が取得する（HISHO_FFMPEG で指定もできる）。--narrate は文面を Microsoft の音声サービスに送る`')
s=s.replace('const run = command(args, { ...REAL, ...machine });','const env = machine.env ?? REAL.env;\n  const run = command(args, { ...REAL, home: machine.home ?? homeOf(env), ...machine });')
open(V,'w',encoding='utf-8').write(s)

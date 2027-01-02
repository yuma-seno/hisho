def sub(path, old, new, count=1):
    s=open(path,encoding='utf-8').read()
    assert s.count(old)==count,(path,old,s.count(old))
    open(path,'w',encoding='utf-8').write(s.replace(old,new))
V='tools/render/src/video.ts'
block='''      const ffmpeg = await obtainFfmpeg(m); // ページが描けると分かってから取る
      const have = encodersOf(m, ffmpeg);
      const lacking = [format.video, ...(narrate ? [format.audio] : [])].filter((e) => !have.has(e));
      if (lacking.length) throw new Stop(`ffmpeg にエンコーダー ${lacking.join("・")} がありません。全部入りの ffmpeg を入れ直してください。${installHint(m.platform)}`);
'''
sub(V,block,'')
sub(V,'''// ブラウザが無いのに ffmpeg を取りに行かない

''','''// ブラウザが無いのに ffmpeg を取りに行かない
  const ffmpeg = await obtainFfmpeg(m);
  const have = encodersOf(m, ffmpeg);
  const lacking = [format.video, ...(narrate ? [format.audio] : [])].filter((e) => !have.has(e));
  if (lacking.length) throw new Stop(`ffmpeg にエンコーダー ${lacking.join("・")} がありません。全部入りの ffmpeg を入れ直してください。${installHint(m.platform)}`);

''')

S='install/setup.ts'
sub(S,'''import * as release from "./release.cjs";
''','''import * as release from "./release.cjs";
import { fetchBuffer, fetchFfmpeg, FFMPEG_BUILDS, usableForMp4, type FfmpegBuild } from "./ffmpeg.ts";
''')
sub(S,'''  out?: (line: string) => void;''','''  ffmpegBuilds?: Record<string, FfmpegBuild>; // 試験が ffmpeg の取得元を差し替える
  out?: (line: string) => void;''')
s=open(S,encoding='utf-8').read()
a=s.index('async function fetchBuffer(')
b=s.index('// ---------------- 引数 ----------------')
s=s[:a]+s[b:]
open(S,'w',encoding='utf-8').write(s)
sub(S,'''    download: d.download || fetchBuffer,''','''    download: d.download || fetchBuffer,
    ffmpegBuilds: d.ffmpegBuilds || FFMPEG_BUILDS,''')
sub(S,'''// ---------------- 本体 ----------------
''','''// ---------------- ffmpeg（video が使う） ----------------

// PATH に mp4 を書ける ffmpeg が無ければ、家の下に取得しておく。失敗しても入れるのは成功（video make がもう一度取りに行く）
async function placeFfmpeg(c: C, home: string) {
  try {
    if (c.env.HISHO_FFMPEG) return;
    const found = c.run("ffmpeg", ["-hide_banner", "-encoders"]);
    if (!found.error && found.status === 0 && usableForMp4(found.stdout)) return;
    const target = detectTarget(c).split("-")[1]; // bun が Rosetta の下でも、本当の CPU で選ぶ
    const build = c.ffmpegBuilds[`${c.platform}-${target === "aarch64" ? "arm64" : target}`];
    if (build) await fetchFfmpeg(home, build, c.platform, c.download);
  } catch (e: any) {
    c.warn(`ffmpeg を取得できなかった（${e.message}）。動画を作るときに、もう一度取りに行く。${PROXY_HINT}`);
  }
}

// ---------------- 本体 ----------------
''')
sub(S,'''    return { status: "installed", version, name };''','''    await placeFfmpeg(c, home);
    return { status: "installed", version, name };''')

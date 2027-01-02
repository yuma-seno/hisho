// PATH に使える ffmpeg が無い PC のための取得。入れるとき（setup.ts）と書き出すとき（tools/render/src/video.ts）が同じものを使う。
// ffmpeg は hisho の配布物に入れず、使う PC が配布元から取る。版・URL・sha256 はここで固定する（上げるときは 3 つをまとめて替える）。
// setup.ts から呼ぶので、node の標準の API だけで書く（unzip や tar も使わない）
import * as crypto from "node:crypto";
import * as nodeFs from "node:fs";
import * as nodePath from "node:path";
import * as zlib from "node:zlib";

export type FfmpegBuild = { version: string; url: string; sha256: string; pack: "gz" | "zip" };

const EUGENE = "https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/ffmpeg-";
const eugene = (name: string, sha256: string): FfmpegBuild => ({ version: "6.1.1", url: `${EUGENE}${name}.gz`, sha256, pack: "gz" });
const WIN_X64 = eugene("win32-x64", "8883a3dffbd0a16cf4ef95206ea05283f78908dbfb118f73c83f4951dcc06d77");

// キーは node の `${platform}-${arch}`
export const FFMPEG_BUILDS: Record<string, FfmpegBuild> = {
  "win32-x64": WIN_X64,
  "win32-arm64": WIN_X64, // arm64 版は無い。Windows on Arm は x64 を動かせる
  "darwin-x64": eugene("darwin-x64", "929b375c1182d956c51f7ac25e0b2b0411fb01f6f407aa15c9758efeb4242106"),
  // eugeneware の darwin-arm64 は --enable-nonfree（再配布できない指定）のビルドなので使わない。版を上げるときも、この指定が無いビルドを選ぶ
  "darwin-arm64": {
    version: "9.1",
    url: "https://ffmpeg.martin-riedl.de/download/macos/arm64/1795207104_9.1/ffmpeg.zip",
    sha256: "1f66e9a690a7f1c9e60b012379f8869c11818d1797f45b21dbb2f2564ba61ae1",
    pack: "zip",
  },
  "linux-x64": eugene("linux-x64", "bfe8a8fc511530457b528c48d77b5737527b504a3797a9bc4866aeca69c2dffa"),
  "linux-arm64": eugene("linux-arm64", "754a678672298bc68156adff58aa7385a592c2b30b1d0ae8750c45c915c4bac0"),
};

export const FFMPEG_INSTALL: Record<string, string> = { win32: "winget install --id Gyan.FFmpeg -e", darwin: "brew install ffmpeg", linux: "sudo apt-get install ffmpeg" };

// `ffmpeg -hide_banner -encoders` の出力にある名前
export const encoderNames = (stdout: string) => new Set(stdout.split("\n").map((line) => line.trim().split(/\s+/)[1]));

// mp4 を書き出せる ffmpeg か。PATH のものがこれを満たすときは、取得しない
export const usableForMp4 = (stdout: string) => ["libx264", "aac"].every((name) => encoderNames(stdout).has(name));

export const ffmpegPath = (home: string, build: FfmpegBuild, platform: string) => nodePath.join(home, "ffmpeg", build.version, platform === "win32" ? "ffmpeg.exe" : "ffmpeg");

// Bun の fetch は HTTPS_PROXY に従う。上限を付けるのは、応答の無い先で入れ終わらなくなるのを避けるため
export async function fetchBuffer(url: string): Promise<Buffer> {
  const r = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(10 * 60 * 1000) });
  if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
  return Buffer.from(await r.arrayBuffer());
}

// zip の中の ffmpeg。大きさは中央の目録から読む（ローカルヘッダは 0 のことがある）。中身は sha256 で確かめた後なので CRC は見ない
function unzipFfmpeg(zip: Buffer): Buffer {
  const end = zip.lastIndexOf("PK\x05\x06", undefined, "latin1");
  if (end < 0) throw new Error("zip が読めない");
  let at = zip.readUInt32LE(end + 16);
  for (let i = zip.readUInt16LE(end + 10); i > 0; i--) {
    const [method, packed, nameLength] = [zip.readUInt16LE(at + 10), zip.readUInt32LE(at + 20), zip.readUInt16LE(at + 28)];
    if (zip.toString("utf8", at + 46, at + 46 + nameLength) === "ffmpeg") {
      const local = zip.readUInt32LE(at + 42);
      const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const body = zip.subarray(start, start + packed);
      return method === 8 ? zlib.inflateRawSync(body) : body;
    }
    at += 46 + nameLength + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  throw new Error("zip の中に ffmpeg が無い");
}

// 置いてあれば使い、無ければ取って置く。戻りは実行ファイルの場所。失敗したら何も残さず投げる
export async function fetchFfmpeg(home: string, build: FfmpegBuild, platform: string, download: (url: string) => Promise<Buffer>): Promise<string> {
  const file = ffmpegPath(home, build, platform);
  if (nodeFs.existsSync(file)) return file;
  const packed = await download(build.url);
  const got = crypto.createHash("sha256").update(packed).digest("hex");
  if (got !== build.sha256) throw new Error(`取得した ffmpeg の sha256 が違う（${got} ≠ ${build.sha256}）。置かない`);
  const binary = build.pack === "gz" ? zlib.gunzipSync(packed) : unzipFfmpeg(packed);
  // 書きかけが実行ファイルの名前で見えないように、隣に書いてから rename する
  const tmp = `${file}.tmp-${crypto.randomBytes(4).toString("hex")}`;
  nodeFs.mkdirSync(nodePath.dirname(file), { recursive: true });
  try {
    nodeFs.writeFileSync(tmp, binary);
    nodeFs.chmodSync(tmp, 0o755);
    nodeFs.renameSync(tmp, file);
  } catch (e) {
    // 同時に走った別の者が先に置いていれば、それを使う（Windows は起動中のファイルへ rename できない）
    if (!nodeFs.existsSync(file)) throw e;
  } finally {
    nodeFs.rmSync(tmp, { force: true });
  }
  return file;
}

// video の --narrate が使う読み上げ（sherpa-onnx と Supertonic 3）の取得。文章は外へ出さず、使う PC の中で声にする。
// hisho の配布物には入れず、最初の --narrate のときに配布元から取る。版・URL・sha256 はここで固定する（上げるときはまとめて替える）。
// ライブラリを package.json の依存にしないのは、OS ごとの本体が optionalDependencies で、入れ役が --omit=optional を指定するため。
// モデルのライセンスは OpenRAIL-M（用途の制限がある）。
import * as crypto from "node:crypto";
import * as nodeFs from "node:fs";
import * as nodePath from "node:path";
import * as zlib from "node:zlib";

export type TtsFile = { name: string; sha256: string };
export type TtsSources = {
  version: string; // ライブラリの版
  libs: Record<string, { url: string; sha256: string }>; // キーは node の `${platform}-${arch}`
  model: { revision: string; base: string; files: TtsFile[] };
};

const VERSION = "2.0.4";
const lib = (name: string, sha256: string) => ({ url: `https://registry.npmjs.org/sherpa-onnx-${name}/-/sherpa-onnx-${name}-${VERSION}.tgz`, sha256 });
const REVISION = "cca5a0e6c96e1d2c720986bf7e75fcc81dee3ae4";

export const TTS_SOURCES: TtsSources = {
  version: VERSION,
  libs: {
    "win32-x64": lib("win-x64", "c06fd841b2b3c62b2c4f31b47a5262c4924d30872c2f4b6ba415f8cc40e44cee"),
    "win32-arm64": lib("win-arm64", "726746f2ffb97df9586a8be2ef2f188d387ab33476486e5585fb612e6077bd19"),
    "darwin-x64": lib("darwin-x64", "59357df99ecbb1ce6a665fd6e848ef8c73336e7c934e8b0078b64dbe2f5df05f"),
    "darwin-arm64": lib("darwin-arm64", "a282cf279c5e437dc66646508952131da7f98c791bdd7c73f7031dcc406c1be0"),
    "linux-x64": lib("linux-x64", "12ea991d3532b9f0780071e52d706ff744b3badacd54600652ea667e9a98c7ab"),
    "linux-arm64": lib("linux-arm64", "ac29f524c3746ad7f3ec97c5a6ee90fdae5b4bcf74c08aae558f8f89f3d26a19"),
  },
  model: {
    revision: REVISION,
    base: `https://huggingface.co/csukuangfj2/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/resolve/${REVISION}/`,
    files: [
      { name: "duration_predictor.int8.onnx", sha256: "c3eb91414d5ff8a7a239b7fe9e34e7e2bf8a8140d8375ffb14718b1c639325db" },
      { name: "text_encoder.int8.onnx", sha256: "c7befd5ea8c3119769e8a6c1486c4edc6a3bc8365c67621c881bbb774b9902ff" },
      { name: "vector_estimator.int8.onnx", sha256: "20cd86fa5c6effedfda0e7cffe5b0569ca401c440a0c3a1d72bf39286c0db3fd" },
      { name: "vocoder.int8.onnx", sha256: "e923d60f53f95eb1ce235f1dc33ec56d9c057823c96fa6f8acf98f32b0da6152" },
      { name: "tts.json", sha256: "42078d3aef1cd43ab43021f3c54f47d2d75ceb4e75f627f118890128b06a0d09" },
      { name: "unicode_indexer.bin", sha256: "8402ca48e5189a8950138580b0fff64db6f072f24ac07cd54ba8b2fbb9883b30" },
      { name: "voice.bin", sha256: "67d5209b0ee8ce6c74105ffbe12fe6a7628aea3b4ba2fcb308a4a67938a93ce8" },
    ],
  },
};

export const VOICE_COUNT = 10; // モデルの声は 0〜9

const libDir = (home: string, s: TtsSources) => nodePath.join(home, "tts", `sherpa-onnx-${s.version}`);
const modelDir = (home: string, s: TtsSources) => nodePath.join(home, "tts", `supertonic-3-${s.model.revision.slice(0, 8)}`);

export type TtsPaths = { addon: string; model: string };
export const ttsPaths = (home: string, s: TtsSources): TtsPaths => ({ addon: nodePath.join(libDir(home, s), "sherpa-onnx.node"), model: modelDir(home, s) });

// 置き場所にあるものは sha256 を確かめて置いたものなので、あるかだけを見る
export const ttsReady = (home: string, s: TtsSources, exists: (path: string) => boolean) =>
  [ttsPaths(home, s).addon, ...s.model.files.map((f) => nodePath.join(modelDir(home, s), f.name))].every(exists);

async function checked(url: string, sha256: string, download: (url: string) => Promise<Buffer>): Promise<Buffer> {
  const body = await download(url);
  const got = crypto.createHash("sha256").update(body).digest("hex");
  if (got !== sha256) throw new Error(`取得した ${url.split("/").pop()} の sha256 が違う（${got} ≠ ${sha256}）。置かない`);
  return body;
}

// 書きかけが本来の名前で見えないように、隣に書いてから rename する
function place(target: string, write: (tmp: string) => void) {
  const tmp = `${target}.tmp-${crypto.randomBytes(4).toString("hex")}`;
  nodeFs.mkdirSync(nodePath.dirname(target), { recursive: true });
  try {
    write(tmp);
    nodeFs.renameSync(tmp, target);
  } catch (e) {
    // 同時に走った別の者が先に置いていれば、それを使う
    if (!nodeFs.existsSync(target)) throw e;
  } finally {
    nodeFs.rmSync(tmp, { recursive: true, force: true });
  }
}

// npm の tgz の package/ 直下のファイル。sha256 を確かめた後の中身だけを読む
function* packageFiles(tgz: Buffer): Generator<[string, Buffer]> {
  const tar = zlib.gunzipSync(tgz);
  for (let at = 0; at + 512 <= tar.length && tar[at]; ) {
    const name = tar.toString("utf8", at, at + 100).split("\0")[0];
    const size = parseInt(tar.toString("ascii", at + 124, at + 136), 8);
    const type = tar.toString("ascii", at + 156, at + 157);
    const inside = name.match(/^package\/([^/\\]+)$/)?.[1];
    if (inside && (type === "0" || type === "\0")) yield [inside, tar.subarray(at + 512, at + 512 + size)];
    at += 512 + Math.ceil(size / 512) * 512;
  }
}

// 足りないものだけを取って置く。失敗したら、確かめ終えていないものは残さず投げる
export async function fetchTts(home: string, s: TtsSources, platform: string, arch: string, download: (url: string) => Promise<Buffer>): Promise<TtsPaths> {
  const build = s.libs[`${platform}-${arch}`];
  if (!build) throw new Error(`この CPU（${platform}-${arch}）向けの取得元がありません`);
  const paths = ttsPaths(home, s);
  if (!nodeFs.existsSync(paths.addon)) {
    const tgz = await checked(build.url, build.sha256, download);
    // フォルダごと rename する（アドオンだけがあって隣のライブラリが無い、を作らない）
    place(libDir(home, s), (tmp) => {
      nodeFs.mkdirSync(tmp);
      for (const [name, body] of packageFiles(tgz)) nodeFs.writeFileSync(nodePath.join(tmp, name), body);
      if (!nodeFs.existsSync(nodePath.join(tmp, "sherpa-onnx.node"))) throw new Error("取得した中に sherpa-onnx.node が無い");
    });
  }
  for (const f of s.model.files) {
    const target = nodePath.join(paths.model, f.name);
    if (nodeFs.existsSync(target)) continue;
    const body = await checked(s.model.base + f.name, f.sha256, download);
    place(target, (tmp) => nodeFs.writeFileSync(tmp, body));
  }
  return paths;
}

// video（src/video.ts）の試験。道具の有無は Machine を差し替えて作る（この機械に何が入っていても同じ結果）。
// 実物のブラウザ・ffmpeg で書き出す試験は、それがある機械でだけ流す。外部への通信（ffmpeg と読み上げの部品の取得）と、取得する読み上げのモデルは、どの試験でも偽物にする。
// 流し方：bun test test/video.test.ts
import { afterAll, afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, truncateSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { deflateRawSync, gzipSync } from "node:zlib";
import { readMedia } from "../../../engine/lib/core/card-media.ts";
import type { TtsSources } from "../../../install/tts.ts";
import { findBrowser } from "../src/cli.ts";
import type { Meta } from "../src/video-page.ts";
import { trimmed } from "../src/video-speech.ts";
import { fitTimeline } from "../src/video-timeline.ts";
import { main, type Machine } from "../src/video.ts";

const SKILL_DIR = join(import.meta.dir, "..", "skills", "explainer-video");
const dir = mkdtempSync(join(tmpdir(), "hisho-video-test-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

let said: string[] = [];
let spies: { mockRestore: () => void }[] = [];
beforeEach(() => {
  said = [];
  const keep = (...a: unknown[]) => void said.push(a.join(" "));
  spies = [spyOn(console, "log").mockImplementation(keep), spyOn(console, "error").mockImplementation(keep)];
});
afterEach(() => spies.forEach((s) => s.mockRestore()));
const output = () => said.join("\n");

let made = 0;
const path = (name: string) => join(dir, `${++made}-${name}`);
const page = () => {
  const p = path("page.html");
  writeFileSync(p, "<!doctype html>");
  return p;
};

// ---------------- 取得する ffmpeg の代わり ----------------

const sha256 = (data: Buffer) => createHash("sha256").update(data).digest("hex");
const BINARY = Buffer.from("fake ffmpeg binary");
const gzBuild = (archive: Buffer) => ({ version: "test", url: "https://example.invalid/ffmpeg.gz", sha256: sha256(archive), pack: "gz" as const });

// ffmpeg という 1 つのファイルだけが入った zip（読み手は sha256 を先に確かめるので、CRC は 0 のまま）
function zipOf(name: string, data: Buffer): Buffer {
  const body = deflateRawSync(data);
  const file = Buffer.from(name);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(8, 8);
  local.writeUInt32LE(body.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(file.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(8, 10);
  central.writeUInt32LE(body.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(file.length, 28);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length + file.length, 12);
  end.writeUInt32LE(local.length + file.length + body.length, 16);
  return Buffer.concat([local, file, body, central, file, end]);
}

const newHome = () => join(path("home"), "hisho");
// 家の下に置かれたファイル（置き場所が無ければ []）
const filesUnder = (d: string) => (existsSync(d) ? (readdirSync(d, { recursive: true }) as string[]).filter((f) => statSync(join(d, f)).isFile()) : []);

// 偽の PC。have にある名前だけが PATH にある。browser が false ならブラウザの実行ファイルも無い
type Fake = { platform?: string; arch?: string; have?: string[]; browser?: boolean; encoders?: string; japanese?: boolean; env?: Record<string, string>; archive?: Buffer };
const ENCODERS = " V....D libx264\n A....D aac\n V....D libvpx-vp9\n A....D libopus\n";
const ran: string[][] = [];
const downloads: string[] = [];
function pc({ platform = "linux", arch = "x64", have = [], browser = true, encoders = ENCODERS, japanese = true, env = {}, archive }: Fake = {}) {
  ran.length = 0;
  downloads.length = 0;
  return {
    platform,
    arch,
    home: newHome(),
    env: { ...(browser ? { HISHO_BROWSER: "/fake/browser" } : {}), ...env },
    // 実物を見るのは一時フォルダの下だけ（この機械のブラウザを見つけると、「ブラウザが無い」が作れない）
    exists: (p: string) => (browser && p === "/fake/browser") || (p.startsWith(dir) && existsSync(p)),
    which: (name: string) => (have.includes(name) ? `/fake/bin/${name}` : null),
    run: (cmd: string[]) => {
      ran.push(cmd);
      return { code: 0, stdout: cmd.includes("-encoders") ? encoders : "version 1.0", stderr: "" };
    },
    japaneseFont: async () => japanese,
    download: async (url: string) => {
      downloads.push(url);
      if (!archive) throw new Error("つながらない");
      return archive;
    },
    speech: (): never => {
      throw new Error("偽の PC は声を作らない");
    },
  };
}

// ---------------- 取得する読み上げの部品の代わり ----------------

// npm の tgz と同じ形（package/ の下にファイルが並ぶ tar を gzip したもの）
function tgzOf(files: Record<string, string>): Buffer {
  const blocks: Buffer[] = [];
  for (const [name, text] of Object.entries(files)) {
    const header = Buffer.alloc(512);
    header.write(`package/${name}`, 0);
    header.write(`${Buffer.byteLength(text).toString(8).padStart(11, "0")}\0`, 124);
    header.write("0", 156);
    const body = Buffer.alloc(Math.ceil(Buffer.byteLength(text) / 512) * 512);
    body.write(text);
    blocks.push(header, body);
  }
  return gzipSync(Buffer.concat([...blocks, Buffer.alloc(1024)]));
}
const LIB = tgzOf({ "sherpa-onnx.node": "addon", "libonnxruntime.so": "runtime" });
const MODEL: Record<string, Buffer> = { "model.onnx": Buffer.from("model"), "voice.bin": Buffer.from("voices") };
const LIB_URL = "https://example.invalid/lib.tgz";
const MODEL_URL = "https://example.invalid/model/";
const TTS: TtsSources = {
  version: "test",
  libs: { "linux-x64": { url: LIB_URL, sha256: sha256(LIB) } },
  model: { revision: "testrevision", base: MODEL_URL, files: Object.entries(MODEL).map(([name, data]) => ({ name, sha256: sha256(data) })) },
};
// 取得元の中身。replaced にある URL は差し替える
const server = (asked: string[], replaced: Record<string, Buffer> = {}) => async (url: string) => {
  asked.push(url);
  return replaced[url] ?? (url === LIB_URL ? LIB : MODEL[url.slice(MODEL_URL.length)]);
};
const ALL_URLS = [LIB_URL, ...Object.keys(MODEL).map((name) => MODEL_URL + name)];
const names = (home: string) => filesUnder(join(home, "tts")).map((f) => f.split(/[\\/]/).at(-1)!).sort();

// 静的に import すると、無いときにこのファイルの試験が 1 件も走らないので、使う試験の中で読み込む
const ttsModule = async () => {
  expect(existsSync(join(import.meta.dir, "..", "..", "..", "install", "tts.ts")), "install/tts.ts がある").toBe(true);
  return import("../../../install/tts.ts");
};

describe("読み上げの部品の取得", () => {
  test("ライブラリとモデルを家の tts の下に置き、2 回目は通信しない", async () => {
    const { fetchTts } = await ttsModule();
    const home = newHome();
    const asked: string[] = [];
    const paths = await fetchTts(home, TTS, "linux", "x64", server(asked));
    expect(asked).toEqual(ALL_URLS);
    expect(readFileSync(paths.addon, "utf8")).toBe("addon");
    expect(readFileSync(join(paths.model, "voice.bin"), "utf8")).toBe("voices");
    expect(names(home)).toEqual(["libonnxruntime.so", "model.onnx", "sherpa-onnx.node", "voice.bin"]);
    await fetchTts(home, TTS, "linux", "x64", server(asked));
    expect(asked).toEqual(ALL_URLS);
  });
  test("ライブラリの sha256 が違う（途中で切れた取得も同じ）なら、何も置かずに理由を出して失敗する", async () => {
    const { fetchTts } = await ttsModule();
    const home = newHome();
    await expect(fetchTts(home, TTS, "linux", "x64", server([], { [LIB_URL]: LIB.subarray(0, 20) }))).rejects.toThrow("sha256");
    expect(names(home)).toEqual([]);
  });
  test("モデルが途中で切れたら、そのファイルは置かない。次は足りないものだけを取る", async () => {
    const { fetchTts } = await ttsModule();
    const home = newHome();
    const cut = { [`${MODEL_URL}voice.bin`]: Buffer.from("voi") };
    await expect(fetchTts(home, TTS, "linux", "x64", server([], cut))).rejects.toThrow("sha256");
    expect(names(home)).toEqual(["libonnxruntime.so", "model.onnx", "sherpa-onnx.node"]);
    const asked: string[] = [];
    await fetchTts(home, TTS, "linux", "x64", server(asked));
    expect(asked).toEqual([`${MODEL_URL}voice.bin`]);
  });
  test("Win・Mac・Linux の x64 と arm64 に、sha256 を固定した取得元がある", async () => {
    const { TTS_SOURCES } = await ttsModule();
    expect(Object.keys(TTS_SOURCES.libs).sort()).toEqual(["darwin-arm64", "darwin-x64", "linux-arm64", "linux-x64", "win32-arm64", "win32-x64"]);
    for (const f of [...Object.values(TTS_SOURCES.libs), ...TTS_SOURCES.model.files]) expect(f.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(TTS_SOURCES.model.base).toContain(TTS_SOURCES.model.revision);
  });
});

const INSTALL: Record<string, { browser: string; ffmpeg: string }> = {
  win32: { browser: "winget install --id Google.Chrome", ffmpeg: "winget install --id Gyan.FFmpeg" },
  darwin: { browser: "brew install --cask google-chrome", ffmpeg: "brew install ffmpeg" },
  linux: { browser: "apt-get install chromium", ffmpeg: "apt-get install ffmpeg" },
};

describe("道具が無いとき", () => {
  for (const [platform, hint] of Object.entries(INSTALL)) {
    test(`${platform}：ブラウザが無ければ入れ方を出して失敗し、ffmpeg は取りに行かず、何も書かない`, async () => {
      const out = path("a.mp4");
      const machine = pc({ platform, browser: false });
      expect(await main(["make", page(), out], machine)).toBe(2);
      expect(output()).toContain(hint.browser);
      expect(output()).toContain("HISHO_BROWSER");
      expect(downloads).toEqual([]);
      expect(existsSync(out)).toBe(false);
    });
    test(`${platform}：ffmpeg を取れなければ、理由・プロキシの指定・手で入れる方法を出して失敗する`, async () => {
      const out = path("a.mp4");
      expect(await main(["make", page(), out], pc({ platform }))).toBe(2);
      for (const word of ["つながらない", "HTTPS_PROXY", "HISHO_FFMPEG", hint.ffmpeg]) expect(output()).toContain(word);
      expect(existsSync(out)).toBe(false);
    });
  }
  test("ffmpeg に要るエンコーダーが無ければ、その名前を出して失敗する（webm は libvpx-vp9）", async () => {
    const encoders = " V....D libx264\n A....D aac\n";
    expect(await main(["make", page(), path("a.webm")], pc({ have: ["ffmpeg"], encoders }))).toBe(2);
    expect(output()).toContain("libvpx-vp9");
  });
});

describe("ffmpeg を選ぶ順と取得", () => {
  // make は偽のブラウザではページを開けずに失敗する。それまでに、どの ffmpeg を起こしたかを見る
  const make = (machine: ReturnType<typeof pc>) => main(["make", page(), path("a.mp4")], machine);
  const cached = (home: string, exe = "ffmpeg") => join(home, "ffmpeg", "test", exe);

  test("HISHO_FFMPEG の指定は、PATH の ffmpeg より先に使う", async () => {
    const own = path("my-ffmpeg");
    writeFileSync(own, "x");
    await make(pc({ have: ["ffmpeg"], env: { HISHO_FFMPEG: own } }));
    expect(ran.map((c) => c[0])).toContain(own);
    expect(ran.map((c) => c[0])).not.toContain("/fake/bin/ffmpeg");
    expect(downloads).toEqual([]);
  });
  test("HISHO_FFMPEG の指す先が無ければ、その指定を出して失敗する（別の ffmpeg に黙って替えない）", async () => {
    expect(await make(pc({ have: ["ffmpeg"], env: { HISHO_FFMPEG: path("none") } }))).toBe(2);
    expect(output()).toContain("HISHO_FFMPEG");
    expect(downloads).toEqual([]);
  });
  test("PATH の ffmpeg に libx264 と aac があれば使い、取得しない", async () => {
    await make(pc({ have: ["ffmpeg"] }));
    expect(ran.map((c) => c[0])).toContain("/fake/bin/ffmpeg");
    expect(downloads).toEqual([]);
  });
  test("PATH の ffmpeg に libx264 が無ければ取得して、家の下の版のフォルダに置く。次は取り直さない", async () => {
    const archive = gzipSync(BINARY);
    const machine = { ...pc({ have: ["ffmpeg"], encoders: " A....D aac\n", archive }), ffmpegBuilds: { "linux-x64": gzBuild(archive) } };
    await make(machine);
    expect(downloads).toEqual(["https://example.invalid/ffmpeg.gz"]);
    expect(readFileSync(cached(machine.home))).toEqual(BINARY);
    if (process.platform !== "win32") expect(statSync(cached(machine.home)).mode & 0o111).not.toBe(0);
    await make(machine);
    expect(downloads).toHaveLength(1);
  });
  test("zip で配る版（Mac の arm64）も、中の ffmpeg を置く", async () => {
    const archive = zipOf("ffmpeg", BINARY);
    const machine = { ...pc({ platform: "darwin", arch: "arm64", archive }), ffmpegBuilds: { "darwin-arm64": { version: "test", url: "https://example.invalid/ffmpeg.zip", sha256: sha256(archive), pack: "zip" as const } } };
    await make(machine);
    expect(readFileSync(cached(machine.home))).toEqual(BINARY);
  });
  test("sha256 が違うものは、置かず、起こさず、失敗する", async () => {
    const archive = gzipSync(BINARY);
    const machine = { ...pc({ archive: gzipSync(Buffer.from("すり替え")) }), ffmpegBuilds: { "linux-x64": gzBuild(archive) } };
    expect(await make(machine)).toBe(2);
    expect(output()).toContain("sha256");
    expect(filesUnder(machine.home)).toEqual([]);
    expect(ran.filter((c) => c[0].includes(machine.home))).toEqual([]);
  });
  test("途中で失敗しても（壊れた圧縮）、ファイルは残らない", async () => {
    const archive = Buffer.from("gzip でないもの");
    const machine = { ...pc({ archive }), ffmpegBuilds: { "linux-x64": gzBuild(archive) } };
    expect(await make(machine)).toBe(2);
    expect(filesUnder(machine.home)).toEqual([]);
  });

  const EUGENE = "https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/ffmpeg-";
  const URLS: [string, string, string][] = [
    ["win32", "x64", `${EUGENE}win32-x64.gz`],
    ["win32", "arm64", `${EUGENE}win32-x64.gz`],
    ["darwin", "x64", `${EUGENE}darwin-x64.gz`],
    ["darwin", "arm64", "https://ffmpeg.martin-riedl.de/download/macos/arm64/1795207104_9.1/ffmpeg.zip"],
    ["linux", "x64", `${EUGENE}linux-x64.gz`],
    ["linux", "arm64", `${EUGENE}linux-arm64.gz`],
  ];
  for (const [platform, arch, url] of URLS) {
    test(`${platform}-${arch} の取得元`, async () => {
      // 中身は偽物なので sha256 が合わずに失敗する。取りに行った先だけを見る
      await make(pc({ platform, arch, archive: BINARY }));
      expect(downloads).toEqual([url]);
    });
  }

  // 入れた写し（<家>/versions/<版>）から動かすと、--home で入れた家でも、同じ家の取得分を見る
  test.skipIf(process.platform === "win32")("入れた写しから動かした video は、その家の下の ffmpeg を使う", () => {
    const repo = resolve(import.meta.dir, "..", "..", "..");
    const home = newHome();
    const copy = join(home, "versions", "9.9.9");
    for (const d of ["tools/render", "install", "engine/lib"]) cpSync(join(repo, d), join(copy, d), { recursive: true });
    cpSync(join(repo, "package.json"), join(copy, "package.json"));
    symlinkSync(join(repo, "node_modules"), join(copy, "node_modules"), "dir");
    writeFileSync(join(copy, ".complete"), "{}");
    // 版の名前は取得元で決まる（eugeneware は 6.1.1、Mac の arm64 は 9.1）
    for (const version of ["6.1.1", "9.1"]) {
      mkdirSync(join(home, "ffmpeg", version), { recursive: true });
      writeFileSync(join(home, "ffmpeg", version, "ffmpeg"), "#!/bin/sh\n", { mode: 0o755 });
    }
    const r = Bun.spawnSync([process.execPath, join(copy, "tools", "render", "src", "video.ts"), "doctor"], { env: { ...process.env, PATH: "/nonexistent", HISHO_FFMPEG: "", HISHO_BROWSER: "/nonexistent" } });
    expect(r.stdout.toString()).toContain(join(home, "ffmpeg"));
  }, 60_000);
});

describe("引数", () => {
  test("出力が mp4 でも webm でもなければ失敗する（問いのカードの video が受け付けない）", async () => {
    expect(await main(["make", page(), path("a.gif")], pc({ have: ["ffmpeg"] }))).not.toBe(0);
    expect(output()).toContain("mp4");
    expect(output()).toContain("webm");
  });
  test("--voice は 0〜9 の番号だけ", async () => {
    for (const voice of ["10", "-1", "ja-JP-NanamiNeural"]) expect(await main(["make", page(), path("a.mp4"), "--voice", voice], pc({ have: ["ffmpeg"] }))).toBe(2);
    expect(output()).toContain("0〜9");
    expect(downloads).toEqual([]);
  });
  test("知らないコマンドと、無いページは失敗する", async () => {
    expect(await main(["record"], pc())).not.toBe(0);
    const missing = path("none.html");
    expect(await main(["make", missing, path("a.mp4")], pc({ have: ["ffmpeg"] }))).not.toBe(0);
    expect(output()).toContain(missing);
  });
});

describe("video doctor", () => {
  test("全部あれば 0。ブラウザ・ffmpeg とエンコーダー・日本語の書体・読み上げの状態を出す。doctor は取りに行かない", async () => {
    expect(await main(["doctor"], pc({ have: ["ffmpeg"] }))).toBe(0);
    for (const name of ["ブラウザ", "/fake/bin/ffmpeg", "PATH", "libx264", "日本語の書体", "読み上げ", "未取得"]) expect(output()).toContain(name);
    expect(downloads).toEqual([]);
  });
  test("読み上げの部品があれば取得済みと出す。取得元の無い CPU では --narrate が使えないと出す（失敗にはしない）", async () => {
    const machine = { ...pc({ have: ["ffmpeg"] }), ttsSources: TTS };
    const { fetchTts } = await ttsModule();
    await fetchTts(machine.home, TTS, "linux", "x64", server([]));
    expect(await main(["doctor"], machine)).toBe(0);
    expect(output()).toContain("取得済み");
    expect(await main(["doctor"], { ...pc({ have: ["ffmpeg"], arch: "ia32" }), ttsSources: TTS })).toBe(0);
    expect(output()).toContain("--narrate は使えない");
  });
  test("HISHO_FFMPEG の指定を使うときは、指定だと分かる", async () => {
    const own = path("my-ffmpeg");
    writeFileSync(own, "x");
    expect(await main(["doctor"], pc({ env: { HISHO_FFMPEG: own } }))).toBe(0);
    expect(output()).toContain(own);
    expect(output()).toContain("指定");
  });
  test("ffmpeg が無くても、取得できる機械なら 0。未取得と出し、doctor は取りに行かない", async () => {
    expect(await main(["doctor"], pc())).toBe(0);
    expect(output()).toContain("未取得");
    expect(downloads).toEqual([]);
  });
  test("取得分があれば、その場所と取得分だと出す", async () => {
    const machine = { ...pc(), ffmpegBuilds: { "linux-x64": gzBuild(BINARY) } };
    const file = join(machine.home, "ffmpeg", "test", "ffmpeg");
    mkdirSync(join(machine.home, "ffmpeg", "test"), { recursive: true });
    writeFileSync(file, "x", { mode: 0o755 });
    expect(await main(["doctor"], machine)).toBe(0);
    expect(output()).toContain(file);
    expect(output()).toContain("取得分");
  });
  test("取得元の無い CPU で PATH にも無ければ 0 以外で、入れ方を出す", async () => {
    expect(await main(["doctor"], pc({ arch: "arm" }))).toBe(2);
    expect(output()).toContain(INSTALL.linux.ffmpeg);
  });
  test("ブラウザが無ければ 0 以外で、入れ方を出す", async () => {
    expect(await main(["doctor"], pc({ platform: "win32", browser: false }))).toBe(2);
    expect(output()).toContain(INSTALL.win32.browser);
  });
  test("日本語の書体が無ければ 0 以外", async () => {
    expect(await main(["doctor"], pc({ have: ["ffmpeg"], japanese: false }))).not.toBe(0);
    expect(output()).toContain("日本語の書体");
  });
  test("Windows：空白を含むパスの ffmpeg.exe をそのまま起こす。Python は探さない", async () => {
    const ffmpeg = "C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe";
    const edge = "C:/Program Files/Microsoft/Edge/Application/msedge.exe";
    const machine = pc({ platform: "win32" });
    machine.env = {};
    machine.exists = (p) => p === edge;
    machine.which = (name) => (name === "ffmpeg" ? ffmpeg : name === "py" ? "C:\\Windows\\py.exe" : null);
    expect(await main(["doctor"], machine)).toBe(0);
    expect(ran.length).toBeGreaterThan(0);
    expect(ran.filter((c) => c[0] !== ffmpeg)).toEqual([]);
  });
});

describe("video init", () => {
  test("ひな形を書き出す（無いフォルダは作る）。あるファイルは上書きしない", async () => {
    const out = join(path("work"), "説明.html");
    expect(await main(["init", out])).toBe(0);
    const html = readFileSync(out, "utf8");
    expect(html).toContain("window.renderFrame");
    expect(html).toContain("window.VIDEO_META");
    writeFileSync(out, "書きかけ");
    expect(await main(["init", out])).not.toBe(0);
    expect(readFileSync(out, "utf8")).toBe("書きかけ");
  });
});

describe("スキル", () => {
  const skill = () => {
    const path = join(SKILL_DIR, "SKILL.md");
    expect(existsSync(path), "explainer-video のスキルがある").toBe(true);
    return readFileSync(path, "utf8");
  };
  test("名前は explainer-video。検査・プレビュー・ワークスペースの置き場所・台本と声の決まりを書き、ライセンスを引き継ぐ", () => {
    for (const word of ["name: explainer-video", "video doctor", "video init", "video check", "video make", "sheet.png", "agents/secretary/work/", "カタカナ", "OpenRAIL-M", "音声は合成です"]) expect(skill()).toContain(word);
    expect(existsSync(join(SKILL_DIR, "LICENSE.txt"))).toBe(true);
    expect(existsSync(join(SKILL_DIR, "NOTICE.md"))).toBe(true);
  });
  test("atomaton 固有のものを残さない", () => {
    for (const word of ["publish_draft", "ATOMATON_MACHINERY_ROOT", "RUNNER_TEMP", "config.yaml"]) expect(skill()).not.toContain(word);
  });
});

describe("声の前後の無音を削る", () => {
  const rate = 1000;
  const sound = (head: number, voice: number, tail: number) => {
    // 無音の部分にも、小さな雑音を入れる（完全な 0 だけを無音とみなす実装を通さない）
    const samples = new Float32Array((head + voice + tail) * rate).fill(0.002);
    samples.fill(0.5, head * rate, (head + voice) * rate);
    return { samples, sampleRate: rate };
  };
  const seconds = (s: { samples: Float32Array }) => s.samples.length / rate;

  test("先頭の無音は削り、末尾は 80〜120ms の余韻を残す", () => {
    const cut = trimmed(sound(1, 2, 1));
    const voiced = (v: number) => v > 0.1;
    const head = cut.samples.findIndex(voiced) / rate;
    const tail = (cut.samples.length - 1 - cut.samples.findLastIndex(voiced)) / rate;
    expect(head).toBeLessThanOrEqual(0.05);
    expect(tail).toBeGreaterThanOrEqual(0.08);
    expect(tail).toBeLessThanOrEqual(0.12);
  });
  test("削る無音が無ければ声は欠けず、全部が無音なら長さ 0", () => {
    expect(seconds(trimmed(sound(0, 2, 0)))).toBe(2);
    expect(seconds(trimmed(sound(1, 0, 1)))).toBe(0);
  });
});

describe("声の長さに合わせた時間割", () => {
  // ひな形と同じ形：区切りの境目の 0.3 秒後に行が始まる。3 つ目の区切りには台詞がない
  const meta: Meta = {
    fps: 30,
    width: 2,
    height: 2,
    scale: 2,
    duration: 40,
    frames: 1200,
    narrationLead: 0.3,
    narration: [0.3, 5.3, 10.3, 30.3].map((start) => ({ start, text: "" })),
    segs: [
      { s: 0, e: 5, cap: "" },
      { s: 5, e: 10, cap: "" },
      { s: 10, e: 15, cap: "" },
      { s: 15, e: 20, cap: "" },
    ],
  };
  const lengths = [2, 3.01, 1.5, 2.5];
  const { starts, frames } = fitTimeline(meta, lengths);
  // 聞こえる無音：前の声のファイルの終わりから次の声の始まりまでに、残した余韻（0.1 秒）と頭（0.03 秒）を足したもの
  const heard = (i: number) => starts[i] - (starts[i - 1] + lengths[i - 1]) + 0.13;
  // ページの seconds 秒を、最初に描くコマの秒。判定はひな形と同じ（コマ番号は切り捨て、誤差は許さない）
  const firstShown = (order: number[], seconds: number) => order.findIndex((f) => Math.floor(f) / meta.fps >= seconds) / meta.fps;
  const shownAt = (seconds: number) => firstShown(frames, seconds);

  test("行の間は 0.3〜0.5 秒、区切りをまたぐと 0.5〜0.7 秒。台詞のない区切りがあっても長くならない", () => {
    for (const [i, min, max] of [[1, 0.3, 0.5], [2, 0.5, 0.7], [3, 0.5, 0.7]]) {
      expect(heard(i)).toBeGreaterThanOrEqual(min);
      expect(heard(i)).toBeLessThanOrEqual(max);
    }
  });
  test("冒頭と最後の余白は短く、総尺は声の長さで決まる", () => {
    expect(starts[0]).toBeLessThanOrEqual(0.5);
    const closing = frames.length / meta.fps - (starts.at(-1)! + lengths.at(-1)!);
    expect(closing).toBeGreaterThan(0);
    expect(closing).toBeLessThanOrEqual(0.7);
  });
  test("ページの字幕は、声が始まるコマで切り替わる", () => {
    meta.narration.forEach((line, i) => expect(shownAt(line.start)).toBeCloseTo(starts[i], 9));
    // 0.1 + 0.2 は 9 コマ目の秒（0.3）よりわずかに大きいので、ページが字幕を出すのは 10 コマ目
    const rounded = fitTimeline({ ...meta, narration: [{ start: 0.1 + 0.2, text: "" }] }, [2]);
    expect(firstShown(rounded.frames, 0.1 + 0.2)).toBeCloseTo(rounded.starts[0], 9);
  });
  test("区切りは、前の声の後、次の声の前に切り替わる。コマは戻らず、ページの外に出ない", () => {
    // ページの 10 秒の境目は 2 行目と 3 行目の間、20 秒と 30 秒の境目は 3 行目と 4 行目の間
    for (const [boundary, after] of [[10, 1], [20, 2], [30, 2]]) {
      expect(shownAt(boundary)).toBeGreaterThan(starts[after] + lengths[after] - 0.1);
      expect(shownAt(boundary)).toBeLessThan(starts[after + 1]);
    }
    expect(frames.every((f, n) => f >= (frames[n - 1] ?? 0) && f < meta.frames)).toBe(true);
  });
});

// ここから実物。書体はこの試験の関心ではないので、あることにする
const chrome = findBrowser({ platform: process.platform }).path;
const ffmpeg = Bun.which("ffmpeg");
// 家は一時フォルダ。PATH の ffmpeg を使うので、取得は起きないはず（起きたら失敗させる）
const font = {
  japaneseFont: async () => true,
  home: newHome(),
  download: async (): Promise<Buffer> => {
    throw new Error("試験は取得しない");
  },
};

async function template() {
  const p = path("page.html");
  expect(await main(["init", p]), output()).toBe(0);
  return p;
}

describe.skipIf(chrome === null)("実物のブラウザでページを確かめる", () => {
  test("ひな形は通り、プレビューの sheet.png を書く", async () => {
    const preview = path("preview");
    expect(await main(["check", await template(), "--preview", preview], font), output()).toBe(0);
    expect(existsSync(join(preview, "sheet.png"))).toBe(true);
  }, 300_000);
  test("描く途中で例外を出すページは失敗し、理由を出す", async () => {
    const p = path("broken.html");
    writeFileSync(
      p,
      `<!doctype html><canvas id="stage"></canvas><script>
window.renderFrame = (n) => { if (n === 7) throw new Error("壊れた絵"); };
window.VIDEO_META = { fps: 10, width: 300, height: 150, scale: 1, duration: 2, frames: 20, narration: [], segs: [{ s: 0, e: 2, cap: "" }] };
</script>`,
    );
    expect(await main(["check", p, "--preview", path("preview")], font)).not.toBe(0);
    expect(output()).toContain("壊れた絵");
  }, 120_000);
});

describe.skipIf(chrome === null || ffmpeg === null)("実物のブラウザと ffmpeg で書き出す", () => {
  const acceptedByCard = async (file: string) => {
    expect(statSync(file).size).toBeLessThanOrEqual(50 * 1024 * 1024);
    // 説明（card.html）に、現物の動画として書いたものが、写しに入ること
    const { copies } = await readMedia({ html: `<figure data-shows="actual"><video src="${file}"></video></figure>`, options: [], recommend: "" } as never, dir);
    expect(copies).toHaveLength(1);
  };
  const real = (cmd: string[]) => {
    const r = Bun.spawnSync(cmd);
    return { code: r.exitCode, stdout: r.stdout.toString(), stderr: r.stderr.toString() };
  };
  const streams = (file: string) => real([ffmpeg!, "-hide_banner", "-i", file]).stderr;

  test("指定が無ければ無音の mp4。音声サービスは呼ばず、問いのカードの video に渡せる", async () => {
    const out = path("silent.mp4");
    const machine = { ...font, speech: (): never => {
      throw new Error("呼ばれない");
    } };
    expect(await main(["make", await template(), out], machine), output()).toBe(0);
    expect(streams(out)).toContain("Video:");
    expect(streams(out)).not.toContain("Audio:");
    await acceptedByCard(out);
  }, 600_000);

  test("50MB を超える動画は、理由を出して失敗し、何も書かない", async () => {
    const out = path("big.mp4");
    const short = path("short.html");
    writeFileSync(
      short,
      `<!doctype html><canvas id="stage" width="320" height="180"></canvas><script>
window.renderFrame = () => {};
window.VIDEO_META = { fps: 10, width: 320, height: 180, scale: 1, duration: 1, frames: 10, narration: [], segs: [{ s: 0, e: 1, cap: "" }] };
</script>`,
    );
    // 書き出した後のファイルを、上限より大きくする
    const grow = (cmd: string[]) => {
      const r = real(cmd);
      if (cmd.includes("-framerate")) truncateSync(cmd.at(-1)!, 51 * 1024 * 1024);
      return r;
    };
    expect(await main(["make", short, out], { ...font, run: grow })).not.toBe(0);
    expect(output()).toContain("50MB");
    expect(existsSync(out)).toBe(false);
  }, 120_000);

  // 0.5 秒の声を、モデルの代わりに作る。実物と同じように、前後に長い無音（0.4 秒と 0.6 秒）を付ける
  type Said = { text: string; voice: number; lang: string };
  const speaking = (said: Said[], samples = 12_000) => () => (text: string, voice: number, lang: string) => {
    said.push({ text, voice, lang });
    const sound = new Float32Array(samples ? 9_600 + samples + 14_400 : 0);
    for (let i = 0; i < samples; i++) sound[9_600 + i] = Math.sin(i / 10) / 2;
    return { samples: sound, sampleRate: 24_000 };
  };
  const voiced = (said: Said[], asked: string[] = []) => ({ ...font, home: newHome(), platform: "linux", arch: "x64", ttsSources: TTS, download: server(asked), speech: speaking(said) });
  // 全面が白で、ナレーションが 1 行のページ
  const onePage = (line: string) => {
    const p = path("one.html");
    writeFileSync(
      p,
      `<!doctype html><canvas id="stage" width="640" height="360"></canvas><script>
window.renderFrame = () => { const x = document.getElementById("stage").getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 640, 360); };
window.VIDEO_META = { fps: 5, width: 640, height: 360, scale: 1, duration: 8, frames: 40, narration: [{ start: 0, text: ${JSON.stringify(line)} }], segs: [{ s: 0, e: 8, cap: "" }] };
</script>`,
    );
    return p;
  };
  // 最初のコマの右上（合成音声の表示が入る所）の、いちばん暗い画素
  const darkestAtTopRight = (file: string) => {
    const r = Bun.spawnSync([ffmpeg!, "-loglevel", "error", "-i", file, "-frames:v", "1", "-vf", "crop=100:30:530:8", "-f", "rawvideo", "-pix_fmt", "gray", "-"]);
    return Math.min(...r.stdout);
  };

  test("ナレーションを頼めば、最初に部品を取得して、音の付いた webm にする。次は取り直さない", async () => {
    const said: Said[] = [];
    const asked: string[] = [];
    const out = path("voiced.webm");
    const machine = voiced(said, asked);
    expect(await main(["make", await template(), out, "--narrate"], machine), output()).toBe(0);
    expect(asked).toEqual(ALL_URLS);
    expect(said.length).toBeGreaterThan(0);
    expect(said.every((s) => s.voice === 0 && s.lang === "ja")).toBe(true);
    expect(streams(out)).toContain("Audio:");
    await acceptedByCard(out);
    expect(await main(["make", onePage("はい。"), path("again.mp4"), "--narrate"], machine), output()).toBe(0);
    expect(asked).toEqual(ALL_URLS);
  }, 600_000);

  test("声を付けると、尺は声に合わせて詰まり、長い無音は残らない。枠より長い行も書き出せる", async () => {
    // 1 行目は枠が 10 秒（余る）、2 行目は枠が 0.2 秒（足りない）
    const p = path("two.html");
    writeFileSync(
      p,
      `<!doctype html><canvas id="stage" width="320" height="180"></canvas><script>
// ページの 10.5 秒（2 行目の字幕が出るコマ）から白、それより前は黒
window.renderFrame = (n) => { const x = document.getElementById("stage").getContext("2d"); x.fillStyle = n >= 105 ? "#fff" : "#000"; x.fillRect(0, 0, 320, 180); };
window.VIDEO_META = { fps: 10, width: 320, height: 180, scale: 1, duration: 20, frames: 200, narration: [{ start: 0.5, text: "はい。" }, { start: 10.5, text: "はい。" }, { start: 10.7, text: "はい。" }], segs: [{ s: 0, e: 10, cap: "" }, { s: 10, e: 20, cap: "" }] };
</script>`,
    );
    const out = path("fitted.mp4");
    expect(await main(["make", p, out, "--narrate"], voiced([])), output()).toBe(0);
    const found = real([ffmpeg!, "-hide_banner", "-i", out, "-af", "silencedetect=noise=-40dB:d=0.2", "-f", "null", "-"]).stderr;
    const silences = [...found.matchAll(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g)].map((m) => ({ end: Number(m[1]), length: Number(m[2]) }));
    for (const s of silences) expect(s.length).toBeLessThanOrEqual(0.75);
    const [, minutes, seconds] = /Duration: \d+:(\d+):([\d.]+)/.exec(streams(out))!;
    const total = Number(minutes) * 60 + Number(seconds);
    expect(total).toBeGreaterThan(2.5);
    expect(total).toBeLessThan(4);
    // 冒頭と最後を除いた、声と声の間。区切りをまたぐ間と、区切りの中の間
    const between = silences.filter((s) => s.end - s.length > 0.05 && s.end < total - 0.05);
    expect(between).toHaveLength(2);
    expect(between[0].length).toBeGreaterThanOrEqual(0.5);
    expect(between[1].length).toBeGreaterThanOrEqual(0.3);
    expect(between[1].length).toBeLessThanOrEqual(0.55);
    // 絵は、2 行目の声が始まる所で黒から白に変わる（1 コマを 1 画素の明るさにして読む）
    const pixels = Bun.spawnSync([ffmpeg!, "-loglevel", "error", "-i", out, "-vf", "crop=100:100:0:80,scale=1:1", "-f", "rawvideo", "-pix_fmt", "gray", "-"]).stdout;
    const white = pixels.findIndex((v) => v > 128);
    expect(white).toBeGreaterThan(0);
    expect(Math.abs(white / 10 - between[0].end)).toBeLessThan(0.1);
  }, 600_000);

  test("声を付けた動画にだけ「音声は合成です」の表示が入る", async () => {
    const line = onePage("はい。");
    const [silent, narrated] = [path("plain.mp4"), path("marked.mp4")];
    expect(await main(["make", line, silent], voiced([])), output()).toBe(0);
    expect(await main(["make", line, narrated, "--narrate"], voiced([])), output()).toBe(0);
    expect(darkestAtTopRight(silent)).toBeGreaterThan(200);
    expect(darkestAtTopRight(narrated)).toBeLessThan(120);
  }, 600_000);

  test("声にする文章からだけ、数字の桁区切りのカンマを除く。並びのカンマは残す", async () => {
    const said: Said[] = [];
    expect(await main(["make", onePage("1,234万円と１，０００円、1,2,3"), path("comma.mp4"), "--narrate"], voiced(said)), output()).toBe(0);
    expect(said.map((s) => s.text)).toEqual(["1234万円と１０００円、1,2,3"]);
  }, 600_000);

  test("--voice の番号を渡し、英字だけの台本は英語で読む", async () => {
    const said: Said[] = [];
    expect(await main(["make", onePage("Saved."), path("en.mp4"), "--voice", "7"], voiced(said)), output()).toBe(0);
    expect(said).toEqual([{ text: "Saved.", voice: 7, lang: "en" }]);
  }, 600_000);

  // 取得する中身は、この機械の ffmpeg を固めたもの。写して動くのは Linux（ほかは隣の DLL や dylib が要ることがある）
  test.skipIf(process.platform !== "linux")("PATH に ffmpeg・Python が無くても、取得した ffmpeg で音声付きの mp4 を作る", async () => {
    const archive = gzipSync(readFileSync(ffmpeg!), { level: 1 });
    const out = path("fetched.mp4");
    const tts = server([]);
    const machine = {
      ...voiced([]),
      ffmpegBuilds: { "linux-x64": gzBuild(archive) },
      which: (name: string) => (/ffmpeg|^py/.test(name) ? null : Bun.which(name)),
      download: async (url: string) => (url.endsWith("ffmpeg.gz") ? archive : tts(url)),
    };
    expect(await main(["make", await template(), out, "--narrate"], machine), output()).toBe(0);
    expect(streams(out)).toContain("Audio:");
    expect(existsSync(join(machine.home, "ffmpeg"))).toBe(true);
    expect(existsSync(join(machine.home, "tts"))).toBe(true);
  }, 600_000);

  test("部品を取れなければ、理由・プロキシの指定・声なしの方法を出して 2（無音の動画は出さない）", async () => {
    const out = path("offline.mp4");
    const machine = { ...voiced([]), download: async (): Promise<Buffer> => {
      throw new Error("つながらない");
    } };
    expect(await main(["make", await template(), out, "--narrate"], machine)).toBe(2);
    for (const word of ["つながらない", "HTTPS_PROXY", "--narrate"]) expect(output()).toContain(word);
    expect(existsSync(out)).toBe(false);
  }, 120_000);

  test("読み上げが空の音しか返さなければ、無音の動画にせず 2", async () => {
    const out = path("empty.mp4");
    expect(await main(["make", await template(), out, "--narrate"], { ...voiced([]), speech: speaking([], 0) })).toBe(2);
    expect(output()).toContain("声が作れません");
    expect(existsSync(out)).toBe(false);
  }, 120_000);
});

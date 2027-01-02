// video（src/video.ts）の試験。道具の有無は Machine を差し替えて作る（この機械に何が入っていても同じ結果）。
// 実物のブラウザ・ffmpeg で書き出す試験は、それがある機械でだけ流す。外部への通信（音声サービス・ffmpeg の取得）は、どの試験でも偽物にする。
// 流し方：bun test test/video.test.ts
import { afterAll, afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, truncateSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { deflateRawSync, gzipSync } from "node:zlib";
import { readMedia } from "../../../engine/lib/core/card-media.ts";
import { findBrowser } from "../src/cli.ts";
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
    speak: async (): Promise<void> => {
      throw new Error("偽の PC は声を作らない");
    },
  };
}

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
  test("知らないコマンドと、無いページは失敗する", async () => {
    expect(await main(["record"], pc())).not.toBe(0);
    const missing = path("none.html");
    expect(await main(["make", missing, path("a.mp4")], pc({ have: ["ffmpeg"] }))).not.toBe(0);
    expect(output()).toContain(missing);
  });
});

describe("video doctor", () => {
  test("全部あれば 0。ブラウザ・ffmpeg とエンコーダー・日本語の書体・内蔵の edge-tts を出す", async () => {
    expect(await main(["doctor"], pc({ have: ["ffmpeg"] }))).toBe(0);
    for (const name of ["ブラウザ", "/fake/bin/ffmpeg", "PATH", "libx264", "日本語の書体", "edge-tts", "内蔵"]) expect(output()).toContain(name);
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
  test("名前は explainer-video。検査・プレビュー・ワークスペースの置き場所・外部への送信を書き、ライセンスを引き継ぐ", () => {
    for (const word of ["name: explainer-video", "video doctor", "video init", "video check", "video make", "sheet.png", "agents/secretary/work/", "Microsoft", "秘密"]) expect(skill()).toContain(word);
    expect(existsSync(join(SKILL_DIR, "LICENSE.txt"))).toBe(true);
    expect(existsSync(join(SKILL_DIR, "NOTICE.md"))).toBe(true);
  });
  test("atomaton 固有のものを残さない", () => {
    for (const word of ["publish_draft", "ATOMATON_MACHINERY_ROOT", "RUNNER_TEMP", "config.yaml"]) expect(skill()).not.toContain(word);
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
    const spoken: string[] = [];
    const out = path("silent.mp4");
    const machine = { ...font, speak: async (text: string) => void spoken.push(text) };
    expect(await main(["make", await template(), out], machine), output()).toBe(0);
    expect(spoken).toEqual([]);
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

  // 0.5 秒の音を、音声サービスの代わりに書く
  const speaking = (spoken: string[]) => async (text: string, _voice: string, file: string) => {
    spoken.push(text);
    real([ffmpeg!, "-y", "-loglevel", "error", "-f", "lavfi", "-i", "sine=duration=0.5", "-f", "wav", file]);
  };

  test("ナレーションを頼めば、音の付いた webm（音声サービスは偽物）", async () => {
    const spoken: string[] = [];
    const out = path("voiced.webm");
    expect(await main(["make", await template(), out, "--narrate"], { ...font, speak: speaking(spoken) }), output()).toBe(0);
    expect(spoken.length).toBeGreaterThan(0);
    expect(streams(out)).toContain("Audio:");
    await acceptedByCard(out);
  }, 600_000);

  // 取得する中身は、この機械の ffmpeg を固めたもの。写して動くのは Linux（ほかは隣の DLL や dylib が要ることがある）
  test.skipIf(process.platform !== "linux")("PATH に ffmpeg・Python・edge-tts が無くても、取得した ffmpeg で音声付きの mp4 を作る", async () => {
    const archive = gzipSync(readFileSync(ffmpeg!), { level: 1 });
    const out = path("fetched.mp4");
    const machine = {
      ...font,
      home: newHome(),
      arch: "x64",
      ffmpegBuilds: { "linux-x64": gzBuild(archive) },
      which: (name: string) => (/ffmpeg|edge|^py/.test(name) ? null : Bun.which(name)),
      download: async () => archive,
      speak: speaking([]),
    };
    expect(await main(["make", await template(), out, "--voice", "ja-JP-KeitaNeural"], machine), output()).toBe(0);
    expect(streams(out)).toContain("Audio:");
    expect(filesUnder(machine.home)).toHaveLength(1);
  }, 600_000);

  const refused = (out: string) => {
    for (const word of ["音声サービスに接続できません", "hisho update", "--narrate"]) expect(output()).toContain(word);
    expect(existsSync(out)).toBe(false);
  };

  test("HTTPS_PROXY があれば音声の接続に使う。つながらなければ理由と次の手を出して 2（無音の動画は出さない）", async () => {
    // 接続先を 1 行受け取って切る、手元の偽のプロキシ（外へは出ない）
    const asked: string[] = [];
    const proxy = Bun.listen({
      hostname: "127.0.0.1",
      port: 0,
      socket: {
        data(socket, data) {
          asked.push(data.toString().split("\r\n")[0]);
          socket.end();
        },
      },
    });
    const out = path("offline.mp4");
    try {
      const env = { ...process.env, HTTPS_PROXY: `http://127.0.0.1:${proxy.port}` };
      expect(await main(["make", await template(), out, "--narrate"], { ...font, env }), output()).toBe(2);
    } finally {
      proxy.stop(true);
    }
    expect(asked[0]).toStartWith("CONNECT speech.platform.bing.com:443");
    refused(out);
  }, 120_000);

  test("音声サービスが空の音しか返さなくても、無音の動画にせず 2", async () => {
    const out = path("empty.mp4");
    expect(await main(["make", await template(), out, "--narrate"], { ...font, speak: async (_t: string, _v: string, file: string) => writeFileSync(file, "") })).toBe(2);
    refused(out);
  }, 120_000);
});

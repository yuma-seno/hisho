// video（src/video.ts）の試験。道具の有無は Machine を差し替えて作る（この機械に何が入っていても同じ結果）。
// 実物のブラウザ・ffmpeg で書き出す試験は、それがある機械でだけ流す。edge-tts（外部への通信）は、どの試験でも偽物にする。
// 流し方：bun test test/video.test.ts
import { afterAll, afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, truncateSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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

// 偽の PC。have にある名前だけが PATH にある。browser が false ならブラウザの実行ファイルも無い
type Fake = { platform?: string; have?: string[]; browser?: boolean; encoders?: string; japanese?: boolean };
const ENCODERS = " V....D libx264\n A....D aac\n V....D libvpx-vp9\n A....D libopus\n";
const ran: string[][] = [];
function pc({ platform = "linux", have = [], browser = true, encoders = ENCODERS, japanese = true }: Fake = {}): Partial<Machine> {
  ran.length = 0;
  return {
    platform,
    env: browser ? { HISHO_BROWSER: "/fake/browser" } : {},
    exists: (p) => browser && p === "/fake/browser",
    which: (name) => (have.includes(name) ? `/fake/bin/${name}` : null),
    run: (cmd) => {
      ran.push(cmd);
      return { code: 0, stdout: cmd.includes("-encoders") ? encoders : "version 1.0", stderr: "" };
    },
    japaneseFont: async () => japanese,
  };
}

const INSTALL: Record<string, { browser: string; ffmpeg: string; edge: string }> = {
  win32: { browser: "winget install --id Google.Chrome", ffmpeg: "winget install --id Gyan.FFmpeg", edge: "python -m pip install edge-tts" },
  darwin: { browser: "brew install --cask google-chrome", ffmpeg: "brew install ffmpeg", edge: "pipx install edge-tts" },
  linux: { browser: "apt-get install chromium", ffmpeg: "apt-get install ffmpeg", edge: "pipx install edge-tts" },
};

describe("道具が無いとき", () => {
  for (const [platform, hint] of Object.entries(INSTALL)) {
    test(`${platform}：ブラウザと ffmpeg が無ければ、両方の入れ方を出して失敗し、何も書かない`, async () => {
      const out = path("a.mp4");
      expect(await main(["make", page(), out], pc({ platform, browser: false }))).not.toBe(0);
      expect(output()).toContain(hint.browser);
      expect(output()).toContain(hint.ffmpeg);
      expect(output()).toContain("HISHO_BROWSER");
      expect(existsSync(out)).toBe(false);
    });
    test(`${platform}：ナレーションを頼んで edge-tts が無ければ、黙って無音にせず、入れ方を出して失敗する`, async () => {
      const out = path("a.mp4");
      expect(await main(["make", page(), out, "--narrate"], pc({ platform, have: ["ffmpeg"] }))).not.toBe(0);
      expect(output()).toContain(hint.edge);
      expect(existsSync(out)).toBe(false);
    });
  }
  test("--voice もナレーションの指定（edge-tts が無ければ失敗する）", async () => {
    expect(await main(["make", page(), path("a.mp4"), "--voice", "ja-JP-KeitaNeural"], pc({ have: ["ffmpeg"] }))).not.toBe(0);
    expect(output()).toContain("edge-tts");
  });
  test("ffmpeg に要るエンコーダーが無ければ、その名前を出して失敗する（mp4 は libx264、webm は libvpx-vp9）", async () => {
    for (const [ext, encoder] of [["mp4", "libx264"], ["webm", "libvpx-vp9"]]) {
      said = [];
      expect(await main(["make", page(), path(`a.${ext}`)], pc({ have: ["ffmpeg"], encoders: "" }))).not.toBe(0);
      expect(output()).toContain(encoder);
    }
  });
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
  test("全部あれば 0。ブラウザ・ffmpeg とエンコーダー・日本語の書体・edge-tts を出す", async () => {
    expect(await main(["doctor"], pc({ have: ["ffmpeg", "edge-tts"] }))).toBe(0);
    for (const name of ["ブラウザ", "ffmpeg", "libx264", "日本語の書体", "edge-tts"]) expect(output()).toContain(name);
  });
  test("edge-tts は任意：無くても 0 で、入れ方を出す", async () => {
    expect(await main(["doctor"], pc({ have: ["ffmpeg"] }))).toBe(0);
    expect(output()).toContain(INSTALL.linux.edge);
  });
  test("必須のものが無ければ 0 以外で、入れ方を出す", async () => {
    expect(await main(["doctor"], pc({ platform: "win32", browser: false }))).not.toBe(0);
    expect(output()).toContain(INSTALL.win32.browser);
    expect(output()).toContain(INSTALL.win32.ffmpeg);
  });
  test("日本語の書体が無ければ 0 以外", async () => {
    expect(await main(["doctor"], pc({ have: ["ffmpeg"], japanese: false }))).not.toBe(0);
    expect(output()).toContain("日本語の書体");
  });
  test("Windows：空白を含むパスの ffmpeg.exe をそのまま起こし、edge-tts は py -m edge_tts でも見つける", async () => {
    const ffmpeg = "C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe";
    const py = "C:\\Windows\\py.exe";
    const edge = "C:/Program Files/Microsoft/Edge/Application/msedge.exe";
    const machine = pc({ platform: "win32" });
    machine.env = {};
    machine.exists = (p) => p === edge;
    machine.which = (name) => (name === "ffmpeg" ? ffmpeg : name === "py" ? py : null);
    expect(await main(["doctor"], machine)).toBe(0);
    expect(ran.some((c) => c[0] === ffmpeg)).toBe(true);
    expect(ran.some((c) => c[0] === py && c.includes("edge_tts"))).toBe(true);
    expect(output()).not.toContain(INSTALL.win32.edge);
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
const font = { japaneseFont: async () => true };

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

  test("指定が無ければ無音の mp4。edge-tts は呼ばず、問いのカードの video に渡せる", async () => {
    const calls: string[][] = [];
    const out = path("silent.mp4");
    const machine = { ...font, run: (cmd: string[]) => (calls.push(cmd), real(cmd)) };
    expect(await main(["make", await template(), out], machine), output()).toBe(0);
    expect(calls.filter((c) => c.join(" ").includes("edge"))).toEqual([]);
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

  test("ナレーションを頼めば、音の付いた webm（edge-tts は偽物）", async () => {
    const spoken: string[] = [];
    const out = path("voiced.webm");
    const machine = {
      ...font,
      which: (name: string) => (name === "edge-tts" ? "fake-edge-tts" : Bun.which(name)),
      run: (cmd: string[]) => {
        if (cmd[0] !== "fake-edge-tts") return real(cmd);
        const at = cmd.indexOf("--write-media");
        if (at < 0) return { code: 0, stdout: "edge-tts 7.0", stderr: "" };
        spoken.push(cmd.join(" "));
        // 0.5 秒の音を、edge-tts の代わりに書く
        return real([ffmpeg!, "-y", "-loglevel", "error", "-f", "lavfi", "-i", "sine=duration=0.5", "-f", "wav", cmd[at + 1]]);
      },
    };
    expect(await main(["make", await template(), out, "--narrate"], machine), output()).toBe(0);
    expect(spoken.length).toBeGreaterThan(0);
    expect(streams(out)).toContain("Audio:");
    await acceptedByCard(out);
  }, 600_000);
});

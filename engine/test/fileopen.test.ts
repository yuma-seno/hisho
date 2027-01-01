// 画面の「アプリで開く」（lib/web/openfile.ts）。パスを解くのも断るのもファイルを開く画面と同じで、通ったものだけを既定のアプリに渡す。
// サーバーは立てず、spawn は偽物（何を、どの形で起こそうとしたかだけを控える）にして、関数を直接呼ぶ。
// パスはその PC の区切りで組む（openArgs は process.platform で命令を変えるので、期待も同じ枝で書く）
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { openArgs } from "../lib/os/desktop.ts";
import { BAD_MSG, NET_MSG, SECRET_MSG, type Deps } from "../lib/core/fileview.ts";
import { openInApp } from "../lib/web/openfile.ts";

const WIN = process.platform === "win32";
const ROOT = WIN ? "C:\\ws" : "/ws";
const HOME = WIN ? "C:\\Users\\u" : "/home/u";
const at = (...segs: string[]) => segs.join(WIN ? "\\" : "/");

// 偽の PC。files にあるものだけが実在し、realpath は素通し（実体＝渡されたパス）。links は開くパス → 実体
function deps(files: string[], links: Record<string, string> = {}): Deps {
  return {
    root: ROOT,
    realpath: async (p) => {
      const r = links[p.toLowerCase()] ?? p;
      if (!files.some((f) => f.toLowerCase() === r.toLowerCase())) throw new Error("ENOENT");
      return r;
    },
    stat: async () => ({ isFile: () => true, size: 1, mtimeMs: 1 }),
    readFile: async () => new Uint8Array(),
  };
}

// spawn の偽物。起こそうとした命令と、その渡し方を控える（起こさないときは空のまま）
function spy() {
  const runs: { cmd: string; args: string[]; opts: Record<string, unknown> }[] = [];
  const run = ((cmd: string, args: string[], opts: Record<string, unknown>) => {
    runs.push({ cmd, args, opts });
    return { on: () => {}, unref: () => {} };
  }) as never;
  return { runs, run };
}

describe("アプリで開く（通す）", () => {
  test("ワークスペースの中のファイルも、実体の絶対パスで既定のアプリに渡す（相対のまま渡さない）", async () => {
    const abs = at(ROOT, "agents", "a", "work", "x.md");
    const s = spy();
    expect(await openInApp(at("agents", "a", "work", "x.md"), deps([abs]), openArgs, s.run)).toBeNull();
    expect(s.runs).toHaveLength(1);
    // 実行までの形（OS ごとの命令の組み立ては desktop.ts の openArgs が決める）
    if (WIN) expect([s.runs[0].cmd, s.runs[0].args]).toEqual(["cmd", ["/c", "start", "", abs]]);
    else if (process.platform === "darwin") expect([s.runs[0].cmd, s.runs[0].args]).toEqual(["open", [abs]]);
    else expect([s.runs[0].cmd, s.runs[0].args]).toEqual(["xdg-open", [abs]]);
    // 画面を待たせない（出力は捨て、Windows は cmd の窓を出さない）
    expect(s.runs[0].opts).toMatchObject({ detached: true, stdio: "ignore", windowsHide: true });
  });

  test("外のファイルも開ける。realpath で実体に変わったパスを渡す（別の綴りで指された同じファイル）", async () => {
    const link = at(ROOT, "link", "a.md");
    const real = at(HOME, "Documents", "real.md");
    const s = spy();
    expect(await openInApp(link, deps([real], { [link.toLowerCase()]: real }), openArgs, s.run)).toBeNull();
    expect(s.runs[0]?.args.at(-1)).toBe(real);
  });

  test("実行できる拡張子（.exe・.bat など）も断らない（利用者自身の操作。127.0.0.1 の画面からだけ届く）", async () => {
    const exe = at(ROOT, "tool", "build.bat");
    const s = spy();
    expect(await openInApp(at("tool", "build.bat"), deps([exe]), openArgs, s.run)).toBeNull();
    expect(s.runs[0]?.args.at(-1)).toBe(exe);
  });

  test("命令の組み立ては、渡されたものを使う（web は os を読まない。組み立てる側が openArgs を渡している）", async () => {
    const abs = at(ROOT, "a.txt");
    const s = spy();
    const cmd = (target: string): [string, string[]] => ["myapp", ["--open", target]];
    expect(await openInApp(abs, deps([abs]), cmd, s.run)).toBeNull();
    expect([s.runs[0].cmd, s.runs[0].args]).toEqual(["myapp", ["--open", abs]]);
  });

  test("組み立てる側（boot）が openArgs を渡し、web は受け取ったものを順に渡す（web から os を読まない）", () => {
    const src = (p: string) => readFileSync(join(import.meta.dir, "..", p), "utf8");
    expect(src("lib/boot/server.ts")).toContain("startWeb(port, publicFile, openArgs, selfVersion())");
    expect(src("lib/web/http.ts")).toContain("onClientMessage(ws, String(data), cmd)");
    expect(src("lib/web/ws.ts")).toContain("openInApp(msg.p, viewDeps, cmd)");
  });
});

describe("アプリで開く（断る）", () => {
  const present = [at(ROOT, "a.txt"), at(ROOT, ".env"), at(HOME, ".ssh", "id_rsa")];
  const refused = async (label: string, raw: string, note: string) => {
    const s = spy();
    expect([label, await openInApp(raw, deps(present), openArgs, s.run)]).toEqual([label, note]);
    expect([label, s.runs.length]).toEqual([label, 0]); // 開かない（何も起こさない）
  };

  test("秘密の置き場所は開かない（.env・id_rsa・鍵の拡張子）", async () => {
    await refused(".env", at(ROOT, ".env"), SECRET_MSG);
    await refused("id_rsa", at(HOME, ".ssh", "id_rsa"), SECRET_MSG);
    await refused("x.pem", at(ROOT, "x.pem"), SECRET_MSG);
  });

  test("UNC・デバイスのパス・ドライブからの相対は開かない", async () => {
    await refused("UNC", "\\\\h\\s\\x.txt", NET_MSG);
    await refused("デバイス", "\\\\?\\C:\\ws\\a.txt", BAD_MSG);
    await refused("C:foo", "C:foo.txt", BAD_MSG);
  });

  test("見つからないものは開かない（咎めにパスを添える）", async () => {
    const s = spy();
    expect(await openInApp("nothing.txt", deps([]), openArgs, s.run)).toBe("見つからない: nothing.txt");
    expect(s.runs).toHaveLength(0);
  });

  test("Linux の仮想の場所（/proc）は開かない", async () => {
    if (WIN) return; // Windows の C:/proc/x はただのフォルダ（断りの表は fileview.ts）
    await refused("/proc", "/proc/self/environ", BAD_MSG);
  });
});

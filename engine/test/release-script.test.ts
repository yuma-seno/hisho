// dev/release/release.ts（Release を出す 2 段：tag と publish）。偽の gh・git・npx・tar を差し込んで、手順と止まり方を見る（GitHub には繋がない）。
// 2 段をどの出来事で動かすか（on_merge・on_tag）は .github/atomaton/config.yaml にあり、release-pack.test.ts が見る。
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { Stop, lessThan, publish, tag, type Deps, type Run } from "../../dev/release/release.ts";

type Scenario = {
  version?: string;
  tagExists?: boolean; // origin に v<版> のタグがある
  latest?: string | "none" | "error"; // 最新の Release のタグ
  thisRelease?: "published" | "draft" | "error"; // v<版> の Release（省略は無い）
  tagAt?: string; // v<版> のタグが指すコミット（省略は HEAD と同じ）
  fail?: string; // 「cmd 引数…」の頭がこれと同じ呼びを失敗させる（例 "npx -y bun@1.4.2 build"）
  bun?: string | null;
};
const ok = (out = ""): Run => ({ code: 0, out, err: "" });
const ng = (err: string): Run => ({ code: 1, out: "", err });

function setup(s: Scenario) {
  const calls: string[] = [];
  const dirs: (string | undefined)[] = []; // 各呼びの cwd
  const logs: string[] = [];
  let packedTo = "";
  const d: Deps = {
    root: "/repo",
    pkg: { version: s.version ?? "0.2.0", dependencies: s.bun === null ? {} : { bun: s.bun ?? "1.4.2" } },
    log: (l) => logs.push(l),
    pack: (out) => void (packedTo = out),
    sh: (cmd, args, o) => {
      const line = [cmd, ...args].join(" ");
      calls.push(line);
      dirs.push(o?.cwd);
      if (s.fail && line.startsWith(s.fail)) return ng("boom-" + s.fail);
      if (cmd === "git" && args[0] === "ls-remote") return ok(s.tagExists ? "abc\trefs/tags/v" : "");
      if (cmd === "git" && args[0] === "rev-parse") return ok(args.includes("HEAD^{commit}") ? "aaa" : (s.tagAt ?? "aaa"));
      if (cmd === "gh" && args[0] === "release" && args[1] === "view" && args.includes("tagName")) {
        if (s.latest === "none" || s.latest === undefined) return ng("release not found");
        if (s.latest === "error") return ng("HTTP 500: latest-boom");
        return ok(s.latest);
      }
      if (cmd === "gh" && args[0] === "release" && args[1] === "view") {
        if (s.thisRelease === "published") return ok("false");
        if (s.thisRelease === "draft") return ok("true");
        if (s.thisRelease === "error") return ng("HTTP 500: this-boom");
        return ng("release not found");
      }
      return ok();
    },
  };
  return { d, calls, dirs, logs, packed: () => packedTo };
}
const stops = (f: () => void) => {
  try {
    f();
  } catch (e) {
    if (e instanceof Stop) return e.message;
    throw e;
  }
  return null;
};
const pushes = (calls: string[]) => calls.filter((c) => c.startsWith("git push") || c.startsWith("git tag"));
const created = (calls: string[]) => calls.filter((c) => c.startsWith("gh release create"));

describe("版の比べ", () => {
  test("数字で比べる（0.1.9 < 0.1.10）", () => {
    expect(lessThan("0.1.9", "0.1.10")).toBe(true);
    expect(lessThan("0.1.10", "0.1.9")).toBe(false);
    expect(lessThan("0.2.0", "0.2.0")).toBe(false);
    expect(lessThan("1.0.0", "0.9.9")).toBe(false);
  });
});

describe("tag（main へのマージ）", () => {
  test("新しい版：最新の Release を確かめた後、タグを打って push する", () => {
    const { d, calls } = setup({ version: "0.2.0", latest: "v0.1.17" });
    expect(stops(() => tag(d))).toBeNull();
    expect(calls).toEqual([
      "git ls-remote --tags origin refs/tags/v0.2.0",
      "gh release view --json tagName -q .tagName",
      "git tag v0.2.0",
      "git push origin refs/tags/v0.2.0",
    ]);
  });

  test("最初の Release（「Release が無い」は止めずに進む）", () => {
    const { d, calls } = setup({ version: "0.1.0" });
    expect(stops(() => tag(d))).toBeNull();
    expect(pushes(calls)).toEqual(["git tag v0.1.0", "git push origin refs/tags/v0.1.0"]);
  });

  test("そのタグがもうあれば何もしない（gh も呼ばない）", () => {
    const { d, calls } = setup({ tagExists: true, latest: "v0.9.0" });
    expect(stops(() => tag(d))).toBeNull();
    expect(calls).toEqual(["git ls-remote --tags origin refs/tags/v0.2.0"]);
  });

  test("最新より小さい版は止める（数字で比べる）", () => {
    const a = setup({ version: "0.1.9", latest: "v0.1.10" });
    expect(stops(() => tag(a.d))).toContain("より小さい");
    expect(pushes(a.calls)).toEqual([]);
    const b = setup({ version: "0.1.10", latest: "v0.1.9" });
    expect(stops(() => tag(b.d))).toBeNull();
    expect(pushes(b.calls).length).toBe(2);
  });

  test("形の違う版は、何も聞かずに止める", () => {
    for (const v of ["0.2", "v0.2.0", "0.2.0-rc1", "0.2.x", ""]) {
      const { d, calls } = setup({ version: v });
      expect(stops(() => tag(d))).toContain("数字.数字.数字");
      expect(calls).toEqual([]);
    }
  });

  test("最新の Release を読めない失敗は止める（小さい版の止めを飛ばして進まない）", () => {
    const { d, calls } = setup({ latest: "error" });
    expect(stops(() => tag(d))).toContain("latest-boom");
    expect(pushes(calls)).toEqual([]);
  });

  test("最新の Release のタグが版の形でないときも止める", () => {
    const { d, calls } = setup({ latest: "nightly" });
    expect(stops(() => tag(d))).toContain("nightly");
    expect(pushes(calls)).toEqual([]);
  });

  test("タグの有無を読めない失敗・push の失敗は止める", () => {
    const a = setup({ fail: "git ls-remote" });
    expect(stops(() => tag(a.d))).toContain("boom");
    expect(pushes(a.calls)).toEqual([]);
    const b = setup({ fail: "git push" });
    expect(stops(() => tag(b.d))).toContain("boom-git push");
  });
});

describe("publish（そのタグ）", () => {
  test("新しい版：展開して bun の install と build を通し、3 つの資産・--verify-tag・--generate-notes で作る", () => {
    const { d, calls, packed } = setup({ version: "0.2.0" });
    expect(stops(() => publish(d))).toBeNull();
    expect(packed().endsWith("hisho.tar.gz")).toBe(true);
    const heads = calls.map((c) => c.split(" ").slice(0, 2).join(" "));
    expect(heads).toEqual(["git rev-parse", "git rev-parse", "gh release", "tar -xzf", "npx -y", "npx -y", "gh release"]);
    expect(calls[4]).toBe("npx -y bun@1.4.2 install --production --frozen-lockfile --omit=optional --ignore-scripts");
    expect(calls[5]).toMatch(/^npx -y bun@1\.4\.2 build .*engine\/main\.ts --target=bun --outfile=.*check\.js$/);
    const c = created(calls);
    expect(c.length).toBe(1);
    expect(c[0]).toBe(`gh release create v0.2.0 ${packed()} install/install.ps1 install/install.sh --verify-tag --title v0.2.0 --generate-notes`);
    expect(existsSync(packed())).toBe(false); // 作業用のフォルダは消す
  });

  // 依存を入れた木の中の node_modules/.bin/bun は、--ignore-scripts で入れた postinstall の済んでいない stub で、
  // 「Bun's postinstall script was not run」で落ちる。npx は cwd の node_modules/.bin を先に拾うので、build は木の外から動かす
  test("build は、install した木の外から動かす（入口はその木の中の engine/main.ts）", () => {
    const { d, calls, dirs } = setup({ version: "0.2.0" });
    expect(stops(() => publish(d))).toBeNull();
    expect(calls[5]).toContain(`${dirs[4]}/engine/main.ts`); // 確かめるのは、install したその木
    expect(dirs[5]!.startsWith(dirs[4]!)).toBe(false); // 動かす場所は、その木の外
  });

  test("bun の版は package.json の dependencies.bun（無ければ止める）", () => {
    const a = setup({ bun: "1.9.9" });
    expect(stops(() => publish(a.d))).toBeNull();
    expect(a.calls.filter((c) => c.startsWith("npx")).every((c) => c.startsWith("npx -y bun@1.9.9 "))).toBe(true);
    const b = setup({ bun: null });
    expect(stops(() => publish(b.d))).toContain("dependencies.bun");
    expect(created(b.calls)).toEqual([]);
  });

  test("同じ版が出ているときは何もしない（成功で終わり、固めない・作らない）", () => {
    const { d, calls, logs } = setup({ thisRelease: "published" });
    expect(stops(() => publish(d))).toBeNull();
    expect(logs.join()).toContain("出ている");
    expect(calls.some((c) => c.startsWith("npx") || c.startsWith("tar") || c.startsWith("gh release create"))).toBe(false);
  });

  test("同じ版の下書きが残っているときは止める（「出ている」で黙って終わらない）", () => {
    const { d, calls } = setup({ thisRelease: "draft" });
    expect(stops(() => publish(d))).toContain("下書き");
    expect(created(calls)).toEqual([]);
  });

  test("この版の Release を確かめられない失敗（500 など）は止める（「無い」とみなさない）", () => {
    const { d, calls } = setup({ thisRelease: "error" });
    expect(stops(() => publish(d))).toContain("this-boom");
    expect(calls.some((c) => c.startsWith("npx") || c.startsWith("gh release create"))).toBe(false);
  });

  test("タグがこのコミットを指していなければ止める（版と打ったタグのずれ）", () => {
    const { d, calls } = setup({ tagAt: "bbb" });
    expect(stops(() => publish(d))).toContain("指していない");
    expect(calls.some((c) => c.startsWith("gh") || c.startsWith("npx"))).toBe(false);
  });

  test("形の違う版は、何も聞かずに止める", () => {
    const { d, calls } = setup({ version: "0.2" });
    expect(stops(() => publish(d))).toContain("数字.数字.数字");
    expect(calls).toEqual([]);
  });

  test("bun install が通らなければ、build も Release もせずに止める", () => {
    const { d, calls } = setup({ fail: "npx -y bun@1.4.2 install" });
    expect(stops(() => publish(d))).toContain("bun install");
    expect(calls.some((c) => c.includes(" build ") || c.startsWith("gh release create"))).toBe(false);
  });

  test("bun build が通らなければ、Release を作らずに止める", () => {
    const { d, calls } = setup({ fail: "npx -y bun@1.4.2 build" });
    expect(stops(() => publish(d))).toContain("bun build");
    expect(created(calls)).toEqual([]);
  });

  test("tar.gz を展開できなければ止める（固めたものの中で確かめられない版は出さない）", () => {
    const { d, calls } = setup({ fail: "tar" });
    expect(stops(() => publish(d))).toContain("展開");
    expect(created(calls)).toEqual([]);
  });

  test("Release を作れなかったら止める", () => {
    const { d } = setup({ fail: "gh release create" });
    expect(stops(() => publish(d))).toContain("Release を作れない");
  });
});

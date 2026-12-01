// init が自動メモリを <ワークスペース>/memory/ に置く処理の試験。一時フォルダの中だけで動かす（ホームは claude の引数で差し替える）
import { afterAll, describe, expect, test } from "bun:test";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { projectName } from "../lib/adapters/claude-code/claude-home.ts";
import { entries, hasEntries, oldMemoryDir, recordFile, setupMemory } from "../lib/adapters/claude-code/memory.ts";
import { memoryDir, same } from "../lib/core/memory-dir.ts";

const root = mkdtempSync(join(tmpdir(), "aw-memory-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

// 1 件分の場所：ワークスペース・ホームの .claude・前の置き場所
let n = 0;
function env() {
  const base = join(root, `t${n++}`);
  const ws = join(base, "ws");
  const claude = join(base, "home", ".claude");
  mkdirSync(ws, { recursive: true });
  const old = join(claude, "projects", projectName(ws)!, "memory");
  const settings = join(ws, ".claude", "settings.local.json");
  const put = (dir: string, files: Record<string, string>) => {
    for (const [f, t] of Object.entries(files)) {
      mkdirSync(join(dir, f, ".."), { recursive: true });
      writeFileSync(join(dir, f), t);
    }
  };
  const dump = (dir: string) => Object.fromEntries((readdirSync(dir, { recursive: true }) as string[]).filter((f) => statSync(join(dir, f)).isFile()).sort().map((f) => [f.replaceAll("\\", "/"), readFileSync(join(dir, f), "utf8")]));
  return { ws, claude, old, settings, put, dump, run: () => setupMemory(ws, claude), read: () => JSON.parse(readFileSync(settings, "utf8")) };
}
const OLD = { "MEMORY.md": "- [a](a.md)", "a.md": "好み", "sub/b.md": "下" };

describe("置き場所の名前", () => {
  test("パスの英数字以外を - にする（日本語は 1 字が - 1 つ、絵文字は 2 つ）。手元の Claude Code の名前と同じ", () => {
    expect(projectName("C:\\claude-workspace")).toBe("C--claude-workspace");
    expect(projectName("C:\\Users\\山田太郎\\AppData\\Local\\Temp\\aw-trial\\ws")).toBe("C--Users------AppData-Local-Temp-aw-trial-ws");
    expect(projectName("a😀b")).toBe("a--b");
  });
  test("200 文字を超えたら決めない（ハッシュ付きの名前は再現しない）", () => {
    expect(projectName("C:\\" + "a".repeat(250))).toBeNull();
    expect(projectName("C:\\" + "a".repeat(197))).toHaveLength(200);
  });
  test("git リポジトリの中なら git のルートから決まる。worktree は決めない", () => {
    const e = env();
    mkdirSync(join(e.ws, ".git"));
    mkdirSync(join(e.ws, "sub", "deep"), { recursive: true });
    expect(oldMemoryDir(join(e.ws, "sub", "deep"), e.claude)).toBe(join(e.claude, "projects", projectName(e.ws)!, "memory"));
    const w = env();
    writeFileSync(join(w.ws, ".git"), "gitdir: elsewhere");
    expect(oldMemoryDir(w.ws, w.claude)).toBeNull();
  });
});

describe("設定を書く", () => {
  test("なければ作り、memory/ の絶対パスを書く（memory/ もできる）", () => {
    const e = env();
    const out = e.run();
    expect(e.read()).toEqual({ autoMemoryDirectory: memoryDir(e.ws) });
    expect(memoryDir(e.ws)).toBe(join(e.ws, "memory"));
    expect(existsSync(join(e.ws, "memory"))).toBe(true);
    expect(out.join("\n")).toContain("設定した");
  });
  test("ほかのキーは残す", () => {
    const e = env();
    mkdirSync(join(e.ws, ".claude"));
    writeFileSync(e.settings, JSON.stringify({ permissions: { allow: ["Bash(ls)"] }, env: { A: "1" } }));
    e.run();
    expect(e.read()).toEqual({ permissions: { allow: ["Bash(ls)"] }, env: { A: "1" }, autoMemoryDirectory: memoryDir(e.ws) });
  });
  test("BOM 付きの設定も読める（ほかのキーを残して足す）", () => {
    const e = env();
    mkdirSync(join(e.ws, ".claude"));
    writeFileSync(e.settings, "﻿" + JSON.stringify({ k: 1 }));
    e.run();
    expect(JSON.parse(readFileSync(e.settings, "utf8").replace(/^﻿/, ""))).toEqual({ k: 1, autoMemoryDirectory: memoryDir(e.ws) });
  });
  test("別の値が入っていれば書き換えず、そう出す（メモリも写さない）", () => {
    const e = env();
    mkdirSync(join(e.ws, ".claude"));
    const mine = JSON.stringify({ autoMemoryDirectory: "D:\\mine\\mem", x: 1 });
    writeFileSync(e.settings, mine);
    e.put(e.old, OLD);
    const out = e.run();
    expect(readFileSync(e.settings, "utf8")).toBe(mine);
    expect(out.join("\n")).toContain("別の値");
    expect(existsSync(memoryDir(e.ws))).toBe(false);
  });
  test("JSON が壊れていれば書かず、そう出す（メモリも写さない）", () => {
    const e = env();
    mkdirSync(join(e.ws, ".claude"));
    writeFileSync(e.settings, '{ "a": ');
    e.put(e.old, OLD);
    const out = e.run();
    expect(readFileSync(e.settings, "utf8")).toBe('{ "a": ');
    expect(out.join("\n")).toContain("JSON として読めない");
    expect(existsSync(memoryDir(e.ws))).toBe(false);
  });
  test("オブジェクトでない JSON（配列）も壊れているものとして扱う", () => {
    const e = env();
    mkdirSync(join(e.ws, ".claude"));
    writeFileSync(e.settings, "[1]");
    expect(e.run().join("\n")).toContain("JSON として読めない");
    expect(readFileSync(e.settings, "utf8")).toBe("[1]");
  });
});

describe("設定を書く（続き）", () => {
  test("控え（data/memory-dir.json）にも書いた値を残す", () => {
    const e = env();
    e.run();
    expect(JSON.parse(readFileSync(recordFile(e.ws), "utf8"))).toEqual({ autoMemoryDirectory: memoryDir(e.ws) });
    expect(recordFile(e.ws)).toBe(join(e.ws, "data", "memory-dir.json"));
  });
  test("元の字下げに合わせる（4 字・タブ）。分からなければ 2 字。BOM・末尾の改行の有無も元のまま", () => {
    const four = env();
    mkdirSync(join(four.ws, ".claude"));
    writeFileSync(four.settings, JSON.stringify({ a: { b: 1 } }, null, 4) + "\n");
    four.run();
    expect(readFileSync(four.settings, "utf8")).toBe(JSON.stringify({ a: { b: 1 }, autoMemoryDirectory: memoryDir(four.ws) }, null, 4) + "\n");
    const tab = env();
    mkdirSync(join(tab.ws, ".claude"));
    writeFileSync(tab.settings, '{\n\t"a": 1\n}');
    tab.run();
    expect(readFileSync(tab.settings, "utf8")).toBe(JSON.stringify({ a: 1, autoMemoryDirectory: memoryDir(tab.ws) }, null, "\t")); // 末尾の改行は付けない
    const bom = env();
    mkdirSync(join(bom.ws, ".claude"));
    writeFileSync(bom.settings, "\uFEFF{}");
    bom.run();
    expect(readFileSync(bom.settings, "utf8").startsWith("\uFEFF")).toBe(true);
    const none = env();
    none.run();
    expect(readFileSync(none.settings, "utf8")).toBe(JSON.stringify({ autoMemoryDirectory: memoryDir(none.ws) }, null, 2) + "\n");
  });
  test("一時ファイルに書いてから置き換える（一時ファイルは残らない）。書けなければ元のまま・設定を書いていないと出し、直せば次で書ける", () => {
    const e = env();
    mkdirSync(join(e.ws, ".claude"));
    writeFileSync(e.settings, '{ "k": 1 }');
    e.run();
    expect(existsSync(`${e.settings}.tmp`)).toBe(false);
    const f = env();
    f.put(f.old, OLD);
    mkdirSync(join(f.ws, ".claude"));
    writeFileSync(f.settings, '{ "k": 1 }');
    mkdirSync(`${f.settings}.tmp`); // 一時ファイルの場所をふさぐと、書けない
    const out = f.run();
    expect(readFileSync(f.settings, "utf8")).toBe('{ "k": 1 }');
    expect(out.join("\n")).toContain("設定は書いていない");
    rmSync(`${f.settings}.tmp`, { recursive: true });
    f.run();
    expect(f.read()).toEqual({ k: 1, autoMemoryDirectory: memoryDir(f.ws) });
    expect(f.dump(memoryDir(f.ws))).toEqual(OLD);
  });
  test("文字列でない値（null・数・オブジェクトなど）も利用者の値として書き換えない", () => {
    for (const v of [null, 5, true, { a: 1 }, ["x"]]) {
      const e = env();
      mkdirSync(join(e.ws, ".claude"));
      const mine = JSON.stringify({ autoMemoryDirectory: v });
      writeFileSync(e.settings, mine);
      e.put(e.old, OLD);
      const out = e.run();
      expect(readFileSync(e.settings, "utf8")).toBe(mine);
      expect(out.join("\n")).toContain("別の値");
      expect(existsSync(recordFile(e.ws))).toBe(false);
      expect(existsSync(memoryDir(e.ws))).toBe(false);
    }
  });
});

describe("前のメモリを写す", () => {
  test("設定がまだ無く memory/ が無ければ写す（中のフォルダも）。前の方は消さない。設定は写したあと", () => {
    const e = env();
    e.put(e.old, OLD);
    const out = e.run();
    expect(e.dump(memoryDir(e.ws))).toEqual(OLD);
    expect(e.dump(e.old)).toEqual(OLD);
    expect(out.join("\n")).toContain("3 ファイル");
    expect(out.join("\n")).toContain("信頼したあと");
    expect(existsSync(`${memoryDir(e.ws)}.copying`)).toBe(false);
    expect(e.read()).toEqual({ autoMemoryDirectory: memoryDir(e.ws) });
  });
  test("memory/ が空のフォルダでも写す", () => {
    const e = env();
    e.put(e.old, OLD);
    mkdirSync(memoryDir(e.ws));
    e.run();
    expect(readFileSync(join(memoryDir(e.ws), "a.md"), "utf8")).toBe("好み");
  });
  test("前の回に残った .copying は消してから写す", () => {
    const e = env();
    e.put(e.old, OLD);
    e.put(`${memoryDir(e.ws)}.copying`, { "stale.md": "半端" });
    e.run();
    expect(e.dump(memoryDir(e.ws))).toEqual(OLD);
    expect(existsSync(`${memoryDir(e.ws)}.copying`)).toBe(false);
  });
  test("memory/ に何かあれば写さず（中身も変えず）、そのことと前の置き場所を出す。設定は書く", () => {
    const e = env();
    e.put(e.old, OLD);
    e.put(memoryDir(e.ws), { "new.md": "今のもの" });
    const out = e.run().join("\n");
    expect(e.dump(memoryDir(e.ws))).toEqual({ "new.md": "今のもの" });
    expect(out).toContain("写していない");
    expect(out).toContain(e.old);
    expect(e.read()).toEqual({ autoMemoryDirectory: memoryDir(e.ws) });
  });
  test("前の方が無い・空なら（初めて入れる人）、写さず設定を書く。写さなかったことは出さない", () => {
    const a = env();
    const out = a.run().join("\n");
    expect(readdirSync(memoryDir(a.ws))).toEqual([]);
    expect(a.read()).toEqual({ autoMemoryDirectory: memoryDir(a.ws) });
    expect(out).not.toContain("写");
    const b = env();
    mkdirSync(b.old, { recursive: true });
    b.run();
    expect(readdirSync(memoryDir(b.ws))).toEqual([]);
    const c = env();
    c.put(join(c.ws, "memory"), { "x.md": "あり" }); // memory/ に何かあっても、前の方が無ければ知らせることはない
    expect(c.run().join("\n")).not.toContain("写していない");
  });
});

describe("前の置き場所を決められないとき", () => {
  test("名前が長すぎる：設定を書かず、置き場所は変えていないと出す。memory/ も作らない", () => {
    const e = env();
    const ws = join(e.ws, "x".repeat(210));
    mkdirSync(ws, { recursive: true });
    const out = setupMemory(ws, e.claude).join("\n");
    expect(existsSync(join(ws, ".claude", "settings.local.json"))).toBe(false);
    expect(existsSync(recordFile(ws))).toBe(false);
    expect(existsSync(memoryDir(ws))).toBe(false);
    expect(out).toContain("前の置き場所が分からない");
    expect(out).toContain("変えていない");
    expect(out).toContain("手で");
  });
  test("git worktree：同じ", () => {
    const e = env();
    writeFileSync(join(e.ws, ".git"), "gitdir: elsewhere");
    const out = e.run().join("\n");
    expect(existsSync(e.settings)).toBe(false);
    expect(out).toContain("前の置き場所が分からない");
  });
  test("すでに今の場所の設定が入っていれば、決められなくても何も出さない", () => {
    const e = env();
    writeFileSync(join(e.ws, ".git"), "gitdir: elsewhere");
    mkdirSync(join(e.ws, ".claude"));
    writeFileSync(e.settings, JSON.stringify({ autoMemoryDirectory: memoryDir(e.ws) }));
    expect(e.run()).toEqual([]);
  });
});

describe("入れ直し", () => {
  test("2 回目以降は何もしない（出力なし・設定も控えも写しも変わらない・消したものを戻さない）", () => {
    const e = env();
    e.put(e.old, OLD);
    expect(e.run().length).toBe(2);
    const before = readFileSync(e.settings, "utf8");
    const rec = readFileSync(recordFile(e.ws), "utf8");
    rmSync(join(memoryDir(e.ws), "a.md"));
    e.put(e.old, { "later.md": "あとで増えた" });
    expect(e.run()).toEqual([]);
    expect(readFileSync(e.settings, "utf8")).toBe(before);
    expect(readFileSync(recordFile(e.ws), "utf8")).toBe(rec);
    expect(existsSync(join(memoryDir(e.ws), "a.md"))).toBe(false);
    expect(existsSync(join(memoryDir(e.ws), "later.md"))).toBe(false);
  });
  test("memory/ を全部空にしてからの入れ直しでも、写さない（設定が入っているので）", () => {
    const e = env();
    e.put(e.old, OLD);
    e.run();
    rmSync(memoryDir(e.ws), { recursive: true });
    mkdirSync(memoryDir(e.ws));
    expect(e.run()).toEqual([]);
    expect(readdirSync(memoryDir(e.ws))).toEqual([]);
  });
  test("設定が今の場所で控えが無いとき（手で当てたあと）は、控えだけ書く。出力なし・設定は変えない・写さない", () => {
    const e = env();
    mkdirSync(join(e.ws, ".claude"));
    const mine = JSON.stringify({ autoMemoryDirectory: memoryDir(e.ws) });
    writeFileSync(e.settings, mine);
    e.put(e.old, OLD);
    expect(e.run()).toEqual([]);
    expect(readFileSync(e.settings, "utf8")).toBe(mine);
    expect(JSON.parse(readFileSync(recordFile(e.ws), "utf8"))).toEqual({ autoMemoryDirectory: memoryDir(e.ws) });
    expect(readdirSync(memoryDir(e.ws))).toEqual([]);
  });
  test("末尾の区切り付きの値が設定に入っていても、今の場所とみなす（何も出ない・書き換えない）", () => {
    const e = env();
    mkdirSync(join(e.ws, ".claude"));
    const mine = JSON.stringify({ autoMemoryDirectory: memoryDir(e.ws) + "/" });
    writeFileSync(e.settings, mine);
    expect(e.run()).toEqual([]);
    expect(readFileSync(e.settings, "utf8")).toBe(mine);
  });
});

describe("ワークスペースを移したあとの入れ直し", () => {
  // 入れたあとのワークスペースを別の場所に丸ごとコピーする（data・.claude・memory も一緒に運ばれる）
  function moved() {
    const a = env();
    a.put(a.old, OLD);
    a.run();
    const b = env();
    cpSync(a.ws, b.ws, { recursive: true });
    return { a, b };
  }
  test("設定が控えと同じ（init が書いた値）なら、新しい場所に書き直し、控えも直す。写さない", () => {
    const { a, b } = moved();
    expect(b.read()).toEqual({ autoMemoryDirectory: memoryDir(a.ws) }); // コピーしたては前の場所のまま
    b.put(b.old, { "other.md": "移した先の前の置き場所にたまたまあるもの" });
    const out = b.run().join("\n");
    expect(b.read()).toEqual({ autoMemoryDirectory: memoryDir(b.ws) });
    expect(JSON.parse(readFileSync(recordFile(b.ws), "utf8"))).toEqual({ autoMemoryDirectory: memoryDir(b.ws) });
    expect(out).toContain("書き直した");
    expect(b.dump(memoryDir(b.ws))).toEqual(OLD); // 運ばれてきたもののまま
    expect(b.run()).toEqual([]); // その次は何もしない
  });
  test("ほかのキーと字下げは残す", () => {
    const { a, b } = moved();
    writeFileSync(b.settings, JSON.stringify({ x: [1], autoMemoryDirectory: memoryDir(a.ws) }, null, 4));
    b.run();
    expect(readFileSync(b.settings, "utf8")).toBe(JSON.stringify({ x: [1], autoMemoryDirectory: memoryDir(b.ws) }, null, 4)); // 元に末尾の改行が無いので付けない
  });
  test("控えと違う値（利用者が決めたもの）は、書き換えず出す", () => {
    const { b } = moved();
    const mine = JSON.stringify({ autoMemoryDirectory: "D:\\mine\\mem" });
    writeFileSync(b.settings, mine);
    const out = b.run().join("\n");
    expect(readFileSync(b.settings, "utf8")).toBe(mine);
    expect(out).toContain("別の値");
  });
  test("控えが無い・壊れていると、前の場所の値は利用者の値として扱う", () => {
    const { a, b } = moved();
    rmSync(recordFile(b.ws));
    expect(b.run().join("\n")).toContain("別の値");
    writeFileSync(recordFile(b.ws), "{壊れ");
    expect(b.run().join("\n")).toContain("別の値");
    expect(b.read()).toEqual({ autoMemoryDirectory: memoryDir(a.ws) });
  });
});

describe("失敗しても投げない", () => {
  test("memory が同じ名前のファイル：設定も控えも書かず、文で返す（1 つだけ）", () => {
    const e = env();
    e.put(e.old, OLD);
    writeFileSync(join(e.ws, "memory"), "ファイル");
    const out = e.run();
    expect(out.length).toBe(1);
    expect(out[0]).toContain("設定は書いていない");
    expect(existsSync(e.settings)).toBe(false);
    expect(existsSync(recordFile(e.ws))).toBe(false);
  });
  test("settings.local.json がフォルダ：投げずに文で返す", () => {
    const e = env();
    mkdirSync(e.settings, { recursive: true });
    const out = e.run();
    expect(out.join("\n")).toContain("設定は書いていない");
  });
  test("控えの場所がフォルダ：投げずに文で返し、設定は書かない", () => {
    const e = env();
    mkdirSync(recordFile(e.ws), { recursive: true });
    expect(e.run().join("\n")).toContain("設定は書いていない");
    expect(existsSync(e.settings)).toBe(false);
  });
});

describe("フォルダの中身を見る", () => {
  test("無い（ENOENT）だけが空。フォルダでなければ null", () => {
    const e = env();
    expect(entries(join(e.ws, "nothing"))).toEqual([]);
    expect(hasEntries(join(e.ws, "nothing"))).toBe(false);
    writeFileSync(join(e.ws, "f"), "");
    expect(entries(join(e.ws, "f"))).toBeNull();
    expect(entries(e.ws)).toEqual(["f"]);
  });
  test("ほかのエラー（ここでは使えない名前）は空にせず投げる", () => {
    expect(() => entries("bad\0name")).toThrow();
  });
  test("memory/ の上の道がファイルなら、空とみなさず失敗として扱う（設定を書かない）", () => {
    const e = env();
    const ws = join(e.ws, "f");
    writeFileSync(ws, "ファイル"); // ワークスペースがファイル
    expect(setupMemory(ws, e.claude).join("\n")).toContain("設定は書いていない");
  });
});

describe("同じ場所か", () => {
  test("大文字小文字を区別しないのは Windows だけ", () => {
    expect(same("C:\\Work\\Memory", "c:\\work\\memory", "win32")).toBe(true);
    expect(same("/Work/Memory", "/work/memory", "linux")).toBe(false);
    expect(same("/Work/Memory", "/work/memory", "darwin")).toBe(false);
    expect(same("/Work/Memory", "/Work/Memory", "linux")).toBe(true);
  });
  test("末尾の区切りは無視する。違う場所は違う", () => {
    for (const p of ["linux", "win32"]) {
      expect(same(join(root, "a", "memory") + "/", join(root, "a", "memory"), p)).toBe(true);
      expect(same(join(root, "a", "memory"), join(root, "a", "memory2"), p)).toBe(false);
    }
  });
});

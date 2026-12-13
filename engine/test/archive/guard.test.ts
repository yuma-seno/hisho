import "./preload.ts";
// 書き込みを止める仕組み（ブラウザ）と、プロセスの印（pid の使い回し）の試験
import { describe, expect, spyOn, test } from "bun:test";
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, parse } from "node:path";
import { waitPort, writeAllowed } from "../../lib/archive/shared/browser/browser.ts";
import { acquire, holder, release } from "../../lib/archive/lib/lock.ts";
import { os } from "../../lib/archive/lib/os/index.ts";
import { posix } from "../../lib/archive/lib/os/posix.ts";
import { DATA_DIR } from "../../lib/archive/lib/paths.ts";
import "./fake.ts"; // 置き場所が一時フォルダかの点検

describe("ブラウザで通す書き込み", () => {
  test("読む操作は通し、書き込みは取り込み口が許したものだけ通す（許しがなければ全部止める）", () => {
    const only = (m: string, u: string) => writeAllowed(m, u, ({ url }) => url === "https://ok.example/token");
    expect(["GET", "HEAD", "OPTIONS"].map((m) => writeAllowed(m, "https://x.example/"))).toEqual([true, true, true]);
    expect(writeAllowed("post", "https://ok.example/token")).toBe(false);
    expect(only("POST", "https://ok.example/token")).toBe(true);
    expect(only("post", "https://ok.example/token")).toBe(true);
    expect(only("POST", "https://ok.example/other")).toBe(false);
  });
});

describe("Edge のデバッグ用ポートを読む（waitPort）", () => {
  // 時計は差し替え。sleep で進むだけ
  const io = (reads: (() => string)[]) => {
    let t = 0;
    let i = 0;
    return { exists: () => true, read: () => reads[Math.min(i++, reads.length - 1)](), now: () => t, sleep: async (ms: number) => void (t += ms) };
  };
  const busy = (code = "EBUSY") => () => {
    throw Object.assign(new Error(`${code}: resource busy or locked`), { code });
  };
  test("書いている最中のぶつかり（EBUSY・EPERM）は待って読み直し、ポートを返す", async () => {
    expect(await waitPort("d", 20_000, io([busy(), busy("EPERM"), () => "51234\n/devtools/browser/x"]))).toBe("51234");
  });
  test("上限までぶつかり続けたら、そのぶつかりを異常として投げる", async () => {
    await expect(waitPort("d", 1_000, io([busy()]))).rejects.toThrow("EBUSY");
  });
  test("ぶつかり以外の読めない理由は、待たずに投げる", async () => {
    await expect(waitPort("d", 20_000, io([busy("ENOENT")]))).rejects.toThrow("ENOENT");
  });
  test("ファイルが出てこなければ、今までどおりポートが開かなかったとして投げる", async () => {
    await expect(waitPort("d", 1_000, { ...io([() => ""]), exists: () => false })).rejects.toThrow("ポートが開かなかった");
  });
});

describe("試験の置き場所", () => {
  test("置き場所が一時フォルダの外なら、試験の道具（fake.ts）を読み込んだ時点で止まる", () => {
    // 一時フォルダの外で、存在しない場所を指す（読み込むだけなので、何も作らない）
    const outside = join(parse(tmpdir()).root, "chat-archive-guard-probe");
    const r = Bun.spawnSync([process.execPath, "-e", `await import(${JSON.stringify(join(import.meta.dir, "fake.ts"))})`], {
      env: { ...process.env, CHAT_ARCHIVE_HOME: outside, CHAT_ARCHIVE_SETTINGS: join(DATA_DIR, "settings.json") }, stdout: "pipe", stderr: "pipe",
    });
    expect(r.exitCode).not.toBe(0);
    expect(r.stderr.toString()).toContain("一時フォルダでない");
    expect(existsSync(outside)).toBe(false);
  });
});

describe("プロセスの印", () => {
  test("ps が成功しても出力が空なら、確かめられない（null）と読む", () => {
    // ps は負荷の高い機械で「成功したが出力が空」を返すことがある。空を「印を含まない」と読ませると、
    // acquire は生きている持ち主の錠を消して取り直す側へ倒れる（isOurs の決め方は structure.test.ts で見る）
    const out = (s: string) => ({ exitCode: 0, stdout: new TextEncoder().encode(s), stderr: new Uint8Array() }) as never;
    const spy = spyOn(Bun, "spawnSync").mockReturnValueOnce(out("")).mockReturnValueOnce(out("  \n")).mockReturnValueOnce(out("bun test\n"));
    try {
      expect(posix.commandLine(process.pid)).toBeNull();
      expect(posix.commandLine(process.pid)).toBeNull();
      expect(posix.commandLine(process.pid)).toBe("bun test");
    } finally {
      spy.mockRestore();
    }
  });

  test("印の pid が別のプロセスに使い回されていたら、印は古いとみなして取り直す", () => {
    const p = join(DATA_DIR, "guard-test.pid");
    // 持ち主のコマンドラインは固定する（実物に尋ねると、空を返す機械でこの試験が揺れる）。pid を生きているものにするため、ppid はそのまま使う
    const spy = spyOn(os, "commandLine").mockReturnValue("editor --wait");
    try {
      writeFileSync(p, String(process.ppid)); // 生きているが、collector.ts ではないプロセス
      expect(acquire(p, "collector.ts")).toBe(true);
      expect(holder(p)).toBe(process.pid);
      release(p);
      writeFileSync(p, String(process.ppid));
      expect(acquire(p)).toBe(false); // 目印を渡さなければ、生きている pid には譲る
    } finally {
      spy.mockRestore();
    }
  });

  // 本物の子プロセスを起こして ps に尋ねていたが、通しで流すとこの試験だけが返ってこなくなった（5 秒でも
  // 30 秒でも。単独では 25 回流して 1 度も落ちない）。持ち主のコマンドラインを固定すれば、同じことを
  // 子プロセス無しで確かめられる（1 つ前の試験と同じやり方）
  test("同じ印を取る入口が複数あるときは、目印を配列で渡す（どれかに当たれば持ち主は生きている。別の入口の持ち主の印を、使い回しと取り違えて奪わない）", () => {
    const p = join(DATA_DIR, "guard-test2.pid");
    const spy = spyOn(os, "commandLine").mockReturnValue("other-job.ts --wait"); // 2 つ目の入口の名前を含む
    try {
      writeFileSync(p, String(process.ppid)); // 生きているが、collector.ts ではないプロセス
      expect(acquire(p, ["collector.ts", "other-job.ts"])).toBe(false); // 2 つ目に当たる → 持ち主は生きている。譲る
      expect(holder(p)).toBe(process.ppid);
      // 目印に当たらなければ pid の使い回しとみなして取り直す（配列を渡すことが、何にでも譲ることではない）
      expect(acquire(p, ["collector.ts"])).toBe(true);
      expect(holder(p)).toBe(process.pid);
    } finally {
      spy.mockRestore();
      rmSync(p, { force: true });
    }
  });
});

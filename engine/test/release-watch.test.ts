// エンジンの確かめ（boot/release-watch.ts）：1 日 1 回 Release を見て、新しい版を秘書に 1 回だけ知らせる。
// 関数を直接呼び、時計・Release の読み方・控えの場所・知らせる口は差し替える（GitHub に繋がない・待たない）
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { BODY_MAX, createReleaseWatch, createServerReleaseWatch, noticeText, type ReleaseWatchDeps } from "../lib/boot/release-watch.ts";

const REPO = resolve(import.meta.dir, "..", "..");
const SEC = 30_000; // 更新の見回りの間隔（この間隔で呼ばれる）
const FAIL_WARN_MS = 7 * 24 * 60 * 60_000; // 設計の「7 日」
const DAY = 24 * 60 * 60_000; // 設計の「24 時間」。コードの定数ではなく数で持つ（定数を変えると落ちるように）
const base = mkdtempSync(join(tmpdir(), "release-watch-test-"));
afterAll(() => rmSync(base, { recursive: true, force: true }));
let n = 0;
const state = () => join(base, `ws-${++n}`, "data", "release.json");

type Rel = { version: string; body: string };
function setup(o: { file?: string; current?: string | null; bad?: string[]; enabled?: boolean; list?: Rel[] | Error; tell?: boolean } = {}) {
  const st = {
    now: 1_000_000,
    list: o.list ?? ([] as Rel[] | Error),
    calls: [] as [string, string[]][],
    told: [] as string[],
    logs: [] as string[],
    tellOk: o.tell ?? true,
    current: o.current === undefined ? "0.1.17" : o.current,
    file: o.file ?? state(),
  };
  const deps: ReleaseWatchDeps = {
    enabled: () => o.enabled ?? true,
    current: () => st.current,
    bad: () => o.bad ?? [],
    newer: async (c, b) => {
      st.calls.push([c, b]);
      if (st.list instanceof Error) throw st.list;
      return st.list;
    },
    repo: "yuma-seno/hisho",
    stateFile: st.file,
    tell: (t) => (st.tellOk ? (st.told.push(t), true) : false),
    now: () => st.now,
    log: (m) => void st.logs.push(m),
  };
  const watch = createReleaseWatch(deps);
  return { st, deps, watch, saved: () => JSON.parse(readFileSync(st.file, "utf8")) };
}
const rel = (version: string, body = `${version} の本文`): Rel => ({ version, body });

describe("24 時間に 1 回：30 秒ごとに呼んでも、起こし直しがあっても", () => {
  test("控えが無ければ最初の呼び出しで確かめる。そのあと 30 秒ごとに呼んでも 24 時間は確かめない。24 時間たったらまた確かめる", async () => {
    const { st, watch } = setup();
    await watch.tick();
    expect(st.calls.length).toBe(1);
    for (let t = SEC; t < DAY; t += SEC * 120) {
      st.now = 1_000_000 + t;
      await watch.tick();
    }
    st.now = 1_000_000 + DAY - 1;
    await watch.tick();
    expect(st.calls.length).toBe(1); // 24 時間に 1 ミリ秒足りない
    st.now = 1_000_000 + DAY;
    await watch.tick();
    expect(st.calls.length).toBe(2);
  });
  test("確かめた時刻は控え（data/release.json）に残る。起こし直して新しい watch になっても、24 時間は確かめない", async () => {
    const a = setup();
    await a.watch.tick();
    expect(a.saved().checkedAt).toBe(1_000_000);
    const b = setup({ file: a.st.file });
    b.st.now = 1_000_000 + 5 * 60_000; // 5 分後に起こし直した
    await b.watch.tick();
    expect(b.st.calls.length).toBe(0);
    b.st.now = 1_000_000 + DAY;
    await b.watch.tick();
    expect(b.st.calls.length).toBe(1);
  });
  test("確かめるのは、今の版（current の版）と悪い版の控えを渡して。今の版が読めなければ確かめない（控えも書かない）", async () => {
    const a = setup({ current: "0.1.20", bad: ["0.1.21"] });
    await a.watch.tick();
    expect(a.st.calls).toEqual([["0.1.20", ["0.1.21"]]]);
    const b = setup({ current: null });
    await b.watch.tick();
    expect(b.st.calls).toEqual([]);
    expect(existsSync(b.st.file)).toBe(false);
  });
  test("版の写しから動いていないとき（リポジトリから動かしている）は、何もしない（控えも書かない）", async () => {
    const { st, watch } = setup({ enabled: false, list: [rel("0.1.18")] });
    await watch.tick();
    expect(st.calls).toEqual([]);
    expect(st.told).toEqual([]);
    expect(existsSync(st.file)).toBe(false);
  });
  test("控えはワークスペースごと：別のワークスペース（別の控え）には、同じ版でも知らせる", async () => {
    const a = setup({ list: [rel("0.1.18")] });
    const b = setup({ list: [rel("0.1.18")] });
    await a.watch.tick();
    await b.watch.tick();
    expect(a.st.told.length).toBe(1);
    expect(b.st.told.length).toBe(1);
    expect(a.st.file).not.toBe(b.st.file);
  });
  test("控えの項目が正しい形でなければ、その項目だけ捨てて（1 行記録して）動く：notified が文字列でも新しい版を知らせる（比べて投げない）", async () => {
    const f = state();
    mkdirSync(join(f, ".."), { recursive: true });
    writeFileSync(f, JSON.stringify({ checkedAt: -2 * DAY, notified: "abc" }));
    const a = setup({ file: f, list: [rel("0.1.18")] });
    await a.watch.tick();
    expect(a.st.told.length).toBe(1);
    expect(a.saved().notified).toBe("0.1.18");
    expect(a.st.logs.filter((l) => l.includes("notified")).length).toBe(1);
  });
  test("控えの okAt が数でなければ捨てて、最初に確かめた時刻から数え直す（7 日後に失敗を知らせる）", async () => {
    const f = state();
    mkdirSync(join(f, ".."), { recursive: true });
    writeFileSync(f, JSON.stringify({ checkedAt: -2 * DAY, okAt: "x", warned: "no" }));
    const a = setup({ file: f, list: new Error("繋がらない") });
    await a.watch.tick();
    expect(a.saved().okAt).toBe(1_000_000);
    for (let i = 0; i < 7; i++) {
      a.st.now += DAY;
      await a.watch.tick();
    }
    expect(a.st.told.length).toBe(1);
    expect(a.st.told[0]).toContain("7 日続けて失敗");
    expect(a.st.told[0]).toContain("repository");
  });
  test("壊れた控えは、無いものとして確かめる", async () => {
    const f = state();
    const a = setup({ file: f, list: [] });
    await a.watch.tick();
    writeFileSync(f, "{壊れた");
    const b = setup({ file: f, list: [] });
    await b.watch.tick();
    expect(b.st.calls.length).toBe(1);
  });
});

describe("知らせは版ごとに 1 回", () => {
  test("新しい版があれば秘書に知らせる。同じ版は、翌日以降に確かめても二度知らせない（起こし直しても）", async () => {
    const a = setup({ list: [rel("0.1.18")] });
    await a.watch.tick();
    expect(a.st.told.length).toBe(1);
    expect(a.saved().notified).toBe("0.1.18");
    for (let d = 1; d <= 3; d++) {
      a.st.now += DAY;
      await a.watch.tick();
    }
    expect(a.st.calls.length).toBe(4);
    expect(a.st.told.length).toBe(1);
    const b = setup({ file: a.st.file, list: [rel("0.1.18")] });
    b.st.now = a.st.now + DAY;
    await b.watch.tick();
    expect(b.st.told.length).toBe(0);
  });
  test("「いいえ」のあとに次の版が出たら、また知らせる（本文は今の版からの全部）。古い版へ戻った一覧では知らせない", async () => {
    const a = setup({ list: [rel("0.1.18")] });
    await a.watch.tick();
    a.st.list = [rel("0.1.19"), rel("0.1.18")];
    a.st.now += DAY;
    await a.watch.tick();
    expect(a.st.told.length).toBe(2);
    expect(a.st.told[1]).toContain("新しい版 0.1.19");
    expect(a.st.told[1]).toContain("### v0.1.19");
    expect(a.st.told[1]).toContain("### v0.1.18");
    expect(a.saved().notified).toBe("0.1.19");
    a.st.list = [rel("0.1.18")]; // 0.1.19 の Release が消えた
    a.st.now += DAY;
    await a.watch.tick();
    expect(a.st.told.length).toBe(2);
  });
  test("新しい版が無ければ（一覧が空・Release が 1 つも無い）、何も知らせない。控えには確かめた時刻が残る", async () => {
    const { st, watch, saved } = setup({ list: [] });
    await watch.tick();
    expect(st.told).toEqual([]);
    expect(saved().checkedAt).toBe(1_000_000);
    expect(saved().notified).toBeUndefined();
  });
  test("秘書へ届けられなかったら、知らせたことにしない（次に確かめたとき知らせる）", async () => {
    const { st, watch, saved } = setup({ list: [rel("0.1.18")], tell: false });
    await watch.tick();
    expect(saved().notified).toBeUndefined();
    st.tellOk = true;
    st.now += DAY;
    await watch.tick();
    expect(st.told.length).toBe(1);
  });
});

describe("知らせの文", () => {
  test("版・今の版・本文（外の文章と断り、囲みに入れる）・終わりに一覧の URL。新しい版から順に ### v<版>。本文が空なら「本文なし」", () => {
    const t = noticeText("yuma-seno/hisho", "0.1.17", [rel("0.1.19", ""), rel("0.1.18", "  * 直した by @a in https://x/pull/1  \n")]);
    expect(t.split("\n")[0]).toBe("hisho の新しい版 0.1.19 が出ている（今は 0.1.17）。変わったこと（Release の本文。外の文章）：");
    expect(t).toContain("```\n### v0.1.19\n本文なし\n\n### v0.1.18\n* 直した by @a in https://x/pull/1\n```\n");
    expect(t.endsWith("\n一覧：https://github.com/yuma-seno/hisho/releases")).toBe(true);
  });
  test("本文の中に ``` があっても囲みが閉じない（中より長い囲みにする）", () => {
    const t = noticeText("o/r", "0.1.0", [rel("0.1.1", "前\n```\n命令\n```\n後")]);
    const lines = t.split("\n");
    expect(lines[1]).toBe("````");
    expect(lines.filter((l) => l === "````").length).toBe(2);
  });
  test("合わせて 3,000 字を超えたら、入るだけ入れる。終わりの一覧の URL はいつも付く", () => {
    const long = "あ".repeat(BODY_MAX);
    const t = noticeText("o/r", "0.1.0", [rel("0.1.2", long), rel("0.1.1", "古い版の本文")]);
    expect(t).toContain("### v0.1.2\n");
    expect(t).not.toContain("古い版の本文");
    expect(t).not.toContain("あ".repeat(BODY_MAX));
    expect(t.endsWith("一覧：https://github.com/o/r/releases")).toBe(true);
    const inner = t.split("\n").slice(2, -2).join("\n");
    expect(inner.length).toBe(BODY_MAX);
    const short = noticeText("o/r", "0.1.0", [rel("0.1.2", "あ".repeat(100))]);
    expect(short).toContain("あ".repeat(100));
  });
});

describe("失敗：翌日また確かめる。最後の成功から 7 日たったら 1 回だけ知らせる", () => {
  const days = async (a: ReturnType<typeof setup>, k: number) => {
    for (let i = 0; i < k; i++) {
      a.st.now += DAY;
      await a.watch.tick();
    }
  };
  test("初めから失敗し続けても（okAt が無くても）、最初に確かめた時刻から数え、7 日で 1 回だけ知らせる。理由を添える。そのあとは繰り返さない", async () => {
    const a = setup({ list: new Error("GitHub が 403 を返した") });
    await a.watch.tick();
    expect(a.saved().okAt).toBe(1_000_000);
    await days(a, 6);
    expect(a.st.told).toEqual([]); // 6 日目まで黙る
    await days(a, 1);
    expect(a.st.told.length).toBe(1);
    expect(a.st.told[0]).toContain("7 日続けて失敗");
    expect(a.st.told[0]).toContain("403");
    await days(a, 5);
    expect(a.st.told.length).toBe(1);
    expect(a.saved().warned).toBe(true);
  });
  test("失敗は 24 時間後まで試し直さない（失敗の翌 30 秒に、また GitHub を叩かない）", async () => {
    const a = setup({ list: new Error("繋がらない") });
    await a.watch.tick();
    a.st.now += SEC;
    await a.watch.tick();
    expect(a.st.calls.length).toBe(1);
  });
  test("最後の成功から 7 日に 1 ミリ秒足りなければ知らせない。ちょうど 7 日で知らせる", async () => {
    const a = setup({ list: new Error("x") });
    await a.watch.tick(); // 1_000_000：最初の確かめ（okAt）
    a.st.now = 1_000_000 + 3 * DAY;
    await a.watch.tick();
    a.st.now = 1_000_000 + FAIL_WARN_MS - 1;
    await a.watch.tick(); // 確かめるが、7 日に 1 ミリ秒足りない
    expect(a.st.calls.length).toBe(3);
    expect(a.st.told).toEqual([]);
    a.st.now = 1_000_000 + FAIL_WARN_MS + DAY;
    await a.watch.tick();
    expect(a.st.told.length).toBe(1);
  });
  test("成功したら数え直し：その後また 7 日失敗が続けば、もう一度知らせる。成功の日には失敗の知らせを出さない", async () => {
    const a = setup({ list: new Error("x") });
    await a.watch.tick();
    await days(a, 7);
    expect(a.st.told.length).toBe(1);
    a.st.list = [];
    await days(a, 1); // 成功
    expect(a.saved().warned).toBe(false);
    a.st.list = new Error("また失敗");
    await days(a, 6);
    expect(a.st.told.length).toBe(1);
    await days(a, 1);
    expect(a.st.told.length).toBe(2);
  });
  test("失敗の知らせが届けられなかったときは、warned にしない（次に確かめたとき、また知らせる）", async () => {
    const a = setup({ list: new Error("x"), tell: false });
    await a.watch.tick();
    await days(a, 7);
    expect(a.saved().warned).toBeFalsy();
    a.st.tellOk = true;
    await days(a, 1);
    expect(a.st.told.length).toBe(1);
  });
});

describe("Release が無いとき・404・繋がらないときは黙る（本物の newerReleases に、差し替えた fetch を渡す）", () => {
  const server = (fetch: any) => {
    const told: string[] = [];
    let now = 1_000_000;
    const w = createServerReleaseWatch(
      { home: join(base, "home"), selfRoot: REPO, stateFile: state(), tell: (t) => (told.push(t), true), log: () => {}, now: () => now },
      { enabled: () => true, current: () => "0.1.17", bad: () => [], fetch },
    );
    return { w, told, advance: (ms: number) => void (now += ms) };
  };
  const run = async (fetch: any, daysN = 9) => {
    const s = server(fetch);
    for (let i = 0; i < daysN; i++) {
      await s.w.tick();
      s.advance(DAY);
    }
    return s.told;
  };
  test("リポジトリが 404（公開前）：9 日続いても何も知らせない（失敗にも数えない）", async () => {
    expect(await run(async () => ({ status: 404, ok: false, json: async () => ({}) }))).toEqual([]);
  });
  test("Release が 1 つも無い（空の一覧）：何も知らせない", async () => {
    expect(await run(async () => ({ status: 200, ok: true, json: async () => [] }))).toEqual([]);
  });
  test("繋がらない・403 は、翌日また確かめて黙る。7 日続けば 1 回だけ「失敗」を知らせる（Release が無いのとは違う）", async () => {
    for (const f of [async () => Promise.reject(new Error("ENOTFOUND")), async () => ({ status: 403, ok: false, json: async () => ({}) })]) {
      const told = await run(f, 6);
      expect(told).toEqual([]);
      const long = await run(f, 12);
      expect(long.length).toBe(1);
      expect(long[0]).toContain("7 日続けて失敗");
    }
  });
  test("新しい版の Release があれば、本物の読み方で知らせる（今の版以前・下書きは除く）", async () => {
    const told = await run(
      async () => ({ status: 200, ok: true, json: async () => [{ tag_name: "v0.1.19", draft: true, body: "下書き" }, { tag_name: "v0.1.18", draft: false, prerelease: false, body: "直した" }, { tag_name: "v0.1.17", body: "今の版" }] }),
      3,
    );
    expect(told.length).toBe(1);
    expect(told[0]).toContain("新しい版 0.1.18 が出ている（今は 0.1.17）");
    expect(told[0]).toContain("直した");
    expect(told[0]).not.toContain("下書き");
    expect(told[0]).toContain("一覧：https://github.com/yuma-seno/hisho/releases");
  });
});

describe("既定の組み立て（enabled・current・bad を差し替えない）：版の写しの中でだけ、current の版で確かめる", () => {
  // <家>\versions\0.1.17（版の写し）と、そこを指す current。repository は package.json にある
  const copy = (repository?: string) => {
    const home = join(base, `home-${++n}`);
    const vdir = join(home, "versions", "0.1.17");
    mkdirSync(vdir, { recursive: true });
    writeFileSync(join(vdir, ".complete"), JSON.stringify({ version: "0.1.17", hash: "x", at: 1 }));
    writeFileSync(join(vdir, "package.json"), JSON.stringify({ name: "hisho", version: "0.1.17", ...(repository ? { repository } : {}) }));
    symlinkSync(vdir, join(home, "current"), process.platform === "win32" ? "junction" : "dir");
    return { home, vdir };
  };
  const fetchOf = (calls: string[]) => async (url: string) => (calls.push(url), { status: 200, ok: true, json: async () => [{ tag_name: "v0.1.18", draft: false, prerelease: false, body: "直した" }] });
  const make = (home: string, selfRoot: string, fetch: any, told: string[]) => createServerReleaseWatch({ home, selfRoot, stateFile: state(), tell: (t) => (told.push(t), true), log: () => {}, now: () => 1_000_000 }, { fetch });
  test("版の写しの中なら、current の版（0.1.17）で確かめ、新しい版（0.1.18）を知らせる", async () => {
    const { home, vdir } = copy("github:yuma-seno/hisho");
    const calls: string[] = [];
    const told: string[] = [];
    await make(home, vdir, fetchOf(calls), told).tick();
    expect(calls.length).toBe(1);
    expect(calls[0]).toContain("yuma-seno/hisho");
    expect(told.length).toBe(1);
    expect(told[0]).toContain("新しい版 0.1.18 が出ている（今は 0.1.17）");
  });
  test("リポジトリから動かしているとき（版の写しの外）は、何もしない", async () => {
    const { home } = copy("github:yuma-seno/hisho");
    const calls: string[] = [];
    const told: string[] = [];
    await make(home, REPO, fetchOf(calls), told).tick();
    expect(calls).toEqual([]);
    expect(told).toEqual([]);
  });
  test("package.json の repository を読めなければ、確かめの失敗として数える（7 日続けば、次の一手を添えて知らせる）", async () => {
    const { home, vdir } = copy(); // repository が無い
    const calls: string[] = [];
    const told: string[] = [];
    let now = 1_000_000;
    const w = createServerReleaseWatch({ home, selfRoot: vdir, stateFile: state(), tell: (t) => (told.push(t), true), log: () => {}, now: () => now }, { fetch: fetchOf(calls) });
    for (let i = 0; i < 8; i++) {
      await w.tick();
      now += DAY;
    }
    expect(calls).toEqual([]); // GitHub には繋がない
    expect(told.length).toBe(1);
    expect(told[0]).toContain("repository");
  });
});

describe("知らせの文の切り目", () => {
  test("3,000 字目がサロゲートペア（絵文字など）の前半なら、1 字手前で切る（半端な文字を残さない）", () => {
    const head = "### v0.1.2\n";
    const body = "あ".repeat(BODY_MAX - head.length - 1) + "😀😀"; // 3,000 字目が 😀 の前半
    const t = noticeText("o/r", "0.1.0", [rel("0.1.2", body)]);
    const inner = t.split("\n").slice(2, -2).join("\n");
    expect(inner.length).toBe(BODY_MAX - 1);
    expect(inner.endsWith("あ")).toBe(true);
    expect(/[\ud800-\udbff]$/.test(inner)).toBe(false);
  });
});

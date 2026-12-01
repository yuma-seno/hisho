import "./preload.ts";
// 読む先 1 つの組み立て・常駐の子の確かめが失敗しても、ほかを巻き込まない（lib/sources.ts の buildSources・lib/children.ts の childEnabled）。
// 取り込み口は偽物。収集の回は偽の時計・入れ物で動かす（本物の DB・設定・時間は使わない）
import { describe, expect, test } from "bun:test";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { Collector } from "../../lib/archive/lib/collect.ts";
import { childEnabled } from "../../lib/archive/lib/children.ts";
import { Alerts, readEvents, type Status } from "../../lib/archive/lib/state.ts";
import { EVENTS_PATH } from "../../lib/archive/lib/paths.ts";
import { buildSources, scrubReason } from "../../lib/archive/lib/sources.ts";
import { ReadError, type Adapter, type Source, type SourceStatus } from "../../lib/archive/lib/source.ts";
import { FakeClock } from "./fake-clock.ts";
import { FakeSourceImpl, fakeDeps, item, MemAlerts, MemStore, newStatus } from "./fake-source.ts";

const base = { userName: "山田", nameRe: "山田" };
const SECRET = "SECRET123";
const MIN = 60_000;
const good: Adapter = { name: "good", create: (key, _cfg, deps) => new FakeSourceImpl(deps, key) };
const bad: Adapter = { name: "bad", create: () => { throw new Error(`url が違う：wss://user:pw${SECRET}@host.example/ws?token=${SECRET}&x=1 を開けない。apiKey=${SECRET}`); } };
const settingsOf = (sources: Record<string, unknown>) => ({ ...base, sources: sources as never });
const run = (s: Source) => s.readRound(new AbortController().signal).then(() => null, (e) => e as ReadError);

// 収集の回（偽の時計・入れ物）。alerts・status は呼び出し側から渡せる（起こし直しをまたぐ確かめ用）
function rigOf(sources: Source[], shared: { alerts?: Map<string, MemAlerts>; statuses?: Map<string, SourceStatus>; clock?: FakeClock } = {}) {
  const clock = shared.clock ?? new FakeClock();
  const alerts = shared.alerts ?? new Map<string, MemAlerts>();
  const statuses = shared.statuses ?? new Map<string, SourceStatus>();
  const logs: string[] = [];
  const col = new Collector({
    sources, store: new MemStore(), clock, log: (s) => logs.push(s), progress: () => {}, exit: () => {},
    alerts: (k) => alerts.get(k) ?? (alerts.set(k, new MemAlerts()), alerts.get(k)!),
    statusOf: (k) => statuses.get(k) ?? (statuses.set(k, newStatus()), statuses.get(k)!),
    startedAt: clock.now(), wokeAt: () => 0, checkWake: () => {}, save: () => {},
  });
  return { clock, alerts, statuses, col, logs, al: (k: string) => alerts.get(k)!, st: (k: string) => statuses.get(k)! };
}

describe("読む先 1 つの組み立ての失敗（buildSources）", () => {
  test("create が投げた読む先だけが設定の誤りの読む先になり、ほかは普通に作られる（全体は投げない）", async () => {
    const built = buildSources(settingsOf({ g: { label: "良い", adapter: "good" }, b: { label: "壊れ", adapter: "bad" }, g2: { label: "良い 2", adapter: "good" } }), [good, bad], () => fakeDeps());
    expect(built.map((s) => [s.key, s.label])).toEqual([["g", "偽物 g"], ["b", "壊れ"], ["g2", "偽物 g2"]]);
    expect(built[0]).toBeInstanceOf(FakeSourceImpl);
    expect(built[2]).toBeInstanceOf(FakeSourceImpl);
    const err = await run(built[1]!);
    expect(err).toBeInstanceOf(ReadError);
    expect(err.kind).toBe("config");
    for (const must of ["sources.b", "adapter「bad」", "hisho archive supervise restart", "ほかの読む先は読んでいる"]) expect(err.detail).toContain(must);
  });

  test("理由の文に、URL の ? 以降・URL の認証情報・token や apiKey の値を残さない", async () => {
    const [s] = buildSources(settingsOf({ b: { label: "壊れ", adapter: "bad" } }), [bad], () => fakeDeps());
    const err = await run(s!);
    expect(err.detail).toContain("wss://host.example/ws");
    expect(err.detail).not.toContain(SECRET);
    expect(err.detail).not.toContain("token=");
    expect(scrubReason("x".repeat(500)).length).toBe(200);
  });

  // [入力, 残ってはいけない語, 残るべき語]（直し方の文まで消さない）
  const SCRUB: [string, string, string][] = [
    [`Authorization: Bearer ${SECRET}`, SECRET, "Authorization"],
    [`{"url":"https://x","token":"${SECRET}"}`, SECRET, "https://x"],
    [`chat.example.com/x?sig=${SECRET}`, SECRET, "chat.example.com/x"],
    [`key=${SECRET}`, SECRET, "key="],
    [`https://u:p@${SECRET}@host/x`, SECRET, "https://host/x"],
    [`token=${SECRET}。直し方：intervalSec を 60 以上にする`, SECRET, "直し方：intervalSec を 60 以上にする"],
    [`https://h.example/ws#${SECRET}。直し方：x を y にする`, SECRET, "直し方：x を y にする"],
    [`https://a.example/p?sig=${SECRET}#frag と password: ${SECRET}`, SECRET, "https://a.example/p"],
    [`chat.example.com/x?foo=${SECRET}`, SECRET, "chat.example.com/x"],
    [`失敗：Bearer ${SECRET}`, SECRET, "失敗："],
    [`code: 403 auth：サインインが要る`, "***", "code: 403 auth：サインインが要る"], // 普通の文は消さない
  ];
  test.each(SCRUB)("scrubReason：秘密を消し、直し方の文は残す（%s）", (input, gone, kept) => {
    const out = scrubReason(new Error(input));
    expect(out).not.toContain(gone);
    expect(out).toContain(kept);
  });

  test("adapter がない・登録されていない・設定が空（null）の読む先も、全体を投げず設定の誤りの読む先になる", async () => {
    const built = buildSources(settingsOf({ n: { label: "なし" }, u: { label: "未登録", adapter: "nothing" }, z: null, g: { label: "良い", adapter: "good" } }), [good], () => fakeDeps(), [{ dir: "x/nothing", error: "核の版が合わない" }], ["R"]);
    expect(built.map((s) => s.key)).toEqual(["n", "u", "z", "g"]);
    const errs = await Promise.all(built.slice(0, 3).map(run));
    expect(errs.map((e) => e.kind)).toEqual(["config", "config", "config"]);
    expect(errs[0]!.detail).toContain("adapter がない（あるのは good）");
    expect(errs[0]!.detail).toContain("supervise restart"); // 設定を直して収集役を起こし直せば足りる
    expect(errs[1]!.detail).toContain("核の版が合わない");
    expect(errs[1]!.detail).toContain("supervise stop"); // 部品が読めない・名前の書き違いは、親ごと起こし直す
    expect(errs[1]!.detail).not.toContain("supervise restart");
    // 直し方の文は、理由が長くても切れない
    const [long] = buildSources(settingsOf({ u: { label: "未登録", adapter: "nothing" } }), [], () => fakeDeps(), [{ dir: "x/nothing", error: "あ".repeat(900) }]);
    expect((await run(long!)).detail).toContain("supervise stop（親ごと起こし直す。常駐の子も読み直す）");
    expect(errs[1]!.detail).toContain("読んだ置き場所：R");
    expect(built[2]!.label).toBe("z"); // label がなければ key
    expect(built[3]).toBeInstanceOf(FakeSourceImpl);
  });

  test("知らせ・検索が使う項目はそろっていて、新着は部品の絞り込みなしで出す", () => {
    const [s] = buildSources(settingsOf({ b: { label: "壊れ", adapter: "bad" } }), [bad], () => fakeDeps());
    expect(s!.newsCondition().sql).toBe("1 = 1");
    expect([s!.placeName("p"), s!.link("p", "1"), s!.ref("p", "1"), s!.mentionsMe(null, null), s!.urgentWhy({} as never), s!.allowWrite({ method: "GET", url: "x" })]).toEqual(["p", "", "p/1", false, null, false]);
  });
});

describe("収集の回：設定の誤りの読む先があっても、ほかを読む", () => {
  test("ほかの読む先は読めて、誤りの読む先は異常 config を開く（読めたことにしない）。直して起こし直した回で閉じる", async () => {
    const deps = fakeDeps();
    const built = buildSources(settingsOf({ g: { label: "良い", adapter: "good" }, b: { label: "壊れ", adapter: "bad" } }), [good, bad], () => deps);
    (built[0] as FakeSourceImpl).feed("p", [item("100")]);
    const r = rigOf(built);
    await r.col.round();
    expect([r.st("g").last_error, r.st("g").last_ok > 0]).toEqual([null, true]);
    expect(deps.store.counts("g").messages).toBe(1);
    expect(r.st("b").last_error).toBe("config");
    expect(r.st("b").last_ok).toBe(0);
    expect(r.al("b").isOpen("config")).toBe(true);
    expect(r.al("b").openKinds.get("config")).toContain("壊れ：設定の誤りで読めない");
    expect(r.al("b").openKinds.get("config")).not.toContain(SECRET);
    expect(r.logs.join("\n")).not.toContain(SECRET);
    expect(r.al("g").isOpen("config")).toBe(false);
    // 設定を直して収集役を起こし直した（同じ状態・異常を引き継ぎ、読む先が普通に作られた）あと、同じ異常は閉じる
    r.clock.advance(6 * MIN);
    const after = rigOf([new FakeSourceImpl(deps, "b")], { alerts: r.alerts, statuses: r.statuses, clock: r.clock });
    await after.col.round();
    expect([r.st("b").last_error, r.al("b").isOpen("config")]).toEqual([null, false]);
  });
});

describe("収集の回：設定の誤りは no_success を重ねない", () => {
  test("誤りの読む先を 16 分後に回しても、異常 config は開いたままで、no_success は開かない", async () => {
    const built = buildSources(settingsOf({ b: { label: "壊れ", adapter: "bad" } }), [bad], () => fakeDeps());
    const r = rigOf(built);
    await r.col.round();
    r.clock.advance(16 * MIN);
    await r.col.round();
    expect(r.al("b").isOpen("config")).toBe(true);
    expect(r.al("b").isOpen("no_success")).toBe(false);
  });
});

describe("設定から消えた読む先の異常（Alerts.dropRemoved）", () => {
  test("消えた読む先の異常と状態だけを閉じる（残る読む先・all は触らない）", () => {
    rmSync(EVENTS_PATH, { force: true });
    const since = { since: 1, msg: "x" };
    const st = (): SourceStatus => newStatus();
    const status = { pid: 1, started_at: 0, updated_at: 0, sources: { b: st(), g: st() }, open: { "b:config": since, "g:shape": since, "all:ws_leak": since } } as Status;
    new Alerts(status, () => 5).dropRemoved(["g"]);
    expect(Object.keys(status.open).sort()).toEqual(["all:ws_leak", "g:shape"]);
    expect(Object.keys(status.sources)).toEqual(["g"]);
    const ev = readEvents();
    expect(ev.map((e) => [e.key, e.kind, e.state])).toEqual([["b", "config", "resolved"]]);
  });
});

describe("常駐の子の確かめ（childEnabled）", () => {
  const env = () => {
    const e = { warned: new Set<string>(), logs: [] as string[], alerts: [] as { kind: string; msg: string }[], log(s: string) { e.logs.push(s); }, alert(kind: string, msg: string) { e.alerts.push({ kind, msg }); } };
    return e;
  };

  test("enabled が投げても投げ返さず false。記録・知らせは 1 回だけで、理由に秘密を残さない", () => {
    const e = env();
    const ch = { id: "c", label: "子", enabled: () => { throw new Error(`壊れた：https://h.example/x?token=${SECRET}`); } };
    expect(childEnabled(ch, null, e)).toBe(false);
    expect(childEnabled(ch, null, e)).toBe(false);
    expect(e.logs.length).toBe(1);
    expect(e.alerts.length).toBe(1);
    expect(e.alerts[0]!.kind).toBe("child_enabled");
    expect(e.alerts[0]!.msg).toContain("子");
    expect(e.alerts[0]!.msg + e.logs[0]).not.toContain(SECRET);
  });

  test("普通に返す子はそのまま（設定を渡す）。直ったあとにまた投げたら、もう一度知らせる", () => {
    const e = env();
    let mode: "throw" | "on" | "off" = "throw";
    const seen: unknown[] = [];
    const ch = { id: "c", label: "子", enabled: (s: unknown) => { seen.push(s); if (mode === "throw") throw new Error("x"); return mode === "on"; } };
    const settings = settingsOf({});
    expect(childEnabled(ch, settings, e)).toBe(false);
    mode = "on";
    expect(childEnabled(ch, settings, e)).toBe(true);
    expect(seen[1]).toBe(settings);
    mode = "off";
    expect(childEnabled(ch, null, e)).toBe(false);
    mode = "throw";
    childEnabled(ch, settings, e);
    expect(e.alerts.length).toBe(2);
  });

  test("ひとつの子が投げても、ほかの子の確かめは影響を受けない", () => {
    const e = env();
    const a = { id: "a", label: "A", enabled: () => { throw new Error("x"); } };
    const b = { id: "b", label: "B", enabled: () => true };
    expect([childEnabled(a, null, e), childEnabled(b, null, e)]).toEqual([false, true]);
  });
});

describe("親（supervise.ts）の配線", () => {
  test("子の enabled は childEnabled 越しにだけ呼ぶ（直接呼ぶと、投げたときに親が落ちる）", () => {
    const src = readFileSync(join(import.meta.dir, "../../lib/archive/daemon/supervise.ts"), "utf8");
    expect(src).toContain("childEnabled(ch,");
    expect(src).not.toMatch(/ch\.enabled\(/);
  });
});

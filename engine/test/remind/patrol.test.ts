// 見回り（lib/remind/patrol.ts）の試験：届け先・時刻・異常の知らせは偽物。tick を直接呼ぶ（待たない）
import { describe, expect, test } from "bun:test";
import { chmodSync, mkdirSync, readFileSync, renameSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { ceilBoundary, createPatrol, isBoundary, isWorkHours, selectDue } from "../../lib/remind/patrol.ts";
import { fakeClock, fileN, mk, ms, none, rec, wr } from "./harness.ts";

type Call = { to: string; text: string; settle: (ok: boolean | Error) => void };
// 偽の届け先。auto が true なら、すぐ ok（false なら ng）で返す。"pending" なら calls[i].settle で返す
function rig(o: { items?: object[]; at?: string; has?: (a: string) => boolean; auto?: boolean | "pending"; next?: number; status?: (to: string) => string | undefined; paused?: () => boolean; quiet?: () => boolean } = {}) {
  const file = fileN();
  wr(file, o.items ?? [], o.next ?? 99);
  const t = { now: ms(o.at ?? "2026-11-17 09:00") };
  const calls: Call[] = [];
  const mode = { auto: o.auto ?? true }; // 途中で変えられる（ng が続いたあと ok に戻す、など）
  const alerts: { key: string; on: boolean; text: string }[] = []; // 上げた・下げたものだけ（上げていないものへの最初の「異常なし」は raw にだけ入る）
  const raw: { key: string; on: boolean }[] = [];
  const logs: string[] = [];
  const up = new Set<string>();
  const p = createPatrol({
    file,
    now: () => t.now,
    has: o.has ?? (() => true),
    deliver: (to, text) =>
      new Promise<boolean>((res, rej) => {
        const settle = (ok: boolean | Error) => (ok instanceof Error ? rej(ok) : res(ok));
        calls.push({ to, text, settle });
        if (mode.auto !== "pending") settle(mode.auto);
      }),
    alert: (key, on, text) => {
      raw.push({ key, on });
      if (on) up.add(key);
      else if (!up.delete(key)) return;
      alerts.push({ key, on, text });
    },
    makeIsOff: () => none,
    status: o.status,
    paused: o.paused,
    quiet: o.quiet,
    log: (s) => logs.push(s),
    clock: fakeClock(t.now),
  });
  const table = () => JSON.parse(readFileSync(file, "utf8"));
  const item = (id: string) => table().items.find((r: any) => r.id === id);
  return { file, t, calls, alerts, raw, logs, p, table, item, mode };
}

describe("鳴らすもの", () => {
  test("全エージェント停止中は、届けの試行ごと飛ばす（鳴った印も書かない）。再開した次の見回りで出る", async () => {
    let on = true;
    const r = rig({ items: [mk("r1", "2026-11-17 09:00")], paused: () => on });
    await r.p.tick();
    expect(r.calls).toEqual([]); // 会話へ渡さない（決着の上限で ng にしない）
    expect(r.item("r1").firedAt).toBeUndefined();
    on = false;
    await r.p.tick();
    expect(r.calls.length).toBe(1);
    expect(r.item("r1").firedAt).toBeTruthy();
  });

  test("時刻の来たものだけ、その分の見回りで 1 通にして出す。未来・鳴った印のあるものは出さない", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00"), mk("r2", "2026-11-17 08:30"), mk("r3", "2026-11-17 09:01"), mk("r4", "2026-11-17 08:00", { firedAt: "2026-11-17T00:00:00.000Z" })] });
    await r.p.tick();
    expect(r.calls.length).toBe(1);
    expect(r.calls[0].to).toBe("secretary");
    expect(r.calls[0].text.split("\n")).toEqual(["リマインド 2026-11-17 09:00", "r2（11/17 8:30）：文r2（遅れて）", "r1（11/17 9:00）：文r1"]);
    expect(r.item("r1").firedAt).toBeTruthy();
    expect(r.item("r2").firedAt).toBeTruthy();
    expect(r.item("r3").firedAt).toBeUndefined();
  });
  test("宛先ごとに 1 通（to の無いものは秘書宛て）", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00"), mk("r2", "2026-11-17 09:00", { to: "dev" }), mk("r3", "2026-11-17 09:00", { to: "dev" }), mk("r4", "2026-11-17 09:00", { to: "pm" })] });
    await r.p.tick();
    expect(r.calls.map((c) => c.to).sort()).toEqual(["dev", "pm", "secretary"]);
    const dev = r.calls.find((c) => c.to === "dev")!;
    expect(dev.text).toContain("r2");
    expect(dev.text).toContain("r3");
    expect(dev.text).not.toContain("r1");
    expect(r.calls.find((c) => c.to === "pm")!.text).not.toContain("r2");
  });
  test("宛先ごとの状態の行が文の最後に付く（無ければ付けない）", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00"), mk("r2", "2026-11-17 09:00", { to: "dev" })], status: (to) => (to === "secretary" ? "状態：業務中" : undefined) });
    await r.p.tick();
    expect(r.calls.find((c) => c.to === "secretary")!.text.endsWith("\n状態：業務中")).toBe(true);
    expect(r.calls.find((c) => c.to === "dev")!.text).not.toContain("状態");
  });
  test("鳴らすものが無ければ届けず、表も書かない", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:01")] });
    const before = readFileSync(r.file, "utf8");
    await r.p.tick();
    expect(r.calls.length).toBe(0);
    expect(readFileSync(r.file, "utf8")).toBe(before);
  });
  test("くり返しは、ID はそのままで at が次の回へ進み lastFiredAt を控える（firedAt は付けない）。次の分では出さない", async () => {
    const r = rig({ items: [rec("r1", "2026-11-17 09:00", "平日 09:00")] });
    await r.p.tick();
    expect(r.calls[0].text).toContain("（くり返し：平日 09:00。次 11/18 09:00）");
    const i = r.item("r1");
    expect(i).toMatchObject({ at: "2026-11-18 09:00", lastFiredAt: new Date(r.t.now).toISOString() });
    expect(i.firedAt).toBeUndefined();
    r.t.now += 60_000;
    await r.p.tick();
    expect(r.calls.length).toBe(1);
  });
  test("変化なしの回は、skipQuiet の項目を届けずに「鳴った」にする（くり返しは次の回へ進む）。ログに 1 行残し、次の見回りで出直さない", async () => {
    const r = rig({ items: [rec("r1", "2026-11-17 09:00", "平日 09:00", { skipQuiet: true })], quiet: () => true });
    await r.p.tick();
    expect(r.calls).toEqual([]); // 会話を起こさない
    expect(r.item("r1")).toMatchObject({ at: "2026-11-18 09:00", lastFiredAt: new Date(r.t.now).toISOString() });
    expect(r.item("r1").firedAt).toBeUndefined();
    expect(r.logs).toEqual(["変化がなかったので飛ばした: r1（11/17 09:00）"]);
    r.t.now += 60_000;
    await r.p.tick();
    expect(r.calls).toEqual([]);
    expect(r.logs.length).toBe(1);
  });
  test("変化があるときは、skipQuiet の項目も従来どおり届ける", async () => {
    const r = rig({ items: [rec("r1", "2026-11-17 09:00", "平日 09:00", { skipQuiet: true })], quiet: () => false });
    await r.p.tick();
    expect(r.calls.length).toBe(1);
    expect(r.calls[0].text).toContain("r1（11/17 09:00）：文r1");
    expect(r.item("r1").lastFiredAt).toBeTruthy();
    expect(r.logs).toEqual([]);
  });
  test("同じ宛先に混ざるときは、skipQuiet でない項目だけを 1 通で届け、skipQuiet の項目は「鳴った」にする", async () => {
    const r = rig({ items: [rec("r1", "2026-11-17 09:00", "平日 09:00", { skipQuiet: true }), mk("r2", "2026-11-17 09:00")], quiet: () => true });
    await r.p.tick();
    expect(r.calls.length).toBe(1);
    expect(r.calls[0].to).toBe("secretary");
    expect(r.calls[0].text).toContain("r2（11/17 9:00）");
    expect(r.calls[0].text).not.toContain("r1");
    expect(r.item("r1").lastFiredAt).toBeTruthy();
    expect(r.item("r2").firedAt).toBeTruthy();
  });
  test("quiet を渡されていなければ、skipQuiet の項目も従来どおり届ける", async () => {
    const r = rig({ items: [rec("r1", "2026-11-17 09:00", "平日 09:00", { skipQuiet: true })] });
    await r.p.tick();
    expect(r.calls.length).toBe(1);
    expect(r.item("r1").lastFiredAt).toBeTruthy();
  });
});

describe("渡し中・ok・ng", () => {
  test("渡し中のものは、次の分の見回りで出さない。ok で印が付く", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00")], auto: "pending" });
    const t1 = r.p.tick();
    expect(r.p.inflight("r1")).toBe(true);
    r.t.now += 60_000;
    await r.p.tick();
    expect(r.calls.length).toBe(1);
    expect(r.item("r1").firedAt).toBeUndefined(); // ok の前は印を付けない
    r.calls[0].settle(true);
    await t1;
    expect(r.item("r1").firedAt).toBeTruthy();
    expect(r.p.inflight("r1")).toBe(false);
  });
  test("ng では印を付けず、5 分あけて出し直す（例外も ng 扱い）", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00")], auto: false });
    await r.p.tick();
    expect(r.item("r1").firedAt).toBeUndefined();
    expect(r.p.inflight("r1")).toBe(false);
    r.t.now += 60_000;
    await r.p.tick();
    expect(r.calls.length, "1 分後の見回りでは出し直さない").toBe(1);
    r.t.now = ms("2026-11-17 09:05");
    await r.p.tick();
    expect(r.calls.length).toBe(2);
    const e = rig({ items: [mk("r1", "2026-11-17 09:00")], auto: "pending" });
    const t = e.p.tick();
    e.calls[0].settle(new Error("落ちた"));
    await t;
    expect(e.item("r1").firedAt).toBeUndefined();
    expect(e.p.inflight("r1")).toBe(false);
  });
  test("ng が続くと、間が 5 分から倍々（10・20・40・上限 60 分）。3 回続けて ng で [異常] を 1 度だけ。ok で間をなくして [直った]", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00")], auto: false });
    const at = async (s: string, want: number) => {
      r.t.now = ms(s);
      await r.p.tick();
      expect(r.calls.length, s).toBe(want);
    };
    await at("2026-11-17 09:00", 1); // ng 1 → 5 分後
    await at("2026-11-17 09:04", 1);
    await at("2026-11-17 09:05", 2); // ng 2 → 10 分後
    await at("2026-11-17 09:14", 2);
    expect(r.alerts).toEqual([]);
    await at("2026-11-17 09:15", 3); // ng 3 → [異常]・20 分後
    expect(r.alerts.map((a) => [a.key, a.on])).toEqual([["deliver", true]]);
    await at("2026-11-17 09:34", 3);
    await at("2026-11-17 09:35", 4); // 40 分後
    await at("2026-11-17 10:14", 4);
    await at("2026-11-17 10:15", 5); // 80 でなく上限の 60 分後
    await at("2026-11-17 11:14", 5);
    expect(r.alerts.length, "[異常] は 1 度だけ").toBe(1);
    r.mode.auto = true;
    await at("2026-11-17 11:15", 6);
    expect(r.item("r1").firedAt).toBeTruthy();
    expect(r.alerts.map((a) => [a.key, a.on])).toEqual([["deliver", true], ["deliver", false]]);
  });
  test("配達の [異常] は、毎分の見回りでも見直す：失敗中の ID が表から消えて無くなれば、次の見回りで [直った]（決着を待たない）", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00")], auto: false });
    for (const s of ["09:00", "09:05", "09:15"]) {
      r.t.now = ms(`2026-11-17 ${s}`);
      await r.p.tick();
    }
    expect(r.alerts.map((a) => [a.key, a.on])).toEqual([["deliver", true]]);
    wr(r.file, [], 99); // r1 が取り消された（ほかに配達は起きない）
    r.t.now += 60_000;
    await r.p.tick();
    expect(r.calls.length).toBe(3);
    expect(r.alerts.map((a) => [a.key, a.on])).toEqual([["deliver", true], ["deliver", false]]);
    expect(r.alerts[1].text).toContain("届けられる");
  });
  test("続けて ng が 3 回の ID が 1 つでも残っていれば、毎分の見回りでは下げない。[異常] の文面は、3 回続いた ID だけ", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00"), mk("r2", "2026-11-17 09:00")], auto: false });
    for (const s of ["09:00", "09:05"]) {
      r.t.now = ms(`2026-11-17 ${s}`);
      await r.p.tick();
    }
    wr(r.file, [mk("r1", "2026-11-17 09:00"), mk("r2", "2026-11-17 09:00"), mk("r3", "2026-11-17 09:15")]); // 3 回目の ng に、新しい r3（1 回目）が混ざる
    r.t.now = ms("2026-11-17 09:15");
    await r.p.tick();
    expect(r.alerts.map((a) => [a.key, a.on])).toEqual([["deliver", true]]);
    expect(r.alerts[0].text).toContain("r1・r2");
    expect(r.alerts[0].text).not.toContain("r3");
    wr(r.file, [mk("r1", "2026-11-17 09:00"), mk("r3", "2026-11-17 09:15")], 99); // r2 は消える。r1 は 3 回のまま（20 分待ち）
    for (let i = 1; i <= 5; i++) {
      r.t.now += 60_000;
      await r.p.tick();
    }
    expect(r.alerts.map((a) => [a.key, a.on])).toEqual([["deliver", true]]);
    wr(r.file, [mk("r3", "2026-11-17 09:15")], 99); // r1 も消えた：r3 は 2 回だけ
    r.t.now += 60_000;
    await r.p.tick();
    expect(r.alerts.map((a) => [a.key, a.on])).toEqual([["deliver", true], ["deliver", false]]);
  });
  test("渡している間に表が変わっても、ID と at が渡したときと同じものにだけ印を付ける", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00"), mk("r2", "2026-11-17 09:00"), mk("r3", "2026-11-17 09:00"), rec("r4", "2026-11-17 09:00", "平日 09:00")], auto: "pending", next: 9 });
    const t = r.p.tick();
    // 渡している間に：r1 を取り消す・r2 の時刻を変える・r3 はそのまま・新しく来た r5 を足す
    wr(r.file, [mk("r2", "2026-11-17 12:00"), mk("r3", "2026-11-17 09:00"), rec("r4", "2026-11-17 09:00", "平日 09:00"), mk("r5", "2026-11-17 09:00")], 9);
    r.calls[0].settle(true);
    await t;
    expect(r.item("r1")).toBeUndefined();
    expect(r.item("r2").firedAt).toBeUndefined();
    expect(r.item("r2").at).toBe("2026-11-17 12:00");
    expect(r.item("r3").firedAt).toBeTruthy();
    expect(r.item("r5").firedAt).toBeUndefined(); // 渡していないものには付けない（次の見回りで出る）
    expect(r.item("r4").lastFiredAt).toBeTruthy();
    r.t.now += 60_000;
    const t2 = r.p.tick();
    expect(r.calls.length).toBe(2);
    r.calls[1].settle(true);
    await t2;
    expect(r.calls[1].text).toContain("r5");
    expect(r.calls[1].text).not.toContain("r3");
  });
  test("渡している間に、ほかで鳴った印が付いたものには、印を書き直さない（元の firedAt を残す）", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00")], auto: "pending" });
    const t = r.p.tick();
    wr(r.file, [{ ...mk("r1", "2026-11-17 09:00"), firedAt: "2026-11-17T00:00:30.000Z" }], 9);
    r.calls[0].settle(true);
    await t;
    expect(r.item("r1").firedAt).toBe("2026-11-17T00:00:30.000Z");
  });
  test("渡している間に休みの日が足されて数え直した回が変わったくり返しには、印を付けない", async () => {
    let off = false;
    const file = fileN();
    wr(file, [rec("r1", "2026-11-17 09:00", "平日 09:00")]);
    let settle!: (ok: boolean) => void;
    const p = createPatrol({ file, now: () => ms("2026-11-17 09:00"), has: () => true, deliver: () => new Promise<boolean>((res) => (settle = res)), alert: () => {}, makeIsOff: () => (d) => off && d === "2026-11-17", clock: fakeClock() });
    const t = p.tick();
    off = true; // 休みを足した（数え直した回が 11/18 になる）
    settle(true);
    await t;
    expect(JSON.parse(readFileSync(file, "utf8")).items[0].lastFiredAt).toBeUndefined();
  });
});

describe("間隔の規則の区切り", () => {
  const A = "平日 08:00-20:00 30 分ごと";
  test("isWorkHours：平日の 9 時から 18 時の手前まで。土日・年末年始・休みの日は外", () => {
    const w = (s: string, off = none) => isWorkHours(ms(s), off);
    expect([w("2026-11-17 08:59"), w("2026-11-17 09:00"), w("2026-11-17 17:59"), w("2026-11-17 18:00")]).toEqual([false, true, true, false]);
    expect(w("2026-11-21 10:00")).toBe(false); // 土
    expect(w("2026-12-29 10:00")).toBe(false); // 年末
    expect(w("2027-01-03 10:00")).toBe(false);
    expect(w("2026-11-18 10:00", (d) => d === "2026-11-18")).toBe(false); // 休み
    expect(w("2026-11-18 10:00")).toBe(true);
  });
  test("isBoundary：業務時間は分が 15 の倍数、それ以外は 0 分（日本時間）", () => {
    const b = (s: string) => isBoundary(ms(s), none);
    expect([b("2026-11-17 10:00"), b("2026-11-17 10:15"), b("2026-11-17 10:30"), b("2026-11-17 10:45"), b("2026-11-17 10:07"), b("2026-11-17 10:16")]).toEqual([true, true, true, true, false, false]);
    expect([b("2026-11-17 20:00"), b("2026-11-17 20:15"), b("2026-11-17 20:30"), b("2026-11-17 08:15"), b("2026-11-17 08:00")]).toEqual([true, false, false, false, true]);
    expect([b("2026-11-21 10:00"), b("2026-11-21 10:15")]).toEqual([true, false]); // 土曜は 0 分だけ
  });
  const A5 = "平日 08:05-20:00 30 分ごと"; // 10:05 の回の区切りは 10:15
  test("ceilBoundary：その時刻以後の最初の区切り（ちょうど区切りならその時刻）", () => {
    const c = (s: string) => ceilBoundary(ms(s), none);
    expect(c("2026-11-17 10:00")).toBe(ms("2026-11-17 10:00"));
    expect(c("2026-11-17 10:01")).toBe(ms("2026-11-17 10:15"));
    expect(c("2026-11-17 10:15")).toBe(ms("2026-11-17 10:15"));
    expect(c("2026-11-17 08:50"), "業務外は 0 分").toBe(ms("2026-11-17 09:00"));
    expect(c("2026-11-17 17:50"), "業務時間の終わりの手前").toBe(ms("2026-11-17 18:00"));
    expect(c("2026-11-17 18:01")).toBe(ms("2026-11-17 19:00"));
    expect(c("2026-11-21 10:01"), "土曜").toBe(ms("2026-11-21 11:00"));
    expect(ceilBoundary(ms("2026-11-17 10:00") + 1, none), "1 ミリ秒でも過ぎていれば次").toBe(ms("2026-11-17 10:15"));
  });
  test("selectDue：間隔の規則は、その回の時刻以後の最初の区切りが来てから。ほかは来ていれば区切りでなくても出す", () => {
    const data = { next: 9, items: [rec("r1", "2026-11-17 10:05", A5), rec("r2", "2026-11-17 10:05", "平日 10:05"), mk("r3", "2026-11-17 10:05")] };
    expect(selectDue(data, ms("2026-11-17 10:07"), none).map((r) => r.id)).toEqual(["r2", "r3"]);
    expect(selectDue(data, ms("2026-11-17 10:15"), none).map((r) => r.id).sort()).toEqual(["r1", "r2", "r3"]);
  });
  test("区切りの分の見回りを 1 回逃しても、次の分で出る（9:00 の回が 9:15 まで出ない、にならない）。業務外の回は 0 分の区切りまで出さない", async () => {
    const B = "平日 09:00-18:00 15 分ごと";
    const r = rig({ items: [rec("r1", "2026-11-17 09:00", B)], at: "2026-11-17 08:59" });
    await r.p.tick();
    expect(r.calls.length, "8:59 は、まだ回が来ていない").toBe(0);
    r.t.now = ms("2026-11-17 09:01") + 300;
    await r.p.tick();
    expect(r.calls.length, "9:01（9:00 の見回りを逃した）で出る").toBe(1);
    const o = rig({ items: [rec("r1", "2026-11-17 08:50", "平日 08:50-20:00 30 分ごと")], at: "2026-11-17 08:59" });
    await o.p.tick();
    expect(o.calls.length, "業務外の 8:50 の回は、0 分の区切り（9:00）まで出さない").toBe(0);
    o.t.now = ms("2026-11-17 09:00");
    await o.p.tick();
    expect(o.calls.length).toBe(1);
  });
  test("遅れの印は、区切りまで待つ分を数えない：8:30 の回が 9:00 に出ても「遅れて」を付けない（2 回分）。止まっていたら付ける。単発は at から測る", async () => {
    const r = rig({ items: [rec("r1", "2026-11-17 08:30", A)], at: "2026-11-17 09:00" });
    r.t.now = ms("2026-11-17 09:00") + 300;
    await r.p.tick();
    expect(r.calls[0].text.split("\n")[1]).toBe(`r1：文r1（11/17 08:30 から 2 回分）（くり返し：${A}。次 11/17 09:30）`);
    const s = rig({ items: [rec("r1", "2026-11-17 08:30", A)], at: "2026-11-17 10:00" });
    s.t.now = ms("2026-11-17 10:00") + 300;
    await s.p.tick();
    expect(s.calls[0].text.split("\n")[1]).toContain("（遅れて：11/17 08:30 から 4 回分）");
    const o = rig({ items: [mk("r1", "2026-11-17 10:00")], at: "2026-11-17 10:01" });
    o.t.now = ms("2026-11-17 10:01") + 30_000;
    await o.p.tick();
    expect(o.calls[0].text).toContain("文r1（遅れて）");
  });
  test("見回りの流れ：業務時間の 10:07・10:14 には 10:05 の回の間隔の規則を出さず、10:15 に出す", async () => {
    const r = rig({ items: [rec("r1", "2026-11-17 10:05", A5)], at: "2026-11-17 10:07" });
    await r.p.tick();
    r.t.now = ms("2026-11-17 10:14");
    await r.p.tick();
    expect(r.calls.length).toBe(0);
    r.t.now = ms("2026-11-17 10:15");
    await r.p.tick();
    expect(r.calls.length).toBe(1);
    expect(r.calls[0].text).toContain("r1");
  });
  test("業務時間外は 0 分の区切りで出す（20:30 の回は 20:45 に出さず、21:00 に出す）", async () => {
    const r = rig({ items: [rec("r1", "2026-11-17 20:30", "毎日 08:00-23:00 30 分ごと")], at: "2026-11-17 20:45" });
    await r.p.tick();
    expect(r.calls.length).toBe(0);
    r.t.now = ms("2026-11-17 21:00");
    await r.p.tick();
    expect(r.calls.length).toBe(1);
  });
});

describe("しまったエージェント宛て", () => {
  const items = () => [mk("r1", "2026-11-17 09:00"), mk("r2", "2026-11-17 09:00", { to: "gone" }), mk("r3", "2026-11-18 09:00", { to: "gone" }), mk("r4", "2026-11-17 09:00", { to: "dev", firedAt: "2026-11-17T00:00:00.000Z" })];
  test("宛先のいないものは届けず、秘書に知らせてから消す（鳴った印のあるものは対象にしない）", async () => {
    const r = rig({ items: items(), has: (a) => a !== "gone" });
    await r.p.tick();
    expect(r.calls.map((c) => c.to)).toEqual(["secretary", "secretary"]);
    const notice = r.calls.find((c) => c.text.includes("宛先のエージェントがいない"))!;
    expect(notice.text).toContain("r2");
    expect(notice.text).toContain("r3");
    expect(notice.text).toContain("gone");
    expect(notice.text).not.toContain("r4");
    expect(r.calls.some((c) => c.to === "gone")).toBe(false);
    expect(r.table().items.map((x: any) => x.id)).toEqual(["r1", "r4"]);
  });
  test("知らせが ng なら消さない（次の見回りでもう一度）", async () => {
    const r = rig({ items: [mk("r2", "2026-11-17 09:00", { to: "gone" })], has: (a) => a !== "gone", auto: false });
    await r.p.tick();
    expect(r.table().items.length).toBe(1);
    r.t.now += 60_000;
    await r.p.tick();
    expect(r.calls.length, "知らせの ng も 5 分あける").toBe(1);
    r.t.now = ms("2026-11-17 09:05");
    await r.p.tick();
    expect(r.calls.length).toBe(2);
    r.t.now = ms("2026-11-17 09:14");
    await r.p.tick();
    expect(r.calls.length, "2 回目の ng のあとは 10 分").toBe(2);
    r.t.now = ms("2026-11-17 09:15");
    await r.p.tick();
    expect(r.calls.length).toBe(3);
  });
  test("渡している間に同じ ID が別の宛先に直されていたら消さない", async () => {
    const r = rig({ items: [mk("r2", "2026-11-17 09:00", { to: "gone" })], has: (a) => a !== "gone", auto: "pending" });
    const t = r.p.tick();
    wr(r.file, [mk("r2", "2026-11-17 09:00", { to: "dev" })], 99);
    r.calls[0].settle(true);
    await t;
    expect(r.table().items.length).toBe(1);
  });
  test("秘書の一覧が読めていない間（has が秘書も偽）は、誰も「いない」ことにしない", async () => {
    const r = rig({ items: [mk("r2", "2026-11-17 09:00", { to: "dev" })], has: () => false });
    await r.p.tick();
    expect(r.table().items.length).toBe(1);
    expect(r.calls.map((c) => c.to)).toEqual(["dev"]);
  });
  test("消す知らせの渡し中は、次の分で重ねて知らせない", async () => {
    const r = rig({ items: [mk("r2", "2026-11-17 09:00", { to: "gone" })], has: (a) => a !== "gone", auto: "pending" });
    const t = r.p.tick();
    r.t.now += 60_000;
    await r.p.tick();
    expect(r.calls.length).toBe(1);
    r.calls[0].settle(true);
    await t;
  });
});

describe("表が読めないとき", () => {
  test("何も出さず・何も書かず [異常] を 1 度だけ。読めるようになったら [直った] を 1 度", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00")] });
    const good = readFileSync(r.file, "utf8");
    writeFileSync(r.file, "{ぼろぼろ");
    await r.p.tick();
    r.t.now += 60_000;
    await r.p.tick();
    expect(r.calls.length).toBe(0);
    expect(readFileSync(r.file, "utf8")).toBe("{ぼろぼろ");
    expect(r.alerts.length).toBe(1);
    expect(r.alerts[0]).toMatchObject({ key: "table", on: true });
    expect(r.alerts[0].text).toContain("読めない");
    writeFileSync(r.file, good);
    await r.p.tick();
    expect(r.alerts.map((a) => a.on)).toEqual([true, false]);
    expect(r.alerts[1].text).toContain("読める");
    expect(r.calls.length).toBe(1);
    await r.p.tick();
    expect(r.alerts.length).toBe(2);
  });
  test("形が外れた表（時刻の形が違う項目）は読めないものとして扱い、時刻の来たものがあっても出さない", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00"), { ...mk("r2", "2026-11-17 09:00"), at: "明日" }] });
    await r.p.tick();
    expect(r.calls.length).toBe(0);
    expect(r.alerts[0].text).toContain("r2.at");
  });
  test("知らない欄（項目・一番上）は断らずに鳴らし、「鳴った」を書いても知らない欄を残す。version は書き足さない", async () => {
    const r = rig({ items: [{ ...mk("r1", "2026-11-17 09:00"), note: "x" }] });
    const raw = JSON.parse(readFileSync(r.file, "utf8"));
    writeFileSync(r.file, JSON.stringify({ ...raw, memo: [1] }));
    await r.p.tick();
    expect(r.calls.length).toBe(1);
    expect(r.alerts).toEqual([]);
    expect(r.item("r1")).toMatchObject({ note: "x" });
    expect(r.item("r1").firedAt).toBeTruthy();
    expect(r.table().memo).toEqual([1]);
    expect("version" in r.table()).toBe(false);
  });
  test("新しい番号（version 2）の表は、時刻の来たものがあっても鳴らさず、書き換えず、異常として知らせる（同じ異常を繰り返さない）。古い番号に戻れば鳴らす", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00")] });
    const orig = JSON.stringify({ ...JSON.parse(readFileSync(r.file, "utf8")), version: 2 });
    writeFileSync(r.file, orig);
    await r.p.tick();
    await r.p.tick();
    expect(r.calls.length).toBe(0);
    expect(r.alerts.length).toBe(1);
    expect(r.alerts[0].on).toBe(true);
    expect(r.alerts[0].text).toContain("新しい版");
    expect(r.alerts[0].text).toContain("エンジンを新しい版へ上げる");
    expect(r.alerts[0].text).not.toContain("直すまで"); // 利用者が直すものではない
    expect(readFileSync(r.file, "utf8")).toBe(orig);
    writeFileSync(r.file, JSON.stringify({ ...JSON.parse(orig), version: 1 }));
    await r.p.tick();
    expect(r.calls.length).toBe(1);
    expect(r.alerts.at(-1)!.on).toBe(false);
  });
  test("開けないだけ（一時的）は 3 回続くまで知らせない。読めた回があれば数え直す", async () => {
    const r = rig();
    unlinkSync(r.file);
    mkdirSync(r.file); // 場所がフォルダ＝開けない（ENOENT でない）
    await r.p.tick();
    await r.p.tick();
    expect(r.alerts.length).toBe(0);
    await r.p.tick();
    expect(r.alerts.length).toBe(1);
    expect(r.calls.length).toBe(0);
    const s = rig();
    unlinkSync(s.file);
    mkdirSync(s.file);
    await s.p.tick();
    await s.p.tick();
    rmdirSync(s.file); // 読める（無い＝空）
    await s.p.tick();
    mkdirSync(s.file);
    await s.p.tick();
    await s.p.tick();
    expect(s.alerts.length).toBe(0); // 数え直したので、まだ 3 回に届かない
  });
  test("起動後の最初の見回りで「異常なし」を 1 度だけ渡す（上げたまま起動し直したものを、呼ぶ側が下げられる）", async () => {
    const r = rig();
    await r.p.tick();
    await r.p.tick();
    expect(r.raw).toEqual([{ key: "table", on: false }, { key: "deliver", on: false }, { key: "write", on: false }]);
  });

  test("表が無いのは空（異常ではない）", async () => {
    const r = rig();
    unlinkSync(r.file);
    await r.p.tick();
    expect(r.alerts.length).toBe(0);
    expect(r.calls.length).toBe(0);
  });
});

describe("印を書けないとき", () => {
  const roWorks = (() => {
    const p = fileN(); writeFileSync(p, "x"); chmodSync(p, 0o444);
    const q = p + ".probe"; writeFileSync(q, "y");
    try { renameSync(q, p); chmodSync(p, 0o666); return false; } catch { chmodSync(p, 0o666); unlinkSync(q); return true; }
  })();
  test.skipIf(!roWorks)("書けなかったら [異常] を出し、書けるまで出し直さない。書けたら印を付けて [直った]", async () => {
    const r = rig({ items: [mk("r1", "2026-11-17 09:00")], auto: "pending" });
    const t = r.p.tick();
    chmodSync(r.file, 0o444); // 渡している間に書けなくなる
    r.calls[0].settle(true);
    await t;
    expect(r.alerts.map((a) => [a.key, a.on])).toEqual([["write", true]]);
    expect(r.table().items[0].firedAt).toBeUndefined();
    r.t.now += 60_000;
    await r.p.tick();
    expect(r.calls.length).toBe(1); // 出し直さない
    chmodSync(r.file, 0o666);
    r.t.now += 60_000;
    await r.p.tick();
    expect(r.table().items[0].firedAt).toBeTruthy();
    expect(r.alerts.map((a) => [a.key, a.on])).toEqual([["write", true], ["write", false]]);
    expect(r.calls.length).toBe(1);
  });
});

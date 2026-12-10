// 道具の中身（lib/remind/ops.ts）の試験：足す・一覧・取り消す・宛先の掃除・休みの日。書く前に全項目を確かめ、不正なら何も保存しない
import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { normText, offdayAdd, offdayList, offdayRm, dropForRetired, remindAdd, remindDropFor, remindList, remindRm, type RemindEnv } from "../../lib/remind/ops.ts";
import { fakeClock, fileN, mk, ms, none, rec, tmp, wr } from "./harness.ts";

const NOW = ms("2026-11-17 09:00");
const env = (file = fileN(), over: Partial<RemindEnv> = {}): RemindEnv => ({ file, offFile: join(tmp, `off${Math.random()}.json`), now: () => NOW, makeIsOff: () => none, clock: fakeClock(NOW), ...over });
const items = (e: RemindEnv) => JSON.parse(readFileSync(e.file, "utf8")).items;
const refuses = (f: () => unknown, re?: RegExp) => expect(f).toThrow(re);

describe("remind_add", () => {
  test("時刻で足す：ID・時刻を返す。「8:05」も受ける。秘書宛ては to を付けず、ほかは to を付けて宛先を返事に書く", () => {
    const e = env();
    expect(remindAdd(e, { to: "secretary", at: "2026-11-18 8:05", text: "確かめる" })).toBe("r1（11/18 8:05）");
    expect(remindAdd(e, { to: "dev", at: "2026-11-18 10:00", text: "見る" })).toBe("r2（11/18 10:00）（宛先 dev）");
    expect(items(e)).toEqual([
      { id: "r1", at: "2026-11-18 08:05", text: "確かめる", createdAt: new Date(NOW).toISOString() },
      { id: "r2", at: "2026-11-18 10:00", text: "見る", createdAt: new Date(NOW).toISOString(), to: "dev" },
    ]);
  });
  test("くり返しで足す：at は今より後の最初の回・every は決まった書き方", () => {
    const e = env();
    const out = remindAdd(e, { to: "dev", every: "平日 9:00", text: "朝" });
    expect(out).toContain("平日 09:00");
    expect(out).toContain("（宛先 dev）");
    expect(items(e)[0]).toMatchObject({ at: "2026-11-18 09:00", every: "平日 09:00", to: "dev" });
  });
  test("断る（何も保存しない）：宛先の名前・at と every の両方か無し・空の文・過ぎた時刻・読めない規則・次の回が無い", () => {
    const e = env();
    refuses(() => remindAdd(e, { to: "Dev", at: "2026-11-18 10:00", text: "x" }), /宛先/);
    refuses(() => remindAdd(e, { to: "dev", text: "x" }), /どちらか/);
    refuses(() => remindAdd(e, { to: "dev", at: "2026-11-18 10:00", every: "毎日 09:00", text: "x" }), /どちらか/);
    refuses(() => remindAdd(e, { to: "dev", at: "2026-11-18 10:00", text: "  " }), /文が無い/);
    refuses(() => remindAdd(e, { to: "dev", at: "2026-11-17 08:00", text: "x" }), /過ぎ/);
    refuses(() => remindAdd(e, { to: "dev", at: "明日", text: "x" }));
    refuses(() => remindAdd(e, { to: "dev", every: "毎年 1月", text: "x" }), /くり返しの規則が読めない/);
    refuses(() => remindAdd(env(e.file, { makeIsOff: () => () => true }), { to: "dev", every: "平日 09:00", text: "x" }), /次の回/);
    expect(existsSync(e.file)).toBe(false);
  });
  test("skipQuiet：くり返しに付けて足せる（一覧に「変化がなければ飛ばす」）。1 回きりには付けられない（何も保存しない）。付けなければ欄ごと無い", () => {
    const e = env();
    expect(remindAdd(e, { to: "secretary", every: "平日 09:00", text: "見直し", skipQuiet: true })).toContain("変化がなければ飛ばす");
    expect(items(e)[0]).toMatchObject({ every: "平日 09:00", skipQuiet: true });
    expect(remindList(e, {})).toContain("変化がなければ飛ばす");
    remindAdd(e, { to: "secretary", every: "平日 10:00", text: "ふつう" });
    expect("skipQuiet" in items(e)[1]).toBe(false);
    expect(remindList(e, {}).split("\n")[0]).not.toContain("変化がなければ飛ばす");
    const one = env();
    refuses(() => remindAdd(one, { to: "secretary", at: "2026-11-18 10:00", text: "x", skipQuiet: true }), /1 回きり/);
    expect(existsSync(one.file)).toBe(false);
  });
  test("表が読めないときは書かない（理由を出し、中身は変わらない）", () => {
    const f = fileN(); writeFileSync(f, "{ぼろぼろ");
    refuses(() => remindAdd(env(f), { to: "dev", at: "2026-11-18 10:00", text: "x" }), /読めない/);
    expect(readFileSync(f, "utf8")).toBe("{ぼろぼろ");
  });
  test("文の空白は 1 つにまとめる", () => {
    const e = env();
    remindAdd(e, { to: "dev", at: "2026-11-18 10:00", text: " a \n b " });
    expect(items(e)[0].text).toBe("a b");
  });
  test("保存する形は normText と同じ（改行・全角の空白も 1 つの半角に。見直しのスキルの表の文は、この形で書く。ずれると突き合わせが外れる）", () => {
    expect(normText(" a\u3000\u3000b \n c  d ")).toBe("a b c d");
    const e = env();
    remindAdd(e, { to: "dev", at: "2026-11-18 10:00", text: "a\u3000\nb  c" });
    expect(items(e)[0].text).toBe(normText("a\u3000\nb  c"));
    expect(items(e)[0].text).toBe("a b c");
  });
});

describe("remind_list・remind_rm", () => {
  const seed = () => {
    const f = fileN();
    wr(f, [mk("r1", "2026-11-18 10:00"), mk("r2", "2026-11-18 09:00", { to: "dev" }), mk("r3", "2026-11-18 08:00", { to: "dev", firedAt: "2026-11-17T00:00:00.000Z" }), rec("r4", "2026-11-18 09:00", "平日 09:00", { to: "pm" })], 9);
    return env(f);
  };
  test("全部：まだ鳴っていないものを時刻の順に、宛先を添えて。all で鳴ったものも", () => {
    const e = seed();
    const lines = remindList(e, {}).split("\n");
    expect(lines.map((l) => l.slice(0, 2))).toEqual(["r2", "r4", "r1"]);
    expect(lines[0]).toContain("（宛先 dev）");
    expect(lines[2]).not.toContain("宛先");
    expect(remindList(e, { all: true })).toContain("r3");
    expect(remindList(e, {})).not.toContain("r3");
  });
  test("宛先を渡すと、その宛先の分だけ（宛先は添えない）", () => {
    const e = seed();
    expect(remindList(e, { to: "dev" }).split("\n").map((l) => l.slice(0, 2))).toEqual(["r2"]);
    expect(remindList(e, { to: "secretary" }).split("\n").map((l) => l.slice(0, 2))).toEqual(["r1"]);
    expect(remindList(e, { to: "nobody" })).toBe("鳴っていないリマインドはありません");
    expect(remindList(e, { to: "nobody", all: true })).toBe("リマインドはありません");
  });
  test("取り消し：範囲（to）の外のものは「無い」と答えて消さない。範囲を渡さなければ誰のものでも消せる", () => {
    const e = seed();
    refuses(() => remindRm(e, "r2", "pm"), /無い/);
    refuses(() => remindRm(e, "r1", "dev"), /無い/);
    expect(items(e).length).toBe(4);
    expect(remindRm(e, "r2", "dev")).toContain("r2");
    expect(items(e).map((r: any) => r.id)).toEqual(["r1", "r3", "r4"]);
    expect(remindRm(e, "r4")).toContain("くり返し");
    refuses(() => remindRm(e, "r99"), /無い/);
    expect(items(e).map((r: any) => r.id)).toEqual(["r1", "r3"]);
  });
  test("表が読めないときは一覧も取り消しも理由を出す", () => {
    const f = fileN(); writeFileSync(f, "x");
    refuses(() => remindList(env(f), {}), /読めない/);
    refuses(() => remindRm(env(f), "r1"), /読めない/);
  });
});

describe("エージェントをしまったときの掃除", () => {
  test("その宛先の分だけ全部消し、消した ID を返す（鳴ったものも・くり返しも）", () => {
    const f = fileN();
    wr(f, [mk("r1", "2026-11-18 10:00"), mk("r2", "2026-11-18 09:00", { to: "dev" }), mk("r3", "2026-11-18 08:00", { to: "dev", firedAt: "2026-11-17T00:00:00.000Z" }), rec("r4", "2026-11-18 09:00", "平日 09:00", { to: "dev" }), mk("r5", "2026-11-18 09:00", { to: "dev-2" })], 9);
    const e = env(f);
    expect(remindDropFor(e, "dev").map((r) => r.id)).toEqual(["r2", "r3", "r4"]);
    expect(items(e).map((r: any) => r.id)).toEqual(["r1", "r5"]);
    expect(remindDropFor(e, "dev")).toEqual([]);
  });
  test("しまったとき：消して、鳴っていなかったものだけ秘書へ 1 回知らせる（鳴ったものだけなら知らせない・何も無ければ何もしない）", () => {
    const f = fileN();
    wr(f, [mk("r2", "2026-11-18 09:00", { to: "dev", text: "あれを確かめる" }), mk("r3", "2026-11-18 08:00", { to: "dev", firedAt: "2026-11-17T00:00:00.000Z", text: "済んだもの" }), mk("r5", "2026-11-18 09:00", { to: "dev-2" })], 9);
    const e = env(f);
    const told: string[] = [];
    const logs: string[] = [];
    dropForRetired(e, "dev", (t) => told.push(t), (l) => logs.push(l));
    expect(told.length).toBe(1);
    expect(told[0]).toContain("dev をしまった");
    expect(told[0]).toContain("あれを確かめる");
    expect(told[0]).not.toContain("済んだもの");
    expect(items(e).map((r: any) => r.id)).toEqual(["r5"]);
    dropForRetired(e, "dev", (t) => told.push(t), (l) => logs.push(l));
    expect(told.length).toBe(1);
    wr(f, [mk("r3", "2026-11-18 08:00", { to: "dev", firedAt: "2026-11-17T00:00:00.000Z" })], 9);
    dropForRetired(e, "dev", (t) => told.push(t), (l) => logs.push(l));
    expect(told.length).toBe(1);
    expect(items(e)).toEqual([]);
  });
  test("しまったとき、表が読めなくても投げず、ログに残す", () => {
    const f = fileN();
    writeFileSync(f, "{ これは JSON ではない");
    const told: string[] = [];
    const logs: string[] = [];
    dropForRetired(env(f), "dev", (t) => told.push(t), (l) => logs.push(l));
    expect(told).toEqual([]);
    expect(logs.join("")).toContain("消せなかった");
  });
  test("該当が無ければ書かない（表が無くても作らない）", () => {
    const e = env();
    expect(remindDropFor(e, "dev")).toEqual([]);
    expect(existsSync(e.file)).toBe(false);
  });
});

describe("休みの日の道具", () => {
  test("足す・一覧・外す：日付の順・同じ日は置き換え・理由は空白をまとめる", () => {
    const e = env();
    expect(offdayList(e)).toBe("（登録なし）");
    expect(offdayAdd(e, "2026-12-29", "年末  休み")).toBe("2026-12-29 を休みにした（土日・年末年始・祝日はもとから休み）");
    offdayAdd(e, "2026-12-28", "");
    offdayAdd(e, "2027-01-04", "仕事始め前");
    offdayAdd(e, "2026-12-29", "言い直し");
    expect(offdayList(e)).toBe("2026-12-28\n2026-12-29  言い直し\n2027-01-04  仕事始め前");
    expect(offdayRm(e, "2026-12-28")).toBe("2026-12-28 を休みから外した");
    expect(offdayList(e)).toBe("2026-12-29  言い直し\n2027-01-04  仕事始め前");
  });
  test("断る（何も書かない）：実際にない日・形の違う日付・登録のない日を外す", () => {
    const e = env();
    for (const d of ["2026-1-5", "2026/12/29", "12-29", "2026-12-29x", "2026-02-30", "2026-13-01", ""]) {
      refuses(() => offdayAdd(e, d, "x"), /日付は/);
      refuses(() => offdayRm(e, d), /日付は/);
    }
    expect(existsSync(e.offFile)).toBe(false);
    offdayAdd(e, "2026-12-29", "x");
    const before = readFileSync(e.offFile, "utf8");
    refuses(() => offdayRm(e, "2026-12-30"), /登録されていない/);
    expect(readFileSync(e.offFile, "utf8")).toBe(before);
  });
  test("壊れたファイルは読めないと言い、上書きしない", () => {
    const e = env();
    writeFileSync(e.offFile, "{ not json");
    refuses(() => offdayAdd(e, "2026-12-29", "x"), /読めない/);
    refuses(() => offdayList(e), /読めない/);
    expect(readFileSync(e.offFile, "utf8")).toBe("{ not json");
  });
});

describe("表の形の番号：新しい番号は読み取り専用", () => {
  const newer = () => {
    const f = fileN();
    const body = JSON.stringify({ version: 2, next: 2, items: [mk("r1", "2026-11-18 09:00")], future: { a: 1 } });
    writeFileSync(f, body);
    return { f, body };
  };
  test("新しい番号の表：足す・取り消す・宛先の掃除は断り、ファイルは変わらない。一覧は読める", () => {
    const { f, body } = newer();
    const e = env(f);
    refuses(() => remindAdd(e, { to: "dev", at: "2026-11-18 10:00", text: "x" }), /新しい版/);
    refuses(() => remindRm(e, "r1"), /新しい版/);
    refuses(() => remindDropFor(e, "secretary"), /新しい版/);
    expect(readFileSync(f, "utf8")).toBe(body);
    expect(remindList(e, {})).toContain("r1");
  });
  test("新しい番号の表の断りは、「消してから」と勧めない（消すと、上げたあとの新しい版のリマインドが失われる）。消さず・書き換えず、エンジンを上げる", () => {
    const { f, body } = newer();
    const e = env(f);
    for (const fn of [() => remindAdd(e, { to: "dev", at: "2026-11-18 10:00", text: "x" }), () => remindRm(e, "r1")]) {
      let msg = "";
      try { fn(); } catch (x: any) { msg = x.message; }
      expect(msg).toContain("消さず");
      expect(msg).not.toContain("消してから");
    }
    const g = fileN();
    writeFileSync(g, JSON.stringify({ version: 2, rows: [] }));
    let m2 = "";
    try { remindList(env(g), {}); } catch (x: any) { m2 = x.message; }
    expect(m2).toContain("消さず"); // 一覧が読めない新しい版でも、同じ断り
    expect(readFileSync(f, "utf8")).toBe(body);
    // 壊れた表（新しい版ではない）は、これまでどおり直すか消すよう案内する
    const h = fileN();
    writeFileSync(h, "{ not json");
    let m3 = "";
    try { remindRm(env(h), "r1"); } catch (x: any) { m3 = x.message; }
    expect(m3).toContain("消してから");
  });
  test("新しい番号で、中身も今の読み方で読めないときは、一覧も断る（空に見せない）", () => {
    const f = fileN();
    writeFileSync(f, JSON.stringify({ version: 2, rows: [] }));
    refuses(() => remindList(env(f), {}), /新しい版/);
  });
  test("知らない欄（一番上・項目）がある表に足しても、欄を消さない。番号は書き足さない", () => {
    const f = fileN();
    writeFileSync(f, JSON.stringify({ next: 2, future: { a: 1 }, items: [{ ...mk("r1", "2026-11-18 09:00"), note: "x" }] }));
    remindAdd(env(f), { to: "dev", at: "2026-11-18 10:00", text: "x" });
    const o = JSON.parse(readFileSync(f, "utf8"));
    expect(o.future).toEqual({ a: 1 });
    expect(o.items[0].note).toBe("x");
    expect(o.items).toHaveLength(2);
    expect("version" in o).toBe(false);
  });
});


// 表（reminders.json）の読み書きの試験：読み方・書き方・掃除・置き換えのやり直し・宛先の欄。旧 clock の試験を移したもの
import { describe, expect, test } from "bun:test";
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { check, DAYMS, fakeClock, fileN, mk, ms, R, readF, rec, tmp } from "./harness.ts";

// 読み取り専用のファイルへの置き換えが、この OS で失敗するか（Windows）
const roWorks = (() => {
  const p = fileN(); writeFileSync(p, "x"); chmodSync(p, 0o444);
  const q = p + ".probe"; writeFileSync(q, "y");
  try { renameSync(q, p); chmodSync(p, 0o666); return false; } catch { chmodSync(p, 0o666); unlinkSync(q); return true; }
})();
const leftover = (f: string) => readdirSync(tmp).filter((x) => x.startsWith(basename(f) + ".") && x !== basename(f));

describe("表の読み書き", () => {
  test("書く先のフォルダが無ければ作って書く", () => {
    const nf = join(fileN() + ".d", "a", "b", "x.json");
    R.save({ next: 2, items: [mk("r1", "2030-01-01 09:00")] }, nf);
    check("save：書く先のフォルダが無ければ作って書く", existsSync(nf) && R.load(nf).items.length === 1);
  });
  test("開けないときは 3 回まで読み直す。無いファイルは読み直さない", () => {
    const tf = fileN();
    const body = JSON.stringify({ next: 2, items: [mk("r1", "2030-01-01 09:00")] });
    const fails = (n: number, code = "EBUSY") => { let c = 0; return { read: (_f: string) => { if (c++ < n) throw Object.assign(new Error(code), { code }); return body; }, count: () => c }; };
    const r2 = fails(2), a2 = R.loadChecked(tf, r2.read, fakeClock());
    check("2 回失敗して 3 回目に読めれば、error なしで読めた（読んだのは 3 回）", !a2.error && !a2.transient && a2.data.items.length === 1 && r2.count() === 3, [a2, r2.count()]);
    const r3 = fails(3), a3 = R.loadChecked(tf, r3.read, fakeClock());
    check("3 回とも開けなければ、一時的（transient）な error で空を返す（読んだのは 3 回）", !!a3.error && a3.transient === true && a3.data.items.length === 0 && r3.count() === 3, [a3, r3.count()]);
    const rn = fails(5, "ENOENT"), an = R.loadChecked(tf, rn.read);
    check("無いファイル（ENOENT）は読み直さず、空（error なし）", !an.error && !an.transient && rn.count() === 1, [an, rn.count()]);
  });
  test("読めるもの・読めないもの", () => {
    const f = fileN();
    check("無いファイルは空（error なし）", JSON.stringify(R.loadChecked(f)) === JSON.stringify({ data: { next: 1, items: [] } }));
    const full = { next: 5, items: [mk("r1", "2026-11-17 09:00"), rec("r4", "2026-11-18 09:00", "平日 09:00", { lastFiredAt: "2026-11-17T00:00:00.000Z" }), mk("r2", "2026-11-17 10:00", { firedAt: "2026-11-17T01:00:00.000Z" }), mk("r3", "2026-11-17 10:00", { to: "dev-1" })] };
    writeFileSync(f, JSON.stringify(full));
    const l = R.loadChecked(f);
    check("正しい表は読める（to・every・lastFiredAt・firedAt を保つ）", !l.error && JSON.stringify(l.data) === JSON.stringify(full), l);
    writeFileSync(f, "﻿" + JSON.stringify(full));
    check("先頭の BOM を外して読む", !R.loadChecked(f).error && R.loadChecked(f).data.items.length === 4);
    R.save(R.load(f), f);
    check("BOM つきを書き直すと BOM は無くなる", !readFileSync(f, "utf8").startsWith("﻿") && !R.loadChecked(f).error);
    for (const junk of ["{not json", "null", "[]", "", "123", '"x"']) {
      writeFileSync(f, junk);
      const d = R.loadChecked(f);
      check(`読めない中身 ${JSON.stringify(junk)} は error・空の中身を返す`, typeof d.error === "string" && d.error.length > 0 && !d.transient && d.data.items.length === 0 && d.data.next === 1, d);
    }
  });
  test("宛先（to）の欄：エージェント名だけ。無ければ秘書宛て", () => {
    const f = fileN();
    for (const to of ["", "Dev", "1a", "a b", "a/b", 5, null]) {
      writeFileSync(f, JSON.stringify({ next: 9, items: [mk("r1", "2026-11-17 09:00", { to })] }));
      const d = R.loadChecked(f);
      check(`to が ${JSON.stringify(to)} の表は断る`, !!d.error && d.error.includes("r1.to：") && d.data.items.length === 0, d);
    }
    check("to が無い項目の宛先は秘書", R.destOf(mk("r1", "2026-11-17 09:00")) === "secretary" && R.destOf(mk("r1", "2026-11-17 09:00", { to: "dev" })) === "dev");
  });
  test("skipQuiet の欄：あるときは true だけ。書き戻しても残る（無い項目には付けない）", () => {
    const f = fileN();
    const at = "2026-11-17 09:00";
    writeFileSync(f, JSON.stringify({ next: 9, items: [rec("r1", at, "平日 09:00", { skipQuiet: true }), rec("r2", at, "平日 09:00")] }));
    const d = R.loadChecked(f);
    check("skipQuiet が true の表は読め、無い項目には欄が付かない", !d.error && d.data.items[0].skipQuiet === true && !("skipQuiet" in d.data.items[1]), d);
    R.save(d.data, f);
    check("書き戻しても残り、無い項目には付けない", readF(f).items[0].skipQuiet === true && !("skipQuiet" in readF(f).items[1]));
    for (const v of [false, "true", 1, null, {}]) {
      writeFileSync(f, JSON.stringify({ next: 9, items: [rec("r1", at, "平日 09:00", { skipQuiet: v })] }));
      const bad = R.loadChecked(f);
      check(`skipQuiet が ${JSON.stringify(v)} の表は断る`, !!bad.error && bad.error.includes("r1.skipQuiet：") && bad.data.items.length === 0, bad);
    }
  });
  test("save：置き換え・一時ファイルを残さない・無いフォルダも作る", () => {
    const f = join(tmp, "newdir", "sub", "x.json");
    R.save({ next: 4, items: [mk("r3", "2026-11-17 09:00")] }, f);
    check("無いフォルダも作って書く・読み返せる", existsSync(f) && R.load(f).items[0].id === "r3" && readF(f).next === 4);
    const before = statSync(f, { bigint: true }).ino;
    R.save({ next: 5, items: [mk("r4", "2026-11-17 09:00")] }, f);
    check("一時ファイル → 置き換え（ファイルが置き換わる）", before !== statSync(f, { bigint: true }).ino);
    check("一時ファイルを残さない", readdirSync(join(tmp, "newdir", "sub")).join() === "x.json", readdirSync(join(tmp, "newdir", "sub")));
    check("毎回きれいな JSON", readF(f).items.length === 1 && readF(f).items[0].id === "r4");
  });
  test("掃除：鳴って 7 日を過ぎた 1 回きりだけ消える（くり返しは消えない）", () => {
    const f = fileN();
    const at = Date.UTC(2026, 10, 20);
    const iso = (days: number) => new Date(at - days * DAYMS).toISOString();
    const out = R.save({ next: 9, items: [mk("r1", "2026-11-17 09:00", { firedAt: iso(8) }), mk("r2", "2026-11-17 09:00", { firedAt: iso(6.9) }), mk("r3", "2026-11-01 09:00"), mk("r4", "2026-11-17 09:00", { firedAt: iso(7.01) }), rec("r5", "2026-11-18 09:00", "平日 09:00", { lastFiredAt: iso(30) })] }, f, at);
    check("鳴って 7 日を過ぎたものだけ消える（鳴っていない古いものは残る）", readF(f).items.map((r: any) => r.id).join() === "r2,r3,r5" && out.items.length === 3, readF(f).items);
    check("掃除しても next は戻らない", readF(f).next === 9);
  });
  test("add：ID は next から・to は秘書宛てなら付けない", () => {
    const a = R.add({ next: 3, items: [] }, "2026-11-19 10:00", "x", 0, undefined, "dev");
    check("to を付けて足せる", a.item.to === "dev" && a.item.id === "r3" && a.data.next === 4, a);
    check("秘書宛て・宛先なしは to を付けない", !("to" in R.add({ next: 1, items: [] }, "2026-11-19 10:00", "x", 0, undefined, "secretary").item) && !("to" in R.add({ next: 1, items: [] }, "2026-11-19 10:00", "x").item));
  });
  test.skipIf(!roWorks)("置き換えが失敗し続けたら 2 秒やり直して投げる。一時的なら、やり直して書ける", () => {
    const f = fileN(); writeFileSync(f, JSON.stringify({ next: 1, items: [] })); chmodSync(f, 0o444);
    const ck = fakeClock(); let threw = false;
    try { R.save({ next: 2, items: [mk("r1", "2026-11-17 09:00")] }, f, ck.now(), ck); } catch { threw = true; }
    chmodSync(f, 0o666);
    check("100ms ずつ 2 秒やり直して投げる・一時ファイルは残さない・元は変わらない", threw && ck.slept.length === 20 && ck.slept.every((x) => x === 100) && leftover(f).length === 0 && R.load(f).items.length === 0, [threw, ck.slept.length, leftover(f)]);
    const g = fileN(); writeFileSync(g, JSON.stringify({ next: 1, items: [] })); chmodSync(g, 0o444);
    const c2 = fakeClock();
    const clock = { now: c2.now, sleepSync: (m: number) => { c2.sleepSync(m); if (c2.slept.length === 5) chmodSync(g, 0o666); } };
    R.save({ next: 2, items: [mk("r1", "2026-11-17 09:00")] }, g, c2.now(), clock);
    check("一時的に失敗しても、やり直して書ける（5 回目で成功）・一時ファイルは残らない", c2.slept.length === 5 && R.load(g).items.length === 1 && leftover(g).length === 0, [c2.slept.length, leftover(g)]);
  });
});

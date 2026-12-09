// リマインドの見回り（サーバーが 1 分ごとに tick を呼ぶ）。表を読み、時刻の来たものを宛先ごとに 1 通にまとめて、会話に届ける。
// 届け先（deliver）・異常の知らせ（alert）・時刻（now）は呼ぶ側が渡す（試験では偽物を渡す）。
//   - 時刻の来たものは、その分の見回りで出す。ただし間隔の規則（「平日 08:00-20:00 30 分ごと」）は、時計の区切りでまとめて出す
//     （日本時間で、平日の 9〜18 時は分が 15 の倍数のとき、それ以外は 0 分のとき。前回の時刻は持たない）。その回の時刻以後の最初の区切りが来ていれば出す（区切りの分の見回りを逃しても、次の分で出る）。
//   - 渡し中の ID を覚えて、次の分で同じものを出さない。deliver が ok を返したら、表を読み直して、ID と at が渡したときと同じものにだけ「鳴った」を書く。
//     ng・例外なら書かない。書けなかったときは覚えておいて、次の見回りで書き直す（その間は出し直さない）。
//   - ng のものは、ID ごとに 5 分あけて出し直す（続けて ng のたびに倍、最長 60 分）。3 回続けて ng なら [異常]、ok になるか控えが空になれば [直った]（毎分渡し直して誰も気づかない、を防ぐ。決着のたびと毎分の見回りで見直す）。
//   - 宛先のエージェントがいなければ、そのリマインドを消して秘書に知らせる。
//   - 表が読めないときは、何も出さず・何も書かず [異常]。読めたら [直った]。
//   - quiet（true＝新着も期限もない）のときは、skipQuiet の項目を届けずに「鳴った」にする（くり返しは次の回へ進む。書けなかったら控えに置いて出直す）。
//     同じ宛先に skipQuiet でない項目が混ざっていれば、そちらは届ける。quiet を渡されていなければ、今までどおり全部届ける
import { fmtNow, type Fired, fireLine, label, lazyOff, missedCount, nextAt, occurrence, parseAt, parseRule } from "./rule.ts";
import { isWeekend, isYearEnd } from "./offdays.ts";
import { type Clock, destOf, loadChecked, type Reminder, type Reminders, realClock, save, SECRETARY, why } from "./store.ts";

// 時刻の来た、まだ鳴っていないもの（時刻の順）。くり返しの at は、今の休みで数え直した回に置き換えて見る。次の回が無いくり返しは入れない
export function due(data: Reminders, now: number, isOff = lazyOff()): Reminder[] {
  const eff = (r: Reminder): Reminder | null => {
    if (r.firedAt) return null;
    if (!r.every) return r;
    const at = occurrence(r, isOff);
    return at === null ? null : { ...r, at };
  };
  return data.items.map(eff).filter((r): r is Reminder => r !== null && (parseAt(r.at) ?? Infinity) <= now).sort((a, b) => (parseAt(a.at)! - parseAt(b.at)!) || Number(a.id.slice(1)) - Number(b.id.slice(1)));
}
// 鳴った印を付ける（元は変えない）。くり返しは、印の代わりに lastFiredAt を控えて at を今より後の最初の回へ進める（次の回が無くても firedAt は付けない）
export function markFired(data: Reminders, ids: string[], now: number, isOff = lazyOff()): Reminders {
  const iso = new Date(now).toISOString();
  return {
    ...data,
    items: data.items.map((r) => {
      if (!ids.includes(r.id)) return r;
      if (r.every) return { ...r, at: nextAt(r, now, isOff) ?? r.at, lastFiredAt: iso };
      return { ...r, firedAt: iso };
    }),
  };
}

const JST = 9 * 3_600_000;
// 日本時間で、平日（土日・年末年始・祝日・ユーザーの休みでない日）の 9〜18 時か
export function isWorkHours(now: number, isOff: (ymd: string) => boolean): boolean {
  const d = new Date(now + JST);
  const ymd = d.toISOString().slice(0, 10);
  return !(isWeekend(ymd) || isYearEnd(ymd) || isOff(ymd)) && d.getUTCHours() >= 9 && d.getUTCHours() < 18;
}
// まとめて出す区切りの分か（業務時間は 15 の倍数、それ以外は 0 分。日本時間）
export const isBoundary = (now: number, isOff: (ymd: string) => boolean): boolean => new Date(now + JST).getUTCMinutes() % (isWorkHours(now, isOff) ? 15 : 60) === 0;
// ms 以後の最初の区切り（ms がちょうど区切りなら ms。1 分に切り上げて探す。区切りは最長 60 分おき）
export function ceilBoundary(ms: number, isOff: (ymd: string) => boolean): number {
  let t = Math.ceil(ms / 60_000) * 60_000;
  while (!isBoundary(t, isOff)) t += 60_000;
  return t;
}

const isInterval = (r: Reminder) => {
  const rule = r.every === undefined ? null : parseRule(r.every);
  return !!rule && typeof rule !== "string" && rule.kind === "interval";
};
// 今鳴らすもの（来たもの。間隔の規則は、その回の時刻以後の最初の区切りが来ているものだけ。見回りが区切りの分を逃しても、次の分で出る）。
// くり返しは、次の回と来ていた回の数を付ける。間隔の規則は、出るはずだった区切り（dueAt）も付ける（遅れは、そこから測る）
export function selectDue(data: Reminders, now: number, isOff: (ymd: string) => boolean, skip: (r: Reminder) => boolean = () => false): Fired[] {
  return due(data, now, isOff)
    .filter((r) => !skip(r))
    .flatMap((r): Fired[] => {
      if (!r.every) return [r];
      const dueAt = isInterval(r) ? ceilBoundary(parseAt(r.at)!, isOff) : undefined;
      if (dueAt !== undefined && dueAt > now) return [];
      return [{ ...r, nextAt: nextAt(r, now, isOff), missed: missedCount(r, now, isOff), ...(dueAt === undefined ? {} : { dueAt }) }];
    });
}

export type PatrolDeps = {
  file: string;
  now: () => number;
  has: (agent: string) => boolean; // 宛先のエージェントがいるか
  deliver: (to: string, text: string) => Promise<boolean>; // 会話に届けて、取り込まれたら true（ng・例外は鳴った扱いにしない）
  alert: (key: string, on: boolean, text: string) => void; // [異常]（on）・[直った]（off）。状態が変わったときだけ呼ぶ
  makeIsOff?: () => (ymd: string) => boolean; // 見回りごとに作る（足した休みが効くように）
  status?: (to: string) => string | undefined; // 宛先ごとに文の最後へ添える 1 行（秘書には業務の状態）
  paused?: () => boolean; // 全エージェント停止中（Web 画面から）。届けの試行ごと飛ばす（鳴った印も書かない）
  quiet?: () => boolean; // true＝新着も期限もない（変化なし）。skipQuiet の項目を届けずに「鳴った」にする
  log?: (s: string) => void; // 飛ばしたことを 1 行残す
  clock?: Clock;
};
const RETRY_FIRST = 5 * 60_000, RETRY_MAX = 60 * 60_000, RETRY_ALERT = 3;
type Owed = { entries: { id: string; at: string }[]; ms: number }; // 渡して ok だったが、「鳴った」をまだ書けていないもの

export function createPatrol(d: PatrolDeps) {
  const clock = d.clock ?? realClock;
  const inflight = new Map<string, string>(); // 渡し中の ID → 渡した at（消す知らせの渡し中は "drop"）
  let owed: Owed[] = [];
  const retry = new Map<string, { at: number; wait: number; fails: number }>(); // ng だった ID → 次に出し直してよい時刻・今の間・続けて ng の回数
  const waiting = (id: string) => (retry.get(id)?.at ?? 0) > d.now();
  const alerts = new Map<string, boolean>();
  let transient = 0;
  const alert = (key: string, on: boolean, text: string) => {
    if (alerts.get(key) === on) return; // 起動後の最初の「異常なし」も 1 度は渡す（上げたまま起動し直したものを、呼ぶ側が下げられるように）
    alerts.set(key, on);
    d.alert(key, on, text);
  };

  // ok のあとに「鳴った」を書く。ID と at（今の休みで数えた at）が渡したときと同じものにだけ。読めなければ "unreadable"、書けなければ理由
  function mark(entries: Owed["entries"], ms: number): null | "unreadable" | { why: string } {
    const { data, error } = loadChecked(d.file, undefined, clock);
    if (error) return "unreadable";
    const isOff = (d.makeIsOff ?? lazyOff)();
    const hit = entries.filter((e) => {
      const r = data.items.find((x) => x.id === e.id);
      return !!r && !r.firedAt && (r.every ? occurrence(r, isOff) : r.at) === e.at;
    });
    if (!hit.length) return null;
    try {
      save(markFired(data, hit.map((e) => e.id), ms, isOff), d.file, ms, clock);
    } catch (e) {
      return { why: why(e) };
    }
    return null;
  }
  function settle(entries: Owed["entries"], ms: number) {
    const r = mark(entries, ms);
    if (r === null) return;
    owed.push({ entries, ms });
    if (r !== "unreadable") alert("write", true, `リマインドの表に「鳴った」を書けない：${r.why}。書けるまで、鳴らし直さずに待つ`);
  }
  // [異常]（続けて ng が 3 回の ID がある）・[直った]（無い）の見直し。決着のたびと毎分の見回りの両方から呼ぶ（起動し直すと控えが空なので、上げたままの異常を毎分の見回りで下げる）
  function watchDeliver(what?: string) {
    const bad = [...retry.entries()].filter(([, v]) => v.fails >= RETRY_ALERT);
    if (bad.length) alert("deliver", true, `リマインド${what ? `（${what}）` : ""}を会話へ ${RETRY_ALERT} 回続けて届けられない：${bad.map(([id]) => id).join("・")}。間をあけて（最長 60 分）出し直している。宛先の会話・hisho status を確かめる`);
    else alert("deliver", false, "リマインドを会話へ届けられるようになった");
  }
  // 渡し口の決着：ng なら間をあけて（倍々）、ok なら間をなくす
  function settled(ids: string[], ok: boolean, what: string) {
    for (const id of ids) {
      if (ok) retry.delete(id);
      else {
        const p = retry.get(id);
        const wait = p ? Math.min(p.wait * 2, RETRY_MAX) : RETRY_FIRST;
        retry.set(id, { at: d.now() + wait, wait, fails: (p?.fails ?? 0) + 1 });
      }
    }
    watchDeliver(what);
  }
  function flushOwed() {
    const todo = owed;
    owed = [];
    for (const o of todo) {
      const r = mark(o.entries, o.ms);
      if (r !== null) owed.push(o);
    }
  }

  // 宛先のいないリマインドを消して、秘書に知らせる（知らせが ok のときに消す）
  function dropGone(data: Reminders): Promise<void>[] {
    if (!d.has(SECRETARY)) return []; // 一覧がまだ読めていない間は、誰も「いない」ことにしない
    const gone = data.items.filter((r) => !r.firedAt && !d.has(destOf(r)) && !inflight.has(r.id) && !waiting(r.id));
    if (!gone.length) return [];
    const ids = gone.map((r) => r.id);
    ids.forEach((id) => inflight.set(id, "drop"));
    const text = `宛先のエージェントがいないので、リマインドを消した：\n${gone.map((r) => `${label(r)}→${destOf(r)}：${r.text}`).join("\n")}`;
    return [
      d.deliver(SECRETARY, text).catch(() => false).then((ok) => {
        ids.forEach((id) => inflight.delete(id));
        settled(ids, ok, "宛先のいない知らせ");
        if (!ok) return;
        const cur = loadChecked(d.file, undefined, clock);
        if (cur.error) return;
        const keep = cur.data.items.filter((r) => !(ids.includes(r.id) && !d.has(destOf(r))));
        if (keep.length !== cur.data.items.length)
          try {
            save({ ...cur.data, items: keep }, d.file, d.now(), clock);
          } catch {}
      }),
    ];
  }

  async function tick(): Promise<void> {
    // 全エージェント停止中は、届けの試行ごと飛ばす（会話は起こさないので、決着の上限で ng になるまで待たせない）。
    // 鳴った印も書かないので、再開した次の見回りで出る
    if (d.paused?.()) return;
    const now = d.now();
    const loaded = loadChecked(d.file, undefined, clock);
    if (loaded.error) {
      if (loaded.transient && ++transient < 3) return; // 開けないだけは、3 回続くまで待つ
      alert("table", true, loaded.newer ? `リマインドの表が新しい版の形（version ${loaded.newer}）。エンジンを新しい版へ上げるまで、何も鳴らさない` : `リマインドの表が読めない：${loaded.error}。直すまで、何も鳴らさない`);
      return;
    }
    transient = 0;
    alert("table", false, "リマインドの表が読めるようになった");
    for (const id of retry.keys()) if (!loaded.data.items.some((r) => r.id === id)) retry.delete(id); // 消えたものの控えは持たない（[異常] が残らないように）
    watchDeliver();
    flushOwed();
    if (!owed.length) alert("write", false, "リマインドの表に書けるようになった");
    const isOff = (d.makeIsOff ?? lazyOff)();
    const data = loadChecked(d.file, undefined, clock).data; // flushOwed が書いたあとの表
    const jobs = dropGone(data);
    const list = selectDue(data, now, isOff, (r) => inflight.has(r.id) || waiting(r.id) || owed.some((o) => o.entries.some((e) => e.id === r.id && e.at === r.at)));
    // 変化のない回は、skipQuiet の項目を届けずに「鳴った」にする（くり返しは次の回へ進む。書けなかったときは控えに置いて出直す）。
    // 同じ宛先に skipQuiet でない項目が混ざっていれば、そちらは届ける。quiet を見るのは、飛ばす項目があるときだけ
    const skipped = list.some((r) => r.skipQuiet) && d.quiet?.() === true ? list.filter((r) => r.skipQuiet) : [];
    if (skipped.length) {
      d.log?.(`変化がなかったので飛ばした: ${skipped.map((r) => label(r)).join("・")}`);
      settle(skipped.map((r) => ({ id: r.id, at: r.at })), d.now());
    }
    const send = skipped.length ? list.filter((r) => !r.skipQuiet) : list;
    const by = new Map<string, Fired[]>();
    for (const r of send) by.set(destOf(r), [...(by.get(destOf(r)) ?? []), r]);
    for (const [to, rs] of by) {
      rs.forEach((r) => inflight.set(r.id, r.at));
      const status = d.status?.(to);
      const text = [`リマインド ${fmtNow(now)}`, ...rs.map((r) => fireLine(r, now)), ...(status ? [status] : [])].join("\n");
      jobs.push(
        d.deliver(to, text).catch(() => false).then((ok) => {
          rs.forEach((r) => inflight.delete(r.id));
          settled(rs.map((r) => r.id), ok, to);
          if (ok) settle(rs.map((r) => ({ id: r.id, at: r.at })), d.now());
        }),
      );
    }
    await Promise.all(jobs);
  }
  return { tick, inflight: (id: string) => inflight.has(id) };
}

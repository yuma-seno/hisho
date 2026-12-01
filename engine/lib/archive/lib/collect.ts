// 収集の芯。読む先（Source）を順に 1 回ずつ読み、読めた・読めなかったを状態と異常に直す。
// どの読む先の失敗も、ほかの読む先の読みを止めない（読めない理由は ReadError の種類で振り分ける。種類の意味は lib/source.ts）。
// 時計・状態・異常・記録の出し先は外から渡す（daemon/collector.ts は本物、試験は偽物）
import { checkQuiet } from "./health.ts";
import { ReadError, type Clock, type ItemStore, type Source, type SourceAlerts, type SourceStatus } from "./source.ts";

const MIN = 60_000;
export const NO_SUCCESS_MS = 15 * MIN;
// 1 つの読む先の 1 回が、これだけ進まなければ固まったとみなす。トークンの取得（Edge の空き待ち 3 分＋画面待ち 2 分）より長く。
// 進んだ（progress が呼ばれた）ときは、そこから数え直す
export const HANG_MS = 8 * MIN;
// 打ち切り（abort）に応じない読む先は、収集役ごと終わらせる（supervise が起こし直す）。打ち切ってからこれだけ待つ
export const HANG_GRACE_MS = 30_000;

// 読みを止めずに、全体の異常（key "all"）として知らせ続けるもの（例：WebSocket のすり抜けで Edge を開くのを止めている印。shared/browser/contract.ts の wsHoldPort）。
// 読む先の読みは止めない。この芯は、異常の種類（kind）と文を受けて開く・閉じるだけで、中身（何が止まっているか）は知らない
export type HoldPort = {
  kind: string; // 異常の種類
  check(): string | null; // いま止めていれば、知らせる文（なければ null）
  opened(): string | undefined; // 開いたままの同じ種類の文（status.open に残っている。起動し直しで、同じものを知らせ直さないために比べる）
};

export type CollectDeps = {
  sources: Source[];
  store: ItemStore;
  clock: Clock;
  log(s: string): void;
  progress(): void;
  exit(code: number): void; // 収集役を終わらせる（試験は偽物）
  alerts(key: string): SourceAlerts;
  statusOf(key: string): SourceStatus;
  startedAt: number; // 収集役を始めた時刻（読めていない時間の数え始め）
  wokeAt(): number; // スリープから戻った時刻（読めていない時間は、ここから数える）
  checkWake(): void;
  save(): void;
  hold?: HoldPort;
  readOnly?: () => string | null; // DB を読み取り専用でしか開けていない理由（新しい版の DB・移す前の控えを作れなかったなど。lib/db.ts の readOnlyReason）。あれば、読まずに異常（db_readonly）で知らせ続ける
};
export const READONLY_KIND = "db_readonly";

export class Collector {
  private nextDue = new Map<string, number>();
  private holdUntil = new Map<string, number>(); // throttle の待ちの終わり（push の合図でも、これより前には読まない）
  private throttled = new Map<string, number>(); // 待ちを言われずに throttle が続いた数（待ちを倍にしていく）
  private lastTouch = 0;
  private noticed: string | undefined; // 知らせた文（変われば知らせ直す。起動のあとは、開いたまま残っている文と比べる）
  constructor(private d: CollectDeps) {
    for (const s of d.sources) this.nextDue.set(s.key, 0);
  }

  // 読む先が進んだ（見張りの数え直し）。収集役の progress から呼ぶ
  touch(): void {
    this.lastTouch = this.d.clock.now();
  }

  // 読む先の 1 回を見張って読む。HANG_MS 進まなければ打ち切り（abort）、HANG_GRACE_MS たっても戻らなければ収集役を終わらせる。
  // 戻り値：hang（固まった）・undefined（読めた）・投げたもの
  private async watched(src: Source): Promise<{ hang: true } | { error: unknown } | null> {
    const { clock, log } = this.d;
    const ac = new AbortController(), stop = new AbortController();
    this.touch();
    const read: Promise<{ error: unknown } | null> = src.readRound(ac.signal).then(() => null, (error) => ({ error }));
    const never = new Promise<never>(() => {});
    const watch = (async () => {
      for (;;) {
        const left = this.lastTouch + HANG_MS - clock.now();
        if (left <= 0) return { hang: true as const };
        if (!(await clock.timer(left, stop.signal))) return never;
      }
    })();
    const first = await Promise.race([read, watch]);
    if (!first || !("hang" in first)) { stop.abort(); return first; }
    log(`${src.key}：${Math.round(HANG_MS / MIN)} 分進まない。打ち切る`);
    ac.abort(new Error("固まった（打ち切り）"));
    const grace = clock.timer(HANG_GRACE_MS, stop.signal).then((fired) => (fired ? ({ dead: true } as const) : never));
    const second = await Promise.race([read.then(() => ({ dead: false }) as const), grace]);
    stop.abort();
    if (second.dead) {
      log(`${src.key}：打ち切りに応じない。収集役を終わらせる`);
      this.d.exit(3);
    }
    return { hang: true };
  }

  // 1 つの読む先を 1 回読む。読めなくても外には投げない（外に漏れると収集役ごと落ちる）
  async runSource(src: Source): Promise<void> {
    const { clock, log } = this.d;
    const key = src.key, st = this.d.statusOf(key), al = this.d.alerts(key), label = src.label;
    this.d.checkWake();
    st.last_try = clock.now();
    const out = await this.watched(src);
    const held = this.checkHold(); // 読んでいる間にすり抜けたなら、その場で知らせる（回の終わりを待たない）
    if (!out) {
      st.last_ok = clock.now();
      st.last_error = null;
      this.throttled.delete(key);
      for (const k of ["shape", "empty", "config", "no_success", "bug", "hang", ...src.clearOnOk]) al.close(k);
    } else if ("hang" in out) {
      st.last_error = "hang";
      al.open("hang", `${label}：${Math.round(HANG_MS / MIN)} 分進まず打ち切った（ほかの読む先は読んでいる）`);
    } else {
      const e = out.error;
      if (!(e instanceof ReadError)) {
        st.last_error = "bug";
        log(`${key}：想定外のエラー ${(e as any)?.code ?? ""} ${String((e as any)?.stack ?? e).slice(0, 800)}`);
        al.open("bug", `${label}：収集役の想定外のエラー（collector.log を見る）`);
      } else {
        st.last_error = `${e.kind}${e.status ? ` ${e.status}` : ""}`;
        log(`${key}：${e.kind} ${e.detail}`);
        if (e.kind === "throttle") {
          // 待ちを言われたらそれだけ（1〜10 分）。言われなければ 1 分から、続くたびに倍にする（10 分まで）
          const n = this.throttled.get(key) ?? 0;
          this.throttled.set(key, n + 1);
          const wait = e.retryAfterSec ? Math.min(Math.max(e.retryAfterSec * 1000, MIN), 10 * MIN) : Math.min(MIN * 2 ** n, 10 * MIN);
          this.nextDue.set(key, clock.now() + wait);
          this.holdUntil.set(key, clock.now() + wait);
        } else if (e.kind === "shape") {
          al.open("shape", `${label}：データの形が違う（${e.detail}）。読み先の側が変わったかもしれない`);
        } else if (e.kind === "empty") {
          al.open("empty", `${label}：${e.detail}`);
        } else if (e.kind === "config") {
          al.open("config", `${label}：${e.detail}`); // 利用者が設定を直す（直して起こし直せば、読めて閉じる）
        }
        // auth・network は、種類を記録するだけ（auth の知らせと取り直しは、読む先が持つ）
      }
    }
    this.finishRound(src, st);
    checkQuiet(al, src, st);
    const since = Math.max(st.last_ok || this.d.startedAt, this.d.wokeAt());
    // 止めている間・設定の誤り（config）は、読めない理由がもう開いている（hold・config の異常）ので、「読めていない」を重ねない
    if (!held && !st.login_required && st.last_error !== "config" && clock.now() - since > NO_SUCCESS_MS)
      al.open("no_success", `${label}：${Math.round((clock.now() - since) / MIN)} 分読めていない（最後のエラー：${st.last_error ?? "なし"}）`);
  }

  // 1 回の終わりの記録（件数・新着の時刻）
  private finishRound(src: Source, st: SourceStatus): void {
    const c = this.d.store.counts(src.key);
    st.messages = c.messages;
    st.last_arrival = c.lastArrival;
  }

  // 止めているものがあれば、その異常（key "all"）を 1 つ開く（すぐ秘書に出る。2 回続くのを待たない）。文が変わったら、開いたままでも知らせ直す（解いた直後の再漏れを拾う）。
  // なければ閉じる。止めているかを返す
  checkHold(): boolean {
    const hp = this.d.hold;
    if (!hp) return false;
    const al = this.d.alerts("all");
    const msg = hp.check();
    if (msg === null) {
      al.close(hp.kind);
      this.noticed = undefined;
      return false;
    }
    if (!al.isOpen(hp.kind)) al.open(hp.kind, msg);
    else if (msg !== (this.noticed ?? hp.opened())) al.once(hp.kind, msg);
    this.noticed = msg;
    return true;
  }

  // 読む時刻が来た読む先を、順に 1 回ずつ読む
  async round(): Promise<void> {
    const ro = this.d.readOnly?.() ?? null;
    if (ro !== null) {
      // 書けない DB に読み込むと、どれも失敗する（新しい版の DB は、書き込むと壊しうる）。何も読まず、全体の異常として知らせ続ける（開いたままなら、すぐには知らせ直さない）
      this.d.alerts("all").open(READONLY_KIND, ro);
      this.d.progress();
      this.d.save();
      return;
    }
    this.d.alerts("all").close(READONLY_KIND);
    this.checkHold();
    for (const src of this.d.sources) {
      if (this.d.clock.now() < (this.nextDue.get(src.key) ?? 0)) continue;
      this.nextDue.set(src.key, this.d.clock.now() + src.intervalMs);
      await this.runSource(src);
      this.d.save();
    }
    this.d.progress();
    this.d.save();
  }

  // push の合図：その読む先の次の回を今にする（throttle の待ちの間は、待ちの終わりに）。知らない読む先なら false
  poke(key: string): boolean {
    if (!this.nextDue.has(key)) return false;
    this.nextDue.set(key, Math.min(this.nextDue.get(key) ?? 0, Math.max(this.holdUntil.get(key) ?? 0, this.d.clock.now())));
    return true;
  }

  // 次の回までの待ち（1 秒〜1 分）。DB が読み取り専用のときは、回してもすることがない（異常を開き直して状態を書くだけ）ので、1 分
  nextWait(): number {
    if (this.d.readOnly?.() != null) return MIN;
    const next = Math.min(...this.d.sources.map((s) => this.nextDue.get(s.key) ?? 0));
    return Math.min(Math.max(next - this.d.clock.now(), 1000), MIN);
  }
}

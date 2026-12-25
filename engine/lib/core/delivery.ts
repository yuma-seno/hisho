// 会話（1 エージェントに 1 本）の配達：届ける・届いたと分かる・失敗したら戻して届け直す・諦めたら送り主に知らせる・手すきで閉じる。
// 実行体（Claude Code など）は RuntimeDriver の口の向こう。核は node 標準と、型だけの import 以外に何も import しない
// （置き場所・時計・画面・通知・実行体・定義の読み込みは env で受け取る）
import { randomBytes, randomUUID } from "node:crypto";
import { coversOf, newDelivery, type Cover, type Delivery, type DeliverOpts, type Kind } from "./delivery-types.ts";
import { afterCrash, seenOf } from "./recovery.ts";
import { serverNote } from "./envelope.ts";
import type { Emitter } from "./events.ts";
import { meaningful, type Item, type Tone } from "./item.ts";
import { entryToItems, toolMore, type TranscriptEntry } from "./transcript.ts";
import type { PermissionBook } from "./permission.ts";
import type { BackgroundTask, CoreEvent, LaunchSpec, MarkScan, More, RuntimeDriver, RuntimeEvent, RuntimeSession } from "./ports.ts";
import type { Rec } from "./agent-state.ts";

export { coversOf, newDelivery };
export type { Cover, Delivery, DeliverOpts, Kind };

export type Phase = "closed" | "queued" | "starting" | "running";
// 画面に出す処理 1 つ。kind は種類（agent が使い捨ての子）、label は表示名。会話が待っているか（fg）・モデル・始まった時刻は、使い捨ての子（spawn）が付ける
export type Task = { id: string; kind: BackgroundTask["kind"]; label: string; description: string; ambient: boolean; fg?: boolean; model?: string; startedAt?: number };

// 実行体（または app）が渡す BackgroundTask を、画面に出す形（Task）にする
const taskOf = (t: BackgroundTask): Task => {
  const base: Task = { id: t.id, kind: t.kind, label: t.label ?? t.kind, description: t.title, ambient: !t.countsForIdle && !t.foreground };
  if (t.foreground) base.fg = true;
  if (t.model !== undefined) base.model = t.model;
  if (t.startedAt !== undefined) base.startedAt = t.startedAt;
  return base;
};

export interface DeliveryEnv {
  driverOf(runtime?: string): RuntimeDriver | undefined; // 実行体を名前で引く。省略は既定の実行体。会話ごとに、その会話を作った実行体（控えの runtime）で確かめるために使う
  events: Emitter<CoreEvent>;
  cards: PermissionBook;
  timing: { idleCloseMs: number; startTimeoutMs: number; settleMs?: number }; // settleMs は、決着の知らせ（onSettled）を待つ上限（既定 3 時間。過ぎたら ng）
  secretary: string;
  agents: {
    has(name: string): boolean;
    runtimeOf(name: string): string | undefined; // 今の定義の runtime（定義がなければ undefined）
    labelOf(name: string): string;
    defHash(name: string): string | undefined; // 定義の印（定義がなければ undefined）
    defNotice(name: string): string; // 「定義が変わった」の知らせの本文（囲み付き）
  };
  rec(agent: string): Rec;
  save(agent: string): void; // すぐ書く
  saveSoon(agent: string): void;
  lowMemory(): boolean;
  paused(): boolean; // 全エージェント停止中（Web 画面から）。届けは待ちに置き、起こさない（app/pause.ts）
  launchSpec(s: Sess): Omit<LaunchSpec, "agent" | "sessionId" | "resume" | "title">; // 定義・道具・指示から作る起動の指定
  notifyAgent(to: string, body: string): void; // ほかの会話にサーバーの知らせを届ける
  recordUsage(agent: string, runtime: string, sessionId: string, usage: NonNullable<Extract<RuntimeEvent, { t: "turnEnd" }>["usage"]>, fresh: boolean): void;
  onConnected(): void; // つながった（使用量の取り直しなど）
  onTurnCause?(runtime: string, e: Extract<RuntimeEvent, { t: "turnEnd" }>): void; // ターンが終わった（原因の付いた失敗・成功の知らせ口。[異常]・[直った] につなぐ）
  log(s: string): void;
}

const LIVE_MORE = "live"; // 伸びている途中の行の more の印（中身は記録ファイルでなく liveMore にある）
const localId = (prefix: string) => `${prefix}${Date.now()}${randomBytes(2).toString("hex")}`;
export const SETTLE_MS = 3 * 60 * 60 * 1000;

export class Sess {
  phase: Phase = "closed";
  rt: RuntimeSession | null = null;
  pid = 0;
  busy = false;
  bg = 0; // 動いている裏の処理の数
  model = ""; // 実際に動いているモデル（つながったときに分かる。画面に出す）
  effort = ""; // 渡したエフォート
  tasks: Task[] = []; // 裏で動いている処理と、会話が待っているサブエージェント（画面に一覧で出す）
  private freshIds = new Set<string>(); // このプロセスで新しく始めた会話の ID（使用量：初めて見た累計を、そのまま数えてよいもの）
  gen = 0;
  waiting: Delivery[] = []; // 起こす前に届いたもの。起こしたら流す
  blocked = ""; // 実行体の準備ができず、起こさずに持っている理由（空なら持っていない）。理由が変わったときだけ知らせる
  inflight: Delivery[] = []; // 渡したが、まだ手すき（idle）になっていないもの。落ちたら戻して届け直す
  defStale = false; // 動いている間に定義・設定が変わった（手すきになったら一度閉じる。次は新しい定義で起こす）
  defNoticePending = false; // 起動中に定義が変わった（つながってから比べ直す）
  retryTimer: ReturnType<typeof setTimeout> | null = null; // 落ちたあとに起こし直すタイマー
  startTimer: ReturnType<typeof setTimeout> | null = null; // 起こしてからつながるまでの見張り
  pauseClosed = false; // 全エージェント停止で閉じている最中（落ちたのではない：異常として数えず、文面を停止に合わせる）
  queuedUser: { id: string; text: string }[] = []; // あなたが送って、まだ届いたと分からないもの（画面に「送信中」で出す）
  turnError: "" | "error" | "interrupted" = ""; // どの配送か分からないターンの失敗。手すきで、この区間の全部をそう扱う
  items: Item[] | null = null; // 画面に出すもの（開いたときに会話ファイルから読む）
  notes: Item[] = []; // このサーバーのお知らせ（会話ファイルにはないので、読み直すときに差し込む）
  // 伸びている途中の行（記録ファイルにまだ無い）。画面を開いていなくても持ち、開いたときに一覧へ足す。閉じた行が記録に出たら外す
  private liveOpen = new Map<string, TranscriptEntry>();
  private liveMore = new Map<string, More>(); // 途中の行を押したときの中身
  private liveShown = new Set<string>(); // 一覧に途中の行として入っている ID（同じ ID で置き換えるのはこれだけ。記録の行どうしは置き換えない）
  dropped = false;
  cursor: string | undefined; // 会話ファイルをどこまで読んだか（実行体の中の印）
  viewedAt = 0;
  idleTimer: ReturnType<typeof setTimeout> | null = null;
  failures = 0;
  private countedSig = ""; // 数える裏の処理の一覧の印（変わったときだけ、手すきの判定をやり直す）
  private settleTimers = new Map<string, ReturnType<typeof setTimeout>>(); // 決着の知らせ（onSettled）を持つ配送の、待つ上限のタイマー
  private runtimeTasks: BackgroundTask[] = []; // 実行体が知らせてきた一覧（tasks の出来事）
  private children = new Map<string, BackgroundTask>(); // app が起こした使い捨ての子（spawn）。実行体の一覧とは別に持つ（次の一覧で消えない）
  private watches = new Map<string, { task: BackgroundTask; stop: () => void }>(); // エンジンが持つ待ち受け（watch_add）。中断・閉じたあとも残る
  private stops = new Set<() => void>(); // ターンが終わる・閉じるときに呼ぶ後片付け（app の使い捨ての子を閉じる）

  constructor(
    readonly agent: string,
    public id: string,
    private env: DeliveryEnv,
  ) {}
  get rec() {
    return this.env.rec(this.agent);
  }
  get label() {
    return this.env.agents.labelOf(this.agent);
  }
  private emit(e: CoreEvent) {
    this.env.events.emit(e);
  }
  private changed() {
    this.emit({ t: "changed" });
  }

  // この会話を作った実行体（控えの runtime。無ければ既定）。会話ファイルの読み・届いたかの確かめ・しまうときの確かめはこれで行う
  private get driver(): RuntimeDriver {
    return this.env.driverOf(this.rec.runtime) ?? this.env.driverOf()!;
  }

  private view() {
    return { label: this.label, labelOf: this.env.agents.labelOf };
  }

  ensureItems() {
    if (this.items) return this.items;
    this.items = [];
    const v = this.driver.readTranscript(this.id, undefined, this.view());
    this.cursor = v.next;
    for (const it of v.items) this.add(it, false);
    for (const e of [...this.liveOpen.values()]) this.live(e, false);
    this.items.push(...this.notes);
    this.items.sort((a, b) => a.ts.localeCompare(b.ts)); // 道具の行は始まった時刻で書くので、時刻で並べるとその場の画面と同じ順になる
    if (this.dropped) {
      this.dropped = false;
      this.emit({ t: "reset", agent: this.agent }); // 番号が変わったので、開いている画面に読み直してもらう
    }
    return this.items;
  }

  // 項目の全文（押されたときに、実行体が会話ファイルの該当の行だけ読み直して返す）。項目がない・全文のない項目は null
  moreOf(itemId: string): More | null {
    const it = this.ensureItems().find((x) => x.id === itemId);
    if (it?.more === LIVE_MORE) {
      const m = this.liveMore.get(it.id);
      return m ? { ...m, live: true } : null;
    }
    return it?.more ? (this.driver.readMore?.(this.id, it) ?? null) : null;
  }

  // 伸びている途中の行（文・動いている道具）。同じ ID の行があれば置き換え、無ければ足す（開いているときだけ）
  live(entry: TranscriptEntry, emit = true) {
    this.liveOpen.delete(entry.id);
    this.liveOpen.set(entry.id, entry);
    if (this.liveOpen.size > 100) this.liveOpen.delete(this.liveOpen.keys().next().value!);
    if (!this.items) return;
    const [item] = entryToItems(entry, undefined, this.view());
    if (!item) return;
    if (entry.k === "t" && (entry.input || entry.result)) {
      item.more = LIVE_MORE;
      this.liveMore.set(item.id, toolMore(entry));
      if (this.liveMore.size > 100) this.liveMore.delete(this.liveMore.keys().next().value!);
    }
    this.add(item, emit, true);
  }

  // 会話ファイルの続きを読んで、画面に出すものに足す（開いているときだけ）
  catchUp() {
    if (!this.items || this.cursor === undefined) return;
    const v = this.driver.readTranscript(this.id, this.cursor, this.view());
    this.cursor = v.next;
    for (const it of v.items) this.add(it);
  }

  drop() {
    this.driver.release?.(this.id);
    this.items = null;
    this.cursor = undefined;
    this.liveMore.clear();
    this.liveShown.clear();
    this.dropped = true;
  }

  add(item: Item, live = true, fromLive = false) {
    if (!this.items) return;
    if (item.ack?.length) this.unqueue(item.ack);
    // 途中の行として出した ID なら、その場で置き換える（番号は変えない）
    let index = this.liveShown.has(item.id) ? this.items.findLastIndex((x) => x.id === item.id) : -1;
    if (index >= 0) this.items[index] = item;
    else index = this.items.push(item) - 1;
    if (fromLive) this.liveShown.add(item.id);
    else if (this.liveShown.delete(item.id) || this.liveOpen.has(item.id)) {
      this.liveOpen.delete(item.id);
      this.liveMore.delete(item.id);
    }
    const r = this.rec;
    if (meaningful(item) && (!r.lastTs || item.ts >= r.lastTs)) {
      r.lastTs = item.ts;
      r.last = { kind: item.kind, text: item.text.replace(/\s+/g, " ").slice(0, 100), from: item.from, to: item.to };
      this.env.saveSoon(this.agent);
    }
    if (live) this.emit({ t: "item", agent: this.agent, item, index });
  }

  // 届いたと分かったもの（会話ファイルに出た・実行体が取り込んだ・手すきまで済んだ）を「送信中」から外す
  unqueue(ids: Iterable<string>) {
    const set = new Set(ids);
    const before = this.queuedUser.length;
    this.queuedUser = this.queuedUser.filter((q) => !set.has(q.id));
    if (this.queuedUser.length !== before) this.emit({ t: "queued", agent: this.agent, texts: this.queuedUser.map((q) => q.text) });
  }

  notice(text: string, tone: Tone = "info") {
    this.env.log(`[${this.agent}] ${text}`);
    const it: Item = { id: localId("n"), ts: new Date().toISOString(), kind: "notice", text, tone };
    this.notes.push(it);
    if (this.notes.length > 200) this.notes.shift();
    this.add(it);
  }

  // 届ける。閉じていれば起こす。user は画面からあなたが送ったもの、from は送り主のエージェント（届けられなかったら知らせる）
  // 全エージェント停止中（env.paused）は、どれも待ちに置いて起こさない。控え（session.json の pending）には通常どおり残る
  deliver(text: string, o: DeliverOpts = {}) {
    const d = newDelivery(text, o);
    if (d.user) {
      this.queuedUser.push({ id: d.id, text });
      this.emit({ t: "item", agent: this.agent, item: { id: localId("q"), ts: new Date().toISOString(), kind: "user", text, pending: true } });
    }
    if (d.onSettled) this.watchSettle(d);
    if (!this.env.paused() && this.rt && (this.phase === "starting" || this.phase === "running")) this.push(d);
    else {
      this.waiting.push(d);
      this.persist();
      if (!this.env.paused()) this.open();
    }
  }

  // 決着の知らせ（onSettled）を 1 回だけ呼ぶ。出口（手すき・諦め・閉じた・落ちた・上限の時間切れ）はどれもこれを通る（呼び出し側の例外で、ほかの配送を止めない）
  settle(d: Delivery, ok: boolean) {
    if (d.settled || !d.onSettled) return;
    d.settled = true;
    const t = this.settleTimers.get(d.id);
    if (t) clearTimeout(t), this.settleTimers.delete(d.id);
    try {
      d.onSettled(ok);
    } catch (e) {
      this.env.log(`[${this.agent}] 決着の知らせで例外: ${String(e).slice(0, 200)}`);
    }
  }

  // 決着が上限の時間（3 時間）たっても付かなければ ng にする。まだ待っているだけのものは取り下げる（あとで届いて、持ち主の出し直しと二重にならないように）
  private watchSettle(d: Delivery) {
    const t = setTimeout(() => {
      this.settleTimers.delete(d.id);
      const at = this.waiting.indexOf(d);
      if (at >= 0) this.waiting.splice(at, 1), this.persist();
      this.settle(d, false);
    }, this.env.timing.settleMs ?? SETTLE_MS);
    (t as { unref?: () => void }).unref?.();
    this.settleTimers.set(d.id, t);
  }

  // 秘書が書く前の確かめ：渡したが、モデルがまだ取り込んでいない、ユーザーのチャットの書き込み（取り込んだ印は、実行体が会話ファイルで確かめる。taken も取り込んだ印）。
  // 断った配送には taken を立て、実行体の待ち行列からも取り下げる（断りの本文で渡したので、あとでプロンプトとして流れて二重にならない）。だから 1 件につき断るのは 1 回で、
  // 同じ発言の中で並べて呼んだ 2 本目の chat_post は、読まずに通る。
  // 手すき・渡したチャットの書き込みがない・実行体が答えない・読めないときは断らない
  takeUnseenChat(): { m: string; text: string }[] {
    const cand = this.inflight.filter((d) => d.chat && !d.taken);
    let r: MarkScan | undefined;
    try {
      r = this.driver.readMarks?.(this.id, cand.map((d) => d.id)); // 聞くものがなければ、読み位置を進めるだけ
    } catch {
      return [];
    }
    if (!r) return [];
    const out: { m: string; text: string }[] = [];
    for (const d of cand) {
      if (r.seen.has(d.id)) continue;
      d.taken = true;
      this.rt?.withdraw(d.id);
      out.push({ m: d.chat!, text: d.text });
    }
    if (out.length) {
      this.unqueue(new Set(cand.filter((d) => d.taken).map((d) => d.id)));
      this.persist();
    }
    return out;
  }

  // 渡す。控え（pending）を先に書いてから send する：send が閉じた会話に例外を投げても、入力は inflight に残り（落ちたあとの届け直しに回る）、数えない
  private push(d: Delivery) {
    this.inflight.push(d);
    this.setBusy(true);
    this.persist();
    try {
      this.rt!.send({ id: d.id, text: d.text, fromHuman: d.user });
    } catch (e) {
      this.env.log(`[${this.agent}] 渡せなかった（会話が閉じている。落ちたあとの届け直しに回る）: ${String(e).slice(0, 200)}`);
    }
  }

  // 届け途中のもの（待っているもの・渡して手すきになっていないもの）を控える（サーバーごと止まっても、次の起動で届け直す）
  persist() {
    const r = this.rec;
    const keep = [...this.waiting, ...this.inflight].filter((d) => d.kind !== "def" && !d.volatile);
    const next = keep.length
      ? keep.map(({ id, text, user, from, kind, taken, covers, chat }) => ({ id, text, user, from, kind, ...(taken ? { taken } : {}), ...(covers?.length ? { covers } : {}), ...(chat ? { chat } : {}) }))
      : undefined;
    if (JSON.stringify(next) === JSON.stringify(r.pending)) return;
    r.pending = next;
    this.env.save(this.agent);
  }

  // 届けられなかった（stopped なら、届いて作業の途中だったものを止めた）。送り主（あなたの書き込みなら画面）に知らせて諦める
  giveUp(reason: string, list: Delivery[] = this.waiting.splice(0), stopped = new Set<string>()) {
    for (const d of list) this.dropDelivery(d, reason, stopped.has(d.id));
    this.persist();
    this.changed();
  }

  dropDelivery(d: Delivery, reason: string, stopped = false) {
    this.settle(d, false);
    const body = d.text.replace(/<[^>]+>/g, "");
    // 「続きをやる」を諦めたら、それがまとめていた（届いて途中だった）ものの送り主に知らせる
    if (d.kind === "resume") for (const c of d.covers ?? []) this.dropDelivery(newDelivery(c.text, { user: c.user, from: c.from }), reason, true);
    if (d.user) {
      this.unqueue([d.id]);
      this.notice(`${stopped ? "途中で止めた" : "送れなかった"}（${reason}）: ${d.text.slice(0, 500)}`, "err");
      if (!this.env.agents.has(this.agent)) this.emit({ t: "toast", text: `${this.label} はしまわれたので、${stopped ? "頼んだことは途中で止めた" : "送った文は届いていない"}: ${d.text.slice(0, 40)}` });
    } else if (d.from && d.from !== this.agent && this.env.agents.has(d.from)) {
      this.env.notifyAgent(d.from, `${stopped ? `途中で止めた: ${this.agent} は送ったものを処理している途中だった` : `届けられなかった: ${this.agent} に`}（${reason}）。送った本文: ${body.slice(0, 300)}`);
    } else if (d.kind === "notice" || d.kind === "peer") this.env.log(`[${this.agent}] 届けられなかった知らせ（${reason}）: ${body.replace(/\s+/g, " ").slice(0, 200)}`);
  }

  open() {
    if (this.env.paused()) return; // 全エージェント停止中は起こさない（待ちはそのまま。再開したら app/session.ts の resumeAgents が起こす）
    if (this.phase === "starting" || this.phase === "running") return;
    if (!this.env.agents.has(this.agent)) return this.giveUp("定義がしまわれている");
    if (this.env.lowMemory()) {
      if (this.phase !== "queued") {
        this.phase = "queued";
        this.notice("メモリ不足で順番待ち", "warn");
        this.changed();
      }
      return;
    }
    this.start();
  }

  // 実行体が変わった（定義の runtime と、会話を作った実行体が違う）。前の会話は別の道具のものなので続けず、新しい ID で始める
  private newConversation(why: string) {
    this.drop(); // 前の実行体の読み進みの控えを捨てる
    this.liveOpen.clear(); // 前の会話の途中の行は、新しい会話に入れない
    const id = randomUUID();
    this.id = id;
    const r = this.rec;
    r.id = id;
    r.lastTs = r.last = r.defHash = undefined;
    this.env.save(this.agent);
    this.notice(why, "warn");
  }

  private start() {
    const env = this.env;
    if (this.retryTimer) clearTimeout(this.retryTimer), (this.retryTimer = null);
    const driver = env.driverOf(env.agents.runtimeOf(this.agent)); // 今の定義の実行体
    // 実行体が登録されていなければ、起こさずに、知らせて諦める（定義の間違いで、待っても直らない）
    if (!driver) {
      const message = `実行体「${env.agents.runtimeOf(this.agent)}」が登録されていない`;
      this.phase = "closed";
      this.notice(message, "err");
      this.giveUp(message);
      return;
    }
    // 実行体の準備ができていなければ（claude が見つからない、など）、起こさずに、届けるものを持つ。準備ができたら reopenBlocked が起こす。
    // 知らせは、理由が変わったときだけ（届くたびに出さない）。onSettled 付き（リマインドなど）は、決着の上限（watchSettle）で取り下げて ng になる
    const pre = driver.preflight();
    if (!pre.ok) {
      this.phase = "closed";
      if (this.blocked !== pre.message) {
        this.blocked = pre.message;
        this.notice(pre.message, "err");
      }
      this.changed();
      return;
    }
    this.blocked = "";
    const r = this.rec;
    const gen = ++this.gen;
    this.phase = "starting";
    this.pauseClosed = false; // 前の閉じ方の印を、今の起こしに持ち越さない
    this.inflight = [];
    this.turnError = "";
    this.defStale = false; // 今の定義でプロセスを起こす
    // 会話があれば続きから（resume）、なければ同じ ID で新しく始める（会話の有無は実行体に聞いて、ここで 1 回だけ決める）
    // 会話を作った実行体（控えの runtime）が今の定義と違えば、前の会話は続けない（別の道具の会話 ID を開かない）
    const prev = env.driverOf(r.runtime);
    if (prev !== driver && (r.lastTs || prev?.hasConversation(this.id))) this.newConversation(`実行体が変わった（${r.runtime ?? "既定"} → ${driver.id}）ので、新しい会話で始めた`);
    const created = driver.hasConversation(this.id);
    if (!created) {
      this.freshIds.add(this.id);
      if (r.runtime !== driver.id) (r.runtime = driver.id), env.saveSoon(this.agent); // 会話を作った実行体を控える
    }
    if (!created && r.lastTs) {
      // 話したことがあるのに会話がない（古い会話は消えることがある。設計 2 章）
      this.notice("会話ファイルが見つからないので、新しい会話で始めた", "warn");
      r.lastTs = r.last = undefined;
      r.defHash = undefined;
      env.saveSoon(this.agent);
    }
    // この会話が知らない定義なら、届けるものより先に「定義が変わった」を知らせる（新しい会話は今の定義で始まる）
    const h = env.agents.defHash(this.agent);
    if (!created || r.defHash === undefined) (r.defHash = h), env.saveSoon(this.agent);
    else if (h !== r.defHash && !this.waiting.some((d) => d.kind === "def" && d.defHash === h)) this.waiting.unshift(newDelivery(env.agents.defNotice(this.agent), { kind: "def", defHash: h }));
    const spec: LaunchSpec = { ...env.launchSpec(this), agent: this.agent, resume: created, sessionId: this.id, title: this.label };
    this.ensureItems();
    const rt = driver.start(spec, {
      requestPermission: (req) => env.cards.ask(this, req),
      log: (s) => env.log(`[${this.agent}] ${s}`),
      onSpawn: (pid) => {
        if (gen !== this.gen) return; // 起こしている間に閉じられた（実行体の側で止める）
        this.pid = pid;
        r.pid = pid;
        env.saveSoon(this.agent);
      },
    });
    this.rt = rt;
    for (const d of this.waiting.splice(0)) this.push(d);
    this.effort = spec.effort ?? "";
    // つながらないまま止まっていたら、止めて失敗として起こし直す（ループの終わりで数える）
    this.startTimer = setTimeout(() => {
      this.startTimer = null;
      if (gen !== this.gen || this.phase !== "starting") return;
      this.notice(`起こして ${Math.round(env.timing.startTimeoutMs / 1000)} 秒たってもつながらないので、止めて起こし直す`, "err");
      rt.close();
    }, env.timing.startTimeoutMs);
    this.changed();
    (async () => {
      let err = "";
      try {
        for await (const e of rt.events) {
          if (gen !== this.gen) break;
          this.onEvent(e);
        }
      } catch (e) {
        err = String(e);
      }
      if (gen !== this.gen) return; // 閉じた（後始末は済んでいる）
      const wasStarting = this.phase === "starting";
      const lost = this.inflight.splice(0);
      const lostTasks = this.rec.tasks ?? [];
      const stop = this.pauseClosed; // 全エージェント停止で閉じた（落ちたのではない）
      this.teardown("会話が終わった");
      this.phase = "closed";
      if (stop) this.notice("全エージェントを止めたので、会話のプロセスを閉じた（再開すると続きを届ける）");
      else if (err || wasStarting || lost.length) {
        this.failures++; // 作業の途中・つながる前に終わったら、例外がなくても失敗として数える（起こし続けないように）
        this.notice(`異常終了 · ${(err || (wasStarting ? "つながる前に終わった" : "作業の途中で終わった")).slice(0, 200)}`, "err");
      }
      // 手すきになる前に落ちた。届け直すもの・諦めるもの・「続きをやる」は recovery.ts の決まりで分ける（停止なら、その決まりのまま文面だけ停止に合わせ、回数も数えない）
      const { again, gaveUp } = afterCrash(lost, seenOf(lost, this.driver.confirmDelivered(this.id, lost.map((d) => d.id))), lostTasks, stop ? "pause" : "crash");
      for (const d of gaveUp) this.dropDelivery(d, "続けて異常終了した");
      const kept = new Set<Delivery>([...again, ...gaveUp]);
      for (const d of lost) if (!kept.has(d)) this.settle(d, false); // 届いて途中だったもの（「続きをやる」にまとめた）は、決着を待たせない
      this.waiting.unshift(...again);
      this.persist();
      this.changed();
      if (this.waiting.length && !this.env.paused()) {
        // 続けての失敗は、手すきまで済んだときにだけ数え直す（つながっただけでは戻さない。つながったあとで落ち続けると、止まらなくなるため）
        if (this.failures < 3)
          this.retryTimer = setTimeout(() => {
            this.retryTimer = null;
            if (this.waiting.length) this.open();
          }, 5000 * Math.max(1, this.failures));
        else {
          this.notice("3 回続けて異常終了したので、起こし直すのをやめた（書けば、また起こす）", "err");
          this.giveUp(`続けて異常終了した: ${(err || "起動に失敗した").slice(0, 120)}`);
        }
      }
    })();
  }

  private connectedNow() {
    if (this.startTimer) clearTimeout(this.startTimer), (this.startTimer = null);
    this.phase = "running";
  }

  private onEvent(e: RuntimeEvent) {
    const env = this.env;
    switch (e.t) {
      case "sessionChanged":
        // 会話 ID が変わった（/clear など）。控えを書き換え、画面は新しい会話から読み直す
        if (e.sessionId && e.sessionId !== this.id) this.switchId(e.sessionId);
        break;
      case "connected":
        if (e.sessionId && e.sessionId !== this.id) this.switchId(e.sessionId, this.phase === "starting" && !this.rec.lastTs);
        this.connectedNow();
        if (e.model && e.model !== this.model) this.model = e.model;
        env.onConnected();
        if (this.defNoticePending) {
          this.defNoticePending = false;
          this.ensureDefNotice(); // 起動中に定義が変わっていた
        }
        this.changed();
        break;
      case "transcript":
        this.catchUp();
        break;
      case "live":
        this.live(e.entry);
        break;
      case "state":
        if (this.phase === "starting") this.connectedNow(); // つながったことを知らせる前に来たときも、つながったとみなす
        this.setBusy(e.busy);
        if (!e.busy) this.liveOpen.clear(), this.idle(); // 手すき：閉じた行は書き終わっている。閉じずに残った途中の行は、次に開いたときに出さない
        break;
      case "taken": {
        if (!e.ids.length) break;
        const set = new Set(e.ids);
        for (const d of this.inflight) if (set.has(d.id)) d.taken = true;
        this.unqueue(set);
        this.persist();
        break;
      }
      case "notice":
        this.notice(e.text, "warn");
        break;
      case "model":
        if (e.model !== this.model) (this.model = e.model), this.changed();
        break;
      case "tasks":
        this.setTasks(e.list);
        break;
      case "turnEnd":
        if (e.usage) env.recordUsage(this.agent, this.driver.id, this.id, e.usage, this.freshIds.has(this.id));
        try {
          env.onTurnCause?.(this.driver.id, e);
        } catch (x) {
          env.log(`ターンの原因の知らせで例外: ${String(x).slice(0, 200)}`); // 知らせの失敗で会話を止めない
        }
        if (!e.ok) {
          // 中断（画面の「中断」）で終わったターンは API エラーとして扱わない
          const kind = e.interrupted ? "interrupted" : "error";
          if (kind === "error") this.notice(e.message ?? "ターン異常終了", "err");
          // 失敗したターンが取り込んだ配送だけに印を付ける。分からなければ区間の全部
          const ids = e.ids ?? [];
          if (ids.length) for (const d of this.inflight) if (ids.includes(d.id) && d.failed !== "error") d.failed = kind;
          if (!ids.length && this.turnError !== "error") this.turnError = kind;
        }
        // 決着の知らせ（onSettled）を持つ控えなしの配送は、取り込んだターンが終わった時点で決着させる。裏の処理が残って手すきが来ないままでも、持ち主（新着・リマインドの巡回）を待たせない。
        // 取り込み前（taken が立っていない）のものは、別のターンで取り込まれるので、手すきか後のターン終わりで決着させる。inflight からは外さない（後始末は手すきで。決着は 1 回だけ効く）
        for (const d of this.inflight) {
          if (!d.onSettled || !d.volatile || !d.taken || d.settled) continue;
          this.settle(d, e.ok && !d.failed); // 失敗で ids が空（どの配送のターンか分からない）なら、取り込んだものは全部 ng
        }
        this.stopChildren("ターン終了");
        break;
    }
  }

  // 手すきになった：渡したものを処理し終えた
  private idle() {
    this.stopChildren("手すき");
    const done = this.inflight;
    this.inflight = [];
    try {
      this.driver.readMarks?.(this.id, []); // 手すきの間の印は数えない（読み位置を末尾へ進める）
    } catch {}
    for (const d of done) {
      const failed = d.failed ?? this.turnError;
      if (failed === "error") {
        // ターンが API エラーなどで終わった。処理されなかったかもしれない（自動では届け直さない。使用量の上限の間、回り続けるため）
        if (d.user) this.notice(`処理されなかったかもしれない（ターンが API エラーなどで終わった）: ${d.text.slice(0, 200)}`, "warn");
        else if (d.from && d.from !== this.agent && this.env.agents.has(d.from))
          this.env.notifyAgent(d.from, `届いたが、${this.agent} のターンが API エラーなどで終わったので、処理されなかったかもしれない。送った本文: ${d.text.replace(/<[^>]+>/g, "").slice(0, 300)}`);
      } else if (!failed && d.kind === "def" && d.defHash) (this.rec.defHash = d.defHash), this.env.saveSoon(this.agent); // 定義の知らせを処理し終えた（中断したものは次に送り直す）
      this.settle(d, !failed);
    }
    this.turnError = "";
    this.unqueue(done.map((d) => d.id)); // 手すきまで済んだものは、届いている
    this.failures = 0;
    this.persist();
    this.maybeClose();
  }

  // 裏の処理の一覧が変わった
  private setTasks(list: BackgroundTask[]) {
    this.runtimeTasks = list;
    const counted = list.filter((t) => t.countsForIdle); // 活動として数えるもの（会話が待つサブエージェントや、ambient は数えない）
    this.bg = counted.length;
    const sig = counted.map((t) => t.id).join("\0");
    // サーバーごと止まったときに、何が消えたかを本人に知らせられるように控える
    const names = counted.map((t) => t.title || t.label || t.kind);
    const r = this.rec;
    if (JSON.stringify(names.length ? names : undefined) !== JSON.stringify(r.tasks)) (r.tasks = names.length ? names : undefined), this.env.saveSoon(this.agent);
    if (sig !== this.countedSig) (this.countedSig = sig), this.maybeClose(); // 数える一覧が変わったときだけ（途中経過のたびに手すきのタイマーを張り直さない）
    this.syncTasks();
  }

  // 画面に出す一覧（実行体の一覧・app が起こした子・エンジンが持つ待ち受けを合わせる）
  private syncTasks() {
    this.tasks = [...this.runtimeTasks, ...this.children.values(), ...[...this.watches.values()].map((w) => w.task)].map(taskOf);
    this.changed();
  }

  // 実行体の外（app の使い捨ての子）が、画面に出す処理を出す・更新する・外す（null で外す）。数える対象にはしない（手すきの判定には関わらない）
  setChildTask(id: string, t: BackgroundTask | null) {
    if (t) this.children.set(id, t);
    else this.children.delete(id);
    this.syncTasks();
  }

  // エンジンが持つ待ち受け（watch_add）を登録・解除する（null で外す）。手すきの判定には数えず、会話が閉じても消さない。
  // サーバーごと止まったときに消えたことを本人に知らせるため、控え（rec.watches）には rec.tasks と別に書く
  setWatchTask(id: string, entry: { task: BackgroundTask; stop: () => void } | null) {
    if (entry) this.watches.set(id, entry);
    else this.watches.delete(id);
    const names = [...this.watches.values()].map((w) => w.task.title);
    const next = names.length ? names : undefined;
    const r = this.rec;
    if (JSON.stringify(next) !== JSON.stringify(r.watches)) (r.watches = next), this.env.saveSoon(this.agent);
    this.syncTasks();
  }

  // 待ち受けをすべて止める。keepRec が true のときは控え（rec.watches）を残す（サーバー終了時：次の起動で「消えた」と知らせるため）
  stopWatches(keepRec = false) {
    const list = [...this.watches.values()];
    if (!list.length) return;
    this.watches.clear();
    if (!keepRec) {
      this.rec.watches = undefined;
      this.env.saveSoon(this.agent);
      this.syncTasks();
    }
    for (const w of list) w.stop();
  }

  // ターンが終わる・会話が閉じるときに呼ぶ後片付けを預ける（戻り値で外せる）。app が起こした使い捨ての子を閉じるのに使う
  onStop(f: () => void): () => void {
    this.stops.add(f);
    return () => void this.stops.delete(f);
  }
  private stopChildren(why: string) {
    for (const f of [...this.stops]) {
      this.stops.delete(f);
      try {
        f();
      } catch (e) {
        this.env.log(`[${this.agent}] 子の後片付けで例外（${why}）: ${String(e).slice(0, 200)}`);
      }
    }
  }

  private switchId(id: string, silent = false) {
    if (!silent) this.env.log(`[${this.agent}] 会話 ID が変わった: ${this.id} → ${id}`);
    const viewing = !!this.items;
    this.drop(); // 前の ID の読み進みの控えを捨てる
    this.liveOpen.clear(); // 前の会話の途中の行は、新しい会話に入れない
    this.id = id;
    this.freshIds.add(id); // /clear などで始まった会話（使用量の累計も 0 から）
    const r = this.rec;
    r.id = id;
    r.lastTs = r.last = undefined;
    this.env.save(this.agent);
    if (viewing) this.ensureItems();
    if (!silent) this.notice("会話 ID が変わった（/clear など）。ここから新しい会話");
  }

  private setBusy(b: boolean) {
    if (b) this.touch();
    // 作業中かどうかは必ず控える（サーバーごと止められたら、次の起動で続きを頼むため）
    const r = this.rec;
    if (!!r.busy !== b) {
      r.busy = b || undefined;
      this.env.save(this.agent); // すぐ書く
    }
    if (this.busy === b) return;
    this.busy = b;
    this.changed();
  }

  touch() {
    if (this.idleTimer) clearTimeout(this.idleTimer), (this.idleTimer = null);
  }

  // 手すき・裏の処理なし・返事待ちなしが一定時間続いたら、プロセスを閉じる（会話は残り、届けば開き直す）。
  // 動いている間に定義・設定が変わった会話は、手すきになったらすぐ閉じる。裏の処理（常駐の時計など）があっても閉じ、
  // 止まったことを届けて、新しい定義・設定で起こし直す（届けないと、常駐するエージェントはいつまでも前の設定のまま動くため）
  maybeClose() {
    this.touch();
    const closable = () => this.phase === "running" && !this.busy && !this.env.cards.count(this) && (!this.bg || this.defStale);
    if (!closable()) return;
    this.idleTimer = setTimeout(
      () => {
        if (!closable()) return;
        const lost = this.defStale ? (this.rec.tasks ?? []) : [];
        this.close();
        if (lost.length) this.deliver(serverNote(`定義・設定が変わったので、会話を起こし直した。裏で動かしていた処理（${lost.join("・")}）は止まった。要るなら張り直す。`), { kind: "notice" });
      },
      this.defStale ? 3000 : this.env.timing.idleCloseMs,
    );
  }

  close(reason?: string) {
    if (this.retryTimer) clearTimeout(this.retryTimer), (this.retryTimer = null);
    if (this.phase === "closed") return;
    // 起こしている途中なら、渡したものはまだ届いていない。次に開いたときに届ける
    if (this.phase === "starting") this.waiting.unshift(...this.inflight.splice(0));
    const lost = this.inflight.splice(0);
    for (const d of lost) this.settle(d, false); // 渡して手すきになる前に閉じた
    this.inflight = [];
    this.gen++;
    this.teardown(reason ?? "閉じた");
    this.phase = "closed";
    if (reason) this.notice(reason);
    this.persist();
    this.changed();
  }

  // 定義がしまわれた。届け途中のもの（待っていたもの・作業の途中だったもの）を送り主に知らせてから、会話を閉じる
  retire() {
    this.stopWatches();
    const inflight = this.inflight.splice(0);
    const list = [...inflight, ...this.waiting.splice(0)];
    this.close("定義がしまわれたので、会話を閉じた");
    // 渡したもののうち会話に出ているものは、届いて作業の途中だった（止めた）。ほかは届いていない
    this.giveUp("定義がしまわれた", list, this.driver.confirmDelivered(this.id, inflight.map((d) => d.id)));
    this.driver.release?.(this.id);
    if (this.queuedUser.length) (this.queuedUser = []), this.emit({ t: "queued", agent: this.agent, texts: [] });
  }

  // 今の定義をこの会話が知らなければ、知らせる（もう知らせてあれば重ねない）
  ensureDefNotice() {
    const h = this.env.agents.defHash(this.agent);
    if (h === undefined) return;
    const r = this.rec;
    if (r.defHash === undefined) return void ((r.defHash = h), this.env.saveSoon(this.agent));
    if (h === r.defHash || [...this.waiting, ...this.inflight].some((d) => d.kind === "def" && d.defHash === h)) return;
    this.deliver(this.env.agents.defNotice(this.agent), { kind: "def", defHash: h });
  }

  // 全エージェント停止（Web 画面）でプロセスを閉じる。shutdown と同じ s.rt?.close() なので、作業の途中・届け途中は控えに残り、
  // 下の「落ちたあとの道」がそのまま走る（pauseClosed で、文面と数え方を停止に合わせる）
  closeForPause() {
    this.stopWatches();
    if (!this.rt) return;
    this.pauseClosed = true;
    this.rt.close();
  }

  // プロセスを止める。実行体と、それが起こしたもの（裏の処理・時計・MCP など）をまとめて止める
  private teardown(reason: string) {
    this.touch();
    this.pauseClosed = false; // 閉じ方の印は、閉じるたびに消す（次に落ちたときは異常として数える）
    if (this.startTimer) clearTimeout(this.startTimer), (this.startTimer = null);
    this.stopChildren(reason); // app が起こした使い捨ての子も、親と同じに閉じる
    this.env.cards.denyAll(this, reason);
    const rt = this.rt;
    this.rt = null;
    this.pid = 0;
    try {
      rt?.close();
    } catch {}
    this.busy = false;
    this.bg = 0;
    this.countedSig = "";
    this.runtimeTasks = [];
    this.children.clear();
    this.tasks = [...this.watches.values()].map((w) => taskOf(w.task));
    const r = this.rec;
    r.pid = r.busy = r.tasks = undefined;
    this.env.saveSoon(this.agent);
  }

  interrupt() {
    this.stopChildren("中断"); // ターンが終わるので、待っている子は要らない
    this.rt?.interrupt().catch(() => {});
  }

  setAutoApprove(on: boolean) {
    this.rt?.setAutoApprove?.(on).catch(() => {});
  }

  // 会話を要約させる（画面の「要約」ボタンから）。手すきでも押せる：長くなって挙動がおかしくなったときの復帰に使う。
  // 動いている会話にだけ渡す（休止中・順番待ちの会話は、話しかけて起こしてから押してもらう）
  compact() {
    const rt = this.rt;
    if (!rt) return this.notice("会話が動いていないので、要約できません。話しかけて起こしてから押してください", "warn");
    if (!rt.compact) return this.notice("この実行体は要約に対応していません", "warn");
    rt.compact().catch((e) => this.notice(`要約できなかった · ${String(e).slice(0, 160)}`, "err"));
  }

  // 定義のモデル・エフォートが変わった。動いていればすぐ切り替える（閉じていれば、次に起こすときに新しい値で起こす）
  applyModel(def: { model?: string; effort?: string }) {
    const rt = this.rt;
    if (!rt || this.phase !== "running") return;
    rt.setModel?.(def.model)
      .then(() => this.notice(`モデルを切り替えた · ${def.model ?? "既定"}`))
      .catch((e) => this.notice(`モデルを切り替えられなかった · ${String(e).slice(0, 160)}`, "err"));
    if ((def.effort ?? "") !== this.effort)
      rt.setEffort?.(def.effort)
        .then(() => ((this.effort = def.effort ?? ""), this.notice(`エフォートを切り替えた · ${def.effort ?? "既定"}`), this.changed()))
        .catch((e) => this.notice(`エフォートを切り替えられなかった · ${String(e).slice(0, 160)}`, "err"));
  }

  // 裏の処理（Monitor・裏の Bash など）や待ち受け（watch_add）を 1 つ止める（画面のボタンから）
  stopTask(id: string) {
    const w = this.watches.get(id);
    if (w) {
      this.notice(`待ち受けを止めた · ${w.task.title}`);
      this.setWatchTask(id, null);
      w.stop();
      return;
    }
    const t = this.tasks.find((x) => x.id === id);
    if (!t || !this.rt?.stopTask) return;
    this.notice(`裏の処理を止めた · ${t.description || t.label}`);
    this.rt.stopTask(id).catch((e) => this.notice(`裏の処理を止められなかった · ${String(e).slice(0, 160)}`, "err"));
  }
}

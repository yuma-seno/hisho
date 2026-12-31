// 読む先（取り込み口）と芯のあいだの約束。芯（collect・notify・health・news・search）が取り込み口について import してよいのは、この型だけ。
// 取り込み口は adapters/<名前>/（プラグインの中か、ワークスペースの receivers/adapters/<名前>/）に置き、index.ts が Adapter を既定で export する。adapters/registry.ts がフォルダを見て読み込む。
import type { Database } from "bun:sqlite";
import type { Settings } from "./paths.ts";

// 共通の表（messages）の 1 件。サービスの元の応答は raw に入れる（検索・再表示・版の比較に要る一部まで）
export type Item = {
  id: string;
  version: number;
  type: string;
  sender: string | null;
  senderName: string | null;
  composeMs: number | null;
  arrivalMs: number | null;
  editedMs: number | null;
  deleted: boolean;
  text: string;
  raw: unknown;
  synthetic?: boolean; // 取り込み口が作った行（相手から届いた発言ではない）。件数と「最後の新着」の時刻には数えない（知らせ・検索には出る）
};

// 知らせに出す 1 件。place・placeName・url・ref は取り込み口が作る（芯は中身を知らない）
export type NewsItem = {
  source: string;
  place: string;
  id: string;
  arrival: number;
  sender: string | null;
  text: string;
  fromMe: boolean;
  mentionsMe: boolean;
  placeName: string;
  url: string;
  ref: string; // 知らせの行の「検索用の ID」
  rowid?: number; // messages の rowid（画像の ID の元。新着の位置でもある）
  fetchedAt?: number; // 保存庫に入れた時刻（まとめを出す区切り・取り戻しの判定に使う）
  edited?: number; // 編集の知らせ直しのとき、編集された時刻（edited_ms）。あれば行に編集の印が付く
  images?: number; // 発言の画像の枚数（Source.images で raw から数えたもの。なければ 0）
};

// 発言の画像 1 枚。mark は「物の印」で、取り置きのファイル名に使う（編集で差し替わったら変わる。例：サービス側の画像 ID、名前と大きさ）。id は取るときにサービスへ渡すもの
export type ImageRef = { mark: string; id: string; name?: string; type?: string; size?: number };
// 画像 1 枚を取った結果。取れなければ、利用者にそのまま見せる理由
export type ImageGet = { ok: true; bytes: Uint8Array } | { ok: false; reason: string };

// 読めなかった理由。芯はこの種類で振り分ける（auth：サインインが要る／throttle：待たされた／network：切断など／shape：応答の形が違う／empty：本来あるはずの所が 0 件／config：設定の誤り。detail は利用者にそのまま見せるので、直し方を添え、URL の ? 以降や秘密を入れない）
export type ReadErrorKind = "auth" | "throttle" | "network" | "shape" | "empty" | "config";
const READ_ERROR_KINDS: readonly string[] = ["auth", "throttle", "network", "shape", "empty", "config"];
export class ReadError extends Error {
  readonly kind: ReadErrorKind;
  readonly detail: string;
  readonly retryAfterSec?: number; // throttle のとき、待つように言われた秒数
  readonly status?: number; // 元の HTTP の状態（記録用）
  constructor(kind: ReadErrorKind, detail: string, opts: { retryAfterSec?: number; status?: number } = {}) {
    super(`${kind}: ${detail}`);
    if (!READ_ERROR_KINDS.includes(kind)) throw new Error(`ReadError の種類が違う：${kind}`);
    this.name = "ReadError";
    this.kind = kind;
    this.detail = detail;
    this.retryAfterSec = opts.retryAfterSec;
    this.status = opts.status;
  }
}

// 時計。芯と取り込み口は、時刻と待ちをこれだけで扱う（試験は偽物を渡す。sleep は進めるだけで即座に戻る）
// timer は見張り用：ms たったら true。cancel が立てば false で戻る（試験の偽物は advance で進めたときだけ時間がたつ）
export type Clock = { now(): number; sleep(ms: number, signal?: AbortSignal): Promise<void>; timer(ms: number, cancel?: AbortSignal): Promise<boolean> };

// 共通の表への入れ口（芯）。put は版が新しいときだけ更新する（rowid は変わらず fetched_at は進む）
export interface ItemStore {
  put(source: string, place: string, item: Item, now: number): "new" | "updated" | "same";
  putMany(source: string, place: string, items: Item[], now: number): { new: number; updated: number; same: number };
  has(source: string, place: string, id: string): boolean;
  getMeta(source: string, key: string): string | null;
  setMeta(source: string, key: string, value: string): void;
  counts(source: string): { messages: number; lastArrival: number }; // synthetic の行は数えない
  query(sql: string, params?: unknown[]): unknown[]; // 読むだけ（取り込み口が自分の表と共通の表を引く）
  db?: Database; // SQLite の本体。取り込み口が自分の表を持つときだけ使う（偽物の入れ物にはない）
}

// 読む先ごとの異常の出し入れ（同じ種類は開いている間 1 件）。once は記録だけ残す（開いたままにしない）
export interface SourceAlerts {
  open(kind: string, msg: string, places?: string[]): void;
  close(kind: string): void;
  once(kind: string, msg: string, places?: string[]): void;
  isOpen(kind: string): boolean;
}

// 読む先ごとの状態（status.json に書く）。共通の項目と、取り込み口だけの項目（extra）
export type SourceStatus = {
  last_ok: number; // 最後に読み終えた時刻
  last_try: number;
  last_error: string | null;
  login_required: boolean;
  messages: number;
  last_arrival: number; // DB の最新の発言の時刻
  [extra: string]: unknown;
};

export type Deps = {
  store: ItemStore;
  alerts: SourceAlerts;
  status: SourceStatus;
  settings: Settings;
  clock: Clock;
  progress(): void;
  log(s: string): void;
};

export interface Source {
  key: string;
  label: string;
  intervalMs: number;
  staleMs: number; // これだけ読めていなければ止まっているとみなす
  quietWorkHours: number | null; // 平日の昼にこの時間 新着がなければ疑う（null は見ない）
  clearOnOk: string[]; // 読めたら閉じる異常の種類
  readRound(signal: AbortSignal): Promise<void>; // 1 回分を読み store.put で入れる。読めなければ ReadError。signal が立ったら速やかに戻る
  newsCondition(): { sql: string; params: unknown[] }; // 知らせに出す種類・場所の条件だけ（共通の表 m への where 句）
  urgentWhy(it: NewsItem): string | null; // そのサービスだけの「すぐ」の条件
  fixedWhy?(it: NewsItem): string | false | null; // false なら芯の条件を見ずにまとめ。文字列を返せば、芯の条件（本人の名前・送信）や urgentWhy より先にその印で「すぐ」にする（読む先が決める印。その読む先が作る知らせだけ）
  mentionsMe(raw: string | null, me: string | null): boolean; // 元の応答（raw）のメンション欄に本人がいるか
  fromMe?(it: { place: string; sender: string | null; raw: string | null }, me: string | null): boolean; // 本人が送った発言か（なければ sender が本人の ID かで見る）
  placeName(place: string): string;
  link(place: string, id: string): string;
  ref(place: string, id: string): string; // 知らせの行の検索用の ID
  searchView?(place: string, id: string): { name: string; link: string }; // 検索の結果の表示（なければ placeName・link）
  summary(st: SourceStatus): string; // health の 1 行に添える件数（status.json のその読む先の状態から作る）
  allowWrite(req: { method: string; url: string }): boolean; // 読み取り以外のうち通してよいもの（サインインなど）
  // 発言の画像。raw（messages.raw の JSON 文字列。作られた行は null）から、何枚目に何があるかを数える（中身は取らない。読み取りだけの道具も呼ぶ）
  images?(raw: string | null): ImageRef[];
  // 画像 1 枚の中身を取る（収集役だけが呼ぶ）。今あるトークンだけを使い、ブラウザは開かない・トークンを捨てない。取れなければ理由を返す（投げない）
  fetchImage?(q: { place: string; id: string; raw: string | null; ref: ImageRef }, signal: AbortSignal): Promise<ImageGet>;
  reconcile?(text: string, now: number): { verdict: string; lines: string[] };
}

// 試験用の偽物（contract 試験が使う）。決めた項目を入れる・決めた ReadError を投げる・返らない
export interface FakeSource extends Source {
  feed(place: string, items: Item[]): void; // 次の readRound で入れる
  failNext(e: ReadError): void; // 次の readRound は投げる
  hangNext(respondToSignal: boolean): void; // 次の readRound は返らない（signal に応じて戻る／応じない）
  rounds: number; // readRound が呼ばれた数
}

// 常駐の子：収集役のほかに、取り込み口が動かし続けたいもの（supervise.ts が起こし、終わったら間をあけて起こし直す。stop・restart でも止める）
export type AdapterChild = {
  id: string; // 印の名前に使う（restart の印は <家>/<id>-restart-requested）
  label: string; // ログに出す名前
  script: string; // 起こす TS の絶対パス（bun で動かす）
  lock: string; // その子の錠のファイル（持ち主の pid が入る）。stop・restart が止めるのに使う
  mark: string; // 錠の持ち主かを確かめる目印（コマンドラインに含まれる文字。ふつうは script のファイル名）
  enabled(settings: Settings | null): boolean; // 起こすか。設定を毎回読み直して聞く（読めなければ null）
};

// login の入口（login.ts）が取り込み口に渡すもの。keys：この取り込み口が読む先のうち対象のキー
export type LoginOpts = { keys: string[]; settings: Settings; headless: boolean; waitSec: number; explore: boolean };
// ok：全部の読む先でサインイン済みか。lines：利用者に見せる行（トークンの値・本文は含めない）
export type LoginResult = { ok: boolean; lines: string[] };

// 登録するもの（サービスに 1 つ。adapters/<名前>/index.ts の既定の export。1 つの index.ts が配列で複数を出してもよい）
export interface Adapter {
  name: string;
  create(key: string, cfg: unknown, deps: Deps): Source; // cfg の形はここで確かめ、違えば分かる文で投げる
  lockEntries?: string[]; // 収集役と同じ錠を取る、この取り込み口の入口のファイル名（錠の持ち主の目印。収集役が動いている間は流さない入口）
  schema?: string; // 自分だけの表の名前の接頭辞（`<name>_`）
  migrate?(db: Database, from: number): void; // 自分の表を作る・移す。from は meta の schema:<名前>（なければ 0）。起動のたびに呼ばれるので、何度流しても同じ結果にする。複数の文の SQL を db.exec・db.run に渡さない（Bun 1.4.2 では途中の文の実行の誤りが捨てられ、版の印だけが進む）。移行の SQL は execEach（adapters/api.ts）で 1 文ずつ流す
  schemaVersion?: number; // migrate が終えたあとの自分の表の版（既定 1。表を変えたら上げ、from で分岐する）
  fake?: (deps: Deps) => FakeSource; // 試験用の偽物（あれば共通の試験に流す）
  children?: AdapterChild[]; // 常駐の子（supervise.ts が起こす）
  scripts?: Record<string, string>; // hisho archive <名前> で呼べる、この取り込み口のスクリプト（名前 → TS の絶対パス。核の同じ名前の TS が先）
  login?(o: LoginOpts): Promise<LoginResult>; // サインインの確かめ（login.ts が、設定にこの取り込み口の読む先があるときに呼ぶ）
  onPoke?(store: ItemStore, source: string, place: string): void; // 「今読んで」の合図（<家>/poke/）のうち、この取り込み口の読む先のものを受ける。その場所を差分の対象に戻すなど
}

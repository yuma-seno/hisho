// 核（core）が外に出す口の型（設計 design-ports.md 2 章）。配達の道筋に乗る口は同期。非同期は interrupt・compact・setModel・setEffort・stopTask・usage だけ。
// core は node 標準と、型だけの import 以外に何も import しない（置き場所・時計・実行体は引数で受け取る）
import type { z } from "zod";
import type { By, Change, Message, Ticket, Todo, Work } from "./desk-types.ts";
import type { Desk } from "./desk.ts";
import type { Item } from "./item.ts";
import type { TranscriptEntry } from "./transcript.ts";

// ---------------- 実行体（Claude Code など）の口 ----------------

export type MarkScan = { seen: Set<string>; results: number; answered: number }; // RuntimeDriver.readMarks の答え
// 実行体の能力のうち、Claude Code と同等と言えるかが分かれる 4 軸（#290）。能力の有無の半分は省略できるメソッド（compact?・usage? など）が
// すでに宣言している。ここに出すのは、メソッドはあるが中身が弱い、あるいはメソッドの形にならない軸だけ
export type CapabilityAxis = "model" | "subagents" | "permission" | "usage";
export interface RuntimeCapabilities {
  model: "actual" | "requested"; // actual＝実モデルを報告する。requested＝要求した値をそのまま返す
  subagents: "separated" | "unseparated"; // 会話ファイルで子の発言を本体と分けられるか
  permission: "interactive" | "preapproved"; // interactive＝host.requestPermission でカードが出る。preapproved＝事前設定で通す（カードは出ない）
  usage: { tokens: boolean; cost: boolean }; // 利用枠は今までどおり usage? の有無で決める（ここでは二重に宣言しない）
  // 最上位（Claude Code と同じ）でない軸の理由。by は閉じられる側（cli＝実行体の制約、hisho＝こちらの未実装）
  gaps?: Partial<Record<CapabilityAxis, { by: "cli" | "hisho"; text: string }>>;
}
// 項目の全文（押したときに、会話ファイルを読み直して返す）。md は文章（知らせ・報告・要約）、input・result は文字のまま出す中身（道具の入力・結果・待ち受けの event）。
// path は道具が開くファイル（画面が秘密の置き場所かを確かめる）。missing は、まだ結果がない（notyet）・読めない（gone）
export type More = { md?: string; input?: string; result?: string; error?: boolean; path?: string; missing?: "notyet" | "gone"; live?: true }; // live：動いている途中の中身（画面は控えない）
export interface RuntimeDriver {
  readonly id: string; // "claude-code"
  readonly label: string; // 画面に出す実行体の表示名（"Claude Code"）。画面はこれをそのまま出す（test/vocab.test.ts の規約）
  // 利用枠（5 時間・週間）を聞く口（usage）を持たない実行体が、その理由を名乗る（usage を持つ実行体は使わない。usage が null を返すときの理由にも使う）。
  //   "notyet"：hisho がまだ読んでいない（口を作っていない・実機で確かめていない。hisho の側の宿題）
  //   "never"：この実行体は枠を報告する経路が無い（実測で分かった）。利用者がこちらで直せる話ではない
  readonly quota?: "notyet" | "never";
  // 利用枠を取る口。会話の有無は問わない（動いている会話の接続を使い回すかは実行体の中の事情）。usage の口はこれ 1 つ。
  // null は「いまは取る経路が無い」（Claude Code は動いている会話が無いと取れない）。理由は quota
  usage?(): Promise<{ windows: UsageWindow[]; unavailable?: string } | null>;
  readonly capabilities: RuntimeCapabilities; // 能力の申告。省略できない（省略可にすると、新しい実行体が無自覚に「未実装」で登録できてしまう）
  preflight(): { ok: true } | { ok: false; message: string }; // 実行体の有無
  checkDef(d: { model?: string; effort?: string; driverConfig?: unknown }): string | null;
  hasConversation(id: string): boolean; // 30 日で消える扱いも中で
  confirmDelivered(id: string, inputIds: string[]): Set<string>;
  // 起こしてから会話ファイルに出た取り込みの印を、追記分だけ読む。seen は印の出た入力（出ていない入力は、モデルがまだ読んでいない）。
  // results は本体の会話に出たツール結果の数、answered は本体のモデルが最後に発言した時点の results（answered が増えれば、モデルは結果を受け取って次に進んだ）。
  // inputIds が空なら、読み位置を進めるだけ。読めなければ投げる
  readMarks?(id: string, inputIds: string[]): MarkScan;
  readTranscript(id: string, cursor: string | undefined, view: { label: string; labelOf(name: string): string }): { items: Item[]; next: string }; // cursor は道具の中の印（Claude はバイト位置）。view は、画面に出す名前
  readMore?(id: string, item: Item): More | null; // 項目の全文を、会話ファイルの該当の行だけ読んで返す（読むだけ。持っていない実行体は null）
  release?(id: string): void; // readTranscript が持っている、その会話の読み進みの控えを捨てる（会話 ID が変わった・しまった・読み直すとき）
  start(spec: LaunchSpec, host: RuntimeHost): RuntimeSession; // すぐ戻る。つながったことは events の connected で知る
  reap(saved: { pid?: number; sessionId?: string }): void; // 前のサーバーの残り。pid は 1 会話 1 プロセス
  modelLabel?(model: string): string; // 画面に出すモデルの名前（短く）。無ければ ID のまま出す
  effortLabel?(effort: string): string; // 画面に出す努力の度合いの名前。無ければ値のまま出す
}

export interface LaunchSpec {
  agent: string; // エージェント名（道具のプロセスに印を付けるのに使う）
  sessionId?: string; // 続きのときに渡す（会話 ID を先に決められない道具では session.json に控えた ID）。新規のときは渡さない
  resume: boolean; // 新規か続きかは核が hasConversation で 1 か所で決めて渡す
  title: string;
  cwd: string;
  instructions: string; // 道具に依らない指示。道具の語はドライバーが足す
  model?: string;
  effort?: string;
  tools: ToolDef[];
  toolInstructions: string; // 道具の使い方の説明（核が作る。実行体は、自分の経路で道具と一緒に渡す）
  toolKits: { id: string; root: string }[]; // 使う道具（tools/<名前>/）とエンジンのスキル（base/claude-code/plugins/<名前>/）の名前と、このエンジンの版での根。Claude Code にはプラグインとして渡す
  agentSkills?: string; // このエージェントに効くスキルを .agents/skills/ に集めた根（app/agent-skills.ts）。Codex・Antigravity にだけ付く
  autoApprove?: boolean; // ワークスペース設定の「すべて許可」（既定 true）
  agentHome: string;
  hishoHome: string; // hisho の家（版のフォルダ versions・current を持つ所）。実行体は、会話の中からそこへの書き込みを断る
  driverConfig?: unknown;
}

export interface RuntimeHost {
  requestPermission(r: PermissionRequest): Promise<PermissionAnswer>;
  log(s: string): void;
  onSpawn(pid: number): void;
}

// 実行体が子のプロセスを起こす・止めるのに使う OS の口（実装は os/proc.ts。boot が組み立てて渡す。実行体は OS を知らない）
export interface ProcessHost {
  detached: boolean; // spawn の detached（Mac・Linux は子を新しいプロセスグループにする）
  tagEnv(agent: string): Record<string, string>; // 子に付ける印の環境変数（子孫に引き継がれる。印を持つものを探して止める）
  group(agent: string): { add(pid: number): boolean; kill(): void }; // 会話 1 本分。add で入れたものと、その子孫をまとめて止める
  killTree(pid: number): void;
  cmdlineOf(pid: number): string; // 番号が使い回されていないかを確かめるのに使う
}

export interface RuntimeSession {
  events: AsyncIterable<RuntimeEvent>;
  send(m: { id: string; text: string; fromHuman: boolean }): void; // 受け付けて列に積むだけ。取り込みは taken
  withdraw(id: string): void; // send で積んだが、まだ取り込んでいないものを待ち行列から取り下げる（取り込んだあと・無いものは何もしない）
  interrupt(): Promise<void>;
  compact?(): Promise<void>; // 会話を要約させる（手動のコンパクション）。持たない実行体は、核が「対応していない」と知らせる
  setModel?(m?: string): Promise<void>; // 次のターンから効く
  setEffort?(e?: string): Promise<void>;
  setAutoApprove?(on: boolean): Promise<void>;
  stopTask?(id: string): Promise<void>;
  close(): void; // 同期。戻る前に子の木を止め、以後は取り込まず書かない。何度呼んでもよい。呼んだあと events は必ず終わる
}

export type RuntimeEvent =
  | { t: "connected"; sessionId: string; model?: string } // 1 会話で 1 回だけ。控えと違う ID なら sessionChanged と同じに扱う
  | { t: "state"; busy: boolean }
  | { t: "taken"; ids: string[] }
  | { t: "transcript" }
  | { t: "live"; entry: TranscriptEntry } // 伸びている途中の行（記録ファイルには書かれていない）。閉じたときに同じ ID の 1 行が記録に書かれ、これを置き換える
  | { t: "turnEnd"; ok: boolean; interrupted?: boolean; message?: string; usage?: TurnUsage; ids?: string[]; cause?: TurnCause; clears?: string[]; backText?: { limit: string; auth: string } } // ids：このターンが取り込んだ配送（失敗の印を付ける相手。分からなければ省く）。cause・clears・backText は実行体が付けてよい（付けなくてよい）
  | { t: "tasks"; list: BackgroundTask[] }
  | { t: "model"; model: string }
  | { t: "notice"; text: string } // 会話に出す警告（実行体には届けない）
  | { t: "sessionChanged"; sessionId: string };

// 失敗したターンの原因（使用量の上限・ログイン切れ）。scope は上限の範囲（中身の文字は実行体が決める。無ければ unknown 扱い）、text は [異常] の文（実行体が書く）。
// resetsAt は上限が戻る時刻（エポック秒。返ってきたときだけ。通知を黙らせる期限に使う）
// clears は、成功したターンで「使えると分かった」範囲（失敗の cause.scope と同じ文字。unknown を含む）、backText は [直った] の文（上限が解けた・ログインできるようになった）
export type TurnCause = { kind: "limit" | "auth"; scope?: string; resetsAt?: number; text: string };
// 画面に出す処理 1 つ。label は処理の種類の表示名（実行体が付ける。画面にそのまま出す。無ければ kind）、startedAt（ミリ秒）・model は使い捨ての子（spawn）が付ける
export type BackgroundTask = { id: string; title: string; kind: "shell" | "agent" | "other"; foreground: boolean; countsForIdle: boolean; label?: string; startedAt?: number; model?: string };
// 実行体が渡す使用量。cumulative は、会話ごとの累計（true）か、このターンの分（false）か。
// cost は金額の見積もり（Claude Code がモデルの単価で付ける）。サブスクなので画面には出さず、割合の重みにだけ使う。
// 金額を出さない実行体（Codex・Antigravity）があるので optional。無い分は 0 のまま控え、重みはトークン数で付ける（金額を捏造しない）
export type TurnUsage = { cumulative: boolean; byModel: Record<string, { input: number; output: number; cacheRead: number; cacheWrite: number; reasoning?: number; cost?: number }> };
// 利用枠の 1 つ。id・label・並びは実行体が決める（Claude Code は five_hour・seven_day・seven_day_opus・seven_day_sonnet・model:*）。
// 画面は label（無ければ id）をそのまま行の名前にする。main は一覧の下の小さな箱にも出す枠（Claude Code は 5 時間・週間）。
// 利用枠を持たない実行体（Codex）は windows を空で返す（取れなかったのとは別。画面は「情報がない」と出す）
export type UsageWindow = { id: string; label?: string; usedPercent: number | null; resetsAt: string | null; windowMinutes?: number; main?: boolean };

// ---------------- 道具・許可 ----------------

export interface ToolDef {
  name: string;
  description: string;
  input: z.ZodObject<any>;
  handle(a: any, signal?: AbortSignal): Promise<{ text: string; isError?: boolean }>;
}
export type AgentRow = { name: string; label: string; purpose: string; pj: string; phase: string; busy: boolean; runtime: string };
// リマインド・休みの日の表（lib/remind/ops.ts が実物）。誰が呼べるか・宛先がいるかは、道具の側（core/tools.ts）が決める。不正なら投げる
export interface RemindPort {
  add(a: { to: string; at?: string; every?: string; text: string; skipQuiet?: boolean }): string;
  list(a: { all?: boolean; to?: string }): string; // to を渡すと、その宛先の分だけ
  rm(id: string, to?: string): string; // to を渡すと、その宛先のものだけ
  offdayList(): string;
  offdayAdd(date: string, why: string): string;
  offdayRm(date: string): string;
}

// 保存庫の検索（道具 archive_search の実物は app/archive-search.ts。検索は子プロセスで動かす）。available は保存庫の設定がある PC だけ true（道具を出すかの判断）。
// search は `hisho archive search` と同じ引数を受け、出力の文を返す。入力が悪い・時間切れ・失敗は理由を投げる
export interface ArchivePort {
  available(): boolean;
  search(argv: string[]): Promise<string>;
  read(argv: string[]): Promise<string>; // `hisho archive read` と同じ引数。場所の前後の発言を全文で返す（道具 archive_read）
}

// 裏で待つコマンド（道具 watch_add の実物は app/watch.ts）。会話とは別にサーバーが動かすので、中断・閉じたあとも残り、終わりと時間切れを 1 回だけ届ける
export interface WatchPort {
  add(a: { command: string; description: string; timeoutSeconds?: number }, signal?: AbortSignal): Promise<string>;
}

// 実行体ごとの状況（道具 runtime_status の材料）。使えるかは boot の判定口（boot/executables.ts）、利用料は使用量の控え（app/spend.ts）が実物
export type TokenCount = { input: number; output: number; cacheRead: number; cacheWrite: number };
export type RuntimeRow = {
  id: string; // 実行体の名前（agent.md の runtime: と同じ）
  label: string; // 表示名（hisho status と同じ）
  ok: boolean;
  message?: string; // 見つからないときの理由（driver が会話を止めるときと同じ文）
  day: TokenCount; // 今日の利用料
  hour: TokenCount; // 直近 1 時間の利用料
};
export type RuntimeReport = {
  rows: RuntimeRow[];
  limits: { at: string; runtime: string; fiveHour: number | null; weekly: number | null } | null; // 利用枠の割合（%）。まだ取れていなければ null。runtime は、その値を最後に返した実行体
};

export interface ToolContext {
  self: { agent: string; label: string };
  relay(to: string, body: string): void;
  has(agent: string): boolean; // 定義があるか（send・request の宛先の確かめ）
  names(): string[]; // 定義のあるエージェント名（断る文に出す）
  labelOf(agent: string): string;
  listAgents(): AgentRow[];
  desk: Desk;
  workspace: string; // ワークスペースの場所（TODO の説明を置く `todos/` の親。道具がパスを写しにするときに読む）
  remind: RemindPort;
  watch: WatchPort;
  archive: ArchivePort;
  takeUnseenChat(): { m: string; text: string }[]; // 会話に渡したが、モデルがまだ読んでいないユーザーのチャットの書き込み（m は ID、text は届けた文）。返したものは taken を立てて取り下げるので、次からは返さない（1 件につき 1 回）。確かめられなければ空
  notifier: Notifier;
  work(): { on: boolean; since: string };
  setWork(on: boolean): boolean; // 切り替える。変わらなければ false
  workTime(iso: string): string; // 「11/15 18:40」
  runtimeReport(): RuntimeReport; // 実行体ごとの接続状況と利用料（秘書にだけ渡す道具 runtime_status の材料）
  changed(): void; // 一覧が変わったかもしれない
  log(s: string): void;
}

export type PermissionRequest = { tool: string; description?: string; extra?: Record<string, unknown>; signal: AbortSignal } & (
  | { kind: "command"; command: string; cwd?: string }
  | { kind: "fileChange"; path: string; before?: string; after: string }
  | { kind: "tool"; input: Record<string, unknown> }
);
export type PermissionAnswer = { decision: "allow" | "deny"; message?: string };
export type PermissionCard = { id: string; agent: string; title: string; text: string; tool: string; description?: string; extra?: Record<string, unknown> };

// ---------------- 通知・出来事 ----------------

export interface Notifier {
  // when を渡したものは、それまでに呼んだ通知が送り終わってから、when を確かめて送る（false なら送らず note に「取り下げ」）。待っている間に業務中・業務外が戻された知らせを捨てるため。when なしは待たずに送る
  notify(n: { title: string; body: string; tag: string; urgency: "normal" | "high"; target: { kind: "agent"; name: string } | { kind: "chat"; id: string } | { kind: "todo"; id?: string } }, when?: () => boolean): Promise<{ sent: number; failed: number; note?: string }>;
}
export type CoreEvent =
  | { t: "item"; agent: string; item: Item; index?: number } // 送信中の仮の行（pending）は index なし
  | { t: "queued"; agent: string; texts: string[] } // 送信中の仮の行は queued で送る
  | { t: "reset"; agent: string }
  | { t: "card"; card: PermissionCard }
  | { t: "resolved"; id: string }
  | { t: "toast"; text: string }
  | { t: "desk"; todo: boolean; chat?: string }
  | { t: "changed" };

// ---------------- 机の保存 ----------------

// version 2＝チャットの形（k113）。version がない・2 でないものは、前の形（lane）で、起動のとき移す
export type TodoFile = { version?: number; seq?: number; workSeq?: number; next?: { text: string; at: string }; items?: unknown[]; works?: Work[]; nodes?: unknown[] };
// 前の版から移すときに済んでいた TODO・作業（done-v3.json）
export type DoneRecords = { items: Todo[]; works: Work[] };
// chat.jsonl の 1 行（追記だけ）。msg＝メッセージ、tag＝付け先の全件（差分ではない）
export type ChatLine = ({ k: "msg" } & Message) | { k: "tag"; ts: string; msg: string; todos: string[]; by: By };
export interface DeskStore {
  readonly notes: string[]; // 読み込みで退けたものの知らせ（立て直しの 4 段目で秘書に送る）
  readonly unread: string[]; // 読むこと自体ができなかったファイルの名前（OneDrive などの未ダウンロードの可能性。この間、机は読み取り専用で起きる）。読み直して読めたら空になる
  forgetUnread(): void; // 読み直す前に、読めなかった記録（unread と、notes の「読めなかった」）を捨てる
  loadTodos(): TodoFile | null; // 壊れていれば退けて null。読めない（未ダウンロード）ときは unread に載せて null
  saveTodos(f: TodoFile): void;
  appendChange(c: Change): void; // 最後が改行でなければ、先に改行を補う（途中で切れた行のあとでも、次の行を失わない）
  appendChat(line: ChatLine): void; // 同じ
  loadChat(): { lines: ChatLine[]; broken: string[] }; // 読めない行は飛ばして、その行の文字列を返す（読める m の番号があれば、Desk が番号を戻すのに使う）。ファイルを読めないときは unread に載せて空

  loadChanges(todo?: string): Change[]; // ファイル全体（todo を渡すと、その TODO の分だけ）
  loadChatRead(aside?: boolean): string | null; // aside=false（読み取り専用）なら、壊れていても退けずそのまま置く。チャットの既読の位置（そこまで読んだメッセージの ID。"" は 1 通も読んでいない）。無い・壊れていれば null（壊れたものは退ける）。ファイルを読めないときも null（退けない）
  saveChatRead(id: string): void;
  loadTickets(aside?: boolean): Ticket[]; // 過去のチケット（読むだけ）。壊れたものは退ける（aside=false ならそのまま置く）。フォルダがなければ空。読めないファイルは unread に載せて飛ばす（退けない）
  saveDone(done: DoneRecords): void;
  loadDone(): DoneRecords; // 無い・読めなければ空
  backup(tag: string): string | null; // todo.json の控えを作る。控えの名前を返す（無ければ null）
}
export type { Todo };

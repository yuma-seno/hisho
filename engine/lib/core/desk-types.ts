// 秘書の机の型と、値の検査（純粋なもの）。机の規則は desk.ts、読み込みの直しは desk-migrate.ts、見せ方は desk-view.ts
// TODO の区分は turn の 2 つ：無印（turn を持たない）と waiting（外の人の返事・結果待ちで、秘書が付ける）。ボールの所在は、付いたチャットの書き込みから印（mark）で出す
// 前の版の区分（you・working）と段（lane：user・sec・now・soon・wait）は、移す前の形を読むところ（desk-migrate.ts・変化の記録の読み替え）だけに残る
import type { Answer } from "./node-types.ts";

export type By = "user" | "secretary";
export const DESK_VERSION = 4; // todo.json の形の番号（今のコードが読み書きできる最大）。desk.ts と、置き場（desk-store.ts）が同じ番号で読み分ける
// 前の版の段・区分の名前。変化の記録は書き換えないので、前の名前のまま出す
export const OLD_LANE_LABEL: Record<string, string> = { now: "今すぐ（前の段）", soon: "近いうちに（前の段）" };
export const OLD_TURN_LABEL: Record<string, string> = { you: "あなたの番（前の区分）", working: "秘書が対応中（前の区分）" };
// 画面・読み取りに出すかの判断（保存では消さない）：済んだ日時が cut（ms）より新しいか。済んでいない・日時が読めないものは、出す側に残す（読めない値で隠れないように）
export const keepDone = (doneAt: string | undefined, cut: number) => !doneAt || !(Date.parse(doneAt) <= cut);
// 優先度：0〜100 の整数（大きいほど先）。無くてもよい。読み込んだ値がおかしければ、並べるときは無いものと同じに扱う
export const isPriority = (p: unknown): p is number => Number.isInteger(p) && (p as number) >= 0 && (p as number) <= 100;

// PJ（案件）の札：自由文の短い文字列（例「経費精算」「採用」）。中央の登録簿は作らず、値でそのまままとめる（表記は書く人がそろえる）。
// 見出しに出るので短く保つ。空（空白だけも）は「PJ なし」。読み込んだ値がおかしければ、まとめでは「PJ なし」に寄せ、札で「おかしい」と出す
export const PJ_MAX = 20;
export const isPj = (v: unknown): v is string => typeof v === "string" && v.trim() !== "" && v.trim().length <= PJ_MAX;

// 重さ（軽・中・重）。付けるのは秘書だけで、優先度とは別の欄（並びは変えない）。どれから手を付けるかを一覧で決めるための目印。
// 付けない TODO もある（前の版の TODO と、秘書が付けなかったもの）。画面の札は 1 字だけ
export type Weight = "light" | "mid" | "heavy";
export const WEIGHTS: Weight[] = ["light", "mid", "heavy"];
export const WEIGHT_LABEL: Record<Weight, string> = { light: "軽", mid: "中", heavy: "重" };
export const isWeight = (w: unknown): w is Weight => WEIGHTS.includes(w as Weight);

// 期限は日付（YYYY-MM-DD）だけを持つ。曜日は持たず、画面が付ける（public/js/util.js の dueText。読めるかの判断は snapshot が badDue で渡す）。時刻や補足は本文に書く
const pad2 = (n: number) => String(n).padStart(2, "0");
export const ymd = (y: number, m: number, d: number) => {
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? `${y}-${pad2(m)}-${pad2(d)}` : undefined;
};
export const isDue = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && ymd(+s.slice(0, 4), +s.slice(5, 7), +s.slice(8, 10)) === s;

// 区分（turn）：無印と waiting の 2 つ。無印は turn を持たない（ボールの所在は、付いたチャットの書き込みから出る）。
// waiting は外の人（顧客・チームの人など）の返事・結果待ちで、秘書が付ける
export type Turn = "waiting";
export const TURNS: Turn[] = ["waiting"];
export const TURN_ORDER: (Turn | undefined)[] = [undefined, "waiting"]; // 一覧の並び（無印が先。undefined は turn を持たないもの）
export const TURN_LABEL: Record<Turn, string> = { waiting: "待ち" };
export const NO_TURN_LABEL = "無印"; // turn を持たない TODO の呼び名（値ではない）
// 区分の名前。無印は「無印」、前の版の区分・段の名前は、そのまま（記録を読むところだけ）
export const turnLabel = (t?: string) => (!t ? NO_TURN_LABEL : TURN_LABEL[t as Turn] ?? OLD_TURN_LABEL[t] ?? OLD_LANE_LABEL[t] ?? `区分がおかしい（${t}）`);

// 印（mark）：無印の TODO に出す、ボールの所在。TODO に付いたチャットの書き込みだけで決まる（既読は見ない。開いただけでは変わらない）
//   new＝ユーザーの書き込みがまだない（新規）／answered＝ユーザーが書いたあとに秘書が書いた（返信あり）／owed＝最後がユーザーの書き込み（実施中）
export type Mark = "new" | "answered" | "owed";
export const MARK_LABEL: Record<Mark, string> = { new: "新規", answered: "返信あり", owed: "実施中" };
export const markOf = (ms: { by: By }[]): Mark => (ms.some((m) => m.by === "user") ? (ms.at(-1)?.by === "user" ? "owed" : "answered") : "new");

// quote（元の言葉）・link（元の場所）：ユーザーの依頼の元の文と、その場所。要約・言い換えを重ねるうちに依頼の中身が消えるのを防ぐ。型では任意（古い 94 件にない）。todo_add では今どおり必須
export type Todo = {
  id: string; // "t218"…（seq は今の続き。番号は重ならない）
  turn?: Turn; // 無印は無い。waiting だけが値を持つ
  title: string;
  priority?: number; // 0〜100。byPriority は今のまま
  weight?: Weight; // 軽・中・重（秘書が付ける。無くてもよい。並びには使わない）
  due?: string;
  pj?: string; // PJ（案件）の札（例「経費精算」）。短い自由文。付けるのは秘書だけ（画面からは直せない）
  body?: string; // 説明（写し。秘書が `todos/<ID>.html` に書いた中身を、道具を呼んだ時点で写したもの）。現状メモは書かない（作業 s の memo に書く）
  bodyFile?: string; // 写しの元のファイル（ワークスペースからの相対。`todos/t12.html`）。点検が写しと元を突き合わせるのに使う
  ticket?: number; // 昔の欄。読むだけ。新しくは付けない
  quote?: string;
  link?: string;
  createdAt: string;
  updatedAt: string;
  doneAt?: string;
  doneBy?: By;
};

// チャットのメッセージ（chat.jsonl の { k:"msg", ... }）
export type Message = {
  id: string; // "m1"…
  ts: string;
  by: By;
  text: string;
  todos: string[]; // 付け先のノードの ID（多対多。付けるのは秘書だけ）
  urgent?: boolean;
  nonce?: string; // ユーザーの送信の重複よけ
  quoteTodo?: string; // TODO の詳細の欄から送ったユーザーのメッセージの、送り元の TODO の ID。付け先（todos）とは別の欄で、chat_tag では変わらない（画面の吹き出しの上の枠が、これだけで出る）。秘書の道具では付けられない。前の版のメッセージにはない
  replyTo?: string; // ユーザーが引用した、元のメッセージ（秘書・ユーザーどちらも）の ID（m111）。答えがどの問いへのものかを示す（前の版の quote は別の意味で、読んでも使わない）
  answer?: Answer & { values?: Record<string, unknown> }; // ユーザーの回答（どのノードの、どの版の問いへ）
  suggestions?: string[]; // 秘書のメッセージに付く返信の案（0〜3 件。空なら欄ごと無い）。画面が本文の下にボタンで出し、押されるとその文をこのメッセージの引用として送る
};

// 作業（秘書がやること。TODO とは別の入れ物）。1 つの TODO に作業が 0〜複数付く
export type Work = {
  id: string; // "s1"…
  title: string;
  memo?: string; // 現状メモ（上書き）
  memoAt?: string;
  todo?: string; // ひも付く TODO（0〜1 件）
  priority?: number; // 0〜100 の整数（大きいほど先。TODO と同じ。byWorkPriority）。無くてもよい
  due?: string;
  createdAt: string;
  updatedAt: string;
  doneAt?: string;
  oldTodo?: string; // 移す前の t ID（"t190"）
};

// 変わった欄（前と後）。足したときは後だけ、消したときは前だけ。履歴で「何がどう変わったか」を見せるのに使う。
// 記録と画面に出すのは DIFF_FIELDS の欄だけ（前の版の記録には、ほかの欄の diff もある）
export const DIFF_FIELDS = ["title", "priority", "weight", "due"] as const;
export type Field = (typeof DIFF_FIELDS)[number];
export type Diff = { field: Field; before?: string; after?: string };
// 変化の記録。新しい記録は turn・from（前の区分）を持つ（無印のときは turn を持たない）。前の版の記録（lane・from が前の段）も残る（changes.jsonl は書き換えない。node_read は理由の文だけを読む）
export type Change = {
  id: string; ts: string; by: By; action: "add" | "update" | "done" | "drop" | "reopen" | "remove"; todo: string; title: string;
  turn?: Turn;
  from?: Turn;
  lane?: string; // 前の版の段（user・sec・now・soon・wait）。旧記録にだけある（新しい記録には付けない）
  summary: string; detail: string; diff?: Diff[]; audience?: Audience;
  mirror?: string; // 元のユーザー発言の m ID（付いた記録は、変化の一覧で隠す）
};
// 誰向けの変化か。秘書がやること（sec）の中だけで起きた変化（前後どちらも sec）は、秘書の作業の控え（agent）で、ユーザーの番に関わらない：
// 変化の一覧には出さない。sec と別の段の行き来は human。
// 記録には書いた時に付ける。前の版の記録（欄がない）は、読み出すときに同じ決まりで分ける（changes.jsonl は書き換えない）
export type Audience = "human" | "agent";
// 新しい記録は audience をいつも書く。ここで読み替えるのは、欄のない前の版の記録だけ
export const audienceOf = (c: { lane?: string; from?: string; audience?: Audience }): Audience => c.audience ?? (c.lane === "sec" && (c.from ?? c.lane) === "sec" ? "agent" : "human");
export type Post = { id: string; ts: string; by: By; text: string };
export type Ticket = { id: number; title: string; openedBy: By; createdAt: string; updatedAt: string; status: "open" | "closed"; closedAt?: string; closedBy?: By; todo?: string; posts: Post[]; events?: TicketEvent[] };
// 閉じた・開き直したの出来事。書き込み（posts）とは分ける（最後の書き込みは posts だけを見るので、出来事で狂わない）。前のデータには無い
export type TicketEvent = { ts: string; by: By; kind: "close" | "reopen" };

// 並べ方（todo_list と画面（snapshot が並べて渡す）で同じ）：優先度の高い順（無いものは後ろ）→ 期限の近い順（無いものは後ろ）→ 更新の新しい順
export const byPriority = (a: Todo, b: Todo) => {
  const [p, q] = [a, b].map((t) => (isPriority(t.priority) ? t.priority : -1));
  if (p !== q) return q - p;
  const [x, y] = [a, b].map((t) => (isDue(t.due) ? t.due : "~"));
  return x !== y ? (x < y ? -1 : 1) : String(b.updatedAt ?? "").localeCompare(String(a.updatedAt ?? ""));
};

// 作業 s の並べ方：優先度の高い順（無いもの・おかしい値は後ろ）。同じなら今の並びのまま（足した順。sort は安定なので、比べるのは優先度だけ）
export const byWorkPriority = (a: { priority?: unknown }, b: { priority?: unknown }) => {
  const [p, q] = [a, b].map((w) => (isPriority(w.priority) ? w.priority : -1));
  return q - p;
};

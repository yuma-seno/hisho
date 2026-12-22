// 見直しの前に動かす点検。開いている TODO・作業・直近のチャットを、放置・付け忘れの疑いで並べる（読むだけ。書き換えない）。
// 使い方：hisho audit [机のフォルダ（試すとき。既定はワークスペースの agents/secretary/desk。場所は lib/core/desk-place.ts がサーバーと同じく決める）]
// 出すのは「疑い」だけ。直すか残すかは、元の状態を道具で確かめて秘書が決める。
// 先頭に次の一手とその時刻を出す。最後に印ごとの数を出し、「実施中」（ユーザーが最後に書いた＝返事が要る TODO）を優先度の高い順で並べる。多いかどうかは秘書が決める（閾値は置かない）
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { byPriority as byPriorityOf, isPriority, MARK_LABEL, markOf, turnLabel, type Mark } from "../../lib/core/desk-types.ts";
import { descFlags, priorityFlag, waitingFlag, workFlags } from "./audit-rules.ts";
import { migrateToChat, migrateTurns } from "../../lib/core/desk-migrate.ts";
import { resolveWorkspace } from "../../lib/boot/home.ts";
import { deskDirOf } from "../../lib/core/desk-place.ts";

// 引数：hisho audit … と bun audit.ts … の両方から動かせる。--workspace の値は机ではない
const argv = Bun.argv.slice(2);
const rest = (argv[0] === "audit" ? argv.slice(1) : argv).filter((a, i, all) => !a.startsWith("--") && all[i - 1] !== "--workspace");
const ws = resolveWorkspace(argv);
if (!rest[0] && !ws) {
  console.error("ワークスペースの場所が決まっていない（--workspace・HISHO_WORKSPACE・hisho init が覚えた場所のどれか）");
  process.exit(1);
}
const desk = rest[0] ?? deskDirOf(ws!);
const now = Date.now();
const hours = (iso: string) => Math.round((now - Date.parse(iso)) / 3600000);
const today = new Date(now + 9 * 3600000).toISOString().slice(0, 10); // JST
const tomorrow = new Date(now + 33 * 3600000).toISOString().slice(0, 10);
const STALE_HOURS = 48; // 無印の TODO が動かない時間の目安（2 日）
const RECENT_HOURS = 24; // 付け先のないユーザーのメッセージを見る範囲（直近 1 日）

type Todo = { id: string; turn?: string; title: string; priority?: unknown; due?: string; doneAt?: string; updatedAt: string; body?: unknown; bodyFile?: unknown };
type Work = { id: string; title: string; todo?: string; priority?: unknown; doneAt?: string };
type Msg = { id: string; ts: string; by: string; todos: string[] };

// 前の版の机を読んでも同じに見えるよう、サーバーと同じ移しを通す（lib/core/desk-migrate.ts。ファイルは書き換えない）
const todoFile = JSON.parse(readFileSync(join(desk, "todo.json"), "utf8"));
// version 2・3 は今の形（2 は区分を直してから見る）。version なしは前の形（lane）なので、サーバーと同じ移しを通す
const moved = todoFile.version === 2 || todoFile.version === 3 ? { todos: (todoFile.items ?? []) as Todo[], works: (todoFile.works ?? []) as Work[] } : migrateToChat(todoFile, new Date(now).toISOString());
migrateTurns(moved.todos); // 前の区分（あなたの番・秘書が対応中）は無印に
const todos = (moved.todos as Todo[]).filter((t) => !t.doneAt);
const works = (moved.works as Work[]).filter((w) => !w.doneAt);
// 並べ方・優先度の読み方はサーバーの規則（lib/core/desk-types.ts）をそのまま使う（ここに式を持たない）
const byPriority = (a: Todo, b: Todo) => byPriorityOf(a as never, b as never);

// チャット：付け先は tag の行を当てた最新の状態。読めない行は飛ばす
const msgs = new Map<string, Msg>();
const chatFile = join(desk, "chat.jsonl");
if (existsSync(chatFile))
  for (const l of readFileSync(chatFile, "utf8").split("\n")) {
    try {
      const x = JSON.parse(l);
      if (x.k === "msg" && typeof x.id === "string") msgs.set(x.id, { id: x.id, ts: x.ts, by: x.by, todos: Array.isArray(x.todos) ? x.todos : [] });
      else if (x.k === "tag" && msgs.has(x.msg) && Array.isArray(x.todos)) msgs.get(x.msg)!.todos = x.todos;
    } catch {}
  }

// その TODO に付いたメッセージ（古い順）と、印（書き込みだけから決まる）
const tagged = (id: string) => [...msgs.values()].filter((m) => m.todos.includes(id)).sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts) || a.id.localeCompare(b.id));
const markOfTodo = (id: string): Mark => markOf(tagged(id));
const stateOf = (t: Todo) => (t.turn ? turnLabel(t.turn) : `無印・印：${MARK_LABEL[markOfTodo(t.id)]}`);

// 説明の元のファイル（todos/<ID>.html。ワークスペースからの相対）を読む。読めない・無いときは null。
// ワークスペースが決まっていない（机のフォルダを引数で渡した）ときは、確かめない
const bodySrc = (file: string) => {
  if (!ws) return null;
  try {
    return readFileSync(join(ws, file), "utf8");
  } catch {
    return null;
  }
};

const out: string[] = [];

for (const t of todos) {
  const flags: string[] = [];
  if (t.due && t.due < today) flags.push(`期限 ${t.due} が過ぎている（済んだか・要るかを元で確かめる。要らなければ理由を付けて閉じる）`);
  const pf = priorityFlag(t.priority);
  if (pf) flags.push(pf);
  if (!t.turn && hours(t.updatedAt) >= STALE_HOURS) flags.push(`無印のまま ${hours(t.updatedAt)} 時間動いていない（外の人の待ちなら「待ち」を付ける。もう要らなければ理由を付けて閉じる。印は ${MARK_LABEL[markOfTodo(t.id)]}）`);
  if (t.turn === "waiting" && !works.some((w) => w.todo === t.id)) flags.push("「待ち」なのに、その待ちを追う作業（s）が 1 件も付いていない（作業を付けるか、待ちを外す）");
  const wait = waitingFlag(t.turn, markOfTodo(t.id));
  if (wait) flags.push(wait);
  // 説明は写し（body）だけが画面に出る。元のファイル（bodyFile）とのずれを疑う
  const bf = typeof t.bodyFile === "string" ? t.bodyFile : "";
  for (const f of descFlags(t.body, bf && ws ? { file: bf, text: bodySrc(bf) } : null)) flags.push(f);
  if (flags.length) out.push(`${t.id}（${stateOf(t)}）${t.title}\n  ${flags.join("\n  ")}`);
}

for (const w of works) {
  const flags = workFlags(w);
  if (flags.length) out.push(`${w.id}（作業）${w.title}\n  ${flags.join("\n  ")}`);
}

const untagged = [...msgs.values()].filter((m) => m.by === "user" && !m.todos.length && Date.parse(m.ts) > now - RECENT_HOURS * 3600000);
if (untagged.length) out.push(`付け先のないユーザーのメッセージ（直近 ${RECENT_HOURS} 時間）\n  ${untagged.map((m) => m.id).join("・")}（その話の TODO（t）があれば chat_tag で付ける。作業 s は付けられない。中身に触れていない TODO には付けない。その場で済む問答なら付けなくてよい）`);

// 次の一手（秘書が todo_next で書く 1 行）と書いた時刻。古いままになっていないかを見る（時刻の形はサーバーの lib/core/desk-view.ts の fmt と同じ）
const fmt = (iso: string) => new Date(iso).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
const nextText = typeof todoFile.next?.text === "string" ? todoFile.next.text.trim() : "";
const nextLine = nextText ? `次の一手：${nextText}${Date.parse(todoFile.next.at) ? `（${fmt(todoFile.next.at)} に書いた）` : ""}` : "次の一手：（空）";
console.log(`点検（${today}）：疑いは ${out.length} 件\n${nextLine}\n`);
console.log(out.join("\n\n"));
// 印ごと：実施中（ユーザーが最後に書いた＝返事が要る）を、返事が要る順に。ほかは数だけ出す（TODO の画面と todo_list で見る）
const ofMark = (m: Mark) => todos.filter((t) => !t.turn && markOfTodo(t.id) === m).sort(byPriority);
const owed = ofMark("owed");
const line = (t: Todo) => `  - ${t.id} ${t.title}（${[isPriority(t.priority) ? `優先度 ${t.priority}` : "優先度なし", t.due ? `期限 ${t.due}${t.due <= tomorrow ? "（今日・明日か、過ぎた）" : ""}` : ""].filter(Boolean).join("・")}）`;
console.log(`\n## 印：実施中（ユーザーが最後に書いた。返事が要る）${owed.length} 件`);
console.log([`実施中（優先度の高い順。${owed.length}）`, ...owed.map(line)].join("\n"));
const counts = `返信あり（秘書が最後に書いた）${ofMark("answered").length} 件・新規（まだチャットがない）${ofMark("new").length} 件・待ち ${todos.filter((t) => t.turn === "waiting").length} 件`;
console.log(`\n印の数：${counts}。返信ありと新規は、TODO の画面と todo_list で見る（待ちの TODO には印を出さない）。`);
console.log(`\n未完了の TODO ${todos.length} 件・開いている作業 ${works.length} 件。疑いが出なかったものも、ここの一覧と突き合わせて 1 件ずつ答える。`);

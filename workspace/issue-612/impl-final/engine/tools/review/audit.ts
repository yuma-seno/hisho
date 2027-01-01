// 見直しの前に動かす点検。仕事の図の開いているノードと直近のチャットを、放置・付け忘れの疑いで優先度の高い順に並べる（読むだけ。書き換えない）。
// 使い方：hisho audit [机のフォルダ（試すとき。既定はワークスペースの agents/secretary/desk。場所は lib/core/desk-place.ts がサーバーと同じく決める）]
// 出すのは「疑い」だけ。直すか残すかは、元の状態を道具で確かめて秘書が決める
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { checkNodes, model } from "../../public/js/flow-logic.js";
import { byWorkPriority, DESK_VERSION, markOf, type Message } from "../../lib/core/desk-types.ts";
import { nodesFromOld, readNodes, UNSORTED } from "../../lib/core/desk-migrate.ts";
import type { Node } from "../../lib/core/node-types.ts";
import { classify } from "../../lib/core/form.ts";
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
const STALE_HOURS = 48; // 始められる AI の作業が動かない時間の目安（2 日）
const RECENT_HOURS = 24; // 付け先のないユーザーのメッセージを見る範囲（直近 1 日）

const todoFile = JSON.parse(readFileSync(join(desk, "todo.json"), "utf8"));
const form = classify(todoFile.version, DESK_VERSION);
if (form === "newer") {
  console.error(`todo.json が知らない版（version ${JSON.stringify(todoFile.version)}）。この版の点検は version ${DESK_VERSION} までしか読めないので、変換せずに止まる`);
  process.exit(1);
}
// 前の版の机は、サーバーと同じ移しを通して読む（ファイルは書き換えない）
const { nodes } = form === "migrate" ? nodesFromOld(todoFile, new Date(now).toISOString()) : readNodes(Array.isArray(todoFile.nodes) ? todoFile.nodes : []);

// チャット：付け先は tag の行を当てた最新の状態。読めない行は飛ばす
const msgs = new Map<string, Message>();
const chatFile = join(desk, "chat.jsonl");
if (existsSync(chatFile))
  for (const l of readFileSync(chatFile, "utf8").split("\n")) {
    try {
      const { k, ...x } = JSON.parse(l);
      if (k === "msg" && typeof x.id === "string") msgs.set(x.id, { ...(x as Message), todos: Array.isArray(x.todos) ? x.todos : [] });
      else if (k === "tag" && msgs.has(x.msg) && Array.isArray(x.todos)) msgs.get(x.msg)!.todos = x.todos;
    } catch {}
  }
const all = [...msgs.values()];

const M = model(nodes, all.flatMap((m) => (m.by === "user" && m.answer ? [m.answer] : [])));
const open = nodes.filter((x) => !M.leavesOf(x).every((l: Node) => l.doneAt)).sort(byWorkPriority);
const out: string[] = [];
for (const x of open) {
  const leaf = !nodes.some((n) => n.in === x.id);
  const state = M.state(x);
  const flags: string[] = [];
  if (leaf) {
    if (state === "answered") flags.push("回答が届いているのに閉じていない（回答を反映して done にするか、reask で聞き直す）");
    if (state === "preparing") flags.push("問いの準備中のまま（カードを書いて node_edit の cardPath で渡す）");
    if (state === "ai" && hours(x.updatedAt) >= STALE_HOURS) flags.push(`始められる AI の作業が ${hours(x.updatedAt)} 時間動いていない（始める・頼む。もう要らなければ理由を付けて drop する）`);
    if (x.kind === "wait" && !x.who?.trim()) flags.push("誰を待っているかがない（who に相手・担当の名前を書く）");
    if (state === "wait" && !x.due) flags.push("待ちを追いかけていない（次に確かめる日を due に付ける）");
    if (x.due && x.due < today) flags.push(`期限 ${x.due} が過ぎている（済んだか・要るかを元で確かめる）`);
    if (M.rootOf(x).title === UNSORTED) flags.push(`「${UNSORTED}」に残っている（まとまりに移す）`);
  }
  if (markOf(all.filter((m) => m.todos.includes(x.id))) === "owed") flags.push("ユーザーの書き込みに返していない");
  if (flags.length) out.push(`${x.id}${x.priority === undefined ? "" : `（優先度 ${x.priority}）`}${x.title}\n  ${flags.join("\n  ")}`);
}
// 箱の中が多すぎる（計算の側の注意をそのまま出す）
out.push(...checkNodes(nodes).warnings);

const untagged = all.filter((m) => m.by === "user" && !m.todos.length && Date.parse(m.ts) > now - RECENT_HOURS * 3600000);
if (untagged.length) out.push(`付け先のないユーザーのメッセージ（直近 ${RECENT_HOURS} 時間）\n  ${untagged.map((m) => m.id).join("・")}（その話のノードがあれば chat_tag で付ける。中身に触れていないノードには付けない。その場で済む問答なら付けなくてよい）`);

console.log(`点検（${today}）：疑いは ${out.length} 件\n`);
console.log(out.join("\n\n"));
console.log(`\n開いているノード ${open.length} 件。疑いが出なかったものも、node_list の一覧と突き合わせて確かめる。`);

// 画面全体で使う状態（サーバーから届くもの）と、エージェントの状態の見せ方
import { on, send } from "./conn.js";
import { isStale, plain, setBadDue } from "./util.js";
import { checkVersion, keepVer, tabStore } from "./version.js";

export const S = {
  connected: false,
  agents: [], // 秘書とエージェント（会話の状態つき）
  desk: null, // 秘書の机 { todos, next, changes, works, todoChat }
  usage: null, // 動いている会話の実行体が提供する利用枠（window の形は実行体ごと。持たない実行体もある）
  runtimes: [], // 登録された実行体と、Claude Code と同等でない軸の理由（設定の画面。サーバーが作った札を並べるだけ）
  pushKey: "",
  pushDevices: 0,
  saveError: "",
  ver: "", // 動いているエンジンの版（設定の画面。つながりが切れても消さない）
  work: null, // 業務中・業務外 { on, since }（見出しの札）
  pause: null, // 全エージェント停止中 { on, since }（見出しの札・設定の画面）
  autoApprove: true, // 実行体の操作確認をすべて自動で許可するか（設定の画面）
  cards: new Map(), // 許可のカード（ID → 中身）
  retired: [], // しまったエージェント（agents/_retired/。画面で読むだけ）。しまった新しい順
  labels: {}, // エージェント名 → 画面の名前（しまわれたあとも使う）
  jumpTo: null, // 検索から開くときの、会話の中の位置 { agent, id }
};

export const agentOf = (name) => S.agents.find((a) => a.name === name);
// しまったエージェント（同じ名前のエージェントがいれば、サーバーは出さない）
export const retiredOf = (name) => S.retired.find((a) => a.name === name);
// しまった日（11/11。今年でなければ 2025/11/11）
export function retiredDay(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return `${d.getFullYear() === new Date().getFullYear() ? "" : d.getFullYear() + "/"}${d.getMonth() + 1}/${d.getDate()}`;
}
// 一覧の並び：秘書を上に固定し、ほかは最後に会話が動いた順（新しいものが上）。エージェントの画面と、PC の左の列で使う
const PINNED = ["secretary"];
export function agentsInOrder(list = S.agents) {
  const pinned = PINNED.map((n) => list.find((a) => a.name === n)).filter(Boolean);
  const rest = list.filter((a) => !PINNED.includes(a.name)).sort((a, b) => String(b.lastTs ?? "").localeCompare(String(a.lastTs ?? "")));
  return [...pinned, ...rest];
}
export const isPinned = (a) => PINNED.includes(a.name);
// 「古いもの」に畳むエージェント：48 時間会話が動いていないもの（上に固定したもの・あなたの返事を待っているもの・いま動いているものは除く）
export const isOldAgent = (a) => !isPinned(a) && !["wait", "busy"].includes(dotOf(a)) && isStale(a.lastTs);
export const labelOf = (name) => agentOf(name)?.label ?? S.labels[name] ?? name;
export const cardsFor = (name) => [...S.cards.values()].filter((c) => c.agent === name);

// 変わったら知らせる（what：conn・sessions・desk・cards）
const listeners = new Set();
export const onState = (fn) => listeners.add(fn);
const changed = (what) => listeners.forEach((fn) => fn(what));
export const emitState = changed; // 画面の外（refs.js）が、状態の変化を知らせる

on("@open", () => {
  S.connected = true;
  S.cards.clear(); // つないだときに、今あるカードが届き直す
  send({ type: "desk" });
  changed("conn");
});
on("@close", () => {
  S.connected = false;
  changed("conn");
});
on("sessions", (m) => {
  checkVersion(m.ver, tabStore, () => location.reload());
  S.ver = keepVer(S.ver, m.ver);
  S.agents = m.agents ?? [];
  S.retired = m.retired ?? [];
  S.runtimes = m.runtimes ?? [];
  for (const a of [...S.retired, ...S.agents]) S.labels[a.name] = a.label;
  S.usage = m.usage ?? null;
  S.pushKey = m.push?.key ?? "";
  S.pushDevices = m.push?.devices ?? 0;
  S.saveError = m.saveError ?? "";
  S.work = m.work ?? null;
  S.pause = m.pause ?? null;
  S.autoApprove = m.autoApprove !== false;
  changed({ sessions: true });
});
on("desk", (m) => {
  S.desk = m;
  setBadDue(m.badDue);
  changed("desk");
});
on("card", (m) => {
  S.cards.set(m.id, m);
  changed("cards");
});
on("resolved", (m) => {
  S.cards.delete(m.id);
  changed("cards");
});

// ---------------- エージェントの状態の見せ方 ----------------

export const ACTIVITY = { busy: "作業中", bg: "裏で処理中", idle: "手すき", waiting: "あなたの返事待ち", starting: "起動中", queued: "メモリ不足で順番待ち", closed: "休止中" };
export const activityOf = (a) => (a.pending ? "waiting" : a.activity);
// 状態の点：返事待ち・定義の誤り → 赤、作業中 → 黄、動いている → 緑、ほか → 灰
export function dotOf(a) {
  if (a.pending || a.defError || a.activity === "queued") return "wait";
  if (["busy", "starting"].includes(a.activity)) return "busy";
  if (a.activity === "bg" || a.activity === "idle") return "idle";
  return "off";
}
export function previewOf(a) {
  if (a.pending) return "あなたの返事を待っています";
  if (a.defError) return "定義を読めません（前の定義のまま）";
  if (a.activity === "busy" || a.activity === "starting") return "作業中…";
  if (a.activity === "queued") return "メモリ不足で順番待ち";
  const l = a.last;
  if (!l) return a.purpose || "";
  if (l.kind === "user") return `あなた: ${plain(l.text)}`;
  if (l.kind === "peer-in") return `← ${l.from}: ${plain(l.text)}`;
  if (l.kind === "peer-out") return `→ ${l.to}: ${plain(l.text)}`;
  return plain(l.text);
}
// モデルの名前の短い形・努力の度合いの名前・実行体はサーバー（実行体）が付ける（modelLabel・effortLabel・runtime）。ここは並べるだけ。
// 実モデルでない（要求した値のエコーバック）ときは、モデルの後ろにサーバーが付けた札（「（指定）」）が付く
export function modelText(a) {
  const model = [a?.modelLabel, a?.caps?.marks?.model].filter(Boolean).join("");
  return [a?.runtime, model, a?.effortLabel].filter(Boolean).join(" · ");
}
// 会話の見出しに並べる札（状態・モデル・実行体の札・PJ・目的）。実行体の札（子の発言・許可）もサーバーが作る（画面は軸の意味を読まない）
export function headSub(a, act) {
  const marks = a?.caps?.marks ?? {};
  return [act, modelText(a), marks.subagents, marks.permission, a?.pj ? `PJ：${a.pj}` : "", a?.purpose].filter(Boolean).join(" · ");
}


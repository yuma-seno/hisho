// 画面に見せるもの（読み取り側）：エージェントの一覧・履歴の窓・日ごとの索引・検索（web.ts の分割）
import { agents, labelOf, registeredRuntimes } from "../app/agents.ts";
import { autoApprove } from "../app/config.ts";
import { activityOf } from "../app/status.ts";
import { desk } from "../app/desk-instance.ts";
import { pause } from "../app/pause.ts";
import { rec, saveError } from "../app/record.ts";
import { cardsOf, driverOf, pending, sessionFor, sessions, usage } from "../app/session.ts";
import { work } from "../app/work.ts";
import type { RuntimeDriver } from "../core/ports.ts";
import type { Item } from "../core/item.ts";
import { capsOf, runtimesWire, usageNoteOf } from "./caps.ts";
import { effortLabelOf, modelLabelOf, taskWire } from "./model-label.ts";
import { publicKey, subCount } from "./push.ts";
import { moreReply } from "./more.ts";
import { isRetired, retired, retiredItemsOf, retiredMoreOf } from "./retired.ts";
import { hitText } from "./search-hit.ts";
import { cardWire } from "./bridge.ts";

// ---------------- 一覧 ----------------

export function snapshot() {
  return [...agents.values()].map((a) => {
    const r = rec(a.name);
    const s = sessions.get(a.name);
    const cards = s ? cardsOf(s) : 0;
    const phase = s?.phase ?? "closed";
    const model = (phase === "running" && s!.model) || a.model || "";
    const drv = driverOf(a.runtime);
    return {
      name: a.name,
      label: a.label,
      pj: a.pj,
      purpose: a.purpose,
      runtime: a.runtime, // 実行体（agent.md の runtime。書かなければ DEFAULT_RUNTIME に解決済み。画面の一覧・見出し・使用量の行に出す）
      caps: capsOf(drv), // 実行体の能力の申告と、画面がそのまま並べる短い札（画面は軸の意味を読み解かない）
      model,
      modelLabel: modelLabelOf(drv, model),
      effort: a.effort ?? "",
      effortLabel: effortLabelOf(drv, a.effort ?? ""),
      sessionId: r.lastTs ? (r.id ?? "") : "",
      phase,
      activity: activityOf({ phase, busy: !!s?.busy, bg: s?.bg ?? 0, cards }),
      pending: cards,
      lastTs: r.lastTs ?? "",
      last: r.last ?? null,
      tasks: s ? s.tasks.map((t) => taskWire(drv, t)) : [], // 待ち受け（watch_add）は会話が閉じていても残る。サブエージェントには内訳（種類・モデル・始まった時刻など）も付く
      defError: a.defError ?? "",
    };
  });
}

// 設定画面の「実行体」の欄（登録された実行体と、Claude Code と同等でない軸の理由）
function runtimesMsg() {
  const out: RuntimeDriver[] = [];
  for (const id of registeredRuntimes()) {
    const drv = driverOf(id);
    if (drv) out.push(drv);
  }
  return runtimesWire(out);
}

export const sessionsMsg = (ver: string) => ({
  type: "sessions",
  // 動いている版の名前（0.4.0、中身だけ入れ直した改修版は 0.4.0-abcd1234）。画面は、つなぎ直したとき覚えていた名前と違えば読み込み直す（public/js/version.js）。
  // 決めるのは boot（self-cmd.ts の selfVersion）で、web は boot を読まないので組み立てる側（web/http.ts）が渡す
  ver,
  agents: snapshot(),
  retired: retired(),
  runtimes: runtimesMsg(), // 実行体ごとの能力（設定の画面）
  saveError: saveError(),
  push: { key: publicKey(), devices: subCount() },
  // 使用量のダイアログは、実行体ごとの枠が空のときの文もサーバーから受け取る（#329。画面はそれをそのまま出す）
  usage: usage && { ...usage, runtimes: usage.runtimes?.map((r) => ({ ...r, note: usageNoteOf(r) })) },
  work: { on: work().on, since: work().since }, // 見出しの札。lastSeen は 1 分ごとに変わるので配らない
  pause: { ...pause() }, // 全エージェント停止中（見出しの札・設定の画面）
  autoApprove: autoApprove(), // 実行体の操作確認をすべて自動で許可するか（設定の画面。既定 true）
});
// この電文を一覧の配り役（hub.ts の onSnapshot）へ渡すのは、版を受け取る組み立て側（web/http.ts の startWeb）

// ---------------- 画面に渡す範囲 ----------------

export function listOf(agent: string) {
  if (!agents.has(agent)) return isRetired(agent) ? retiredItemsOf(agent) : undefined;
  const s = sessionFor(agent);
  s.viewedAt = Date.now();
  return s.ensureItems();
}

export function lowerBound(list: Item[], ts: string) {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid].ts < ts) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function daysOf(list: Item[]) {
  const out: { day: string; index: number; count: number }[] = [];
  for (let i = 0; i < list.length; i++) {
    const d = new Date(list[i].ts);
    const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (out.at(-1)?.day === day) out.at(-1)!.count++;
    else out.push({ day, index: i, count: 1 });
  }
  return out;
}

export function windowMsg(agent: string, start: number, end: number, focus?: number) {
  const list = listOf(agent) ?? [];
  start = Math.max(0, Math.min(start, list.length));
  end = Math.max(start, Math.min(end, list.length));
  return { type: "history", agent, start, items: list.slice(start, end), total: list.length, focus, queued: (sessions.get(agent)?.queuedUser ?? []).map((q) => q.text) };
}

// 全部のエージェントの会話から、言葉で探す。新しい順に 60 件まで（画面からの search の中身）
export function searchMsg(rawQ: string) {
  const q = rawQ.trim().toLowerCase();
  if (!q) return null;
  const hits: { agent: string; label: string; id: string; ts: string; kind: string; text: string }[] = [];
  for (const a of agents.values()) {
    if (!rec(a.name).lastTs) continue;
    for (const it of sessionFor(a.name).ensureItems()) {
      if (!["user", "assistant", "peer-in", "peer-out"].includes(it.kind)) continue;
      const text = hitText(it.text, q);
      if (text === null) continue;
      hits.push({ agent: a.name, label: a.label, id: it.id, ts: it.ts, kind: it.kind, text });
    }
  }
  hits.sort((x, y) => y.ts.localeCompare(x.ts));
  return { type: "search", q: rawQ, items: hits.slice(0, 60), more: Math.max(0, hits.length - 60) };
}

// 押された項目の全文（画面からの more の中身。読むだけ）。読めなければ missing を添えて返す
export function moreMsg(agent: string, id: string) {
  if (agents.has(agent)) sessionFor(agent).viewedAt = Date.now(); // 押した = 見ている（listOf と同じ）
  const m = agents.has(agent) ? sessionFor(agent).moreOf(id) : retiredMoreOf(agent, id);
  return { type: "more", agent, id, ...moreReply(m) };
}

// 許可の待ちのカード（画面を開いたときに、待っているものを全部送る）
export const cardMsg = (p: NonNullable<ReturnType<typeof pending.get>>) => cardWire(p.card);

// 画面から来たメッセージを、サーバーが受けるかどうか。web.ts の受け口（onClientMessage）が最初に通す。
//   1. JSON でない・一覧にない種類・項目の型が合わないものは受けない（protocol.js の表）
//   2. 相手のエージェントの会話が要るものは、通すか「もういない（gone）」と返すか。
//      相手が要る種類（protocol.js の agent）：live＝いま動いているものだけ、readable＝しまったものでもよい（読むだけ）。
import { agentNeed, checkToServer, isToServer } from "../../public/js/protocol.js";

export const isGone = (type: string, has: () => boolean, retired: () => boolean): boolean => {
  const need = agentNeed(type);
  return !!need && !has() && !(need === "readable" && retired());
};

export type Admitted = { ok: true; msg: any; key: string } | { ok: false; reply?: unknown };

// 受けるなら { ok, msg, key（相手のエージェント名）}。受けないなら { ok: false }（gone・知らない種類のときだけ reply に返す電文が入る）
export function admit(raw: string, has: (name: string) => boolean, retired: (name: string) => boolean): Admitted {
  let msg: any;
  try {
    msg = JSON.parse(raw);
  } catch {
    return { ok: false };
  }
  if (!msg || typeof msg !== "object") return { ok: false };
  // 一覧にない種類は受けない。画面が古い（サーバーだけ新しくなった・その逆）ことが多いので、読み込み直しを知らせる
  if (!isToServer(msg.type)) return { ok: false, reply: { type: "toast", text: "画面が古いので読み込み直してください" } };
  const key = typeof msg.agent === "string" ? msg.agent : "";
  // しまわれた・ないエージェントを開こうとしたら知らせる（画面は秘書へ移る）。しまったものの会話は読むだけ開ける
  if (isGone(msg.type, () => has(key), () => retired(key))) return { ok: false, reply: { type: "gone", agent: key, ...(msg.type === "send" && typeof msg.text === "string" ? { text: msg.text } : {}) } };
  if (!checkToServer(msg)) return { ok: false }; // 項目の型が合わないものは受けない
  return { ok: true, msg, key };
}

// 届けるもの 1 通の型と作り方（配達の核と、立て直しの両方が使う）
import { randomUUID } from "node:crypto";
import type { Cover, Kind } from "./agent-state.ts";

export type { Cover, Kind };

// 届けるもの（落ちたら戻して届け直す・諦めたら送り主に知らせる）。attempts は届け直した回数。
// taken は実行体が取り込んだと知らせてきたもの。covers は「続きをやる」がまとめた、届いて途中だったもの。chat はユーザーがチャットに書いたものの ID（m12）。
// onSettled は決着の知らせ（全部の出口で 1 回だけ。ターンがエラーなく終われば ok、エラー・中断・諦め・しまった・閉じた・落ちた・上限の時間切れは ng）。
// volatile は、控え（session.json の届け途中）に入れないもの（起動し直したら、持ち主が位置などから出し直す。控えからの届け直しと二重にしない）
export type Delivery = { id: string; text: string; user: boolean; from: string; kind: Kind; attempts: number; defHash?: string; taken?: boolean; covers?: Cover[]; chat?: string; failed?: "error" | "interrupted"; onSettled?: (ok: boolean) => void; volatile?: boolean; settled?: boolean };
export type DeliverOpts = { user?: boolean; from?: string; kind?: Kind; defHash?: string; id?: string; taken?: boolean; covers?: Cover[]; chat?: string; onSettled?: (ok: boolean) => void; volatile?: boolean };
export const newDelivery = (text: string, o: DeliverOpts = {}): Delivery => ({
  id: o.id ?? randomUUID(),
  text,
  user: !!o.user,
  from: o.from ?? "",
  kind: o.kind ?? (o.user ? "user" : o.from ? "peer" : "notice"),
  attempts: 0,
  defHash: o.defHash,
  taken: o.taken,
  covers: o.covers,
  chat: o.chat,
  onSettled: o.onSettled,
  volatile: o.volatile,
});
// 届いて作業の途中だったもの（諦めたら送り主に知らせる）。「続きをやる」がまとめていたものは、その中身を引き継ぐ
export const coversOf = (list: Delivery[]): Cover[] => list.flatMap((d) => (d.kind === "resume" ? (d.covers ?? []) : d.user || d.from ? [{ user: d.user, from: d.from, text: d.text }] : []));

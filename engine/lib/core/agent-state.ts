// エージェントごとの控え（session.json）の型。置き場所の実装（lib/record.ts）はこれを読む向き（核は置き場所を知らない）
import type { DefText } from "./agent-types.ts";
import { classify } from "./form.ts";

// 届けるものの種類。定義の知らせ（起こすときに比べ直す）は、控えて届け直さない
export type Kind = "user" | "peer" | "notice" | "def" | "resume";
export type Cover = { user: boolean; from: string; text: string }; // 「続きをやる」がまとめた、届いて作業の途中だったもの（諦めたら送り主に知らせる）
export type Saved = { id: string; text: string; user: boolean; from: string; kind: Kind; taken?: boolean; covers?: Cover[]; chat?: string };
export type Last = { kind: string; text: string; from?: string; to?: string };

export const SESSION_VERSION = 1; // session.json の形の番号（今のコードが読み書きできる最大。無い＝1。エンジンは書き足さない）
export type Rec = {
  version?: number; // 形の番号。今のコードより新しい（整数でないものも）控えは、新しい版が書いたもの：読んでも書き換えない（record.ts）
  id?: string; // 今の会話 ID（会話の中身は実行体がホームに書く）
  runtime?: string; // この会話を作った実行体（無ければ claude-code）。立て直し・落ちたあと・しまうときの確かめは、この実行体で行う
  lastTs?: string; // 一覧に出す、最後の発言
  last?: Last;
  defHash?: string; // この会話が知っている定義（label と本文）。違っていれば、起こすときに知らせる
  def?: DefText; // 最後に読めた定義（agent.md が壊れても、これで動かす）
  defError?: string; // 秘書に知らせた定義の誤り（同じものを繰り返し知らせない。直ったら消す）
  pending?: Saved[]; // 届け途中のもの（サーバーごと止まったら、次の起動で、会話ファイルに出ていないものを届け直す）
  busy?: boolean; // 作業の途中だった（次の起動で「続きをやる」）
  tasks?: string[]; // 裏で動かしていた処理の説明（サーバーごと止まったら、次の起動で「消えた」と本人に知らせる）
  watches?: string[]; // エンジンが持つ待ち受け（watch_add）の説明（会話が閉じても残る。サーバーごと止まったら、次の起動で「消えた」と本人に知らせる）
  pid?: number; // 動かしている実行体のプロセス（前のサーバーが残したものを、起動時に止める）
  retiredAt?: string; // しまわれた時刻（移った先の控えにだけ書く。画面の「しまったもの」に出す。戻したら外す）
};

// 新しい版が書いた控えか（version が今より大きい・整数でない）。起動の立て直し（core/recovery.ts）と、置き場所（app/record.ts）が同じ判定を使う
export const isNewer = (r: Rec) => classify(r.version, SESSION_VERSION) === "newer";

// 会話の 1 行（画面に出すもの）の型。道具（Claude Code など）の会話ファイルから読んだものも、サーバーのお知らせも、この形にそろえる
export type Tone = "info" | "ok" | "warn" | "err";
export type Item = {
  id: string;
  ts: string;
  kind: "user" | "assistant" | "tool" | "notice" | "peer-in" | "peer-out";
  text: string;
  tool?: string;
  from?: string;
  to?: string;
  pending?: boolean;
  tone?: Tone;
  ack?: string[]; // この行で届いたと分かる配送の uuid（「送信中」を外すのに使う）
  more?: string; // 押すと開く全文を取りに行く手がかり（実行体だけが読む。画面は「ある・ない」だけ見る）。全文は項目に持たない
};

export const meaningful = (it: Item) => it.kind === "user" || it.kind === "assistant" || it.kind === "peer-in" || it.kind === "peer-out";

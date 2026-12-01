// WebSocket のフレーム 1 つから、保存庫に入れる投稿を取り出す処理（見本）。ここだけが「見るサイトごとに違う所」。
// 自分のサイトに合わせるときは、このファイルをワークスペースの部品（receivers/adapters/<名前>/extract.ts）に写して書き換える（README.md）。
// 単独で読める形にしてある（核を import しない。型はここで持ち、source.ts がここから受ける）。

// 受け取ったフレーム 1 つ。url は WebSocket の宛先（クエリにトークンが付くことがあるので、保存・記録には出さない）
export type Frame = {
  url: string;
  payload: string; // 文字にしたフレームの中身（バイナリは UTF-8 として読む）
  json: unknown | null; // payload を JSON として読めたときの値（読めなければ null）
  atMs: number; // 受け取った時刻
};

// 保存庫に入れる 1 件。id（同じ id は二重に入らない）と text は必須。ほかは任意
export type Post = {
  id: string;
  text: string;
  sender?: string | null; // 送り主の ID
  senderName?: string | null; // 送り主の表示名
  atMs?: number | null; // 投稿の時刻（なければ受け取った時刻）
  place?: string | null; // 場所（部屋・チャンネルなど。なければ設定の place、それもなければページのホスト名）
  url?: string | null; // その投稿を開けるリンク（なければページの URL）
};

// フレームから投稿を取り出す。投稿でないフレームは null（読み捨てる）。投げると、そのフレームだけ飛ばして数える
export type Extract = (frame: Frame) => Post[] | null | undefined;

const str = (v: unknown): string | null => (typeof v === "string" && v ? v : typeof v === "number" && Number.isFinite(v) ? String(v) : null);
const first = (o: Record<string, unknown>, keys: string[]): string | null => {
  for (const k of keys) { const s = str(o[k]); if (s) return s; }
  return null;
};
const time = (v: unknown): number | null => {
  if (typeof v === "number" && Number.isFinite(v)) return v < 1e11 ? v * 1000 : v; // 秒かミリ秒か
  const n = typeof v === "string" ? Date.parse(v) : NaN;
  return Number.isFinite(n) ? n : null;
};

// 見本の既定：{ "id": …, "text": …, "sender": …, "name": …, "at": …, "room": …, "url": … } の形（またはその配列・{ "messages": [ … ] }）を拾う。
// 項目名は少しだけ揺れを許す（text・message・body・content など）。id がなければ中身から作る（同じ送り主の同じ本文は 1 件になる）
export const extract: Extract = (frame) => {
  const j = frame.json as any;
  const rows: unknown[] | null = Array.isArray(j) ? j : Array.isArray(j?.messages) ? j.messages : j && typeof j === "object" ? [j] : null;
  if (!rows) return null;
  const out: Post[] = [];
  for (const r of rows) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const text = first(o, ["text", "message", "body", "content"]);
    if (!text) continue;
    const sender = first(o, ["sender", "user", "from", "author"]);
    out.push({
      id: first(o, ["id", "messageId", "uuid"]) ?? `h${Bun.hash(`${sender ?? ""}\n${text}`).toString(36)}`,
      text,
      sender,
      senderName: first(o, ["name", "senderName", "userName"]) ?? sender,
      atMs: time(o.at ?? o.time ?? o.timestamp ?? o.createdAt),
      place: first(o, ["room", "channel", "place"]),
      url: first(o, ["url", "link"]),
    });
  }
  return out.length ? out : null;
};

// 新着を DB から読む処理（notify.ts が使う）。
// 新着＝位置（messages の rowid。初めて入れたときに振られ、上書きでは変わらない）より後に入った発言。古い発言の編集・リアクション（版が上がって入り直す）は rowid が変わらないので出ない。
// 注意：入ったあとで条件を満たす行（例：取り込み口が後から知らせの対象にした場所の古い発言）は、位置より前の rowid のままなので拾えないことがある。
// 芯が決めるのは、位置・削除・ページ送り。どの種類・場所を出すか（newsCondition）と名前・リンクは、読む先（取り込み口）が決める
import type { ItemStore, NewsItem, Source } from "./source.ts";

export const NEWS_PAGE = 1000; // 1 回に DB から読む行の数

// 新着が読む先から使うのは、これだけ
export type NewsSource = Pick<Source, "key" | "newsCondition" | "mentionsMe" | "placeName" | "link" | "ref"> & Partial<Pick<Source, "images" | "fromMe">>;

// messages の rowid の最大（行がなければ 0）
export const maxRowid = (store: ItemStore): number => Number((store.query("SELECT max(rowid) AS m FROM messages")[0] as { m: number | null } | undefined)?.m ?? 0);

// messages の edit_seq（編集を取り込んだ順番）の最大（編集がなければ 0）
export const maxEditSeq = (store: ItemStore): number => Number((store.query("SELECT max(edit_seq) AS m FROM messages")[0] as { m: number | null } | undefined)?.m ?? 0);

// 条件（where）に合う行を rowid の順に読み、知らせの 1 件にする
function readItems(store: ItemStore, src: NewsSource, where: string, args: (string | number)[], after: number, upto: number, edits = false): NewsItem[] {
  const cond = src.newsCondition(); // 取り込み口の条件は括弧で包む（OR を含んでも、芯の条件を破れない）
  const q = `SELECT m.rowid, m.place, m.id, m.sender, m.sender_name, m.arrival_ms, m.edited_ms, m.fetched_at, m.text, m.raw
    FROM messages m
    WHERE m.source=? AND m.rowid>? AND m.rowid<=? AND m.deleted=0 AND ${where}
      AND (${cond.sql})
    ORDER BY m.rowid LIMIT ${NEWS_PAGE}`;
  const out: NewsItem[] = [];
  const me = store.getMeta(src.key, "me");
  let last = after;
  for (;;) {
    const rows = store.query(q, [src.key, last, Math.min(upto, Number.MAX_SAFE_INTEGER), ...args, ...cond.params]) as any[];
    for (const r of rows) {
      const place = String(r.place), id = String(r.id);
      out.push({
        rowid: Number(r.rowid), images: src.images?.(r.raw ?? null).length ?? 0, fetchedAt: Number(r.fetched_at), edited: edits ? Number(r.edited_ms) : undefined,
        source: src.key, place, id, arrival: Number(r.arrival_ms), sender: r.sender_name ?? null, text: String(r.text ?? ""),
        fromMe: (!!me && r.sender === me) || !!src.fromMe?.({ place, sender: r.sender ?? null, raw: r.raw ?? null }, me), mentionsMe: src.mentionsMe(r.raw ?? null, me),
        placeName: src.placeName(place), url: src.link(place, id), ref: src.ref(place, id),
      });
    }
    if (rows.length < NEWS_PAGE) return out;
    last = Number(rows.at(-1).rowid);
  }
}

// 位置（after）より後で upto までの、この読む先の新着（rowid の順）。edited は付けない
export const newsAfter = (store: ItemStore, src: NewsSource, after: number, upto: number = Infinity): NewsItem[] =>
  readItems(store, src, "1=1", [], after, upto);

// 編集の順番（edit_seq）が after より後で upto までの、この読む先の編集された発言（rowid の順。edited を付ける）。
// 知らせ済みか（rowid が位置以下か）は呼ぶ側が見る。初めて入った発言は edit_seq が NULL なので、ここには出ない
export const editsAfter = (store: ItemStore, src: NewsSource, after: number, upto: number): NewsItem[] =>
  readItems(store, src, "m.edit_seq>? AND m.edit_seq<=?", [after, upto], 0, Infinity, true);

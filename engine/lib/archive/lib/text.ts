// 検索用にそろえる（全角と半角・大文字と小文字）。発言の HTML を平文にするのは、読む先ごと（各取り込み口の item.ts など）
export const normalize = (s: string) => s.normalize("NFKC").toLowerCase();

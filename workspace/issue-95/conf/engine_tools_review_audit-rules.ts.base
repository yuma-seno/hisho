// 点検（audit.ts）で、疑いにする優先度の見方。読み込んだ値が想定外のとき（手で直したファイルなど）を拾う。TODO と作業で同じ規則（lib/core/desk-types.ts の isPriority）
import { isPriority, type Mark } from "../../lib/core/desk-types.ts";

// 0〜100 の整数でなければ疑い。無いものは、足すときに必須になる前の古い TODO・作業なので、数を付けてもらう（作業も同じ）
export const priorityFlag = (p: unknown): string | null => (p === undefined ? "優先度がない（0〜100 の整数で付ける）" : !isPriority(p) ? `優先度がおかしい（${JSON.stringify(p)}。0〜100 の整数に直す）` : null);

// 開いている作業の疑い
export const workFlags = (w: { priority?: unknown }): string[] => [priorityFlag(w.priority)].filter((x): x is string => !!x);

// 人待ち（waiting）なのに、付け先の最後の書き込みがユーザーのとき疑う。ボールは外の人にあるはずが、秘書の返事待ちになっている。
// 印は書き込みだけから決まる（lib/core/desk-types.ts の markOf）ので、区分と書き込みの食い違いは、ここでしか見つからない。付け先がなければ疑わない
export const waitingFlag = (turn: string | undefined, mark: Mark): string | null =>
  turn === "waiting" && mark === "owed" ? "「人待ち」だが、付け先の最後の書き込みがユーザー（外の人ではなく、秘書の返事待ちになっている。返すなら人待ちを外す）" : null;

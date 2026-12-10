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

// 説明の元のファイル（置き場所と、その中身。無くなっていれば null）。記録が無ければ null
export type DescSource = { file: string; text: string | null } | null;

// 説明の写し（body）と、その元の `todos/<ID>.html`（bodyFile）のずれ。道具は呼んだ時点の中身を写しにするので、
// 元のファイルを直しても道具を呼ぶまで画面は変わらない（その食い違いは、ここでしか見つからない）
export function descFlags(body: unknown, src: DescSource): string[] {
  const copy = typeof body === "string" ? body : "";
  if (!src)
    return copy && !copy.trim() ? ["説明の写し（本文）が空白だけ（画面に説明が出ない。todos のファイルを書いて、同じターンで todo_update にパスを渡す）"] : [];
  if (src.text === null) return [`道具が指す ${src.file} が無い（写しだけが残っている。元のファイルを書き戻して、同じターンで todo_update にそのパスを渡す）`];
  if (!copy.trim()) return [`説明の写し（本文）が空（${src.file} はあるのに、画面に説明が出ていない。同じターンで todo_update にこのパスを渡す）`];
  return copy === src.text ? [] : [`写しと元（${src.file}）が違う（元を直したら、同じターンで todo_update にそのパスを渡す。画面に出るのは写しだけ）`];
}

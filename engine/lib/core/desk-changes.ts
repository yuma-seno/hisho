// 変化の一覧の行を作る純粋な関数。desk-view.ts の snapshot が呼ぶ。
// 決まり：ユーザー本人の操作・ユーザーの言葉を写した記録（mirror）は出さない／TODO×日（JST）で 1 行（新しい日・新しいものが先。前 → 今、押せば経過）。
// 既読の管理はしない（どこまで見たかは持たない）。changes.jsonl は書き換えない。
import { audienceOf, type Change, type Diff } from "./desk-types.ts";

// 変化の一覧の 1 行
export type Row = {
  todo: string;
  title: string;
  turn: string;
  day: string; // JST の YYYY-MM-DD
  kinds: Change["action"][];
  diff: Diff[]; // その日の最初の値から今の値への差（netDiff）
  steps: string[]; // 展開で見せる途中の記録の ID（古い順）
};

const JST_MS = 9 * 60 * 60 * 1000;

const at = (c: Change) => Date.parse(c.ts) || 0;
const turnOf = (c: Change): string => c.turn ?? (c.lane as string | undefined) ?? "";
const dayOf = (c: Change) => new Date(at(c) + JST_MS).toISOString().slice(0, 10);
// 古い順（同じ時刻は渡された順のまま）。渡す側の並びに依らないようにする
const chrono = (changes: Change[]) => changes.toSorted((a, b) => at(a) - at(b));
// 変化の一覧の対象は、ユーザーに向けた記録だけ（秘書の作業の控え＝agent は読まない）。ユーザー本人がした・ユーザーの言葉を写した（mirror）記録は、ユーザーが知っているので出さない
const shown = (changes: Change[]) => chrono(changes).filter((c) => audienceOf(c) === "human" && c.by !== "user" && !c.mirror);

const clean = (v: unknown) => (v === undefined || v === null || v === "" ? undefined : String(v));
// 項目ごとに「いちばん前の値 → いちばん新しい値」。行き来して元に戻った項目は出さない
function netDiff(cs: Change[]): Diff[] {
  const first = new Map<Diff["field"], string | undefined>();
  const last = new Map<Diff["field"], string | undefined>();
  for (const c of cs) {
    // 前の区分だけが残る記録（diff がない）は、区分の移動として読む
    const diff: Diff[] = c.diff ?? (c.from && turnOf(c) ? [{ field: "turn", before: c.from, after: turnOf(c) }] : []);
    for (const d of diff) {
      if (!first.has(d.field)) first.set(d.field, clean(d.before));
      last.set(d.field, clean(d.after));
    }
  }
  return [...first].map(([field, before]) => ({ field, before, after: last.get(field) })).filter((d) => d.before !== d.after);
}

// 何が起きたか。足したあとに直したものは「add」だけ（全部が新しいので）。直しは、差が残るときだけ「update」
// （行き来して元に戻っただけで、ほかに何もなければ、札がないのを避けて「update」を出す）
function kindsOf(cs: Change[], net: Diff[]): Change["action"][] {
  const acts = new Set(cs.map((c) => c.action));
  const out: Change["action"][] = [];
  if (acts.has("add")) out.push("add");
  else if (net.length) out.push("update");
  if (acts.has("done")) out.push("done");
  if (acts.has("reopen")) out.push("reopen");
  if (acts.has("remove")) out.push("remove");
  if (!out.length) out.push("update");
  return out;
}

function rowOf(cs: Change[]): Row {
  const last = cs[cs.length - 1];
  const net = netDiff(cs);
  return { todo: last.todo, title: last.title, turn: turnOf(last), day: dayOf(last), kinds: kindsOf(cs, net), diff: net, steps: cs.map((c) => c.id) };
}

// TODO×日（JST）で 1 行。新しい日が先、同じ日は新しいものが先。changes は古い順でも新しい順でもよい
export function changeRows(changes: Change[]): Row[] {
  const groups = new Map<string, Change[]>();
  for (const c of shown(changes)) {
    const k = `${c.todo}|${dayOf(c)}`;
    groups.set(k, [...(groups.get(k) ?? []), c]);
  }
  const latest = (list: Change[]) => at(list[list.length - 1]);
  return [...groups.values()].sort((a, b) => latest(b) - latest(a)).map(rowOf);
}

// 行の steps（展開で見せる途中の記録）の中身。画面に渡す側（snapshot）が rows と一緒に載せる
export function stepRecords(changes: Change[], rows: Row[]): Record<string, Change> {
  const want = new Set(rows.flatMap((r) => r.steps));
  return Object.fromEntries(changes.filter((c) => want.has(c.id)).map((c) => [c.id, c]));
}

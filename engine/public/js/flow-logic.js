// 仕事の図の計算と検査（DOM を持たない。サーバーと画面で共用する）。型は lib/core/node-types.ts。
// ノードは 1 種類で、in（親）と after（先に終わる必要があるノード）を持つ。中にノードがあるものが「親」。
// 親の番と進み具合は中の葉から決め、親に付けた after は中の全部にかかる。誰の番かは保存せず、毎回計算する
import { fieldErrors, formOf } from "./flow-form.js";

export const YOU = { decide: "決める", check: "確かめる", hand: "手を動かす", teach: "教える" };
// 状態のうち、画面では AI作業中として扱うもの（問いの準備中・回答済み）
const SCREEN = { preparing: "ai", answered: "ai" };

// in と after の相手が実在し、in が循環していないノードの並びを受ける
function tree(nodes) {
  const byId = new Map(nodes.map((x) => [x.id, x]));
  const kids = new Map(nodes.map((x) => [x.id, []]));
  for (const x of nodes) if (x.in) kids.get(x.in).push(x);
  const up = (x) => (x.in ? [byId.get(x.in), ...up(byId.get(x.in))] : []);
  const leavesOf = (x) => (kids.get(x.id).length ? kids.get(x.id).flatMap(leavesOf) : [x]);
  const leaves = nodes.filter((x) => !kids.get(x.id).length);
  // 葉どうしの前後。自分か親の after を、相手の中の葉まで開く
  const prev = new Map(leaves.map((x) => [x.id, [...new Set([x, ...up(x)].flatMap((n) => n.after).flatMap((a) => leavesOf(byId.get(a)).map((l) => l.id)))]]));
  return { byId, kids, up, leavesOf, leaves, prev };
}

// answers は届いた回答の { node, rev }
export function model(nodes, answers = []) {
  const { byId, kids, up, leavesOf, leaves, prev } = tree(nodes);
  const ancestors = (id) => up(byId.get(id)).map((a) => a.id);
  const rootOf = (x) => up(x).at(-1) ?? x;
  const subtree = (x) => [x, ...kids.get(x.id).flatMap(subtree)];
  const isDone = (id) => leavesOf(byId.get(id)).every((l) => l.doneAt);
  const next = new Map(leaves.map((x) => [x.id, []]));
  for (const [id, ps] of prev) for (const p of ps) next.get(p).push(id);

  const answered = (x) => answers.some((a) => a.node === x.id && a.rev === x.askRev);
  const leafState = (x) => {
    if (x.doneAt) return "done";
    if (!x.kind || !prev.get(x.id).every(isDone)) return "later";
    if (x.kind === "ai" || x.kind === "wait") return x.kind;
    if (x.kind === "decide" && !x.card && !x.hasCard) return "preparing";
    return answered(x) ? "answered" : "you";
  };
  const screenOf = (s) => SCREEN[s] ?? s;
  const sum = (x) => {
    const ls = leavesOf(x);
    const n = { you: 0, ai: 0, wait: 0, later: 0, done: 0 };
    for (const l of ls) n[screenOf(leafState(l))]++;
    const due = ls.filter((l) => !l.doneAt && l.due).map((l) => l.due).sort()[0];
    return { ...n, total: ls.length, due };
  };
  const state = (x) => {
    if (!kids.get(x.id).length) return leafState(x);
    const n = sum(x);
    return n.you ? "you" : n.ai ? "ai" : n.wait ? "wait" : n.done === n.total ? "done" : "later";
  };
  const screen = (x) => screenOf(state(x));

  // そのノードより前（後）にある葉すべて。自分の中は含めない
  const chain = (x, links) => {
    const mine = leavesOf(x).map((l) => l.id);
    const seen = new Set();
    const walk = (i) => links.get(i).forEach((n) => seen.has(n) || (seen.add(n), walk(n)));
    mine.forEach(walk);
    return new Set([...seen].filter((i) => !mine.includes(i)));
  };
  const before = (id) => chain(byId.get(id), prev);
  const after = (id) => chain(byId.get(id), next);

  // 図で隠してよい済んだ流れ：自分が済みで、after の鎖を前にたどっても後ろにたどっても未完了に届かない葉と、中がそういう葉だけの親。
  // peek（見に行ったノード）が隠れるときは、隠れる一番外の祖先ごと残す。中を選び直しても兄弟が消えないように
  const settled = (peek) => {
    const quiet = new Set(leaves.filter((l) => l.doneAt && [...chain(l, prev), ...chain(l, next)].every(isDone)).map((l) => l.id));
    const gone = new Set(nodes.filter((x) => leavesOf(x).every((l) => quiet.has(l.id))).map((x) => x.id));
    const seen = byId.has(peek) && [...up(byId.get(peek)).reverse(), byId.get(peek)].find((x) => gone.has(x.id));
    if (seen) for (const x of subtree(seen)) gone.delete(x.id);
    return gone;
  };

  // そのノードの外と直接つながるノード（書かれたとおりの相手。親を指していれば親）
  const directBefore = (x) => {
    const mine = new Set(subtree(x).map((n) => n.id));
    return [...new Set([...subtree(x), ...up(x)].flatMap((n) => n.after))].filter((i) => !mine.has(i));
  };
  const directAfter = (x) => {
    const mine = new Set(subtree(x).map((n) => n.id));
    const targets = new Set([...mine, ...ancestors(x.id)]);
    return nodes.filter((n) => !mine.has(n.id) && n.after.some((a) => targets.has(a))).map((n) => n.id);
  };

  // 見えている箱＝閉じた親があれば、いちばん外の閉じた親。無ければ自分
  const shownAs = (id, open) => ancestors(id).reverse().find((a) => !open.has(a)) ?? id;
  // 見えている矢印（同じ箱どうしは束ねて本数を持つ）。gone は図に出さないノード
  const edges = (top, open, gone = new Set()) => {
    const map = new Map();
    for (const x of nodes) {
      if (rootOf(x).id !== top) continue;
      for (const a of x.after) {
        if (gone.has(a) || gone.has(x.id)) continue;
        const [s, t] = [shownAs(a, open), shownAs(x.id, open)];
        if (s === t) continue;
        const k = `${s}>${t}`;
        const e = map.get(k) ?? { id: k, s, t, pairs: [] };
        e.pairs.push([a, x.id]);
        map.set(k, e);
      }
    }
    return [...map.values()];
  };
  return { byId, kids, leaves, state, screen, isDone, sum, before, after, settled, directBefore, directAfter, ancestors, shownAs, edges, rootOf, leavesOf };
}

// ---------------- 図とカードの検査 ----------------

const BOX_MAX = 10; // 超えても保存できる。警告だけ
// カードの文字数の上限。右の欄で上限いっぱいの文が、幅 1280px で 4 行、390px で 5 行ほどに収まる
export const LIMITS = { ask: 80, background: 120, problem: 120, option: 60 };
const DECIDE_TEXTS = ["background", "problem", "ask", "meanwhile"];
const OPTION_TEXTS = ["label", "outcome", "good", "risk"];
// 材料の種類と、描くのに要る中身
const MATERIALS = { table: [], timeline: [], images: ["items"], video: ["src"], quote: ["text"], link: ["url"], html: ["html"] };
const SHOWS = ["actual", "mockup"]; // 現物・イメージ

const filled = (v) => typeof v === "string" && v.trim() !== "";
// 表と日程は中の形まで見る。違う形だと画面の描画が例外になり、後ろに並ぶ回答欄まで出なくなる
const listOf = (v, ok) => Array.isArray(v) && v.length > 0 && v.every(ok);
const isText = (v) => typeof v === "string";
const tuple = (v, ...oks) => Array.isArray(v) && v.length === oks.length && oks.every((ok, i) => ok(v[i]));
const isDay = (v) => isText(v) && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isMark = (v) => ["ok", "mid", "ng", ""].includes(v);
const isBar = (v) => Array.isArray(v) && tuple(v.slice(0, 3), isText, isDay, isDay) && (v.length === 3 || (v.length === 4 && ["warn", ""].includes(v[3])));
// [欄, 形が合うか, 正しい形]
const SHAPES = {
  table: ({ cols, rows }) => [
    ["cols", listOf(cols, (c) => tuple(c, isText, isText)), "[案の value, 見出し] の並びです"],
    ["rows", listOf(rows, (r) => Array.isArray(r) && isText(r[0]) && r.length === cols?.length + 1 && r.slice(1).every((c) => tuple(c, isMark, isText))), '[行の名前, [印, 文], …] の並びです（組は cols と同じ数。印は ok・mid・ng・""）'],
  ],
  timeline: ({ from, to, plans, mark }) => [
    ["from", isDay(from), "YYYY-MM-DD の日付です"],
    ["to", isDay(to) && !(to <= from), "from より後の YYYY-MM-DD の日付です"],
    ["plans", !Array.isArray(plans) && listOf(Object.values(plans ?? {}), (bars) => listOf(bars, isBar)), '{ 案の value: [[名前, 開始日, 終了日], …] } の形です（4 つ目に "warn" で目立たせる）'],
    ["mark", mark === undefined || tuple(mark, isDay, isText), "[日付, 説明] です"],
  ],
};
const tooLong = (v, max) => typeof v === "string" && [...v].length > max;

function cardErrors(x, answerable) {
  const { card } = x;
  const errors = [];
  if (x.kind === "decide") {
    for (const key of DECIDE_TEXTS) if (!filled(card[key])) errors.push(`${key} がありません`);
    for (const key of ["options", "recommend"]) if (!card[key]) errors.push(`${key} がありません`);
    if (!Array.isArray(card.unknown)) errors.push("unknown がありません（無ければ []）");
  }
  for (const key of ["ask", "background", "problem"]) if (tooLong(card[key], LIMITS[key])) errors.push(`${key} は ${LIMITS[key]} 字までです`);

  const values = (card.options ?? []).map((o) => o.value);
  if (card.options) {
    if (values.length < 2 || values.length > 4) errors.push("options は 2〜4 個です");
    if (new Set(values).size !== values.length) errors.push("options の value が重なっています");
    if (values.includes("other")) errors.push("options の value に other は使えません（「どれでもない」は自動で付きます）");
    for (const o of card.options) {
      for (const key of ["value", ...OPTION_TEXTS]) if (!filled(o[key])) errors.push(`options の ${key} がありません`);
      for (const key of OPTION_TEXTS) if (tooLong(o[key], LIMITS.option)) errors.push(`options の ${key} は ${LIMITS.option} 字までです`);
      if (o.text && !filled(o.text.label)) errors.push("options の text の label がありません");
      if (tooLong(o.text?.label, LIMITS.option)) errors.push(`options の text の label は ${LIMITS.option} 字までです`);
    }
  }
  if (card.recommend && !(values.includes(card.recommend.value) && filled(card.recommend.why))) errors.push("recommend は、実在する案の value と why を持ちます");
  if (!answerable && (card.options || card.fields?.length)) errors.push("回答欄（options・fields）を持てるのは人の葉だけです");

  for (const m of card.materials ?? []) {
    if (!Object.hasOwn(MATERIALS, m.type)) {
      errors.push(`材料の type が不明です（${m.type}）`);
      continue;
    }
    for (const key of MATERIALS[m.type]) if (m[key] === undefined || m[key] === "") errors.push(`材料 ${m.type} の ${key} がありません`);
    for (const [key, ok, shape] of SHAPES[m.type]?.(m) ?? []) if (!ok) errors.push(`材料 ${m.type} の ${key} は ${shape}`);
    if ((m.type === "images" || m.type === "video") && !SHOWS.includes(m.shows)) errors.push(`材料 ${m.type} の shows（${SHOWS.join("・")}）がありません`);
  }
  return [...errors, ...fieldErrors(card)];
}

// 実在しない相手と in の循環。残っていると木が作れないので、ほかの検査より先に見る
function linkErrors(nodes) {
  const byId = new Map(nodes.map((x) => [x.id, x]));
  const errors = [];
  for (const x of nodes) {
    for (const id of [...(x.in ? [x.in] : []), ...x.after]) if (!byId.has(id)) errors.push(`${x.id}：存在しない ID を指しています（${id}）`);
    const seen = new Set();
    let at = x;
    while (at && !seen.has(at.id)) (seen.add(at.id), (at = byId.get(at.in)));
    if (at === x) errors.push(`${x.id}：in が循環しています`);
  }
  return errors;
}

// 葉まで開いた after の循環を 1 つ返す。無ければ null
function cycleIn(prev) {
  const clear = new Set();
  const path = [];
  const walk = (id) => {
    if (path.includes(id)) return [...path.slice(path.indexOf(id)), id];
    if (clear.has(id)) return null;
    path.push(id);
    for (const p of prev.get(id)) {
      const found = walk(p);
      if (found) return found;
    }
    path.pop();
    clear.add(id);
    return null;
  };
  for (const id of prev.keys()) {
    const found = walk(id);
    if (found) return found.reverse(); // 先に終わるものから並べる
  }
  return null;
}

export function checkNodes(nodes) {
  const errors = linkErrors(nodes);
  const warnings = [];
  if (errors.length) return { errors, warnings };
  const { byId, kids, up, prev } = tree(nodes);
  for (const x of nodes) {
    const bad = (text) => errors.push(`${x.id}：${text}`);
    const inside = kids.get(x.id).length;
    const above = up(x);
    if (!filled(x.title)) bad("title がありません");
    for (const a of x.after)
      if (a === x.id || above.some((n) => n.id === a) || up(byId.get(a)).includes(x)) bad(`after は、自分・祖先・子孫を指せません（${a}）`);
    if (inside && x.kind) bad("中にノードがあるので、kind は持てません");
    if (!inside && x.kind === "wait" && !filled(x.who)) bad("wait には who（相手・担当の名前）が要ります");
    if (inside > BOX_MAX) warnings.push(`${x.id}：中のノードが ${inside} 個あります（目安は ${BOX_MAX} 個まで）`);
    const human = !inside && Object.hasOwn(YOU, x.kind);
    // 中身を移して空になった箱は葉になる。優先度を持たないまま取りやめられるようにする
    if (!inside && !(x.dropped && x.priority === undefined) && !(Number.isInteger(x.priority) && x.priority >= 0 && x.priority <= 100)) bad("priority（0〜100 の整数）がありません");
    if (human && ![x, ...above].some((n) => filled(n.quote) || filled(n.link))) bad("人の葉には、自分か祖先に quote か link が要ります");
    if (x.card) for (const e of cardErrors(x, human)) bad(`card の ${e}`);
  }
  const cycle = cycleIn(prev);
  if (cycle) errors.push(`after が循環しています（${cycle.join(" → ")}）`);
  return { errors, warnings };
}

// ---------------- 通知の差分 ----------------

// 回答欄の形（種類・値・必須・条件）
const shapeOf = (x) => JSON.stringify(formOf(x).map((f) => [f.key, f.type, !!f.required, f.when ?? null, f.options?.map((o) => o.value) ?? null]));
// 問いと案の文。おすすめなど、変わっても聞き直しにならないものは入れない
const wordsOf = ({ card }) =>
  JSON.stringify([
    card?.ask,
    card?.options?.map((o) => [o.label, o.outcome, o.good, o.risk, o.text?.label]),
    card?.fields?.map((f) => [f.label, f.options?.map((o) => [o.label, o.desc, o.text?.label])]),
  ]);

const yours = (M) => new Set(M.leaves.filter((x) => M.state(x) === "you").map((x) => x.id));

// 保存の前後を比べる。返す nodes は、問いが変わったものの askRev を上げた後の形（呼ぶ側が上げ済みなら重ねない）。
// notify は通知するノードの ID。reword は、文の変化が言い直しだけのノードの ID
export function turnChanges(before, after, { answers = [], reword = [] } = {}) {
  const old = new Map(before.map((x) => [x.id, x]));
  const nodes = after.map((x) => {
    const was = old.get(x.id);
    const asksAgain = was && x.askRev === was.askRev && (shapeOf(x) !== shapeOf(was) || (!reword.includes(x.id) && wordsOf(x) !== wordsOf(was)));
    return asksAgain ? { ...x, askRev: x.askRev + 1 } : x;
  });
  const mine = yours(model(before, answers));
  const byId = new Map(nodes.map((x) => [x.id, x]));
  const notify = [...yours(model(nodes, answers))].filter((id) => {
    if (!mine.has(id)) return true;
    const [was, now] = [old.get(id), byId.get(id)];
    return now.askRev !== was.askRev || now.due !== was.due;
  });
  return { nodes, notify };
}

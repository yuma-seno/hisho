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
// 選択肢の文字数の上限。説明（html）には上限がない
export const LIMITS = { option: 60 };
const CARD_KEYS = ["html", "options", "recommend", "fields"];
const OPTION_KEYS = ["value", "label", "desc", "text"];
export const CARD_FORM = '{ "html": "<p class=\\"desc-action\\">問い</p>…", "options": [{ "value": "a", "label": "…", "desc": "…" }], "recommend": "a", "fields": [] }';

const filled = (v) => typeof v === "string" && v.trim() !== "";
const tooLong = (v, max) => typeof v === "string" && [...v].length > max;

// 説明の中の問い（class="desc-action" の最初の要素）の文。回答の記録と、聞き直しの判定に使う
const REF = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };
// DOM を持たない所（サーバー）でも呼ぶので、タグを順に読む。属性の値の中の ">" や "class=" に惑わされないように、引用符を読み飛ばす
const TAG = /<!--[\s\S]*?-->|<(\/?)([a-z][^\s/>]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
const ATTR = /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/g;
const asks = (attrs) => [...attrs.matchAll(ATTR)].some(([, name, a, b, c]) => name.toLowerCase() === "class" && (a ?? b ?? c ?? "").split(/\s+/).includes("desc-action"));

export function askOf(html) {
  let tag = ""; // 問いの要素の名前。見つけるまで ""
  let from = 0;
  let depth = 0;
  for (const m of String(html ?? "").matchAll(TAG)) {
    const [all, close, name, attrs] = m;
    if (!name) continue;
    if (!tag) {
      if (close || !asks(attrs)) continue;
      [tag, from, depth] = [name.toLowerCase(), m.index + all.length, 1];
    } else if (name.toLowerCase() === tag) {
      depth += close ? -1 : 1;
      if (!depth) return textOf(html.slice(from, m.index));
    }
  }
  return "";
}
const textOf = (html) => html.replace(TAG, "").replace(/&(amp|lt|gt|quot|#39);/g, (_, n) => REF[n]).replace(/\s+/g, " ").trim();

// options は、組（オブジェクト）の並び。中身を読む前に確かめる
export const optionList = (options) => Array.isArray(options) && options.every((o) => o !== null && typeof o === "object" && !Array.isArray(o));

function cardErrors(x, answerable) {
  const { card } = x;
  if (card.options !== undefined && !optionList(card.options)) return [`options は { value, label, desc } の並びです。形は ${CARD_FORM} です`];
  const errors = [];
  const old = [
    ...Object.keys(card).filter((k) => !CARD_KEYS.includes(k)),
    ...(card.options ?? []).flatMap((o) => Object.keys(o).filter((k) => !OPTION_KEYS.includes(k)).map((k) => `options の ${k}`)),
    ...(card.recommend && typeof card.recommend !== "string" ? ["recommend の組（今は案の value の文字だけ）"] : []),
  ];
  if (old.length) return [`形が違います（使えないもの：${[...new Set(old)].join("、")}）。形は ${CARD_FORM} です。背景・おすすめの理由・案の良い点と危うさ・図や表は、html に書きます`];
  if (card.html !== undefined && typeof card.html !== "string") errors.push("html は文字で書きます");
  if (x.kind === "decide") {
    for (const key of ["html", "options", "recommend"]) if (!card[key]) errors.push(`${key} がありません`);
    if (filled(card.html) && !askOf(card.html)) errors.push('html に問いがありません（<p class="desc-action">…</p> で書きます）');
  }

  const values = (card.options ?? []).map((o) => o.value);
  if (card.options) {
    if (values.length < 2 || values.length > 4) errors.push("options は 2〜4 個です");
    if (new Set(values).size !== values.length) errors.push("options の value が重なっています");
    if (values.includes("other")) errors.push("options の value に other は使えません（「どれでもない」は自動で付きます）");
    for (const o of card.options) {
      for (const key of ["value", "label"]) if (!filled(o[key])) errors.push(`options の ${key} がありません`);
      for (const key of ["label", "desc"]) if (tooLong(o[key], LIMITS.option)) errors.push(`options の ${key} は ${LIMITS.option} 字までです`);
      if (o.text && !filled(o.text.label)) errors.push("options の text の label がありません");
      if (tooLong(o.text?.label, LIMITS.option)) errors.push(`options の text の label は ${LIMITS.option} 字までです`);
    }
  }
  if (card.recommend && !values.includes(card.recommend)) errors.push("recommend は、実在する案の value です");
  if (!answerable && (card.options || card.fields?.length)) errors.push("回答欄（options・fields）を持てるのは人の葉だけです");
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
    askOf(card?.html),
    card?.options?.map((o) => [o.label, o.desc, o.text?.label]),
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

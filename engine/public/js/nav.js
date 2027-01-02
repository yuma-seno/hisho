// 画面の移り方と「戻る」：ブラウザーの履歴を触るのはここだけ。
// 決まり：場所を移るのは push（「全体の流れ」と「あなたの番」の切り替えは replace）。詳細・パネル・ダイアログを開くのも push で、
// 「戻る」は上に重ねたものから 1 つずつ閉じる。開いている詳細の別のノードを図や一覧で選び直すのは replace。
// 読み込んだときに履歴と DOM に触らない（試験が route.js と同じく読み込めるように）
import { canonical, inAppHref, parse, placeOf } from "./route.js";

// history.state：i＝アプリの中の何番目か、v＝その場所を開いた回（読んでいた位置の控えの鍵）、
// o＝場所の上に重ねた件数、n＝いちばん上から続く詳細の件数、d＝そのうちダイアログの件数
const fresh = (i) => ({ i, v: Math.random().toString(36).slice(2), o: 0, n: 0, d: 0 });
let last = fresh(0);
const state = () => history.state ?? last;

let render = () => {};
const modals = []; // showModal で開いているもの（下から順）
let arrived = null; // back() が待っている popstate
let queue = Promise.resolve();
const enqueue = (op) => (queue = queue.then(op).catch((e) => console.error(e)));

export const visit = () => state().v;

const write = (how, next, route) => history[how]((last = next), "", canonical(route));
const show = (route, how, next, extra) => (write(how, next, route), render(extra));
// 上に 1 件重ねる
const push = (route, more) => {
  const s = state();
  show(route, "pushState", { i: s.i + 1, v: s.v, o: s.o + 1, n: 0, d: 0, ...more });
};
const current = () => parse(location.hash);
const place = (r) => {
  const { node, changes, ...rest } = r;
  return rest;
};

function back(k) {
  k = Math.min(k, state().i);
  if (k <= 0) return;
  return new Promise((done) => {
    arrived = done;
    history.go(-k);
  });
}

async function shutModals() {
  for (const d of modals.splice(0)) if (d.open) d.close();
  await back(state().d);
}

const isWork = (r) => r.view === "flow";

// 場所へ移る。チャットの m の行き先は、チャットに出ていれば飛ぶだけ（履歴に積まない）
export const goPlace = (hash, { replace = false } = {}) =>
  enqueue(async () => {
    await shutModals();
    const to = place(parse(hash));
    const focus = to.focus ?? null;
    const same = placeOf(to) === placeOf(current());
    const { i, o } = state();
    if (focus) {
      if (same && !o) return render({ focus });
      return show(to, "pushState", fresh(i + 1), { focus });
    }
    if (same && !replace) return back(o);
    if (replace || (isWork(to) && isWork(current()))) {
      await back(o);
      return show(to, "replaceState", fresh(state().i));
    }
    show(to, "pushState", fresh(i + 1));
  });

// ノードの詳細を、いまの場所の上に開く。swap：詳細を開いたまま別のノードを選び直した（履歴に積まない）
export const openNode = (node, { swap = false } = {}) =>
  enqueue(async () => {
    await shutModals();
    const r = current();
    if (r.node === node) return;
    if (swap && r.node) return show({ ...r, node }, "replaceState", state());
    push({ ...r, node }, { n: state().n + 1 });
  });

// 聞いた番号が今と違った（前の版の番号）
export const renameNode = (from, to) =>
  enqueue(() => {
    const r = current();
    if (r.node === from) show({ ...r, node: to }, "replaceState", state());
  });

export const closeNode = () => enqueue(() => back(state().n));

export const openChanges = (filter = null) =>
  enqueue(async () => {
    await shutModals();
    const r = current();
    const next = { ...place(r), changes: filter };
    if (r.changes !== undefined && !r.node) return show(next, "replaceState", state());
    push(next);
  });

export const closePanel = () => enqueue(() => back(1));

// 詳細の「流れで見る」：重ねたものを閉じて「全体の流れ」へ。仕事の中からは置き換え、ほかの場所からは push
export const toFlow = (done) =>
  enqueue(async () => {
    await shutModals();
    await back(state().o);
    const { i } = state();
    const to = { view: "flow", tab: "flow" };
    if (isWork(current())) show(to, "replaceState", fresh(i));
    else show(to, "pushState", fresh(i + 1));
    done();
  });

// native の dialog を開く。「戻る」で閉じる（閉じたら、積んだ 1 件も戻す）
export function openModal(dlg) {
  if (modals.includes(dlg)) return;
  if (!dlg.open) dlg.showModal();
  modals.push(dlg);
  enqueue(() => {
    if (!modals.includes(dlg)) return; // 積む前に閉じた
    const s = state();
    write("pushState", { ...s, i: s.i + 1, o: s.o + 1, d: s.d + 1 }, current());
  });
  dlg.addEventListener(
    "close",
    () => {
      const at = modals.indexOf(dlg);
      if (at < 0) return; // 履歴のほうから閉じた
      modals.splice(at, 1);
      enqueue(() => back(1));
    },
    { once: true },
  );
}

// 見出しの「戻る」：アプリの中で移ってきたなら戻り、直接開いたなら親の場所へ
export const up = (to) => (state().i > 0 ? history.back() : goPlace(to, { replace: true }));

// URL から直接着いた：場所を敷いて、その上に重ねる（「戻る」でまず重ねたものが閉じる）
function arrive(i) {
  const r = current();
  const base = place(r);
  show(base, "replaceState", fresh(i), { focus: r.focus ?? null });
  if (r.changes !== undefined) push({ ...base, changes: r.changes });
  if (r.node) push({ ...current(), node: r.node }, { n: 1 });
}

// 通知から（Service Worker の message）
export function open(hash) {
  const r = parse(hash);
  goPlace(canonical(place(r)) + (r.focus ? `/${r.focus}` : ""));
  if (r.changes !== undefined) openChanges(r.changes);
  if (r.node) openNode(r.node);
}

function popped() {
  const done = arrived;
  arrived = null;
  if (!history.state) arrive(last.i + 1); // 手で URL を打った
  else {
    last = history.state;
    while (modals.length > last.d) modals.pop().close();
    render();
    if (!done && last.d > modals.length) history.back(); // 閉じたダイアログの跡には止まらない
  }
  done?.();
}

function clicked(e) {
  if (e.defaultPrevented) return;
  const a = e.composedPath().find((x) => x.tagName === "A" && x.hasAttribute("href"));
  const href = a && !a.target && inAppHref(a.getAttribute("href"), e);
  if (!href) return;
  e.preventDefault();
  const r = parse(href);
  if (r.node) openNode(r.node);
  else if (r.changes !== undefined) openChanges(r.changes);
  else goPlace(href);
}

// draw(extra)：いまの URL を画面にする。extra.focus はチャットの飛び先
export function start(draw) {
  render = draw;
  history.scrollRestoration = "manual"; // 読んでいた位置は、画面ごとの控えから戻す
  addEventListener("popstate", popped);
  document.addEventListener("click", clicked);
  if (!history.state) return arrive(0);
  last = history.state; // 読み直し
  render({ focus: current().focus ?? null });
  if (last.d) enqueue(() => back(state().d));
}

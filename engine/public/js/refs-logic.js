// 文中の ID（t・m・s・k）が指す先があるか。DOM を持たない（試験が直接呼べるように）。refs.js が使う。
// t は机の TODO、m は 1 番から最後のメッセージまで、s は机の作業。k（チケット）は画面が持たない古いものもあるので、ここでは扱わない
import { REF_LOOKUP_MAX } from "./protocol.js";
import { numOf } from "./views/talk-logic.js";

export function refExists(desk, kind, n) {
  const k = Number(n);
  if (!desk || !Number.isInteger(k) || k < 1) return false;
  if (kind === "m") return k <= numOf(desk.chatLast);
  if (kind === "s") return (desk.works ?? []).some((w) => w.id === `s${k}`);
  return false;
}

// 作業に移った古い t の番号（"t190"）が指す作業（なければ undefined）。移したときの元の番号は、作業の oldTodo に残る。t07 のような 0 付きは、番号で見る
export function movedWork(desk, n) {
  const k = Number(n);
  if (!Number.isInteger(k) || k < 1) return undefined;
  return (desk?.works ?? []).find((w) => w.oldTodo === `t${k}`);
}

// 机の一覧にある TODO（id は "t7" の形）。一覧にあるものは、サーバーに頼まない
export const listedTodo = (desk, id) => (desk?.todos ?? []).find((t) => t.id === id);

// TODO の画面で開かれた番号（id）の、一覧にない TODO（7 日より前に済んだもの）。一覧にある・まだ届いていないなら undefined。
// 一覧にない番号は、答えが来ていなければ頼む（頼めない形は oldRefs が頼まない）
export function pullTodo(desk, olds, id) {
  if (!id || listedTodo(desk, id)) return undefined;
  const t = olds.getTodo(id);
  if (!t) olds.want(id);
  return t;
}

// 文中の t（n は文字の数）の行き先：{ todo } か { work }、なければ null。順は、一覧の TODO → 古い TODO → 作業（サーバーの resolveRef と同じく、TODO が作業より先）。
// 一覧にあるものはサーバーに頼まない。一覧になければ links.find が頼み（答え待ちも持つ）、答えが来るまでは null。
// findTodo は答えを読むだけなので、find より先に呼ぶと、何も頼まないまま「ない」になる
export function resolveT(desk, links, n) {
  const listed = listedTodo(desk, `t${n}`) ?? listedTodo(desk, `t${Number(n)}`); // 書かれたままの ID を先に（t07 は t7 とみなす）
  if (listed) return { todo: listed };
  const found = links.find("t", n);
  const old = links.findTodo(n);
  if (old) return { todo: old };
  const work = movedWork(desk, n) ?? found; // 作業に移った古い番号は、その作業へ
  return work ? { work } : null;
}

// サーバーに頼める番号の形：t・s と、1 以上の安全な整数（0 付き・桁あふれ・t0 は頼まない）。頼める形に直した番号（"t02" → "t2"）を返す。頼めなければ null
export function oldRefKey(kind, n) {
  if (kind !== "t" && kind !== "s") return null;
  if (!/^\d+$/.test(String(n))) return null;
  const k = Number(n);
  return Number.isSafeInteger(k) && k >= 1 ? `${kind}${k}` : null;
}
// 作業の画面の行き先（#/tasks/s03）の番号を、リンクと同じく数に直す（"s03" → "s3"）。直せないものはそのまま。TODO の詳細（#/todo/t07）は、書かれたとおりの番号で開く（直さない）
const focusOf = (kind) => (id) => {
  const s = String(id ?? "");
  return (s[0] === kind && oldRefKey(kind, s.slice(1))) || s;
};
export const workFocus = focusOf("s");

// 画面が持たない古い作業・TODO（7 日より前に済んだもの）を、番号（"t2"・"s1"）でサーバーに頼んで持つ入れ物。
// 画面に渡る作業・TODO は直近の分だけなので、それより前のものへのリンクと、開いたときの中身は、ここに頼む。t は、作業に移った古い t なら作業、TODO そのものなら TODO。
// ask(ids) はサーバーへ送る（つながっていなければ false）。defer(fn) は頼みを 1 通にまとめる待ち（その回の描画が終わるまで）。max は 1 通に入れる数（サーバーと共有する上限）
export function makeOldRefs(ask, defer = queueMicrotask, max = REF_LOOKUP_MAX) {
  const known = new Map(); // 番号 → 作業。サーバーが作業として「ない」と答えたものは null（つなぎ直すまで、もう頼まない。答えは作業と TODO で 1 通なので、これが答え済みの印）
  const todos = new Map(); // 番号 → 済んだ TODO（作業に移っていない古い t）。開いている TODO は一覧にあるので入れない。ないものも入れない
  const asked = new Set(); // 頼んで、まだ答えのない番号
  let queue = [];
  const flush = () => {
    while (queue.length) {
      const ids = queue.splice(0, max);
      if (!ask(ids)) for (const id of ids) asked.delete(id); // 送れなかったものは、次に出会ったときにまた頼む
    }
  };
  return {
    // 見つかった作業（なければ undefined）
    get: (key) => known.get(key) ?? undefined,
    // 見つかった TODO（なければ undefined）
    getTodo: (key) => todos.get(key),
    // 答えを待っている（頼んだ・頼もうとしている）
    waiting: (key) => !known.has(key) && asked.has(key),
    // まだ知らない番号なら頼む（同じ番号は答えが来るまで 1 度だけ）。頼めない形（oldRefKey が直さないもの）は頼まない
    want(key) {
      if (oldRefKey(key?.[0], key?.slice(1)) !== key || known.has(key) || asked.has(key)) return;
      asked.add(key);
      if (!queue.length) defer(flush);
      queue.push(key);
    },
    // サーバーの答え { works: { "t2": 作業 | null }, todos: { "t2": TODO | null } }。作業は、その作業の番号（"s1"）でも引けるようにする
    take(m) {
      for (const [key, w] of Object.entries(m?.works ?? {})) {
        known.set(key, w ?? null);
        asked.delete(key);
        if (w?.id) known.set(w.id, w);
      }
      for (const [key, t] of Object.entries(m?.todos ?? {})) {
        if (t?.doneAt) todos.set(key, t);
        else todos.delete(key); // ない（消えた）・開いている（一覧の側にある）なら、控えに残さない
      }
    },
    // つなぎが切れた：答えの来ていない頼みは消えた。「ない」の答えも、つなぎ直したら取り直す（そのあとに作られた作業かもしれない）。
    // TODO の控えも全部忘れる（切れている間に変わったものを、画面が知らないままにしないため）
    lost() {
      queue = [];
      asked.clear();
      todos.clear();
      for (const [key, w] of known) if (w === null) known.delete(key);
    },
  };
}

// 文の中の番号をリンクにする側（refs.js）の持ち物：古い作業・TODO の入れ物と、答え待ちでリンクにできなかった所。DOM を持たない（試験が直接呼べるように）。
// relink(root) は、その所をもう一度リンクにする（まだ待つ番号があれば、begin〜find〜end が root を答え待ちに戻す）。isLive(root) が false の所（画面から外れた）は、やり直さずに捨てる
export function makeRefLinks({ ask, relink, isLive = () => true, defer, max }) {
  const olds = makeOldRefs(ask, defer, max);
  const waiting = new Set();
  let saw = false;
  const retry = () => {
    const roots = [...waiting];
    waiting.clear();
    for (const r of roots) if (isLive(r)) relink(r);
  };
  return {
    refs: olds,
    // 1 か所をリンクにする前後（begin〜end の間の find で答え待ちが出たら、その所を覚える）
    begin: () => (saw = false),
    end: (root) => saw && waiting.add(root),
    // 古い作業を探す（kind は "t"・"s"、n は文字の数）。頼めない番号は、頼まず「ない」。まだ知らなければ頼み、答えが来るまでは undefined
    find(kind, n) {
      const key = oldRefKey(kind, n);
      if (!key) return undefined;
      const w = olds.get(key);
      if (!w) olds.want(key);
      if (!w && olds.waiting(key)) saw = true;
      return w;
    },
    // 古い TODO（作業に移っていない t）。find のあとに呼ぶ（頼みと答え待ちは find が持つ）
    findTodo(n) {
      const key = oldRefKey("t", n);
      return key ? olds.getTodo(key) : undefined;
    },
    // つなぎが切れた：頼みは消えるが、答え待ちの所は残す。つなぎ直したとき（open）に頼み直して、リンクにする
    close: () => olds.lost(),
    open: retry,
    // 答えが届いた
    answer(m) {
      olds.take(m);
      retry();
    },
  };
}

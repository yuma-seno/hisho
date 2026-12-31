// 文中の ID（t・s・n＝仕事のノード、m＝メッセージ）が指す先があるか。DOM を持たない（試験が直接呼べるように）。refs.js が使う。
// k（チケット）は画面が持たない古いものもあるので、ここでは扱わない
import { REF_LOOKUP_MAX } from "./protocol.js";
import { numOf } from "./views/talk-logic.js";

export function refExists(desk, kind, n) {
  const k = Number(n);
  if (!desk || !Number.isInteger(k) || k < 1) return false;
  return kind === "m" && k <= numOf(desk.chatLast);
}

// 机が持つノード。前の版の番号（移したノードの oldTodo）でも引ける（サーバーの resolveRef と同じ順）
export const listedNode = (desk, id) => (desk?.nodes ?? []).find((x) => x.id === id) ?? (desk?.nodes ?? []).find((x) => x.oldTodo === id);

// 机が持たないノード（済んでから日が経ったもの）の番号なら、サーバーに頼んで引く。まだ答えがないなら undefined
export function pullNode(desk, olds, id) {
  const listed = listedNode(desk, id);
  if (listed || !id) return listed;
  const got = olds.get(id);
  if (!got) olds.want(id);
  return got;
}

// 文中の番号（n は文字の数）が指すノード。なければ null。机にないものは links.find が頼み（答え待ちも持つ）、答えが来るまでは null
export function resolveNode(desk, links, kind, n) {
  // 書かれたままの ID を先に（t07 は t7 とみなす）
  return listedNode(desk, `${kind}${n}`) ?? listedNode(desk, `${kind}${Number(n)}`) ?? links.find(kind, n) ?? null;
}

// サーバーに頼める番号の形：t・s・n と、1 以上の安全な整数（0 付き・桁あふれ・t0 は頼まない）。頼める形に直した番号（"t02" → "t2"）を返す。頼めなければ null
export function oldRefKey(kind, n) {
  if (kind !== "t" && kind !== "s" && kind !== "n") return null;
  if (!/^\d+$/.test(String(n))) return null;
  const k = Number(n);
  return Number.isSafeInteger(k) && k >= 1 ? `${kind}${k}` : null;
}
// 行き先（#/flow/s03）の番号を、リンクと同じく数に直す（"s03" → "s3"）。直せないものはそのまま
export function workFocus(id) {
  const s = String(id ?? "");
  return (s[0] === "s" && oldRefKey("s", s.slice(1))) || s;
}

// 机が持たないノードを、番号でサーバーに頼んで持つ入れ物。
// ask(ids) はサーバーへ送る（つながっていなければ false）。defer(fn) は頼みを 1 通にまとめる待ち（その回の描画が終わるまで）。max は 1 通に入れる数（サーバーと共有する上限）
export function makeOldRefs(ask, defer = queueMicrotask, max = REF_LOOKUP_MAX) {
  const known = new Map(); // 番号 → ノード。サーバーが「ない」と答えたものは null（つなぎ直すまで、もう頼まない）
  const asked = new Set(); // 頼んで、まだ答えのない番号
  let queue = [];
  const flush = () => {
    while (queue.length) {
      const ids = queue.splice(0, max);
      if (!ask(ids)) for (const id of ids) asked.delete(id); // 送れなかったものは、次に出会ったときにまた頼む
    }
  };
  return {
    // 見つかったノード（なければ undefined）
    get: (key) => known.get(key) ?? undefined,
    // 答えを待っている（頼んだ・頼もうとしている）
    waiting: (key) => !known.has(key) && asked.has(key),
    // まだ知らない番号なら頼む（同じ番号は答えが来るまで 1 度だけ）。頼めない形（oldRefKey が直さないもの）は頼まない
    want(key) {
      if (oldRefKey(key?.[0], key?.slice(1)) !== key || known.has(key) || asked.has(key)) return;
      asked.add(key);
      if (!queue.length) defer(flush);
      queue.push(key);
    },
    // サーバーの答え { nodes: { "t2": ノード | null } }。ノードは、今の番号でも引けるようにする
    take(m) {
      for (const [key, x] of Object.entries(m?.nodes ?? {})) {
        known.set(key, x ?? null);
        asked.delete(key);
        if (x?.id) known.set(x.id, x);
      }
    },
    // つなぎが切れた：答えの来ていない頼みは消えた。控えは全部忘れる（切れている間に変わったものを、画面が知らないままにしないため）
    lost() {
      queue = [];
      asked.clear();
      known.clear();
    },
  };
}

// 文の中の番号をリンクにする側（refs.js）の持ち物：古いノードの入れ物と、答え待ちでリンクにできなかった所。DOM を持たない（試験が直接呼べるように）。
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
    // 机にないノードを探す（kind は "t"・"s"・"n"、n は文字の数）。頼めない番号は、頼まず「ない」。まだ知らなければ頼み、答えが来るまでは undefined
    find(kind, n) {
      const key = oldRefKey(kind, n);
      if (!key) return undefined;
      const x = olds.get(key);
      if (!x) olds.want(key);
      if (!x && olds.waiting(key)) saw = true;
      return x;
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

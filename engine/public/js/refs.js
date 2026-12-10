// 文の中の TODO の ID（t24）・メッセージの ID（m12）・作業の ID（s3）を、押すと開くリンクにする。
// 使う所：TODO の本文・更新の要約と理由。題名やボタンの中ではリンクにしない（呼ぶ側が要素を選ぶ）
import { on, send } from "./conn.js";
import { scanRefs } from "./ref-scan.js";
import { makeRefLinks, refExists, resolveT } from "./refs-logic.js";
import { emitState, S } from "./state.js";
import { h } from "./util.js";

// 拾い方は、秘書に届ける文に添えるもの（サーバーの todoRefs）と同じ（ref-scan.js）：小文字の英字 1 字と 0 の付かない数字。
// URL・コードの中や、「T10:30」「t2.micro」「k8s」「5k27」「?id=s2」「#s3」「s01」などは拾わない
// 7 日より前に済んだ作業・TODO は、画面が持っていない。古い t（作業に移ったもの・TODO そのもの）と、作業の s は、見つからなければサーバーに頼む（見つかったものは、画面が使い回す）。
// 頼みの組み立て（答え待ちの所・つなぎが切れたあとの頼み直し）は refs-logic.js の makeRefLinks（試験はそちら）
const links = makeRefLinks({ ask: (ids) => send({ type: "refLookup", ids }), relink: (root) => linkRefs(root), isLive: (root) => root.isConnected });
export const oldRefs = links.refs;
on("@close", links.close);
on("@open", links.open);
on("refs", (m) => {
  links.answer(m);
  emitState("refs"); // 古い作業・TODO を開いている画面が描き直す
});

// TODO・メッセージ・作業は、あるものだけリンクにする（消した TODO や、まだないメッセージ・作業は開けない。作業に移った古い t は、その作業へ。画面にない古い TODO は、サーバーから引けたものだけ）。
// TODO の ID は「t7」の形（机は 0 を付けない）。書かれたままの ID の TODO があれば、そちらを先に（0 付きの「t07」は文の中では拾わない）
function link(kind, n, text) {
  if (!S.desk) return null; // 机が届く前は、あるかどうかが分からない（古い作業を頼むのも、机が届いてから）
  if (kind === "t") {
    const r = resolveT(S.desk, links, n); // 順と、頼むかどうかの判断は refs-logic.js（試験はそちら）
    if (r?.todo) return h("a", { class: "todo-link", href: `#/todo/${r.todo.id}`, title: `${r.todo.title}（押すと TODO を開く）`, text });
    if (r?.work) return h("a", { class: "todo-link", href: `#/tasks/${r.work.id}`, title: `${r.work.title}（作業に移った。押すと作業を開く）`, text });
    return null;
  }
  if (kind === "m") return refExists(S.desk, "m", n) ? h("a", { class: "todo-link", href: `#/chat/m${Number(n)}`, title: "チャットのメッセージを開く", text }) : null;
  const w = refExists(S.desk, "s", n) ? S.desk.works.find((x) => x.id === `s${Number(n)}`) : links.find("s", n);
  return w ? h("a", { class: "todo-link", href: `#/tasks/s${Number(n)}`, title: `${w.title}（押すと作業を開く）`, text }) : null;
}

export function linkRefs(root) {
  if (!root) return root;
  links.begin();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (!walker.currentNode.parentElement.closest("a, pre, code, svg")) nodes.push(walker.currentNode); // svg の中は、HTML の a を差し込むと描かれないので触らない
  for (const n of nodes) {
    const s = n.nodeValue;
    const parts = [];
    let k = 0;
    for (const m of scanRefs(s, "tms")) {
      const a = link(m.kind, m.n, m.text);
      if (!a) continue;
      parts.push(s.slice(k, m.index), a);
      k = m.index + m.text.length;
    }
    if (!k) continue;
    parts.push(s.slice(k));
    n.replaceWith(...parts);
  }
  links.end(root);
  return root;
}

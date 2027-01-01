// 文の中の仕事の番号（t24・s3・n5）・メッセージの ID（m12）を、押すと開くリンクにする。
// 使う所：ノードの詳細の文・変化の要約と理由・チャット。題名やボタンの中ではリンクにしない（呼ぶ側が要素を選ぶ）
import { on, send } from "./conn.js";
import { scanRefs } from "./ref-scan.js";
import { makeRefLinks, refExists, resolveNode } from "./refs-logic.js";
import { emitState, S } from "./state.js";
import { h } from "./util.js";

// 拾い方は、秘書に届ける文に添えるもの（サーバーの todoRefs）と同じ（ref-scan.js）：小文字の英字 1 字と 0 の付かない数字。
// URL・コードの中や、「T10:30」「t2.micro」「k8s」「5k27」「?id=s2」「#s3」「s01」などは拾わない
// 済んでから日が経ったノードは机が持っていないので、見つからなければサーバーに頼む（見つかったものは、画面が使い回す）。
// 頼みの組み立て（答え待ちの所・つなぎが切れたあとの頼み直し）は refs-logic.js の makeRefLinks（試験はそちら）
const links = makeRefLinks({ ask: (ids) => send({ type: "refLookup", ids }), relink: (root) => linkRefs(root), isLive: (root) => root.isConnected });
export const oldRefs = links.refs;
on("@close", links.close);
on("@open", links.open);
on("refs", (m) => {
  links.answer(m);
  emitState("refs"); // 札を出している画面が描き直す
});

// あるものだけリンクにする（消したノードや、まだないメッセージは開けない）
function link(kind, n, text) {
  if (!S.desk) return null; // 机が届く前は、あるかどうかが分からない
  if (kind === "m") return refExists(S.desk, "m", n) ? h("a", { class: "todo-link", href: `#/chat/m${Number(n)}`, title: "チャットのメッセージを開く", text }) : null;
  const x = resolveNode(S.desk, links, kind, n);
  return x ? h("a", { class: "todo-link", href: `#/flow/${x.id}`, title: `${x.title}（押すと開く）`, text }) : null;
}

export function linkRefs(root) {
  if (!root) return root;
  links.begin();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (!walker.currentNode.parentElement.closest("a, pre, code, svg, style")) nodes.push(walker.currentNode); // svg の中は、HTML の a を差し込むと描かれないので触らない
  for (const n of nodes) {
    const s = n.nodeValue;
    const parts = [];
    let k = 0;
    for (const m of scanRefs(s, "tmsn")) {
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

// 行き先（URL の # 以降）の読み書き。DOM を持たない（試験が直接呼べるように）。
// 行き先は「場所」と、その上に重ねるもの：#/<場所>[?changes[=<ノードの ID>]][&node=<ノードの ID>]。
// 場所は #/flow・#/yours・#/chat・#/agents・#/agents/<名前>・#/retired/<名前>・#/settings。node はノードの詳細、changes は履歴のパネル
import { workFocus } from "./refs-logic.js";

const decode = (s) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};
const nodeId = (s) => (s ? workFocus(s) : null); // s03 は s3（リンクと同じく数で比べる）

// 何も付いていない URL（アプリを開いたとき）と知らない行き先は、仕事の「全体の流れ」。
// #/flow/<ID>・#/todo/<ID>・#/tasks/<ID>・#/yours/<ID>・#/changes は、通知・ブックマーク・チャットの中に残る書き方で、同じ所に読み替える。
// 返り値の node（詳細）・changes（パネル。null は絞り込みなし）は、重ねるものがあるときだけ持つ。chat の focus は飛び先
export function parse(hash) {
  const [path, query = ""] = (hash || "").replace(/^#\/?/, "").split("?");
  const [a, b] = path.split("/").map(decode);
  const q = new URLSearchParams(query);
  const over = {};
  if (q.has("changes")) over.changes = nodeId(q.get("changes"));
  if (q.has("node")) over.node = nodeId(q.get("node"));
  const work = (tab) => ({ view: "flow", tab, ...(b && { node: nodeId(b) }), ...over });
  switch (a) {
    case "chat":
      return { view: "talk", focus: /^m\d+$/.test(b ?? "") ? b : null, ...over };
    case "yours":
      return work("list");
    case "changes":
      return { view: "flow", tab: "flow", changes: nodeId(b), ...over };
    case "agents":
      return { ...(b ? { view: "chat", name: b } : { view: "agents" }), ...over };
    case "retired":
      return { ...(b ? { view: "retired", name: b } : { view: "agents" }), ...over };
    case "settings":
      return { view: "settings", ...over };
    case "flow":
    case "todo":
    case "tasks":
      return work("flow");
    default:
      return { view: "flow", tab: "flow", ...over };
  }
}

// 場所だけの URL（チャットの飛び先は、一度きりの印なので持たない）
export const placeOf = (r) =>
  ({
    talk: () => "#/chat",
    flow: () => (r.tab === "list" ? "#/yours" : "#/flow"),
    agents: () => "#/agents",
    chat: () => `#/agents/${encodeURIComponent(r.name)}`,
    retired: () => `#/retired/${encodeURIComponent(r.name)}`,
    settings: () => "#/settings",
  })[r.view]();

// 重ねるものも含めた URL
export function canonical(r) {
  const q = [];
  if (r.changes !== undefined) q.push(r.changes ? `changes=${encodeURIComponent(r.changes)}` : "changes");
  if (r.node) q.push(`node=${encodeURIComponent(r.node)}`);
  return `${placeOf(r)}${q.length ? `?${q.join("&")}` : ""}`;
}

// 画面の中で移るリンクの行き先。左クリックだけ（修飾キー・ほかのボタンはブラウザーに任せる）。ほかは null
export function inAppHref(href, e) {
  if (!href?.startsWith("#/") || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return null;
  return href;
}

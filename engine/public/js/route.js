// 行き先（URL の # 以降）の読み書き。DOM を持たない（試験が直接呼べるように）。app.js が使う。
import { workFocus } from "./refs-logic.js";

// 仕事の画面の行き先。tab は flow（全体の流れ）・list（あなたの番）・changes（履歴のパネル）。focus はノードの ID
const work = (tab, focus = null) => ({ view: "flow", tab, focus });

// 行き先：何も付いていない URL（アプリを開いたとき）と知らない行き先は、仕事の「全体の流れ」。
// #/todo/<ID>・#/tasks/<ID> は前の版の行き先（通知・ブックマーク・チャットの中に残る）で、同じノードに読み替える
export function parse(hash) {
  const [path] = (hash || "").replace(/^#\/?/, "").split("?");
  const [a, b] = path.split("/").map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });
  switch (a) {
    case "chat":
      return { view: "talk", focus: /^m\d+$/.test(b ?? "") ? b : null };
    case "flow":
    case "todo":
    case "tasks":
      return work("flow", b ? workFocus(b) : null); // s03 は s3（リンクと同じく数で比べる）
    case "yours":
      return work("list", b ? workFocus(b) : null);
    case "changes":
      return work("changes", b || null);
    case "agents":
      return b ? { view: "chat", name: b } : { view: "agents" };
    case "retired":
      return b ? { view: "retired", name: b } : { view: "agents" };
    case "settings":
      return { view: "settings" };
    default:
      return work("flow");
  }
}
const WORK_HASH = { flow: "#/flow", list: "#/yours", changes: "#/changes" };
export const canonical = (r) =>
  ({ talk: "#/chat", flow: r.view === "flow" ? `${WORK_HASH[r.tab]}${r.focus ? `/${encodeURIComponent(r.focus)}` : ""}` : "", agents: "#/agents", chat: `#/agents/${encodeURIComponent(r.name)}`, retired: `#/retired/${encodeURIComponent(r.name)}`, settings: "#/settings" })[r.view];

// 行き先の書き方をそろえるときの URL。basePlan の replace（飛ぶ ID を外すなど）があればそれ、なければ canonical のまま（# だけも、そろえる）
export const canonicalFix = (plan, want) => plan?.replace ?? want;

// チャットの中の m のリンク（#/chat/<m の ID>）を、ハッシュを変えずにその場で飛ぶための ID。修飾キー・中ボタンは、ブラウザーに任せる（null）
export function chatJumpId(href, e) {
  const id = /^#[/]chat[/](m[0-9]+)$/.exec(href ?? "")?.[1];
  if (!id || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return null;
  return id;
}

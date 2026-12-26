// 行き先（URL の # 以降）の読み書き。DOM を持たない（試験が直接呼べるように）。app.js が使う。
import { workFocus } from "./refs-logic.js";

// 行き先：何も付いていない URL（アプリを開いたとき）は TODO。知らない行き先も TODO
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
      return { view: "flow" };
    case "todo":
      return { view: "todo", focus: b || null };
    case "tasks":
      return { view: "tasks", focus: b ? workFocus(b) : null }; // #/tasks/s03 は s3（リンクと同じく数で比べる）
    case "changes":
      return { view: "changes", focus: b || null };
    case "agents":
      return b ? { view: "chat", name: b } : { view: "agents" };
    case "retired":
      return b ? { view: "retired", name: b } : { view: "agents" };
    case "settings":
      return { view: "settings" };
    default:
      return { view: "todo", focus: null };
  }
}
export const canonical = (r) =>
  ({ talk: "#/chat", flow: "#/flow", todo: `#/todo${r.focus ? `/${r.focus}` : ""}`, tasks: `#/tasks${r.focus ? `/${r.focus}` : ""}`, changes: `#/changes${r.focus ? `/${encodeURIComponent(r.focus)}` : ""}`, agents: "#/agents", chat: `#/agents/${encodeURIComponent(r.name)}`, retired: `#/retired/${encodeURIComponent(r.name)}`, settings: "#/settings" })[r.view];

// 行き先の書き方をそろえるときの URL。basePlan の replace（飛ぶ ID を外すなど）があればそれ、なければ canonical のまま（# だけも、そろえる）。詳細（plan なし）も canonical
export const canonicalFix = (plan, want) => plan?.replace ?? want;

// チャットの中の m のリンク（#/chat/<m の ID>）を、ハッシュを変えずにその場で飛ぶための ID。修飾キー・中ボタンは、ブラウザーに任せる（null）
export function chatJumpId(href, e) {
  const id = /^#[/]chat[/](m[0-9]+)$/.exec(href ?? "")?.[1];
  if (!id || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return null;
  return id;
}

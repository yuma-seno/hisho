// k113 B 班（チャット・TODO の詳細の決まり。talk-logic.js・dlg-nav.js・fold.js・turns.js）の変異試験。守る動きを 1 か所ずつ壊す。
//   bun dev/mutate/mutate.ts dev/mutate/cases/k113-b.ts
import { resolve } from "node:path";
const F = "engine/public/js/views/talk-logic.js";
const N = "engine/public/js/dlg-nav.js";
const FO = "engine/public/js/fold.js";

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine/public", "engine/test/talk-logic.test.ts", "engine/test/talk-inflight.test.ts", "engine/test/todo-dialog.test.ts", "package.json"],
  tests: (w: string) => ["talk-logic.test.ts", "talk-inflight.test.ts", "todo-dialog.test.ts"].map((f) => ({ name: f, cmd: ["bun", "test", `--cwd=${w}`, `engine/test/${f}`] })),
  killMs: 60000,
  mutations: [
    // 並べ方・数え落とさない
    { file: F, label: "並べ方：同じ ID を置き換えず古いまま", from: "byId.set(m.id, m);", to: "byId.has(m.id) || byId.set(m.id, m);" },
    { file: F, label: "並べ方：番号順に並べない", from: "[...byId.values()].sort((a, b) => numOf(a.id) - numOf(b.id))", to: "[...byId.values()]" },
    { file: F, label: "日の区切り：最初の 1 回しか入れない", from: "if (k !== last) out.push", to: "if (!last) out.push" },
    { file: F, label: "関連メッセージ：ほかの話の数を出さない", from: "Math.max(0, numOf(m.id) - numOf(sorted[i - 1].id) - 1)", to: "0" },
    { file: F, label: "一覧：知らない区分を捨てる", from: 'if (odd.length) groups.push({ turn: "odd", items: odd });', to: "" },
    // 送信の控え
    { file: F, label: "控え：入れた後も控えを消さない", from: "  inflightDrop(st, mem, ack.nonce);\n", to: "" },
    { file: F, label: "控え：画像の中身も localStorage に置く", from: "imageCount: imgs.length, ts })", to: "imageCount: imgs.length, images: imgs, ts })" },
    { file: F, label: "控え：残せなくても残せたと返す", from: "ts }) !== false;", to: "ts }) || true;" },
    { file: F, label: "控え：残せなくても画像を持ち続ける", from: "if (!ok) mem.delete(nonce);", to: "" },
    { file: F, label: "控え：画像を失った控えを lost にしない", from: "lost: (imageCount ?? 0) > images.length", to: "lost: false" },
    { file: F, label: "控え：画像が揃っていても lost にする", from: "> images.length }", to: ">= images.length }" },
    { file: F, label: "控え：エラーでも書く欄に戻さない", from: "return ack.error ? {", to: "return false ? {" },
    { file: F, label: "控え：エラーで戻すとき、詳細の欄の付け先を落とす", from: "return ack.error ? { text: f.text, todo: f.todo ?? null,", to: "return ack.error ? { text: f.text, todo: null," },
    { file: F, label: "控え：送り直しが新しい順", from: "(a.ts ?? 0) - (b.ts ?? 0)", to: "(b.ts ?? 0) - (a.ts ?? 0)" },
    { file: F, label: "控え：送り直しに控え以外のキーも混ぜる", from: ".filter((k) => k.startsWith(KEY))", to: ".filter((k) => k)" },
    { file: F, label: "控え：nonce が毎回同じ（時刻を使わない）", from: "`n${now.toString(36)}", to: "`n${(0).toString(36)}" },
    // 前の版の控え（images に中身）・引き取り・最初の窓での決め方
    { file: F, label: "前の版の控え：images の中身を捨てる", from: "mem.get(k.slice(KEY.length)) ?? kept;", to: "mem.get(k.slice(KEY.length)) ?? [];" },
    { file: F, label: "引き取り：移し先の同じ控えを上書きする", from: "to.get(k) === undefined && ", to: "" },
    { file: F, label: "引き取り：移しても元を消さない", from: "    from.del(k);\n", to: "" },
    { file: F, label: "最初の窓：書けているものを消さない", from: "if (written.has(f.nonce)) inflightDrop(st, mem, f.nonce);\n    else if", to: "if (false) inflightDrop(st, mem, f.nonce);\n    else if" },
    { file: F, label: "最初の窓：画像を失ったものを書く欄へ戻さない", from: "else if (f.lost) (inflightDrop(", to: "else if (false) (inflightDrop(" },
    { file: F, label: "送り直し：画像を失ったものも送る", from: "inflightRetry(st, mem).filter((f) => !f.lost)", to: "inflightRetry(st, mem)" },
    { file: F, label: "送る：読み取り専用でも送る", from: "if (readOnly) return", to: "if (false) return" },
    { file: F, label: "送る：詳細の欄の付け先（todo）を送らない", from: "...(todo ? { todo } : {})", to: "" },
    { file: F, label: "送る：控えが残せなくても送る", from: 'if (!inflightAdd(st, mem, nonce, f)) return "backup";', to: "inflightAdd(st, mem, nonce, f);" },
    { file: F, label: "送る：つながっていなくても控えを残す", from: '  inflightDrop(st, mem, nonce);\n  return "offline";', to: '  return "offline";' },
    // 送れなかったときの戻し先
    { file: F, label: "戻し先：詳細の欄から送ったものをチャットの欄へ戻す", from: "if (back.todo && !gone) return", to: "if (false) return" },
    { file: F, label: "戻し先：TODO がないときも詳細の欄へ戻す（出ない欄に戻る）", from: "const gone = !!back.todo && NO_TODO_RE.test(back.error);", to: "const gone = false;" },
    // 位置の予約
    { file: "engine/public/js/views/turns.js", label: "区分の名前：机の名前（記録に残る前の段）を引かない", from: "desk?.turnNames?.[v] ?? ", to: "" },
    { file: "engine/public/js/views/turns.js", label: "優先度：サーバーの判断を見ない", from: "x.ok ? x.ok.priority === false : ", to: "" },
    { file: "engine/public/js/views/turns.js", label: "優先度：100 を超えても通す", from: "x.priority <= 100", to: "x.priority <= 1000" },
    { file: "engine/public/js/refs-logic.js", label: "作業に移った t：どの作業にも当てはめる", from: "w.oldTodo === `t${k}`", to: "w.oldTodo" },
    { file: "engine/public/js/refs-logic.js", label: "作業に移った t：0 付きの番号を引けない", from: "w.oldTodo === `t${k}`", to: "w.oldTodo === `t${n}`" },
    // 詳細の履歴の印・閉じ方・外側の押下・Esc（dlg-nav）
    { file: N, label: "印：すでにある印を付け直す", from: "if (cur && Number.isInteger(cur.n)) return null;", to: "" },
    { file: N, label: "印：直接開いたものを入口とみなさない", from: "if (!prev) return { n: 1, root: true };", to: "if (!prev) return { n: 1, root: false };" },
    { file: N, label: "印：詳細の中で移っても列が伸びない", from: "n: (prev.mark?.n ?? 1) + 1", to: "n: 1" },
    { file: N, label: "印：入口の印を引き継がない", from: "root: prev.mark?.root ?? true", to: "root: false" },
    { file: N, label: "印：ほかの画面から開いたものも入口とみなす", from: "  return { n: 1, root: false };\n}", to: "  return { n: 1, root: true };\n}" },
    { file: N, label: "閉じ方：印がないものを戻り先のあるものとみなす", from: "mark ? mark.root !== false : true", to: "mark ? mark.root !== false : false" },
    { file: N, label: "閉じ方：戻り先のあるものを 1 件しか戻らない", from: "if (!root) return { go: -n };", to: "if (!root) return { go: -1 };" },
    { file: N, label: "閉じ方：入口の列を全部戻る（アプリの外へ出る）", from: "return { go: -(n - 1), thenReplace: fallback };", to: "return { go: -n, thenReplace: fallback };" },
    { file: N, label: "外側の押下：離した所を見ない", from: " && clickTarget === backdrop", to: "" },
    { file: N, label: "外側の押下：押した所を見ない", from: "downTarget === backdrop && ", to: "" },
    { file: N, label: "Esc：native の dialog が開いていても詳細を閉じる", from: 'if (modal) return "modal";', to: "" },
    { file: N, label: "Esc：メニューが開いていても詳細を閉じる", from: 'if (menu) return "menu";', to: "" },
    // 畳む・開くの控え（fold）
    { file: FO, label: "控え：既定に戻しても控えを残す", from: "if (open === dflt) delete all[k];", to: "if (false) delete all[k];" },
    { file: FO, label: "控え：真偽でない値も使う", from: 'typeof v === "boolean" ? v : dflt', to: "v ?? dflt" },
    { file: FO, label: "控え：前の版の開いていた控えを引き継がない", from: 'if (old === true) f.set("todo:done", true, false);', to: "" },
    { file: FO, label: "控え：前の版の控えを消さない", from: '  st.del("todo.doneOpen");\n', to: "" },
    // 文中の ID の行き先
    { file: "engine/public/js/refs-logic.js", label: "行き先：m が最後より先のものも通す", from: "k <= numOf(desk.chatLast)", to: "true" },
    { file: "engine/public/js/refs-logic.js", label: "行き先：m の最後のメッセージを含めない", from: "k <= numOf(desk.chatLast)", to: "k < numOf(desk.chatLast)" },
    { file: "engine/public/js/refs-logic.js", label: "行き先：m0 も通す", from: "k < 1) return false", to: "k < 0) return false" },
    { file: "engine/public/js/refs-logic.js", label: "行き先：ない作業も通す", from: '(desk.works ?? []).some((w) => w.id === `s${k}`)', to: "true" },
  ],
};

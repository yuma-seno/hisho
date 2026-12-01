// k113 レビュー指摘の直し（サーバー側）の変異試験。直したものを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/k113-fix.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const D = "engine/lib/core/desk.ts";
const V = "engine/lib/core/desk-view.ts";
const Y = "engine/lib/core/desk-types.ts";
const S = "engine/lib/adapters/files/desk-store.ts";
const U = "engine/lib/app/user-actions.ts";
const W = "engine/lib/web/ws.ts";
const L = "engine/lib/core/tools.ts";
const m = (file: string, label: string, from: string, to: string) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["desk.test.ts", "desk-chat.test.ts", "tools.test.ts", "app.test.ts", "ws-guard.test.ts", "desk-rules.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    // 1 文中の m は、最後のメッセージの ID から
    m(V, "文中の m：最後のメッセージの ID を渡さない", 'chatLast: d.messages.at(-1)?.id ?? ""', 'chatLast: ""'),
    // 6 画像を置く前に断る
    m(U, "送信：読み取り専用でも画像を置く", "      desk.writable();\n", ""),
    m(U, "送信：再送でも画像を置く", "      if (same) return { id: same.id, deliver: () => {} };\n", ""),
    m(U, "送信：画像を置いてから重複を見る", "const same = desk.messageOfNonce(a.nonce);", "const same = (env.attach(a.text, a.images), desk.messageOfNonce(a.nonce));"),
    m(D, "重複：別の nonce のメッセージを返す", "this.messages.findLast((x) => x.nonce === nonce)", "this.messages.findLast((x) => x.nonce !== nonce)"),
    // 7 追記に失敗しても番号を使い回さない
    m(
      D,
      "番号：追記のあとで進める（追記に失敗すると同じ番号を使う）",
      "id: `m${++this.msgSeq}`, ts: now()",
      "id: `m${this.msgSeq + 1}`, ts: now()",
    ),
    m(D, "番号：追記のあとで進める（その 2）", "    this.messages.push(m);\n    if (m.nonce) this.nonces.add(m.nonce);", "    this.messages.push(m);\n    this.msgSeq++;\n    if (m.nonce) this.nonces.add(m.nonce);"),
    // 5 読み取り専用などの例外は画面に知らせる（落ちない）
    m(W, "ws：例外を握らず落とす", "  try {\n    dispatch(ws, raw);\n  } catch (e) {", "  try {\n    dispatch(ws, raw);\n  } catch (e) {\n    throw e;"),
    m(W, "ws：失敗を画面に知らせない", 'ws.send(JSON.stringify({ type: "toast", text: `できなかった：${why}` }));', "void why;"),
    m(W, "ws：知らせの送信が失敗すると落ちる", "    try {\n      ws.send(JSON.stringify({ type: \"toast\"", "    {\n      ws.send(JSON.stringify({ type: \"toast\""),
    // 8 todoDetail の履歴は、その TODO の全件
    m(S, "履歴：絞るとき、違う TODO の行も返す", "if (todo === undefined || c.todo === todo) out.push(c);", "out.push(c);"),
    m(S, "履歴：絞るとき、その TODO の行を落とす", "(!key || l.includes(key))", "(!key || !l.includes(key))"),
    m(S, "履歴：絞らずに最後の 500 だけ返す", "      return out;\n    },\n    loadChatRead", "      return todo === undefined ? out : out.slice(-500);\n    },\n    loadChatRead"),
    m(D, "履歴：全件でなく机に持つ新しい分だけで作る", "this.store.loadChanges(id).map(normalizeChange)", "this.changes.filter((c) => c.todo === id)"),
    // 9 済んだ時刻が読めない TODO は捨てない
    m(Y, "保存：済んだ時刻が読めない TODO も捨てる", "!(Date.parse(doneAt) <= cut)", "Date.parse(doneAt) > cut"),
    m(Y, "保存：古い済んだものを捨てない", "!doneAt || !(Date.parse(doneAt) <= cut)", "true"),
    // 10 chat_read は、ない TODO を断る
    m(V, "chat_read：消した TODO のメッセージが残っていても断る", "&& !d.messages.some((m) => m.todos.includes(a.todo!))) throw", ") throw"),
    // k113-fix2：画像を置く前の確かめの順・読み直しの使い回し・済んだ欄は keepDone
    m(U, "送信：読み取り専用の確かめを再送より先にする（済んだ再送が失敗になる）", "      const same = desk.messageOfNonce(a.nonce);\n      if (same) return { id: same.id, deliver: () => {} };\n      desk.writable();", "      desk.writable();\n      const same = desk.messageOfNonce(a.nonce);\n      if (same) return { id: same.id, deliver: () => {} };"),
    m(V, "todo_list：済んだ欄に読めない済んだ時刻のものを出さない", "t.doneAt && keepDone(t.doneAt, cut)", "t.doneAt && Date.parse(t.doneAt) > cut"),
    m(V, "task_list：済んだ欄に読めない済んだ時刻のものを出さない", "w.doneAt && keepDone(w.doneAt, cut)", "w.doneAt && Date.parse(w.doneAt) > cut"),
    // 12 区分の名前は TURN_LABEL から作る
    m(L, "区分のエラー：名前を渡さない", "${t}（${TURN_LABEL[t]}）", "${t}"),
    m(D, "区分（机）：エラーに名前を渡さない", "${t}（${TURN_LABEL[t]}）", "${t}"),
  ],
};

// 秘書が書く前に、読んでいないユーザーの書き込みがあれば断る（t233）の変異試験。守る動き（印の照合・断り続けて受け取ったあとに通す・絞り込み・保存しない・断らない側に倒す・読み位置を進める・配線）を 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/k113-unseen-chat.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const DL = "engine/lib/core/delivery.ts";
const TR = "engine/lib/adapters/claude-code/transcript.ts";
const DR = "engine/lib/adapters/claude-code/driver.ts";
const TL = "engine/lib/core/tools.ts";
const RC = "engine/lib/core/recovery.ts";
const UA = "engine/lib/app/user-actions.ts";
const DT = "engine/lib/core/delivery-types.ts";
const TC = "engine/lib/app/tool-context.ts";
const WS = "engine/lib/web/ws.ts";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });
const EMPTY = "r = { seen: new Set(), results: 0, answered: 0 };"; // 確かめの答えが「何も印がない」

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine", "install", "base", "package.json", "bunfig.toml"],
  tests: (w: string) => ["tools.test.ts", "delivery.test.ts", "handoff.test.ts", "recovery.test.ts", "app.test.ts", "session.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    // 印の照合
    m(TR, "印の照合：聞かれたものを全部、印が出たことにする", "seen: new Set(ids.filter((id) => m.found.has(id))),", "seen: new Set(ids),"),
    m(TR, "印の照合：user 行の uuid を数えない", 'if (o.type === "user") for (const u of [o.uuid, ', 'if (o.type === "user") for (const u of ['),
    m(TR, "印の照合：まとめられた入力（mergedSendUuids）を数えない", "...(Array.isArray(o.mergedSendUuids) ? o.mergedSendUuids : [])]) if (want.has(u))", "]) if (want.has(u))"),
    m(TR, "印の照合：差し込み（queued_command）の印を数えない", 'if (o.type === "attachment" && want.has(o.attachment?.source_uuid))', 'if (o.type === "attachment" && 0 && want.has(o.attachment?.source_uuid))'),
    m(TR, "印の照合：起こす前に出ていた印も数える（ファイルの頭から読む）", "tail: { path, offset: offset ?? size }", "tail: { path, offset: 0 }"),
    m(TR, "印の照合：印でない行（ID が文中に出ただけ）も数える", "    markOf(o, want, m.found);\n    if (o.isSidechain) continue;", "    for (const id of ids) if (JSON.stringify(o).includes(id)) m.found.add(id);\n    if (o.isSidechain) continue;"),
    m(DR, "印の照合：起こすときに、印の読み始めを控えない（起こしたあとの印を頭から読む）", "      if (spec.sessionId) marks.set(spec.sessionId, startMarks(transcriptPath(spec.sessionId)));\n", ""),
    m(DR, "印の照合：変わった会話 ID の新しいファイルを、末尾から読む", "startMarks(transcriptPath(id), 0)", "startMarks(transcriptPath(id))"),
    m(DR, "印の照合：release で印の控えを捨てない", "void (tails.delete(id), marks.delete(id))", "void tails.delete(id)"),
    m(DL, "印の照合：taken（実行体が取り込んだと知らせたもの）を見たとみなさない", "this.inflight.filter((d) => d.chat && !d.taken)", "this.inflight.filter((d) => d.chat)"),
    m(DL, "印の照合：印の出たものも断る", "      if (r.seen.has(d.id)) continue;\n", ""),
    // 断り続ける・通す条件（モデルが断りの結果を受け取ったあと）
    m(DL, "通す条件：受け取ったあとでも、断り続ける", "if (at !== undefined && r.answered > at) continue;", "if (at !== undefined && 0) continue;"),
    m(DL, "通す条件：断った次の呼びで通す（1 回まで）", "if (at !== undefined && r.answered > at) continue;", "if (at !== undefined) continue;"),
    m(DL, "通す条件：断った時点の数えを控えない（断り続ける）", "      if (at === undefined) this.refused.set(d.id, r.results);\n", ""),
    m(DL, "通す条件：断った時点の数えを 0 で控える（すぐ通る）", "this.refused.set(d.id, r.results)", "this.refused.set(d.id, 0)"),
    m(DL, "通す条件：断った時点と同じ数の発言でも受け取ったとみなす", "r.answered > at", "r.answered >= at"),
    m(TR, "通す条件：ツール結果を数えない", "m.results++;", ";"),
    m(TR, "通す条件：本体の発言を数えない", "m.answered = m.results;", ";"),
    m(TR, "通す条件：サブエージェントの行も数える", "    if (o.isSidechain) continue;\n", ""),
    m(TR, "通す条件：ツール結果でないユーザー行も、結果に数える", 'if (o.type === "user" && Array.isArray(o.message?.content) && o.message.content.some((c: any) => c?.type === "tool_result"))', 'if (o.type === "user")'),
    m(TR, "通す条件：発言の行を読まない（数えが進まない）", " || l.includes('\"type\":\"assistant\"')", ""),
    m(TR, "通す条件：作り直した控えの数えを、古い目印と同じ桁から始める", "marksSeq += 1_000_000", "marksSeq += 0"),
    m(DL, "通す条件：起こし直しで、断った控えを消さない", "    this.refused.clear(); // 落ちたあとの届け直しは、断った控えから外さない\n", ""),
    // 読み位置を進める（長く起きている会話で、最初の確かめを重くしない）
    m(TR, "読み位置：聞くものがなくても、末尾へ進めない", "      m.tail.offset = statSync(m.tail.path).size;\n", ""),
    m(DL, "読み位置：手すきになっても、末尾へ進めない", "      this.driver.readMarks?.(this.id, []); // 手すきの間の印は数えない（読み位置を末尾へ進める）\n", ""),
    // 絞り込み
    m(DL, "絞り込み：チャットの書き込みでなくても聞く（chat の有無を見ない）", "this.inflight.filter((d) => d.chat && !d.taken)", "this.inflight.filter((d) => !d.taken)"),
    // 断らない側に倒す
    m(DL, "断らない側：確かめが答えなければ断る", "    if (!r) return [];\n", `    if (!r) ${EMPTY}\n`),
    m(DL, "断らない側：読めなくて投げたら断る", "    } catch {\n      return [];\n    }\n    if (!r)", `    } catch {\n      ${EMPTY}\n    }\n    if (!r)`),
    // 保存しない・全文を返す
    m(TL, "保存しない：断る前に保存する", ["const unseen = ctx.takeUnseenChat();\n        if (unseen.length) throw new Error(", '.join("\\n\\n")}`);\n        const r = desk.chatPost'], ["const unseen = ctx.takeUnseenChat();\n        if (unseen.length) throw (desk.chatPost(SECRETARY, { text: a.text, todos: a.todos, urgent: a.urgent }), new Error(", '.join("\\n\\n")}`));\n        const r = desk.chatPost']),
    m(TL, "断る：確かめない", "const unseen = ctx.takeUnseenChat();", "const unseen: { m: string; text: string }[] = [];"),
    m(TL, "全文を返す：断りの本文に新着の本文を入れない", '\\n\\n${unseen.map((u) => u.text).join("\\n\\n")}`);', "`);"),
    m(TL, "全文を返す：断りの本文に新着の ID を入れない", '（${unseen.map((u) => u.m).join("・")}）', "（）"),
    // ID の受け渡し・配線
    m(UA, "受け渡し：チャットの書き込みの ID を付けずに届ける", "chatNotice(desk, r.message), r.message.id) };", "chatNotice(desk, r.message)) };"),
    m(WS, "配線：画面の送信から会話へ、チャットの書き込みの ID を渡さない", "sessionFor(to).deliver(text, { user: true, chat })", "sessionFor(to).deliver(text, { user: true })"),
    m(TC, "配線：秘書の道具の確かめが、会話の確かめを呼ばない", "takeUnseenChat: () => self.takeUnseenChat(),", "takeUnseenChat: () => [],"),
    m(DT, "受け渡し：配送にチャットの書き込みの ID を持たせない", "  chat: o.chat,\n  onSettled", "  onSettled"),
    m(DL, "受け渡し：控え（pending）にチャットの書き込みの ID を残さない", "...(chat ? { chat } : {}) }))", "}))"),
    m(RC, "受け渡し：起こし直しの届け直しで、ID を引き継がない", "covers: p.covers, chat: p.chat }", "covers: p.covers }"),
  ],
};

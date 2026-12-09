// チャットが最新から遠く開く不具合（t236）の直しの変異試験。守る動きを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/t236.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const L = "engine/public/js/views/talk-logic.js";
const N = "engine/public/js/dlg-nav.js";
const V = "engine/lib/core/desk-view.ts";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["talk-place.test.ts", "talk-logic.test.ts", "talk-inflight.test.ts", "desk-chat.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    // 返事の突き合わせ
    m(L, "classify：手元の先頭との照合をしない（先頭が変わっても古い分として足す）", "b === pendingBefore && b === headId) return", "b === pendingBefore) return"),
    m(L, "classify：頼んだ before との照合をしない", "b === pendingBefore && b === headId) return", "b === headId) return"),
    m(L, "classify：before がない返事を捨てる（最初の窓が来ない）", 'if (b === undefined || b === null) return "first";', 'if (b === undefined || b === null) return "drop";'),
    m(L, "applyReply：捨てるとき、返事の中身を入れてしまう", "if (kind === \"drop\") return { ...st, kind };", "if (kind === \"drop\") return { kind, items: mergeItems(st.items, reply.items ?? []), hasMore: st.hasMore, pendingBefore: st.pendingBefore };"),
    m(L, "applyReply：古い分を足したあと、頼みを空にしない", "hasMore: !!reply.hasMore, pendingBefore: null, replaced: false };", "hasMore: !!reply.hasMore, pendingBefore: st.pendingBefore, replaced: false };"),
    m(L, "applyReply：窓で置き換わっても、古い頼みを残す", "pendingBefore: stale ? null : st.pendingBefore, replaced: r.replaced };", "pendingBefore: st.pendingBefore, replaced: r.replaced };"),
    // 窓の混ぜ方
    m(L, "mergeWindow：離れていなくても置き換える（hasMore だけで判定）", "if (gap && hasMore) return", "if (hasMore) return"),
    m(L, "mergeWindow：離れていれば hasMore でなくても置き換える", "if (gap && hasMore) return", "if (gap) return"),
    m(L, "mergeWindow：置き換えない（離れていても混ぜる）", "if (gap && hasMore) return", "if (false) return"),
    m(L, "mergeWindow：離れているかの判定が 1 ずれる（隣り合っても離れた扱い）", "numOf(items.at(-1).id) + 1 < numOf(w[0].id)", "numOf(items.at(-1).id) + 1 <= numOf(w[0].id)"),
    m(L, "mergeWindow：混ぜたあとの hasMore を、いつも窓のものにする", "? !!localHasMore : !!hasMore, replaced: false };", "? !!hasMore : !!hasMore, replaced: false };"),
    m(L, "mergeWindow：混ぜたあとの hasMore を、いつも手元のものにする", "? !!localHasMore : !!hasMore, replaced: false };", "? !!localHasMore : !!localHasMore, replaced: false };"),
    // 位置の持ち主
    m(L, "nextIntent：大きさの変化などでも下にする", "    default:\n      return intent;", "    default:\n      return BOTTOM;"),
    m(L, "nextIntent：大きさの変化などで FREE にする", "    default:\n      return intent;", "    default:\n      return FREE;"),
    m(L, "nextIntent：ユーザーでない scroll でも変える（自分で置いた動きで持ち主が変わる）", "if (!ev.user) return intent;", ""),
    m(L, "nextIntent：下から離れても FREE にしない", "if (!ev.user) return intent;\n      return ev.fromBottom <= NEAR_BOTTOM ? BOTTOM : FREE;", "if (!ev.user) return intent;\n      return BOTTOM;"),
    m(L, "nextIntent：下に戻っても BOTTOM にしない", "if (!ev.user) return intent;\n      return ev.fromBottom <= NEAR_BOTTOM ? BOTTOM : FREE;", "if (!ev.user) return intent;\n      return FREE;"),
    m(L, "nextIntent：下の判定の境が 1 ずれる", "if (!ev.user) return intent;\n      return ev.fromBottom <= NEAR_BOTTOM ?", "if (!ev.user) return intent;\n      return ev.fromBottom < NEAR_BOTTOM ?"),
    m(L, "nextIntent：自分の送信でなくても新着で下へ引っ張る", "return ev.own ? BOTTOM : intent;", "return BOTTOM;"),
    m(L, "nextIntent：自分の送信の新着でも下にしない", "return ev.own ? BOTTOM : intent;", "return intent;"),
    m(L, "nextIntent：送信で下にしない", '    case "open":\n    case "send":\n    case "latest":', '    case "open":\n    case "latest":'),
    m(L, "nextIntent：探すのをやめても、飛び先を残す", 'case "giveup":\n      return ev.fromBottom <= NEAR_BOTTOM ? BOTTOM : FREE;', 'case "giveup":\n      return intent;'),
    m(L, "nextIntent：探し始めても飛び先にしない", '    case "jump":\n    case "seek":\n      return { msg: ev.id };', '    case "jump":\n      return { msg: ev.id };\n    case "seek":\n      return intent;'),
    m(L, "planPlace：ユーザーが触っている間も置く", 'if (userActive) return anchored ? "keep" : "none";', ""),
    m(L, "planPlace：読み足しの位置合わせを、触っている最中はしない（上端で中身が飛ぶ）", 'if (userActive) return anchored ? "keep" : "none";', 'if (userActive) return "none";'),
    m(L, "planPlace：触っている最中は、位置合わせでないものも置く", 'if (userActive) return anchored ? "keep" : "none";', 'if (userActive) return "keep";'),
    m(L, "planPlace：下でなくても下へ置く", "if (intent === BOTTOM) return", "if (true) return"),
    m(L, "userGate：自分で置いても操作の窓を閉じない（自分の scroll をユーザーのものと取り違える）", "    placed() {\n      held = false;\n      until = 0;\n    },", "    placed() {},"),
    m(L, "userGate：押している状態の古さを見ない（離した知らせが来ないと置けなくなる）", "(held && now() - stamp < stale)", "held"),
    m(L, "userGate：押している間の scroll で窓を延ばさない", "if (on) (stamp = now()), held || (until = now() + quiet);", "if (on) held || (until = now() + quiet);"),
    m(L, "userGate：離したあとの余韻がない", "until = now() + quiet;\n    },\n    poke", "until = 0;\n    },\n    poke"),
    // 自分の送信の見分け
    m(L, "inflightHas：控えがなくても自分のものとする", "!!nonce && st.get(KEY + nonce) !== undefined", "!!nonce"),
    m(L, "inflightHas：自分のものでも違うとする", "!!nonce && st.get(KEY + nonce) !== undefined", "false"),
    // 探す上限
    m(L, "seekStep：上限を超えても探し続ける", 'return seek >= max ? "giveup" : "more";', 'return "more";'),
    m(L, "seekStep：上限に届く前に諦める", 'return seek >= max ? "giveup" : "more";', 'return seek >= max - 1 ? "giveup" : "more";'),
    m(L, "seekStep：これ以上古いものがなくても探し続ける", 'if (!hasMore) return "none";', ""),
    // 行き先
    m(N, "basePlan：飛んだあと URL を #/chat に戻さない", 'if (r.view === "talk" && r.focus) return { act: cur.sameView ? "jump" : "show", hash: "#/chat", replace: "#/chat" };', 'if (r.view === "talk" && r.focus) return { act: cur.sameView ? "jump" : "show", hash: want, replace: null };'),
    m(N, "basePlan：出ているチャットへ飛ばず、描き直す", 'act: cur.sameView ? "jump" : "show", hash: "#/chat"', 'act: "show", hash: "#/chat"'),
    m(N, "basePlan：同じ画面に戻っても描き直す", "if (cur.sameView && cur.shownHash === want) return", "if (false) return"),
    m(N, "basePlan：出している画面の URL を見ずに描き直さない", "if (cur.sameView && cur.shownHash === want) return", "if (cur.sameView) return"),
    // サーバー
    m(V, "chatWindow：頼まれた before を返さない（ない ID の返事を最初の窓と取り違える）", "...(asked ? { before: asked } : {})", ""),
  ],
};

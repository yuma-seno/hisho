// チャットが最新から遠く開く不具合（t236）の、レビューの直しの変異試験。守る動きを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/t236-review.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const L = "engine/public/js/views/talk-logic.js";
const R = "engine/public/js/route.js";
const V = "engine/lib/core/desk-view.ts";
const C = "engine/public/style.css";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["talk-review.test.ts", "talk-place.test.ts", "talk-imgsize.test.ts", "desk-chat.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    // seekStep：待つ（wait）と、ないとして外す（none）
    m(L, "seekStep：最初の窓の前に、手元が空のときを待たずに none にする", 'if (!items.length) return win ? "none" : "wait";', 'if (!items.length) return "none";'),
    m(L, "seekStep：手元より新しくても待たない", 'if (n > last) return win ? "none" : "wait";', ""),
    m(L, "seekStep：手元より新しいかの向きが逆", 'if (n > last) return win ? "none" : "wait";', 'if (n < last) return win ? "none" : "wait";'),
    m(L, "seekStep：最初の窓の前の、待つべきものを none にする", 'if (n > last) return win ? "none" : "wait";', 'if (n > last) return "none";'),
    m(L, "seekStep：形の違う ID を探し続ける（none にしない）", 'if (!n) return "none";', ""),
    m(L, "seekStep：これ以上古いものがなくても探し続ける", 'if (!hasMore) return "none";', ""),
    m(L, "seekPlan：wait で focus を外す", 'default:\n      return { event: null, more: false, flash: false, clear: false, toast: false, place: false };', 'default:\n      return { event: null, more: false, flash: false, clear: true, toast: false, place: false };'),
    m(L, "seekPlan：none で focus を外さない", 'return { event: "latest", more: false, flash: false, clear: true, toast: false, place: true };', 'return { event: "latest", more: false, flash: false, clear: false, toast: false, place: true };'),
    m(L, "seekPlan：none でいちばん下へ置かない", 'return { event: "latest", more: false, flash: false, clear: true, toast: false, place: true };', 'return { event: "latest", more: false, flash: false, clear: true, toast: false, place: false };'),
    m(L, "seekPlan：諦めても知らせない", 'event: "giveup", more: false, flash: false, clear: true, toast: true', 'event: "giveup", more: false, flash: false, clear: true, toast: false'),
    m(L, "seekPlan：読み足さない", 'return { event: "seek", more: true,', 'return { event: "seek", more: false,'),
    // 最初の窓の置き換え（replaced）と hasMore
    m(L, "mergeWindow：置き換えたのに replaced を立てない", "hasMore: true, replaced: true }", "hasMore: true, replaced: false }"),
    m(L, "mergeWindow：置き換えたとき、hasMore を手元のものにする", "hasMore: true, replaced: true }", "hasMore: !!localHasMore, replaced: true }"),
    m(L, "applyReply：最初の窓の replaced を返さない", "replaced: r.replaced };", "replaced: false };"),
    m(L, "applyReply：古い分の読み足しで hasMore を手元のままにする", "hasMore: !!reply.hasMore, pendingBefore: null, replaced: false };", "hasMore: st.hasMore, pendingBefore: null, replaced: false };"),
    // 操作の窓（touch の延ばし・古さの打ち切り）
    m(L, "userGate：押しているのが古くなっても、操作中のまま（打ち切らない）", "active: () => (held && now() - stamp < stale) || now() < until,", "active: () => held || now() < until,"),
    m(L, "userGate：打ち切りの境が 1 ずれる（3 秒ちょうどで切れない）", "now() - stamp < stale", "now() - stamp <= stale"),
    m(L, "userGate：押した時刻を控えない（hold が時刻を延ばさない）", "held = true;\n      stamp = now();", "held = true;"),
    m(L, "gestureEvents：touchmove で時刻を延ばさない", "touchmove: () => gate.hold(),", "touchmove: () => {},"),
    m(L, "gestureEvents：touchend で窓を閉じない", "const end = () => (gate.release(), after());", "const end = () => after();"),
    m(L, "gestureEvents：touchend で置き直しを頼まない", "const end = () => (gate.release(), after());", "const end = () => gate.release();"),
    m(L, "gestureEvents：touchcancel を受けない", "touchcancel: end }", "touchcancel: () => {} }"),
    // scroll がユーザーのものか・探すのをやめたあとの位置
    m(L, "isUserScroll：操作の最中でもユーザーとしない", "=> !!active || expectTop === null", "=> expectTop === null"),
    m(L, "isUserScroll：自分で置いた位置と違っても、ユーザーとしない", "Math.abs(top - expectTop) > SELF_TOL", "false"),
    m(L, "isUserScroll：誤差の境が 1 ずれる", "Math.abs(top - expectTop) > SELF_TOL", "Math.abs(top - expectTop) >= SELF_TOL"),
    m(L, "isUserScroll：置く前（expectTop なし）をユーザーとしない", "expectTop === null || expectTop === undefined || Math.abs", "Math.abs"),
    // 自分で目印を持つ（FREE のとき、高さが変わっても見ているものを動かさない）
    m(L, "pickAnchor：画面の上端にかかる判定が 1 ずれる（下端がちょうど上端のものを含める）", "if (rectAt(mid).bottom > logTop)", "if (rectAt(mid).bottom >= logTop)"),
    m(L, "pickAnchor：上端ではなく、上端より下の最初のものを取る", "if (rectAt(mid).bottom > logTop)", "if (rectAt(mid).top > logTop)"),
    m(L, "pickAnchor：上端からの距離を、下端で測る", "off: r.top - logTop,", "off: r.bottom - logTop,"),
    m(L, "pickAnchor：そのときの scrollTop を控えない", "top: scrollTop };", "top: 0 };"),
    m(L, "anchorDelta：補正の向きが逆", "top - logTop - off", "top - logTop + off"),
    m(L, "anchorDelta：上端からの距離を使わない（上端に合わせてしまう）", "top - logTop - off", "top - logTop"),
    m(L, "shiftAnchor：ユーザーが動かした分を進めない", "const off = a.off - (scrollTop - a.top);", "const off = a.off;"),
    m(L, "shiftAnchor：進める向きが逆", "const off = a.off - (scrollTop - a.top);", "const off = a.off + (scrollTop - a.top);"),
    m(L, "shiftAnchor：離れても取り直さない", "Math.abs(off) > clientHeight", "false"),
    m(L, "shiftAnchor：取り直しの境が 1 ずれる", "Math.abs(off) > clientHeight", "Math.abs(off) >= clientHeight"),
    m(L, "shiftAnchor：進めたあとの scrollTop を控えない", "anchor: { ...a, off, top: scrollTop }", "anchor: { ...a, off }"),
    // 画像の高さの上限（160）
    m(L, "BUBBLE_IMG_MAX_H：style.css と違う値", "export const BUBBLE_IMG_MAX_H = 160;", "export const BUBBLE_IMG_MAX_H = 161;"),
    m(C, "style.css：吹き出しの画像の max-height を変える", ".bubble-imgs img { max-width: 180px; max-height: 160px;", ".bubble-imgs img { max-width: 180px; max-height: 150px;"),
    m(C, "style.css：固定が使えない端末（own-hold）で、固定を切らない", ".log.own-hold { overflow-anchor: none; }", ".log.own-hold { }"),
    m(C, "style.css：固定が使える端末でも、固定を切る", ".log { flex: 1; overflow-y: auto;", ".log { flex: 1; overflow-y: auto; overflow-anchor: none;"),
    // 本文の使い回しの印
    m(L, "bodyKey：ID らしい本文でも机の印を入れない", 'hasRefText(text) ? refSig(desk) : ""', '""'),
    m(L, "bodyKey：どの本文にも机の印を入れる（使い回せない）", 'hasRefText(text) ? refSig(desk) : ""', "refSig(desk)"),
    m(L, "refSig：TODO の並びを入れない", '(desk.todos ?? []).map((t) => t.id).join(",")', '""'),
    // 画像の控え：複数のタブ・書けなかった・読み込めなかった
    m(L, "imgSizes：書くとき端末の控えを読み直さない（ほかのタブの分を消す）", "const disk = readSizes(st);\n    const merged", "const disk = new Map();\n    const merged"),
    m(L, "imgSizes：端末の控えを混ぜない", "for (const [k, v] of disk) merged.set(k, v);", ""),
    m(L, "put：端末の控えの寸法を見ない（別のタブが書いた同じ寸法を、書き直す）", "const old = readSizes(st).get(key) ?? map.get(key);", "const old = map.get(key);"),
    m(L, "put：書けなくても true を返す", "return st.set(IMG_STORE_KEY, [...map].map(([k, v]) => [k, v[0], v[1]])) !== false;", "return st.set(IMG_STORE_KEY, [...map].map(([k, v]) => [k, v[0], v[1]])) !== false || true;"),
    m(L, "forget：消さない", "return save((m) => m.delete(key));", "return true;"),
    m(L, "forget：なくても消した扱いにする", "if (!key || !(map.has(key) || readSizes(st).has(key))) return false;", "if (!key) return false;"),
    m(L, "imgFail：付けた枠を外さない", 'im.removeAttribute("width");\n  im.removeAttribute("height");\n  return sizes.forget', "return sizes.forget"),
    m(L, "imgFail：控えを忘れない", 'return sizes.forget(imgKey(im.getAttribute("src")));', "return false;"),
    // 行き先
    m(R, "canonicalFix：置き換え先がなければ、何もしない（null のまま）", "plan?.replace ?? want", "plan?.replace"),
    m(R, "canonicalFix：置き換え先を使わない", "plan?.replace ?? want", "want"),
    m(R, "chatJumpId：左クリック以外でも飛ぶ", "e.button !== 0 || ", ""),
    m(R, "chatJumpId：Ctrl を押していても飛ぶ", "e.ctrlKey || ", ""),
    m(R, "chatJumpId：m の ID 以外でも飛ぶ", "(m[0-9]+)$/.exec", "([a-z][0-9]+)$/.exec"),
    m(R, "chatJumpId：後ろに続くものがあっても飛ぶ", "(m[0-9]+)$/.exec", "(m[0-9]+)/.exec"),
    m(R, "canonical：チャットの飛び先を URL に残す", 'talk: "#/chat",', 'talk: `#/chat${r.focus ? "/" + r.focus : ""}`,'),
    m(R, "parse：作業の飛び先を数にそろえない", "focus: b ? workFocus(b) : null", "focus: b || null"),
    // サーバー：ない before は空
  ],
};

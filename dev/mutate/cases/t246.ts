// 画面が裏から戻ったときのつなぎ直し（conn.js）の変異試験。戻ったときの確かめ・捨てる判定・待たずにつなぎ直す・取りこぼし分を頼み直す入口を壊すと、試験が落ちるか
//   bun dev/mutate/mutate.ts dev/mutate/cases/t246.ts
import { join, resolve } from "node:path";

const C = "engine/public/js/conn.js";
const A = "engine/public/js/app.js";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => [{ name: "conn-resume.test.ts", cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, "test/conn-resume.test.ts"] }],
  killMs: 60000,
  mutations: [
    m(C, "戻ったとき：生きているかの確かめ（desk）を頼まない", 'if (ws.readyState === OPEN) send({ type: "desk" });', ""),
    m(C, "戻ったとき：返事が来なくても捨ててつなぎ直さない", "probeTimer = setTimer(() => ((probeTimer = null), drop()), probeMs);", "probeTimer = setTimer(() => (probeTimer = null), probeMs);"),
    m(C, "戻ったとき：何か返っても生きているとみなさない", "      stopProbe(); // 何か返った：生きている\n", ""),
    m(C, "戻ったとき：切れているつなぎを、確かめを待たずに捨てない", "if (ws.readyState > OPEN) return drop();", ""),
    m(C, "戻ったとき：つなぎ直しの待ちを飛ばさない", "if (retryTimer !== null) return (retry = 0), connect();", "if (retryTimer !== null) return;"),
    m(C, "つなぎ直し：予約した待ちを消さず、二重につなぐ", "    if (retryTimer !== null) clearTimer(retryTimer);\n    retryTimer = null;\n    const sock", "    const sock"),
    m(C, "つなぎ直し：捨てたつなぎの遅れた知らせを受け続ける", "old.onopen = old.onmessage = old.onclose = null;", ""),
    m(C, "つなぎ直し：捨てるとき切れたと配らない", "    if (up) (up = false), emit(\"@close\");", "    if (up) up = false;"),
    m(C, "戻ったとき：確かめを重ねて頼む（続けて来る出来事で時間を延ばす）", "if (probeTimer !== null) return; // すでに確かめている", "if (probeTimer !== null) stopProbe();"),
    m(C, "つなぎ直し：つながっても待ちを 1 秒に戻さない", "      retry = 0;\n      up = true;", "      up = true;"),
    m(C, "戻ったとき：裏に回るときも呼ぶ", 'doc.visibilityState === "visible" && revive()', "revive()"),
    m(C, "戻ったとき：ネットが戻った出来事を拾わない", 'win.addEventListener("online", revive);', ""),
    m(C, "戻ったとき：履歴から戻った出来事を拾わない", 'win.addEventListener("pageshow", revive);', ""),
    m(A, "画面の入口：戻ったときの出来事を結ばない", "resumeEvents(document, window, revive);", ""),
  ],
};

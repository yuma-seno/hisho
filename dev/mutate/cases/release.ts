// release：エンジンの確かめ（Release を読む・1 日 1 回・版ごと 1 回・7 日の失敗の知らせ）と、戻し（restoreCurrent の比べ・selfCommand の実のパス）の変異試験。
// 守る動きを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。1 つ落ちれば足りる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/release.ts [ラベルの絞り込み]
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const W = "engine/lib/boot/release-watch.ts";
const R = "install/release.cjs";
const U = "engine/lib/boot/update-watch.ts";
const S = "engine/lib/boot/self-cmd.ts";
const V = "engine/lib/boot/service.ts";
const G = "engine/lib/boot/wiring.ts";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "install", "package.json", "bunfig.toml"],
  tests: (w: string) => ["release.test.ts", "release-watch.test.ts", "update.test.ts", "wiring.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    // 版ごとに 1 回
    m(W, "版ごとに 1 回：知らせた版より新しいかを見ない（同じ版を毎日知らせる）", "release.compareVersion(list[0].version, st.notified) > 0", "true"),
    m(W, "版ごとに 1 回：知らせたことを控えない", "st = { ...st, notified: list[0].version };", "st = { ...st };"),
    m(W, "版ごとに 1 回：届けられなくても知らせたことにする", "if (d.tell(noticeText(d.repo, cur, list))) {", "if ((d.tell(noticeText(d.repo, cur, list)), true)) {"),
    // 24 時間の間隔
    m(W, "24 時間：間隔を見ない（30 秒ごとに GitHub を叩く）", "now - st.checkedAt < CHECK_MS", "now - st.checkedAt < 0"),
    m(W, "24 時間：確かめた時刻を控えない（起こし直すたびに確かめる）", "st = { ...st, checkedAt: now, okAt: st.okAt ?? now };", "st = { ...st, okAt: st.okAt ?? now };"),
    m(W, "24 時間：間隔が 25 時間", "export const CHECK_MS = 24 * 60 * 60_000;", "export const CHECK_MS = 25 * 60 * 60_000;"),
    // Release が無いとき・404・繋がらないときに黙る
    m(R, "黙る：404（Release が無い・公開前）を失敗として投げる", "if (res.status === 404) return [];", ""),
    m(R, "黙る：繋がらないとき、投げずに「無い」として扱う（失敗に数えない）", "throw new Error(`繋がらない：${e?.message ?? e}`);", "return [];"),
    m(W, "黙る：失敗をすぐ知らせる（7 日を待たない）", "now - st.okAt! >= FAIL_WARN_MS", "true"),
    m(W, "黙る：失敗の知らせを 1 回に絞らない", "!st.warned && now - st.okAt!", "now - st.okAt!"),
    m(W, "黙る：最初の確かめの時刻を入れない（初めから失敗し続けると数え始められない）", "okAt: st.okAt ?? now };", "okAt: st.okAt };"),
    m(W, "黙る：成功しても失敗の知らせの印を戻さない", "st = { ...st, okAt: now, warned: false };", "st = { ...st, okAt: now };"),
    m(W, "黙る：成功しても最後の成功の時刻を更新しない", "st = { ...st, okAt: now, warned: false };", "st = { ...st, warned: false };"),
    // Release の読み方
    m(R, "Release：下書きを除かない", "!r.draft && ", ""),
    m(R, "Release：プレリリースを除かない", "!r.prerelease && ", ""),
    m(R, "Release：今の版以前も入れる（isNewer を見ない）", "if (m && isNewer(m[1], current, bad))", "if (m)"),
    m(R, "Release：新しい順に並べない", "return out.sort((a, b) => compareVersion(b.version, a.version));", "return out;"),
    m(R, "Release：形の違うタグ（v1.2.3-rc1 など）も入れる", String.raw`/^v(\d+\.\d+\.\d+)$/`, String.raw`/^v(\d+\.\d+\.\d+)/`),
    m(R, "Release：403・429 を失敗にしない（応答の中身を読もうとして空として扱う）", "if (!res.ok) throw new Error(`GitHub が ${res.status} を返した`);", "if (!res.ok) return [];"),
    // 知らせの文
    m(W, "知らせの文：本文を囲まない", "const f = fence(body);", "const f = \"\";"),
    m(W, "知らせの文：長さの上限を見ない", "all.length > BODY_MAX ? all.slice(0, cut) : all", "all"),
    m(W, "知らせの文：本文の ``` で囲みが閉じる", "Math.max(3, ...runs.map((r) => r.length + 1))", "3"),
    // 控えの形（手で直された release.json）
    m(W, "控え：notified の形を確かめない（文字列でも通す）", String.raw`typeof v === "string" && /^\d+\.\d+\.\d+$/.test(v)`, "true"),
    m(W, "控え：okAt の形を確かめない（数でなくても通す）", 'take("okAt", isNum);', 'take("okAt", () => true);'),
    m(W, "知らせの文：3,000 字の切り目がサロゲートペアの前半でも切る", "if (last >= 0xd800 && last <= 0xdbff) cut--;", ""),
    // 既定の組み立て（enabled・current を差し替えない道）
    m(W, "既定：current を常に 0.0.0 とみなす", "io.current ?? (() => stage.currentVersion(o.home))", 'io.current ?? (() => "0.0.0")'),
    m(W, "既定：版の写しの外（リポジトリから動かしている）でも確かめる", "io.enabled ?? (() => stage.isVersionCopy(o.home, o.selfRoot))", "io.enabled ?? (() => true)"),
    m(W, "既定：repository を読めなくても確かめに行く（例外を取っておかない）", "if (repoError) throw repoError;", ""),
    // 動くのは版の写しからだけ
    m(W, "版の写しの外でも確かめる", "if (busy || !d.enabled()) return;", "if (busy) return;"),
    m(W, "今の版が読めなくても確かめる（版を決めずに GitHub を叩く）", "if (!cur) return;", ""),
    // つなぎ
    m(G, "つなぎ：確かめを更新の間隔でなく 1 分ごとに呼ぶ", "io.every(io.releaseTick, io.updateMs);", "io.every(io.releaseTick, 60_000);"),
    // 戻し
    m(U, "restoreCurrent：current が試していた版か比べずに戻す", "if (tried !== undefined && currentVersionName(home) !== tried) return false;", ""),
    m(U, "restoreCurrent：比べが逆（試していた版のときに戻さない）", "currentVersionName(home) !== tried) return false;", "currentVersionName(home) === tried) return false;"),
    m(V, "service.ts：試した版（tried）を restoreCurrent に渡さない", "restoreCurrent(home, selfDir, tried)", "restoreCurrent(home, selfDir)"),
    m(V, "service.ts：試した版を version() で控えない", "version: () => (tried = currentVersionName(home)),", "version: () => currentVersionName(home),"),
    m(S, "selfCommand：bun を実のパスにしない（current 越しのまま）", "bun = realpathSync(execPath);", "bun = execPath;"),
  ],
};

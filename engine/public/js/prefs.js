// この端末だけの設定（localStorage の ws.*。サーバーには送らない）。設定の画面が書き、画面の側が読む。
// 明るさ（theme-boot.js）と同じく、この端末の中だけで効く。読むだけの関数は DOM を持たない（試験が直接呼べるように）
import { store } from "./util.js";

// 変えたことを、この画面の聞き手（書く欄の案内など）に知らせる
const listeners = new Set();
export const onPrefs = (f) => (listeners.add(f), () => listeners.delete(f));
const changed = (k) => {
  for (const f of listeners) f(k);
};

// ---------------- Enter で送る ----------------
// ws.enterSend：true で Enter が送る（Shift+Enter が改行）。既定はオフ（Enter は改行、Ctrl+Enter で送る）
const ENTER_SEND = "enterSend";
export const enterSends = () => store.get(ENTER_SEND) === true;
export function setEnterSends(on) {
  const ok = store.set(ENTER_SEND, on === true);
  changed(ENTER_SEND);
  return ok;
}

// 押されたキーで送るか。オフなら Ctrl+Enter（Mac は ⌘+Enter）だけ。オンなら Enter も送る（Shift+Enter・⌥+Enter は改行）。
// 変換中の Enter は送らない（確定の Enter で送ってしまわないように。keyCode 229 は古いブラウザーの変換中の印で、app.js の Esc と同じ見方）
export function sendsOnKey(e, on) {
  if (e?.key !== "Enter" || e.isComposing || e.keyCode === 229) return false;
  if (e.ctrlKey || e.metaKey) return true;
  return !!on && !e.shiftKey && !e.altKey;
}

// 書く欄の案内（プレースホルダの後ろに付ける文）。送るキーが分かるように、設定に従って替える
export const sendHint = (on) => (on ? "（Enter で送る・Shift+Enter で改行）" : "（Ctrl+Enter で送る）");

// ---------------- TODO の詳細の幅 ----------------
// ws.dialogSize：normal（標準 640px）・wide（ワイド 860px）。幅は CSS の変数 1 本（--dlg-w）にまとめ、この値が替える
// （ほかの native のダイアログは替えない。スマホは style.css の狭い画面の決まりが勝って、どちらでも画面いっぱい）
const DIALOG_SIZE = "dialogSize";
export const DIALOG_WIDTHS = { normal: "min(640px, 100%)", wide: "min(860px, 100%)" };
export const dialogSize = () => (DIALOG_WIDTHS[store.get(DIALOG_SIZE)] ? store.get(DIALOG_SIZE) : "normal");
export const dialogWidth = (size) => DIALOG_WIDTHS[size] ?? DIALOG_WIDTHS.normal;
export function setDialogSize(size) {
  const ok = store.set(DIALOG_SIZE, DIALOG_WIDTHS[size] ? size : "normal");
  applyPrefs();
  changed(DIALOG_SIZE);
  return ok;
}
// 選んだ幅を画面に効かせる。読み込みのとき（app.js）と、設定を変えたときに呼ぶ
export function applyPrefs() {
  globalThis.document?.documentElement?.style.setProperty("--dlg-w", dialogWidth(dialogSize()));
}

// ---------------- 帯をまとめて開け閉めするキー ----------------
// ws.band.key：{ code, alt, ctrl, meta, shift }。e.code と修飾キーで覚える（Mac の ⌥B は e.key が "∫" になり、キーの字では比べられない）。
// この形は帯の畳み（チャットの帯を開け閉めする側）と共有するインターフェースなので、変えない
const BAND_KEY = "band.key";
export const DEFAULT_BAND_KEY = { code: "KeyB", alt: true, ctrl: false, meta: false, shift: false };
const MODS = ["alt", "ctrl", "meta", "shift"];

// 控えの形を確かめる（壊れた値・知らない形は「控えなし」として扱う）
export function normalizeKey(v) {
  if (!v || typeof v !== "object" || typeof v.code !== "string" || !v.code) return null;
  const k = { code: v.code };
  for (const m of MODS) k[m] = v[m] === true;
  return k;
}
export const bandKey = () => normalizeKey(store.get(BAND_KEY)) ?? DEFAULT_BAND_KEY;
export function setBandKey(k) {
  const n = normalizeKey(k);
  if (!n) return false;
  const ok = store.set(BAND_KEY, n);
  changed(BAND_KEY);
  return ok;
}
// 押されたキーが控えと一致するか（修飾キーも含めて同じときだけ。変換中は一致としない）
export const keyMatches = (e, k) => !!e && !!k && !e.isComposing && e.code === k.code && MODS.every((m) => !!e[`${m}Key`] === k[m]);
// 押されたキーを控えの形にする（設定が受け付けるとき）
export const keyOf = (e) => ({ code: e.code ?? "", alt: !!e.altKey, ctrl: !!e.ctrlKey, meta: !!e.metaKey, shift: !!e.shiftKey });
// 修飾キーだけの押下か（設定は受け付けない。押し続けて次のキーを待つ）
export const isModifierOnly = (e) => ["Shift", "Control", "Alt", "Meta", "AltGraph", "CapsLock"].includes(e.key);

// 画面に出す形（⌥B・⇧⌘K・F5）
const CODE_TEXT = { Space: "Space", Enter: "Enter", Escape: "Esc", Tab: "Tab", Backspace: "⌫", Delete: "⌦", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Slash: "/", Comma: ",", Period: ".", Semicolon: ";", Quote: "'", BracketLeft: "[", BracketRight: "]", Backslash: "\\", Minus: "-", Equal: "=", Backquote: "`" };
export function keyLabel(k) {
  const n = normalizeKey(k);
  if (!n) return "";
  const base = CODE_TEXT[n.code] ?? (n.code.startsWith("Key") ? n.code.slice(3) : n.code.startsWith("Digit") ? n.code.slice(5) : n.code);
  return `${n.ctrl ? "⌃" : ""}${n.alt ? "⌥" : ""}${n.shift ? "⇧" : ""}${n.meta ? "⌘" : ""}${base}`;
}

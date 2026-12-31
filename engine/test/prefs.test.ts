// 端末ごとの設定（public/js/prefs.js）：Enter で送るかの判断・書く欄の案内・TODO の詳細の幅・帯を開け閉めするキーの形と一致。
// DOM を立てず、関数を直接呼ぶ（todo-dialog.test.ts と同じ形）。控えは localStorage を Map で差し替える
import { afterEach, describe, expect, test } from "bun:test";
import {
  DEFAULT_BAND_KEY,
  bandKey,
  enterSends,
  isModifierOnly,
  keyLabel,
  keyMatches,
  keyOf,
  normalizeKey,
  sendHint,
  sendsOnKey,
  setBandKey,
  setEnterSends,
} from "../public/js/prefs.js";

const enter = (o: Record<string, unknown> = {}) => ({ key: "Enter", ...o });

// この端末の控え（localStorage）
function world() {
  const mem = new Map<string, string>();
  const css = new Map<string, string>();
  const g = globalThis as any;
  g.localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
  g.document = { documentElement: { style: { setProperty: (k: string, v: string) => void css.set(k, v) } } };
  return { mem, css };
}

describe("Enter で送る（sendsOnKey）", () => {
  test("オフ（既定）なら、Enter は改行で、Ctrl+Enter と ⌘+Enter だけ送る", () => {
    const off = enterSends(); // 控えがない＝オフ
    expect(off).toBe(false);
    expect(sendsOnKey(enter(), off)).toBe(false);
    expect(sendsOnKey(enter({ ctrlKey: true }), off)).toBe(true);
    expect(sendsOnKey(enter({ metaKey: true }), off)).toBe(true);
    expect(sendsOnKey(enter({ shiftKey: true }), off)).toBe(false);
  });

  test("オンなら Enter で送り、Shift+Enter と ⌥+Enter は改行。Ctrl+Enter も送る（今までの手がそのまま使える）", () => {
    expect(sendsOnKey(enter(), true)).toBe(true);
    expect(sendsOnKey(enter({ shiftKey: true }), true)).toBe(false);
    expect(sendsOnKey(enter({ altKey: true }), true)).toBe(false);
    expect(sendsOnKey(enter({ ctrlKey: true }), true)).toBe(true);
    expect(sendsOnKey(enter({ metaKey: true }), true)).toBe(true);
  });

  test("Enter 以外と、変換中の Enter は送らない（確定の Enter で送ってしまわない）", () => {
    expect(sendsOnKey({ key: "a", ctrlKey: true }, true)).toBe(false);
    expect(sendsOnKey(enter({ isComposing: true }), true)).toBe(false);
    expect(sendsOnKey(enter({ isComposing: true, ctrlKey: true }), true)).toBe(false);
    expect(sendsOnKey(enter({ keyCode: 229 }), true)).toBe(false);
    expect(sendsOnKey(null, true)).toBe(false);
  });
});

test("sendHint：書く欄の案内は、送り方の設定で替わる", () => {
  expect(sendHint(false)).toBe("（Ctrl+Enter で送る）");
  expect(sendHint(true)).toBe("（Enter で送る・Shift+Enter で改行）");
});

describe("帯を開け閉めするキー（band.key）", () => {
  test("控えがなければ既定は ⌥B", () => {
    world();
    expect(bandKey()).toEqual({ code: "KeyB", alt: true, ctrl: false, meta: false, shift: false });
    expect(bandKey()).toEqual(DEFAULT_BAND_KEY);
  });

  test("控えの形（code と修飾キー）を確かめる。壊れた値・知らない形は「控えなし」", () => {
    expect(normalizeKey(null)).toBeNull();
    expect(normalizeKey("KeyB")).toBeNull();
    expect(normalizeKey({})).toBeNull();
    expect(normalizeKey({ code: "" })).toBeNull();
    expect(normalizeKey({ code: "KeyJ", alt: true })).toEqual({ code: "KeyJ", alt: true, ctrl: false, meta: false, shift: false });
  });

  test("一致判定：code と修飾キーがすべて同じときだけ一致する（Mac の ⌥B は e.key が \"∫\" でも code で見る）", () => {
    const nat = { code: "KeyB", key: "∫", altKey: true, ctrlKey: false, metaKey: false, shiftKey: false };
    expect(keyMatches(nat, DEFAULT_BAND_KEY)).toBe(true);
    expect(keyMatches({ ...nat, altKey: false }, DEFAULT_BAND_KEY)).toBe(false); // ただの b
    expect(keyMatches({ ...nat, ctrlKey: true }, DEFAULT_BAND_KEY)).toBe(false);
    expect(keyMatches({ ...nat, code: "KeyJ" }, DEFAULT_BAND_KEY)).toBe(false);
    expect(keyMatches({ ...nat, isComposing: true }, DEFAULT_BAND_KEY)).toBe(false);
    expect(keyMatches(nat, null)).toBe(false);
  });

  test("受け付けたキーは控えられて、そのキーが一致する（控えは store の band.key に JSON で残る）", () => {
    const w = world();
    const pressed = { code: "KeyJ", altKey: false, ctrlKey: true, metaKey: false, shiftKey: true };
    expect(setBandKey(keyOf(pressed))).toBe(true);
    expect(JSON.parse(w.mem.get("ws.band.key")!)).toEqual({ code: "KeyJ", alt: false, ctrl: true, meta: false, shift: true });
    expect(bandKey()).toEqual({ code: "KeyJ", alt: false, ctrl: true, meta: false, shift: true });
    expect(keyMatches(pressed, bandKey())).toBe(true);
    expect(setBandKey({ code: "" })).toBe(false); // 形の壊れたものは控えない
    expect(bandKey().code).toBe("KeyJ");
  });

  test("修飾キーだけの押下は受け付けない", () => {
    for (const key of ["Shift", "Control", "Alt", "Meta"]) expect(isModifierOnly({ key })).toBe(true);
    expect(isModifierOnly({ key: "b" })).toBe(false);
    expect(isModifierOnly({ key: "Escape" })).toBe(false);
  });

  test("画面に出す形：既定は ⌥B", () => {
    expect(keyLabel(DEFAULT_BAND_KEY)).toBe("⌥B");
    expect(keyLabel({ code: "KeyK", meta: true, shift: true })).toBe("⇧⌘K");
    expect(keyLabel({ code: "Digit1", alt: true })).toBe("⌥1");
    expect(keyLabel({ code: "BracketLeft", ctrl: true, alt: true })).toBe("⌃⌥[");
    expect(keyLabel(null)).toBe("");
  });
});

test("Enter で送るの控え：ws.enterSend に true を置き、読み直せる", () => {
  const w = world();
  expect(enterSends()).toBe(false);
  expect(setEnterSends(true)).toBe(true);
  expect(JSON.parse(w.mem.get("ws.enterSend")!)).toBe(true);
  expect(enterSends()).toBe(true);
  setEnterSends(false);
  expect(enterSends()).toBe(false);
});

afterEach(() => {
  // ほかの試験に、ブラウザーのふり・控えを残さない
  delete (globalThis as any).localStorage;
  delete (globalThis as any).document;
});

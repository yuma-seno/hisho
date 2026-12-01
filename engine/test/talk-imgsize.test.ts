// チャットの画像の寸法の控え（talk-logic.js の imgKey・imgSizes・imgReserve・imgRemember）。画面（DOM）を立てず、関数を直接呼ぶ。Web Storage・<img> は差し替える
import { describe, expect, test } from "bun:test";
import { IMG_CAP, imgKey, imgRemember, imgReserve, imgSizes, webStore } from "../public/js/views/talk-logic.js";

const fakeStorage = (limit = Infinity) => {
  const mp = new Map<string, string>();
  return {
    mp,
    get length() {
      return mp.size;
    },
    key: (i: number) => [...mp.keys()][i] ?? null,
    getItem: (k: string) => mp.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (mp.size >= limit && !mp.has(k)) throw new Error("quota");
      mp.set(k, v);
    },
    removeItem: (k: string) => void mp.delete(k),
  };
};
// <img> の代わり（属性と、読み込んだあとの寸法だけ）
const fakeImg = (src: string, natural: [number, number] = [0, 0], attrs: Record<string, string> = {}) => {
  const a: Record<string, string> = { src, ...attrs };
  return { naturalWidth: natural[0], naturalHeight: natural[1], a, getAttribute: (k: string) => a[k] ?? null, setAttribute: (k: string, v: string) => void (a[k] = v), removeAttribute: (k: string) => void delete a[k] };
};
const P = (n: number) => String.raw`C:\ws\secretary\uploads\pic${n}.png`;
const SRC = (p: string) => `/api/file?p=${encodeURIComponent(p)}`;

describe("画像の控えのキー（imgKey）", () => {
  test("/api/file?p= のパスを取り出す（&t= は無視・日本語・空白も戻す）。サーバーのファイルでなければ null", () => {
    expect(imgKey(SRC(P(1)))).toBe(P(1));
    expect(imgKey(`${SRC("C:\a b\図 1.png")}&t=123`)).toBe("C:\a b\図 1.png");
    expect(imgKey("https://example.com/a.png")).toBeNull();
    expect(imgKey("data:image/png;base64,AAAA")).toBeNull();
    expect(imgKey(null)).toBeNull();
    expect(imgKey("/api/file?p=%E0%A4%A")).toBeNull(); // 壊れた文字列
  });

describe("画像の寸法の控え（imgSizes）：書く・読む・上限で古いものから捨てる", () => {
  const mk = (cap?: number) => {
    const ss = fakeStorage();
    return { ss, st: webStore(ss, "imgsize."), open: () => imgSizes(webStore(ss, "imgsize."), cap) };
  };
  test("控えたものは、開き直しても読める。なければ null", () => {
    const { open } = mk();
    const a = open();
    expect(a.get(P(1))).toBeNull();
    expect(a.put(P(1), 800, 600)).toBe(true);
    expect(a.get(P(1))).toEqual({ w: 800, h: 600 });
    expect(open().get(P(1))).toEqual({ w: 800, h: 600 }); // 端末に残っている
    expect(open().get(P(2))).toBeNull();
  });
  test("同じ寸法なら書き直さない。変わったら更新する。寸法が正でない・キーがないものは控えない", () => {
    const { ss, open } = mk();
    const a = open();
    expect(a.put(P(1), 800, 600)).toBe(true);
    const before = ss.mp.get("imgsize.all");
    expect(a.put(P(1), 800, 600)).toBe(false);
    expect(ss.mp.get("imgsize.all")).toBe(before);
    expect(a.put(P(1), 400, 300)).toBe(true);
    expect(a.get(P(1))).toEqual({ w: 400, h: 300 });
    expect(a.size).toBe(1);
    for (const [k, w, h] of [[P(2), 0, 10], [P(2), 10, 0], [P(2), -1, 5], [P(2), NaN, 5], [P(2), Infinity, 5], ["", 5, 5]] as const) expect(a.put(k, w, h)).toBe(false);
    expect(a.size).toBe(1);
  });
  test("上限を超えたら、古いものから捨てる。更新したものは新しい側に回る。開き直しても上限を超えない", () => {
    const { open } = mk(3);
    const a = open();
    for (const n of [1, 2, 3]) a.put(P(n), 100 + n, 50);
    a.put(P(1), 999, 50); // 1 を更新：いちばん古いのは 2 になる
    a.put(P(4), 104, 50); // 2 が捨てられる
    expect(a.size).toBe(3);
    expect(a.get(P(2))).toBeNull();
    expect([1, 3, 4].map((n) => a.get(P(n))?.w)).toEqual([999, 103, 104]);
    a.put(P(5), 105, 50); // 3 が捨てられる
    expect(a.get(P(3))).toBeNull();
    expect(a.get(P(1))).not.toBeNull();
    expect(open().size).toBe(3);
  });
  test("既定の上限は IMG_CAP。端末に上限より多く残っていても、開いたとき古い方から切る。壊れた控えは捨てる", () => {
    expect(IMG_CAP).toBeGreaterThanOrEqual(100); // 端末の保存量を食いつぶさない範囲
    expect(IMG_CAP).toBeLessThanOrEqual(1000);
    const ss = fakeStorage();
    const many = Array.from({ length: IMG_CAP + 5 }, (_, i) => [P(i), 10, 10]);
    ss.setItem("imgsize.all", JSON.stringify([...many, ["bad", 0, 5], ["bad2", "x", 5], 7, null]));
    const a = imgSizes(webStore(ss, "imgsize."));
    expect(a.size).toBe(IMG_CAP);
    expect(a.get(P(0))).toBeNull();
    expect(a.get(P(IMG_CAP + 4))).not.toBeNull();
    expect(a.get("bad")).toBeNull();
    ss.setItem("imgsize.all", "{壊れた");
    expect(imgSizes(webStore(ss, "imgsize.")).size).toBe(0);
  });
  test("端末に書けなくても（入りきらない）、手元の控えで動く。落ちない", () => {
    const st = webStore(fakeStorage(0), "imgsize.");
    const a = imgSizes(st);
    expect(() => a.put(P(1), 10, 10)).not.toThrow();
    expect(a.get(P(1))).toEqual({ w: 10, h: 10 });
  });
});

describe("描くとき・読み込めたとき（imgReserve・imgRemember）", () => {
  const sizes = () => {
    const a = imgSizes(webStore(fakeStorage(), "imgsize."));
    a.put(P(1), 800, 600);
    return a;
  };
  test("控えがあれば width・height を付ける。なければ何もしない。すでに付いていれば付け直さない。サーバーのファイルでなければ何もしない", () => {
    const s = sizes();
    const hit = fakeImg(SRC(P(1)));
    expect(imgReserve(s, hit)).toBe(true);
    expect(hit.a).toMatchObject({ width: "800", height: "600" });
    const miss = fakeImg(SRC(P(2)));
    expect(imgReserve(s, miss)).toBe(false);
    expect(miss.a.width).toBeUndefined();
    expect(miss.a.height).toBeUndefined();
    const had = fakeImg(SRC(P(1)), [0, 0], { width: "10", height: "10" });
    expect(imgReserve(s, had)).toBe(false);
    expect(had.a).toMatchObject({ width: "10", height: "10" });
    const ext = fakeImg("https://example.com/a.png");
    expect(imgReserve(s, ext)).toBe(false);
    expect(ext.a.width).toBeUndefined();
  });
  test("読み込めたら寸法を控える（次に描くとき枠が取れる）。寸法が 0（読み込めなかった）なら控えない", () => {
    const s = sizes();
    expect(imgRemember(s, fakeImg(SRC(P(2)), [320, 240]))).toBe(true);
    expect(s.get(P(2))).toEqual({ w: 320, h: 240 });
    expect(imgRemember(s, fakeImg(SRC(P(3)), [0, 0]))).toBe(false);
    expect(s.get(P(3))).toBeNull();
    expect(imgRemember(s, fakeImg("https://example.com/a.png", [10, 10]))).toBe(false);
    // 枠を取ってある画像が寸法 0（読み込めなかった）で読み込まれても、付けた枠は外さない（高さが 0 に戻らない）
    const framed = fakeImg(SRC(P(1)), [0, 0], { width: "800", height: "600" });
    expect(imgRemember(s, framed)).toBe(false);
    expect(framed.a).toMatchObject({ width: "800", height: "600" });
  });
  test("読み込めたら、付けた枠（width・height）を外す（外しても同じ大きさ。ファイルが差し替わっても実寸に従う）。控えは新しい寸法にする", () => {
    const s = sizes();
    const im = fakeImg(SRC(P(1)));
    imgReserve(s, im);
    expect(im.a).toMatchObject({ width: "800", height: "600" });
    imgRemember(s, Object.assign(im, { naturalWidth: 400, naturalHeight: 500 }));
    expect(im.a.width).toBeUndefined();
    expect(im.a.height).toBeUndefined();
    expect(s.get(P(1))).toEqual({ w: 400, h: 500 });
  });
  test("高さの上限（maxH）があれば、上限に収めた寸法を付ける。上限より小さければそのまま", () => {
    const s = sizes();
    const big = fakeImg(SRC(P(1))); // 800x600 → 高さ 160 に収める
    imgReserve(s, big, 160);
    expect(big.a).toMatchObject({ width: "213", height: "160" });
    const small = fakeImg(SRC(P(1)));
    imgReserve(s, small, 1000);
    expect(small.a).toMatchObject({ width: "800", height: "600" });
  });
});
});

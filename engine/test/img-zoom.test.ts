// 画像の拡大縮小（public/js/img-zoom-logic.js）の決まり：倍率の範囲・幅・ボタン／ホイールの倍率・
// ポインタの下の絵を動かさないスクロール・ダブルクリック・表示。DOM は立てず、関数を直接呼ぶ
import { describe, expect, test } from "bun:test";
import { MAX, MIN, anchorScroll, clampZoom, fitWidth, stepZoom, toggleZoom, wheelZoom, widthFor, zoomLabel } from "../public/js/img-zoom-logic.js";

describe("倍率の範囲", () => {
  test("clampZoom は MIN（0.15）〜MAX（6）に挟む", () => {
    expect(MIN).toBe(0.15);
    expect(MAX).toBe(6);
    expect(clampZoom(1)).toBe(1);
    expect(clampZoom(0)).toBe(MIN);
    expect(clampZoom(99)).toBe(MAX);
  });
});

describe("100%（画面に収まる幅）", () => {
  test("fitWidth：画像の実寸か入れ物の幅の、小さいほう", () => {
    expect(fitWidth(400, 1000)).toBe(400); // 小さい画像は画面いっぱいに引き伸ばさない
    expect(fitWidth(4000, 1000)).toBe(1000); // 大きい画像は入れ物に収める
  });
  test("入れ物の幅が 0 でも 0 にしない（幅 0 の画像は開けない）", () => {
    expect(fitWidth(400, 0)).toBe(1);
  });
  test("widthFor：fit 幅 × 倍率を px に丸める", () => {
    expect(widthFor(800, 1)).toBe(800);
    expect(widthFor(800, 2.5)).toBe(2000);
    expect(widthFor(801, 0.15)).toBe(120);
  });
});

describe("＋−のボタン（1 回で 1.25 倍）", () => {
  test("＋で 1.25 倍、−で 1/1.25 倍", () => {
    expect(stepZoom(1, true)).toBe(1.25);
    expect(stepZoom(1, false)).toBe(0.8);
  });
  test("端では動かない（ボタンを disabled にする根拠）", () => {
    expect(stepZoom(MAX, true)).toBe(MAX);
    expect(stepZoom(MIN, false)).toBe(MIN);
    // もう 1 目盛り動けるかどうかが、そのまま disabled の判断になる
    expect(stepZoom(MIN, true)).toBeGreaterThan(MIN);
    expect(stepZoom(MAX, false)).toBeLessThan(MAX);
  });
});

describe("ホイール（Ctrl＋ホイール＝トラックパッドのピンチ）", () => {
  test("上へ回す（deltaY < 0）と 1.1 倍、下へ回すと 1/1.1 倍", () => {
    expect(wheelZoom(1, -1)).toBeCloseTo(1.1, 10);
    expect(wheelZoom(1, 1)).toBeCloseTo(1 / 1.1, 10);
  });
  test("端を超えない", () => {
    expect(wheelZoom(MAX, -1)).toBe(MAX);
    expect(wheelZoom(MIN, 1)).toBe(MIN);
  });
});

describe("ポインタの下の絵を動かさない（anchorScroll）", () => {
  test("拡げても、point の下の絵は同じ所に留まる", () => {
    const point = 200;
    const scroll = 100;
    const factor = 1.5;
    const next = anchorScroll({ factor, point, scroll });
    expect(next).toBe(250);
    // 新しいスクロールで point にある絵の点は、前の point + scroll と同じ点
    expect((point + next) / factor).toBe(point + scroll);
  });
  test("縮めるときも同じ。先頭より前へは戻さない", () => {
    expect(anchorScroll({ factor: 0.5, point: 300, scroll: 600 })).toBe(150);
    expect(anchorScroll({ factor: 0.5, point: 10, scroll: 0 })).toBe(0);
  });
});

describe("ダブルクリック", () => {
  test("100% なら前に見ていた倍率へ。100% 未満に縮めていたときも、その倍率に戻る", () => {
    expect(toggleZoom(1, 3)).toBe(3);
    expect(toggleZoom(1, 0.8)).toBe(0.8); // 80% に縮めてから 100% に戻った直後、もう一度の戻り先は 80%
  });
  test("まだ見ていなければ 2.5 倍（stored は null で「まだ無い」を表す。0 などの値で代用しない）", () => {
    expect(toggleZoom(1, null)).toBe(2.5);
  });
  test("100% でなければ 100% へ", () => {
    expect(toggleZoom(2.5, 3)).toBe(1);
  });
});

describe("倍率の表示", () => {
  test("% にする（丸める）", () => {
    expect(zoomLabel(1)).toBe("100%");
    expect(zoomLabel(MIN)).toBe("15%");
    expect(zoomLabel(2.5)).toBe("250%");
    expect(zoomLabel(1 / 1.25)).toBe("80%");
  });
});

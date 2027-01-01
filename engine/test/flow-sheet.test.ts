// 仕事の画面のスマホ幅（#585）：ノードの詳細は下から開くシートになり、図や一覧を覆う。
// そのため、詳細を「いつ開くか」を、画面の幅ごとに確かめる（見た目はスクリーンショットで確かめる）
import { describe, expect, test } from "bun:test";
import { firstPick, panelId, shutOnRoute } from "../public/js/views/flow-sheet-logic.js";

const NARROW = true;
const WIDE = false;

describe("「あなたの番」を開いたとき", () => {
  test("PC 幅は、先頭の詳細を自動で出す", () => {
    expect(firstPick(null, false, WIDE, "n1")).toBe("n1");
  });

  test("スマホ幅は、自動では何も選ばない", () => {
    expect(firstPick(null, false, NARROW, "n1")).toBeNull();
  });

  test("選んでいるものは、幅にかかわらず入れ替えない", () => {
    expect(firstPick("n2", false, WIDE, "n1")).toBe("n2");
    expect(firstPick("n2", false, NARROW, "n1")).toBe("n2");
  });

  test("詳細を閉じたあとは、PC 幅でも勝手に出し直さない", () => {
    expect(firstPick(null, true, WIDE, "n1")).toBeNull();
  });
});

describe("行き先が変わったとき", () => {
  test("タブを切り替えたら、シートは閉じたままにする", () => {
    expect(shutOnRoute(false, "list", "flow", null)).toBe(true);
    expect(shutOnRoute(false, "flow", "list", null)).toBe(true);
  });

  test("ノードを指したリンクは、タブが変わってもシートを開く", () => {
    expect(shutOnRoute(true, null, "list", "n1")).toBe(false);
    expect(shutOnRoute(true, "list", "flow", "n1")).toBe(false);
  });

  test("同じタブの中でも、ノードを指したリンクはシートを開く", () => {
    expect(shutOnRoute(true, "flow", "flow", "n1")).toBe(false);
    expect(shutOnRoute(true, "list", "list", "n1")).toBe(false);
  });

  test("同じタブのままなら、開け閉めは変わらない", () => {
    expect(shutOnRoute(false, "flow", "flow", null)).toBe(false);
    expect(shutOnRoute(true, "flow", "flow", null)).toBe(true);
  });
});

describe("詳細の欄に出すもの", () => {
  test("PC 幅は、選んでいるノードをいつも出す", () => {
    expect(panelId("n1", true, WIDE)).toBe("n1");
    expect(panelId("n1", false, WIDE)).toBe("n1");
  });

  test("スマホ幅は、シートを閉じたままにする間は出さない（図の選択は残る）", () => {
    expect(panelId("n1", true, NARROW)).toBeNull();
    expect(panelId("n1", false, NARROW)).toBe("n1");
  });
});

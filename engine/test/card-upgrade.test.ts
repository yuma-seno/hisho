// 前の形のカードは、中身を失わずに今の形 { html, options, recommend, fields } になる
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { upgradeCard } from "../lib/core/card-upgrade.ts";
import { node, setup } from "./node-helpers.ts";

const OLD = {
  background: "これまでの話",
  problem: "困っている点",
  ask: "どれで出すか",
  options: [
    { value: "a", label: "案エー", outcome: "結果エー", good: "良い点エー", risk: "危うさエー" },
    { value: "b", label: "案ビー", outcome: "結果ビー", good: "良い点ビー", risk: "危うさビー" },
  ],
  recommend: { value: "b", why: "勧める理由" },
  meanwhile: "待つ間の作業",
  unknown: ["未確認の点"],
  fields: [{ key: "memo", type: "text", label: "控え" }],
  materials: [
    { type: "table", title: "表の題", cols: [["a", "列エー"], ["b", "列ビー"]], rows: [["行の名", ["ok", "升エー"], ["ng", "升ビー"]]] },
    { type: "timeline", from: "2026-01-01", to: "2026-01-31", plans: { a: [["工程エー", "2026-01-02", "2026-01-05"]], b: [["工程ビー", "2026-01-02", "2026-01-09", "warn"]] }, mark: ["2026-01-20", "締め切りの印"] },
    { type: "images", shows: "mockup", items: [["work/a.png", "画像の説明"]] },
    { type: "video", shows: "actual", src: "work/a.mp4", caption: "動画の説明" },
    { type: "quote", text: "引用の文\n次の行", from: "田中さん", full: "引用の全文" },
    { type: "link", title: "リンクの題", url: "https://example.com/spec" },
    { type: "html", html: "<p>自由な本文</p>" },
  ],
};

describe("前の形のカードの移し替え", () => {
  test("文と値はすべて残り、おすすめは案の value になる", () => {
    const card = upgradeCard(OLD);
    expect(card.recommend).toBe("b");
    expect(card.options).toEqual([{ value: "a", label: "案エー" }, { value: "b", label: "案ビー" }]);
    expect(card.fields as unknown).toEqual(OLD.fields);
    expect(Object.keys(card).sort()).toEqual(["fields", "html", "options", "recommend"]);
    for (const text of ["これまでの話", "困っている点", "どれで出すか", "結果エー", "良い点ビー", "危うさエー", "勧める理由", "待つ間の作業", "未確認の点", "表の題", "列エー", "行の名", "升ビー", "工程エー", "工程ビー", "2026-01-09", "締め切りの印", "work/a.png", "画像の説明", "work/a.mp4", "動画の説明", "引用の文", "田中さん", "引用の全文", "リンクの題", "https://example.com/spec", "<p>自由な本文</p>"])
      expect(card.html).toContain(text);
    expect(card.html).toContain('<p class="desc-action">どれで出すか</p>');
  });

  test("今の形のカードは変えない", () => {
    const card = upgradeCard(OLD);
    expect(upgradeCard(card)).toBe(card);
  });

  test("机を読むと、保存してある前の形のカードは今の形になる", () => {
    const d = setup({ nodes: [node("n1", { kind: "decide", link: "m1", card: OLD })] });
    expect((d.desk.todoDetailMsg("n1") as any).node.card).toEqual(upgradeCard(OLD));
  });
});

// 回答のメッセージの文（#618）：問い・候補と選んだもの・元のノードへのリンクが入る。
// 同じ文がチャットに残り、秘書にも届く。本文をそのまま出す所（引用の頭・検索の抜粋・通知の番号の行）も確かめる
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { userActions } from "../lib/app/user-actions.ts";
import { searchChat } from "../lib/core/chat-search.ts";
import { marked } from "../public/vendor/marked.js";
import { quoteHead } from "../public/js/views/talk-logic.js";
import * as link from "../public/js/md-link-logic.js";
import { CARD, node, QUOTE, setup } from "./node-helpers.ts";

const CHOICE_CARD = { ...CARD, options: [{ ...CARD.options[0]! }, { ...CARD.options[1]! }, { value: "c", label: "20日", outcome: "今月から適用", good: "余裕がある", risk: "早すぎる" }] };
const asked = (id: string, o: Record<string, unknown> = {}) => node(id, { title: "締め日を決める", kind: "decide", card: CHOICE_CARD, ...QUOTE, ...o });

function answered(x: ReturnType<typeof node>, values: unknown) {
  const s = setup({ nodes: [x] });
  const delivered: string[] = [];
  const act = userActions({ desk: s.desk, secretary: "secretary", hasAgent: () => true, labelOf: (a) => a, deliverAsUser: (_to, text) => void delivered.push(text), attach: (text) => String(text), notify: () => {} });
  const r = act.answerSend({ nonce: "x1", id: x.id, rev: 1, values });
  r.deliver();
  const message = s.desk.getMessage(r.id)!;
  return { message, text: message.text, notice: delivered[0]! };
}

// 画面で押せるリンク（行き先と見える文字）
const linksOf = (text: string) => [...(marked.parse(text, { breaks: true }) as string).matchAll(/<a href="([^"]*)"[^>]*>(.*?)<\/a>/g)].map((m) => ({ href: m[1], label: m[2] }));

describe("回答の文", () => {
  test("元のノードへのリンク・問い・選んだものとほかの候補・補足が、空行で区切って並ぶ", () => {
    const { text } = answered(asked("n2"), { choice: "a", note: "周知は私がします" });
    expect(text).toBe(
      ["回答：[締め日を決める n2 ›](#/flow/n2)", "問い：締め日を何日にするか", "", "● 25日（選んだ）", "○ 末日", "○ 20日", "", "補足・別の案：", "周知は私がします"].join("\n"),
    );
  });

  test("「どれでもない」は、選んだときだけ、別の案の内容と一緒に出る。回答していない欄は出ない", () => {
    const { text } = answered(asked("n2"), { choice: "other", "choice.other": "15日" });
    expect(text).toBe(
      ["回答：[締め日を決める n2 ›](#/flow/n2)", "問い：締め日を何日にするか", "", "○ 25日", "○ 末日", "○ 20日", "● どれでもない（自由入力）（選んだ）", "", "別の案：", "15日"].join("\n"),
    );
  });

  test("案のほかの欄は、項目名の下に候補を並べる。複数選びは選んだものすべてに印が付き、自由記入と確認の欄は内容を出す", () => {
    const fields = [
      { key: "days", type: "checks", label: "出られる日", options: [{ value: "mon", label: "月曜" }, { value: "tue", label: "火曜" }, { value: "wed", label: "水曜" }] },
      { key: "way", type: "select", label: "伝え方", options: [{ value: "mail", label: "メール" }, { value: "chat", label: "チャット" }] },
      { key: "memo", type: "text", label: "宛先" },
      { key: "ok", type: "check", label: "先方に伝えてよい" },
    ];
    const { text } = answered(node("n3", { title: "日程", kind: "decide", card: { ...CARD, options: undefined, recommend: undefined, ask: undefined, fields }, ...QUOTE }), { days: ["mon", "wed"], way: "chat", memo: "総務", ok: true });
    expect(text).toBe(
      [
        "回答：[日程 n3 ›](#/flow/n3)",
        "",
        "出られる日",
        "● 月曜（選んだ）",
        "○ 火曜",
        "● 水曜（選んだ）",
        "",
        "伝え方",
        "○ メール",
        "● チャット（選んだ）",
        "",
        "宛先：",
        "総務",
        "",
        "先方に伝えてよい：はい",
      ].join("\n"),
    );
  });

  test("題名に [ や ] があっても、リンクは崩れない", () => {
    const { text } = answered(asked("n2", { title: "[経理] 締め日] を [決める" }), { choice: "a" });
    expect(linksOf(text)).toEqual([{ href: "#/flow/n2", label: "[経理] 締め日] を [決める n2 ›" }]);
    expect(quoteHead(text)).toBe("回答：[経理] 締め日] を [決める n2 ›");
  });
});

describe("回答の文を、ほかの所で出すとき", () => {
  test("引用の頭に、リンクの記号は出ない", () => {
    expect(quoteHead(answered(asked("n2"), { choice: "a" }).text)).toBe("回答：締め日を決める n2 ›");
  });

  test("チャットの検索の抜粋に、リンクの記号は出ず、当たりの印は言葉の所に付く", () => {
    const { message } = answered(asked("n2"), { choice: "a" });
    const hit = searchChat([message], { q: "何日" }).items[0]!;
    expect(hit.snippet).toContain("回答：締め日を決める n2 ›");
    expect(hit.snippet).not.toContain("#/flow");
    expect(hit.marks.map(([from, to]) => hit.snippet.slice(from, to))).toEqual(["何日"]);
  });

  test("秘書に届く文には、問い・候補・選んだものが入り、リンクの番号で行は増えない", () => {
    // 前の版から移した問いは、t の番号のまま残る（本文の番号の行が付く形）
    const { notice } = answered(asked("t12"), { choice: "a" });
    for (const part of ["問い：締め日を何日にするか", "● 25日（選んだ）", "○ 末日", "○ 20日"]) expect(notice).toContain(part);
    expect(notice.split("\n").filter((l) => l.startsWith("t12: "))).toEqual([]);
  });
});

describe("文の中のリンクで開けるノード", () => {
  test("#/flow/番号 の形だけを通し、ほかの行き先は通さない", () => {
    const { isNodeHref } = link as unknown as { isNodeHref?: (href: string) => boolean };
    for (const href of ["#/flow/n2", "#/flow/t12", "#/flow/s3"]) expect(isNodeHref?.(href), href).toBe(true);
    for (const href of ["#/flow", "#/flow/", "#/settings", "#/chat/m3", "#/flow/n2/x", "#/flow/n2?a=1", "a.png#/flow/n2", "javascript:alert(1)"]) expect(isNodeHref?.(href), href).toBe(false);
  });
});

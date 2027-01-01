// 机を保存したときのプッシュ通知（#567）。机の実物を書き換えて、端末へ送る口（web/push.ts の pushAll）に何が渡るかを見る
import "./preload.ts";
import { mkdirSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, spyOn, test, type Mock } from "bun:test";
import { desk } from "../lib/app/desk-instance.ts";
import { ROOT } from "../lib/app/paths.ts";
import { deskDirOf } from "../lib/core/desk-place.ts";
import { setWork } from "../lib/app/work.ts";
import * as push from "../lib/web/push.ts";
import { deskNotifier } from "../lib/web/push-notifier.ts";
import { CARD, QUOTE, WHY } from "./node-helpers.ts";

let sent: Mock<typeof push.pushAll>;
beforeEach(() => {
  mkdirSync(deskDirOf(ROOT), { recursive: true }); // 理由は node-answer.test.ts の同じ所
  setWork(true);
  sent = spyOn(push, "pushAll").mockImplementation(async () => ({ sent: 1, failed: 0, note: "" }));
});
afterEach(() => {
  sent.mockRestore();
  setWork(true);
});

const edit = (...ops: unknown[]) => desk.edit("secretary", { ops: ops as never, ...WHY });
const human = (title: string, o: Record<string, unknown> = {}) => ({ op: "add", title, kind: "hand", priority: 50, quote: QUOTE.quote, link: QUOTE.link, ...o });
const add = (title: string, o: Record<string, unknown> = {}) => edit(human(title, o)).added[0]!.id;
// 送るのは非同期。印の 1 通を後ろに並べて届くまで待てば、先に頼まれた分は pushAll に渡り終えている
const MARK = "試験の印";
const pushed = async () => {
  await deskNotifier.notify({ title: MARK, body: "", tag: MARK, urgency: "normal", target: { kind: "todo" } });
  const out = sent.mock.calls.map(([m]) => m).filter((m) => m.title !== MARK);
  sent.mockClear();
  return out;
};

describe("あなたの番の通知", () => {
  test("あなたの番になったら 1 通。行き先はそのノード", async () => {
    const id = add("領収書を出す");
    const [m, ...rest] = await pushed();
    expect(rest).toEqual([]);
    expect(m!.url).toBe(`/#/flow/${id}`);
    expect(m!.body).toContain("領収書を出す");
  });

  test("前の作業が済んで番になったものも通知する", async () => {
    const first = add("下書き", { kind: "ai" });
    const next = add("送る", { after: [first] });
    expect(await pushed()).toEqual([]);
    edit({ op: "done", id: first });
    expect((await pushed()).map((m) => m.url)).toEqual([`/#/flow/${next}`]);
  });

  test("1 回の変更で複数件が変わったら、1 通にまとめる", async () => {
    edit(human("一つ目"), human("二つ目"), human("三つ目"));
    const [m, ...rest] = await pushed();
    expect(rest).toEqual([]);
    for (const title of ["一つ目", "二つ目", "三つ目"]) expect(m!.body).toContain(title);
    expect(m!.url).toBe("/#/flow");
  });

  test("番の間は、期限・問い・聞き直しで出し、メモ・言い直し・優先度では出さない", async () => {
    const id = add("締め日を決める", { kind: "decide", card: CARD });
    await pushed();
    edit({ op: "set", id, memo: "経理に確認した", priority: 80 });
    edit({ op: "set", id, card: { ...CARD, html: CARD.html.replace("締め日を何日にするか", "締め日は何日にするか") }, reword: true });
    expect(await pushed()).toEqual([]);
    edit({ op: "set", id, due: "2027-01-15" });
    expect(await pushed()).toHaveLength(1);
    edit({ op: "set", id, card: { ...CARD, html: CARD.html.replace("締め日を何日にするか", "支払日も含めてどうするか") } });
    expect(await pushed()).toHaveLength(1);
    edit({ op: "reask", id });
    expect(await pushed()).toHaveLength(1);
  });

  test("業務外は urgent のノードだけ送り、止めた分は後から送らない", async () => {
    setWork(false);
    const quiet = add("急がない確認");
    expect(await pushed()).toEqual([]);
    edit(human("急がない作業"), human("今すぐの作業", { urgent: true }));
    const [m, ...rest] = await pushed();
    expect(rest).toEqual([]);
    expect(m!.body).toContain("今すぐの作業");
    expect(m!.body).not.toContain("急がない作業");
    setWork(true);
    edit({ op: "set", id: quiet, memo: "そのまま" });
    expect(await pushed()).toEqual([]);
  });

  test("保存できなかった変更は通知しない", async () => {
    desk.readOnly = "試験";
    try {
      expect(() => add("保存されない")).toThrow();
    } finally {
      desk.readOnly = undefined;
    }
    expect(await pushed()).toEqual([]);
  });
});

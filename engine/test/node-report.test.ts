// 担当からの報告（report）と、秘書からの依頼（request）（#565）
import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { CARD, node, put, QUOTE, setup } from "./node-helpers.ts";

const evidence = [{ type: "output", value: "tests: 12 passed" }];
const base = { evidence, assumptions: ["締め日は25日と仮定"] };
const dev = () => {
  const d = setup({ agent: "dev", nodes: [node("t1", QUOTE)] });
  put(join(d.workspace, "cards", "a.json"), CARD);
  return d;
};

describe("秘書宛ての道", () => {
  test("秘書でないエージェントには report がある。秘書宛ての send は断って report を案内する", async () => {
    const d = dev();
    expect(Object.keys(d.tools)).toContain("report");
    const r = await d.call("send", { to: "secretary", message: "終わりました" });
    expect(r.isError).toBe(true);
    expect(r.text).toContain("report");
    expect(d.relayed).toEqual([]);
  });
  test("秘書以外への send は届く", async () => {
    const d = dev();
    expect((await d.call("send", { to: "pm", message: "x" })).isError).toBeFalsy();
  });
});

describe("report の必須欄", () => {
  const full: Record<string, Record<string, unknown>> = {
    done: { ...base },
    blocked: { ...base, waitingFor: "経理の返事" },
    decision: { ...base, cardPath: "cards/a.json" },
    answer: { ...base, body: "調べた結果です" },
  };
  // 秘書に届く文に入るもの（decision は、秘書が node_edit に渡すカードのパス）
  const sent: Record<string, string[]> = { done: [], blocked: ["経理の返事"], decision: ["cards/a.json"], answer: ["調べた結果です"] };
  for (const [kind, args] of Object.entries(full)) {
    test(`${kind}：そろっていれば、渡した内容と段取りの案（plan）が秘書に届く`, async () => {
      const d = dev();
      const r = await d.call("report", { kind, ...args, plan: "先に締め日を決めてから通知する" });
      expect(r.isError).toBeFalsy();
      expect(d.relayed.map((x) => x.to)).toEqual(["secretary"]);
      for (const s of ["tests: 12 passed", "締め日は25日と仮定", "先に締め日を決めてから通知する", ...sent[kind]]) expect(d.relayed[0].body).toContain(s);
    });
    for (const key of Object.keys(args))
      test(`${kind}：${key} がなければ断る`, async () => {
        const d = dev();
        const { [key]: _, ...rest } = args;
        const r = await d.call("report", { kind, ...rest });
        expect(r.isError).toBe(true);
        expect(r.text).toContain(key);
        expect(d.relayed).toEqual([]);
      });
  }

  test("assumptions は空でもよい", async () => {
    expect((await dev().call("report", { kind: "done", evidence, assumptions: [] })).isError).toBeFalsy();
  });
  test("証拠が 1 件もなければ断る", async () => {
    expect((await dev().call("report", { kind: "done", evidence: [], assumptions: [] })).isError).toBe(true);
  });
  test("問い（cardPath）を書けるのは decision だけ", async () => {
    const d = dev();
    expect((await d.call("report", { kind: "done", ...base, cardPath: "cards/a.json" })).isError).toBe(true);
    expect(d.relayed).toEqual([]);
  });
  test("decision のカードは中身も検査する", async () => {
    const d = dev();
    put(join(d.workspace, "cards", "short.json"), { html: "<p>問いのない説明</p>", options: CARD.options, recommend: "a" });
    const r = await d.call("report", { kind: "decision", ...base, cardPath: "cards/short.json" });
    expect(r.isError).toBe(true);
    expect(r.text).toContain("desc-action");
    expect(d.relayed).toEqual([]);
  });
  // 説明（html）に画像を書いたカードで decision を送る
  const askWithImage = async (d: ReturnType<typeof dev>, src: string) => {
    put(join(d.workspace, "cards", "image.json"), { ...CARD, html: `${CARD.html}<figure data-shows="actual"><img src="${src}" alt="説明"></figure>` });
    return d.call("report", { kind: "decision", ...base, cardPath: "cards/image.json" });
  };
  for (const [what, src, says] of [
    ["ないファイル", "none.png", "none.png"],
    ["秘密の置き場所の画像", ".ssh/a.png", "秘密"],
  ] as const)
    test(`decision の説明の画像が${what}なら断り、秘書に何も届かない`, async () => {
      const d = dev();
      put(join(d.workspace, ".ssh", "a.png"), "secret");
      const r = await askWithImage(d, src);
      expect(r.isError).toBe(true);
      expect(r.text).toContain(says);
      expect(d.relayed).toEqual([]);
    });
  test("decision の説明の画像が正しければ届き、写しは作らない（写すのは node_edit）", async () => {
    const d = dev();
    put(join(d.workspace, "a.png"), "png");
    expect((await askWithImage(d, "a.png")).isError).toBeFalsy();
    expect(d.relayed.map((x) => x.to)).toEqual(["secretary"]);
    expect(existsSync(join(d.workspace, "agents", "secretary", "desk", "media"))).toBe(false);
  });
  test("秘書に届く文は、証拠・本文・仮定の順", async () => {
    const d = dev();
    await d.call("report", { kind: "answer", ...base, body: "調べた結果です" });
    const { body } = d.relayed[0];
    const at = ["tests: 12 passed", "調べた結果です", "締め日は25日と仮定"].map((s) => body.indexOf(s));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect(at).toEqual([...at].sort((a, b) => a - b));
  });
  test("done が届いても、ノードは済にしない", async () => {
    const d = dev();
    await d.call("report", { kind: "done", ...base, node: "t1" });
    expect(d.relayed[0].body).toContain("t1");
    expect(d.savedNode("t1").doneAt).toBeUndefined();
  });
});

describe("request の node", () => {
  const args = { to: "dev", message: "集計して", ...QUOTE };
  test("node がない・実在しないと断り、何も送らない", async () => {
    const d = setup({ nodes: [node("t1", QUOTE)] });
    expect((await d.call("request", args)).isError).toBe(true);
    expect((await d.call("request", { ...args, node: "n99" })).isError).toBe(true);
    expect(d.relayed).toEqual([]);
  });
  test("実在するノードを付けると、ID を添えて届く", async () => {
    const d = setup({ nodes: [node("t1", QUOTE)] });
    expect((await d.call("request", { ...args, node: "t1" })).isError).toBeFalsy();
    expect(d.relayed[0].body).toContain("t1");
    expect(d.relayed[0].body).toContain("集計して");
  });
});

// 画面からのチャットの電文を受けるかの決まり（web/gate.ts の admit。表は public/js/protocol.js）。関数を直接呼ぶ（ws.ts は本物の机につながるので呼ばない）
import { describe, expect, test } from "bun:test";
import { admit } from "../lib/web/gate.ts";
import { TO_CLIENT, TO_SERVER } from "../public/js/protocol.js";

const go = (m: unknown) => admit(JSON.stringify(m), () => true, () => false);

describe("チャットの電文（画面→サーバー）", () => {
  test("chatSend は nonce と text が文字なら受ける。images・todo・replyTo は任意（todo・replyTo は文字だけ）", () => {
    expect(go({ type: "chatSend", nonce: "n1", text: "こんにちは" }).ok).toBe(true);
    expect(go({ type: "chatSend", nonce: "n1", text: "x", todo: "t5", images: [] }).ok).toBe(true);
    expect(go({ type: "chatSend", nonce: "n1", text: "x", todo: 5 }).ok).toBe(false);
    expect(go({ type: "chatSend", nonce: "n1", text: "x", replyTo: "m3" }).ok).toBe(true);
    expect(go({ type: "chatSend", nonce: "n1", text: "x", replyTo: 3 }).ok).toBe(false);
  });
  test("nonce・text がない・型違いは受けない（返事もしない）", () => {
    expect(go({ type: "chatSend", text: "x" })).toEqual({ ok: false });
    expect(go({ type: "chatSend", nonce: 1, text: "x" })).toEqual({ ok: false });
    expect(go({ type: "chatSend", nonce: "n", text: 5 })).toEqual({ ok: false });
  });
  test("todoOpen の id は文字だけ。chatRange は項目なしでも受ける（最新の窓）", () => {
    expect(go({ type: "todoOpen", id: "t1" }).ok).toBe(true);
    expect(go({ type: "todoOpen", id: {} }).ok).toBe(false);
    expect(go({ type: "chatRange" }).ok).toBe(true);
  });
  test("チャットの電文は、相手のエージェントの会話を要らない（gone にならない）", () => {
    const a = admit(JSON.stringify({ type: "chatSend", nonce: "n", text: "x" }), () => false, () => false);
    expect(a.ok).toBe(true);
  });
  test("古い画面の電文（チケットの書き込み・チャットの既読）は、もう表にない（知らない種類は toast で読み込み直しを促す）", () => {
    for (const t of ["ticketNew", "ticketPost", "ticketClose", "ticketSeen", "chatSeen"]) {
      expect(Object.keys(TO_SERVER)).not.toContain(t);
      expect(go({ type: t, id: 1, text: "x" })).toEqual({ ok: false, reply: { type: "toast", text: "画面が古いので読み込み直してください" } });
    }
  });
  test("変化の既読（changesRead）は、もう表にない（古い画面が送っても何も書かず、toast で読み込み直しを促す）", () => {
    expect(Object.keys(TO_SERVER)).not.toContain("changesRead");
    expect(go({ type: "changesRead", all: true })).toEqual({ ok: false, reply: { type: "toast", text: "画面が古いので読み込み直してください" } });
  });
  test("サーバー→画面の一覧にチャットの電文が揃っている", () => {
    for (const t of ["chat", "chatItem", "chatAck", "todoDetail", "toast"]) expect(TO_CLIENT).toContain(t);
  });
});

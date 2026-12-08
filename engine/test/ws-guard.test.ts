// 画面からの 1 通の処理（web/ws.ts の onClientMessage）が、何を投げてもプロセスを落とさず、画面に toast か ack で返すこと。
// 机の実物（app/desk-instance.ts）は、試験の前置き（preload）で一時フォルダに向いている。読み取り専用にした分は、各試験の終わりに戻す
import "./preload.ts";
import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { desk } from "../lib/app/desk-instance.ts";
import { AGENTS_PAUSED, agentDir, SECRETARY } from "../lib/app/paths.ts";
import { paused, setPaused } from "../lib/app/pause.ts";
import { REF_LOOKUP_MAX } from "../public/js/protocol.js";
import { SECRET_MSG } from "../lib/web/fileview.ts";
import { onClientMessage } from "../lib/web/ws.ts";

const fakeWs = () => {
  const sent: any[] = [];
  return { sent, ws: { send: (s: string) => void sent.push(JSON.parse(s)) } as any };
};
// 命令の組み立ては起こさない偽物（試験でアプリを開かない）
const cmd = (target: string): [string, string[]] => ["true", [target]];
const go = (m: unknown) => {
  const f = fakeWs();
  onClientMessage(f.ws, JSON.stringify(m), cmd);
  return f.sent;
};
const W = { summary: "要約", detail: "詳細" };
const todo = () => desk.add("secretary", { turn: "you", title: "ws 試験", priority: 50, quote: "元の言葉", link: "https://example.com/x", ...W }).todo;

afterEach(() => {
  desk.readOnly = undefined;
});

describe("チャットの検索の返事", () => {
  test("答えにも断りにも、頼みの seq が付く（付かないと画面は返事を捨て、探しているまま止まる）。断りは toast でなく、同じ型の error", () => {
    const ok = go({ type: "chatSearch", seq: 7, q: "x" });
    expect(ok).toHaveLength(1);
    expect(ok[0]).toMatchObject({ type: "chatSearch", seq: 7 });
    expect(ok[0].error).toBeUndefined();
    const bad = go({ type: "chatSearch", seq: 8, from: "bad" });
    expect(bad).toHaveLength(1);
    expect(bad[0]).toMatchObject({ type: "chatSearch", seq: 8 });
    expect(typeof bad[0].error).toBe("string");
  });
});

describe("画面からの頼みが投げても落ちない", () => {
  test("「アプリで開く」（fileOpen）は、開かないパスなら toast で断る（アプリは起こさない）", async () => {
    const f = fakeWs();
    onClientMessage(f.ws, JSON.stringify({ type: "fileOpen", p: ".env" }), cmd);
    await new Promise((r) => setTimeout(r, 50)); // 解くのが非同期（realpath）
    expect(f.sent).toEqual([{ type: "toast", text: SECRET_MSG }]);
  });

  test("読み取り専用の間の ✓（todoDone）は toast で断る。TODO は済まない", () => {
    const t = todo();
    desk.readOnly = "試験";
    const sent = go({ type: "todoDone", id: t.id });
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ type: "toast" });
    expect(sent[0].text).toContain("読み取り専用");
    expect(desk.get(t.id)?.doneAt).toBeUndefined();
  });

  test("チャットの既読（chatRead）は、読み取り専用・ないメッセージ・型違いでも toast を出さず落ちない。付けられるときは位置が進む", () => {
    const first = go({ type: "chatSend", nonce: "nwsread1", text: "既読 1" })[0].id;
    const second = go({ type: "chatSend", nonce: "nwsread2", text: "既読 2" })[0].id;
    const before = desk.chatRead;
    expect(go({ type: "chatRead", id: "m9999" })).toEqual([]);
    expect(go({ type: "chatRead", id: 5 })).toEqual([]);
    desk.readOnly = "試験";
    expect(go({ type: "chatRead", id: second })).toEqual([]);
    expect(desk.chatRead).toBe(before);
    desk.readOnly = undefined;
    expect(go({ type: "chatRead", id: second })).toEqual([]);
    expect(desk.chatRead).toBe(second);
    go({ type: "chatRead", id: first });
    expect(desk.chatRead).toBe(second);
  });

  test("読み取り専用でも、すでに書けている nonce の再送には成功の ack を返す（失敗を返すと、画面が書く欄に戻して二重に送る）", () => {
    const first = go({ type: "chatSend", nonce: "nwsdup", text: "同じ" });
    expect(first[0]).toMatchObject({ type: "chatAck", nonce: "nwsdup" });
    expect(first[0].error).toBeUndefined();
    desk.readOnly = "試験";
    const again = go({ type: "chatSend", nonce: "nwsdup", text: "同じ" });
    expect(again[0]).toMatchObject({ type: "chatAck", nonce: "nwsdup", id: first[0].id });
    expect(again[0].error).toBeUndefined();
  });

  test("引用つきの送信（replyTo）は、元と同じ TODO に付けて書く。元がなければ error の ack で返り、何も書かない", () => {
    const t = todo();
    const src = desk.chatPost("secretary", { text: "確認です", todos: [t.id] }).message;
    const ok = go({ type: "chatSend", nonce: "nwsq1", text: "はい", replyTo: src.id });
    expect(ok[0]).toMatchObject({ type: "chatAck", nonce: "nwsq1" });
    expect(ok[0].error).toBeUndefined();
    expect(desk.getMessage(ok[0].id)).toMatchObject({ replyTo: src.id, todos: [t.id] });
    const n = desk.messages.length;
    const bad = go({ type: "chatSend", nonce: "nwsq2", text: "はい", replyTo: "m99999" });
    expect(bad[0].error).toContain("引用の元");
    expect(desk.messages).toHaveLength(n);
  });

  test("読み取り専用でも、チャットの送信は error の ack で返る（画像を置かない・落ちない）", () => {
    const up = join(agentDir(SECRETARY), "uploads");
    const before = existsSync(up) ? readdirSync(up).length : 0;
    desk.readOnly = "試験";
    const sent = go({ type: "chatSend", nonce: "nwsro", text: "x", images: [{ type: "image/png", data: "AAAA" }] });
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ type: "chatAck", nonce: "nwsro" });
    expect(sent[0].error).toContain("読み取り専用");
    expect(existsSync(up) ? readdirSync(up).length : 0).toBe(before);
  });

  test("処理のどこで投げても、toast を返して次の頼みを受けられる", () => {
    const orig = desk.todoDetailMsg;
    desk.todoDetailMsg = () => {
      throw new Error("壊れた");
    };
    try {
      const sent = go({ type: "todoOpen", id: "t1" });
      expect(sent).toHaveLength(1);
      expect(sent[0]).toMatchObject({ type: "toast" });
      expect(sent[0].text).toContain("壊れた");
    } finally {
      desk.todoDetailMsg = orig;
    }
    expect(go({ type: "chatRange" })[0]).toMatchObject({ type: "chat" }); // そのあとの頼みは普通に返る
  });

  test("refLookup：画面が持たない作業を番号で引いて、refs で返す。ない番号は null。ids が配列でなくても落ちない", () => {
    const wk = desk.taskAdd({ priority: 50, title: "引かれる作業" });
    const sent = go({ type: "refLookup", ids: [wk.id, "s99999", "t99999"] });
    expect(sent).toHaveLength(1);
    expect(sent[0].type).toBe("refs");
    expect(sent[0].works[wk.id]).toMatchObject({ id: wk.id, title: "引かれる作業" });
    expect(sent[0].works.s99999).toBeNull();
    expect(sent[0].works.t99999).toBeNull();
    expect(sent[0].todos.t99999).toBeNull(); // 作業にも TODO にもない番号は、どちらも null
    const old = todo();
    desk.get(old.id)!.doneAt = "2026-01-01T00:00:00.000Z"; // 7 日より前に済んだ TODO
    const t = go({ type: "refLookup", ids: [old.id] })[0];
    expect(t.todos[old.id]).toMatchObject({ id: old.id, title: "ws 試験" });
    expect(t.works[old.id]).toBeNull();
    expect(go({ type: "refLookup", ids: "s1" })[0]).toEqual({ type: "refs", works: {}, todos: {} });
    // 形の違う番号にも答える（画面が「読み込み中」のまま待たないように）。上限は画面と共有する REF_LOOKUP_MAX
    const odd = go({ type: "refLookup", ids: ["abc", "S3", "t1000000000000000000000"] })[0];
    expect(odd.works).toEqual({ abc: null, S3: null, t1000000000000000000000: null });
    expect(odd.todos).toEqual({ abc: null, S3: null, t1000000000000000000000: null });
    const ids = Array.from({ length: REF_LOOKUP_MAX + 10 }, (_, i) => `t${900000 + i}`);
    expect(Object.keys(go({ type: "refLookup", ids })[0].works)).toHaveLength(REF_LOOKUP_MAX);
    expect(Object.keys(go({ type: "refLookup", ids })[0].todos)).toHaveLength(REF_LOOKUP_MAX);
  });

  test("toast を返すところで投げても（切れた接続など）、落ちない", () => {
    const orig = desk.todoDetailMsg;
    desk.todoDetailMsg = () => {
      throw new Error("壊れた");
    };
    try {
      expect(() => onClientMessage({ send: () => { throw new Error("closed"); } } as any, JSON.stringify({ type: "todoOpen", id: "t1" }), cmd)).not.toThrow();
    } finally {
      desk.todoDetailMsg = orig;
    }
  });
});

describe("チャットの送信は、秘書チャットの nonce の形だけ書く", () => {
  test("エージェントの会話の控えの名前（chat:workspace-dev など）は、error の ack で断り、机に書かず・秘書にも届けない。正しい形は通る", () => {
    const n = desk.messages.length;
    for (const nonce of ["chat:workspace-dev", "inflight.chat:workspace-dev", "", "N1", "ws-x"]) {
      const r = go({ type: "chatSend", nonce, text: "続けて" });
      expect(r).toHaveLength(1);
      expect(r[0]).toMatchObject({ type: "chatAck", nonce });
      expect(r[0].error).toContain("秘書のチャットの送信ではない");
      expect(r[0].id).toBeUndefined();
    }
    expect(desk.messages).toHaveLength(n);
    const ok = go({ type: "chatSend", nonce: "nformok1", text: "通る" });
    expect(ok[0].error).toBeUndefined();
    expect(desk.messages).toHaveLength(n + 1);
    expect(desk.getMessage(ok[0].id)).toMatchObject({ by: "user", nonce: "nformok1" });
  });
});

describe("全エージェントの停止（pauseSet）", () => {
  test("止めると、サーバーは止めずに控え（data/agents.paused）を置く", () => {
    try {
      expect(go({ type: "pauseSet", on: true })).toEqual([]);
      expect(paused()).toBe(true);
      expect(existsSync(AGENTS_PAUSED)).toBe(true);
    } finally {
      setPaused(false); // 再開の口（resumeAgents）は会話を起こすので、ここでは控えだけ直に外す
    }
    expect(paused()).toBe(false);
    expect(existsSync(AGENTS_PAUSED)).toBe(false);
  });
});

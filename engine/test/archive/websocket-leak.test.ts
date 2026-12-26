import "./preload.ts";
// すり抜けで Edge が落とされると、途中の goto なども「閉じられた」で失敗する。その回の失敗の理由はすり抜けのほうにする。
// ブラウザを起こさない（実物の Edge の websocket.test.ts では、どちらが先に出るかが回ごとに変わる）。
import { describe, expect, test } from "bun:test";
import { createWebsocketSource } from "../../lib/archive/adapters/websocket/source.ts";
import type { EdgeBrowser } from "../../lib/archive/shared/browser/contract.ts";
import { fakeDeps, MemStore } from "./fake-source.ts";

const closed = () => new Error("Target page, context or browser has been closed");

async function readWith(leaks: Map<string, number>, failAt: "newPage" | "goto"): Promise<any> {
  const session = { leaks, leakSignal: new AbortController().signal, close: async () => {} };
  const page = { on: () => {}, goto: async () => { throw closed(); } };
  const edge = {
    open: async () => session,
    newPage: async () => { if (failAt === "newPage") throw closed(); return page; },
  } as unknown as EdgeBrowser;
  const f = fakeDeps();
  const src = createWebsocketSource("w", { label: "W", url: "http://127.0.0.1/p" }, { store: new MemStore(), edge, alerts: f.alerts, status: f.status, clock: f.clock, progress: () => {}, log: () => {} });
  return src.readRound(new AbortController().signal).catch((e) => e);
}

describe("すり抜けと、ページの操作の失敗が重なる", () => {
  for (const failAt of ["newPage", "goto"] as const) {
    test(`${failAt} が失敗しても、理由はすり抜け`, async () => {
      const e = await readWith(new Map([["localhost", 1]]), failAt);
      expect(e.detail).toContain("WebSocket が作られた（1 件：localhost）");
    });
  }

  test("すり抜けがなければ、goto の失敗がそのまま理由", async () => {
    const e = await readWith(new Map(), "goto");
    expect(e.detail).toContain("ページを開けない");
  });
});

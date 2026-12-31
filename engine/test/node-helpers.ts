// version 4（ノード）の試験の道具立て。机は一時フォルダ、送信は偽物
import "./preload.ts";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileDeskStore } from "../lib/adapters/files/desk-store.ts";
import { Desk } from "../lib/core/desk.ts";
import type { ToolContext } from "../lib/core/ports.ts";
import { toolsFor } from "../lib/core/tools.ts";

export const AT = "2026-11-01T00:00:00.000Z";
export const WHY = { summary: "要約", detail: "詳細" };
export const QUOTE = { quote: "経費の件を進めて", link: "https://example.com/mail/1" };
export const CARD = {
  background: "先週から申請が止まっている",
  problem: "締め日を決めないと通知が出せない",
  ask: "締め日を何日にするか",
  options: [
    { value: "a", label: "25日", outcome: "今月から適用", good: "早い", risk: "周知が短い" },
    { value: "b", label: "末日", outcome: "来月から適用", good: "周知できる", risk: "遅い" },
  ],
  recommend: { value: "a", why: "今月に間に合う" },
  meanwhile: "通知文の下書きを作る",
  unknown: [],
};

// ノード 1 件（保存の形）
export const node = (id: string, o: Record<string, unknown> = {}) => ({ id, title: `題${id}`, after: [] as string[], priority: 50, askRev: 1, createdAt: AT, updatedAt: AT, ...o });

export const newDir = () => mkdtempSync(join(tmpdir(), "node-test-"));
export const readJson = (path: string): any => JSON.parse(readFileSync(path, "utf8"));

export function put(path: string, data: unknown) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, typeof data === "string" ? data : JSON.stringify(data));
}

export const openDesk = (dir: string) => new Desk(fileDeskStore(dir), () => {});

// 机のフォルダ（todo.json・chat.jsonl を置いてから開く）と、その道具
export function setup(o: { agent?: string; nodes?: unknown[]; todo?: unknown; chat?: unknown[]; unseen?: () => { m: string; text: string }[]; workspace?: string } = {}) {
  const root = newDir();
  const dir = join(root, "desk");
  const workspace = o.workspace ?? join(root, "ws");
  mkdirSync(workspace, { recursive: true });
  mkdirSync(dir, { recursive: true });
  if (o.nodes) put(join(dir, "todo.json"), { version: 4, seq: 100, workSeq: 100, nodes: o.nodes });
  if (o.todo) put(join(dir, "todo.json"), o.todo);
  if (o.chat) put(join(dir, "chat.jsonl"), o.chat.map((c) => JSON.stringify(c) + "\n").join(""));
  const desk = openDesk(dir);
  const agent = o.agent ?? "secretary";
  const relayed: { to: string; body: string }[] = [];
  const ctx = {
    self: { agent, label: agent },
    relay: (to: string, body: string) => void relayed.push({ to, body }),
    has: (a: string) => ["secretary", "dev", "pm"].includes(a),
    names: () => ["secretary", "dev", "pm"],
    labelOf: (a: string) => a,
    desk,
    workspace,
    archive: { available: () => false },
    takeUnseenChat: o.unseen ?? (() => []),
    work: () => ({ on: true, since: AT }),
    notifier: { notify: async () => ({ sent: 1, failed: 0 }) },
    changed: () => {},
    log: () => {},
  } as unknown as ToolContext;
  const tools = Object.fromEntries(toolsFor(ctx, agent === "secretary").map((t) => [t.name, t]));
  // 道具を呼ぶ。ない道具は、名前を出して落とす
  const call = async (name: string, args: unknown = {}) => {
    if (!tools[name]) throw new Error(`道具がない: ${name}`);
    return tools[name].handle(args);
  };
  const saved = () => readJson(join(dir, "todo.json"));
  const savedNode = (id: string): any => saved().nodes.find((x: any) => x.id === id);
  const byTitle = (title: string): any => saved().nodes.find((x: any) => x.title === title);
  return { dir, workspace, desk, tools, call, relayed, saved, savedNode, byTitle };
}

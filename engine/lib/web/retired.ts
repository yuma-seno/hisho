// しまったエージェント（agents/_retired/<名前>/）の一覧と会話。画面で読むだけ（web.ts の分割：読み取り側）
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { agents, labelOf, retiredMeta } from "../app/agents.ts";
import { AGENTS_DIR, NAME_RE, SECRETARY } from "../app/paths.ts";
import { peekRetired } from "../app/record.ts";
import { driverOf } from "../app/session.ts";
import type { Item } from "../core/item.ts";
import type { More } from "../core/ports.ts";

export type Retired = { name: string; label: string; purpose: string; pj: string; retiredAt: string; sessionId: string };
const SESSION_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i; // 会話ファイルの名前に使うので、形を確かめる
const RETIRED_DIR = join(AGENTS_DIR, "_retired");
let retiredSig = "";
let retiredList: Retired[] = [];
let retiredSeen = { at: 0, live: "" }; // 一覧を配るたびに呼ばれるので、1 秒以内で、動いているエージェントが変わっていなければ読み直さない
const mtime = (p: string) => {
  try {
    return statSync(p).mtimeMs;
  } catch {
    return 0;
  }
};
// 一覧（しまった新しい順）。フォルダと定義・控えの更新時刻が変わったときだけ読み直す（一覧を配るたびに呼ばれるため）。
// 同じ名前のエージェントが agents\ にいれば（戻した・作り直した。定義が読めなくても）、そちらが本物なので出さない
export function retired(): Retired[] {
  const live = [...agents.keys()].join("|");
  if (Date.now() - retiredSeen.at < 1000 && retiredSeen.live === live) return retiredList;
  retiredSeen = { at: Date.now(), live };
  let names: string[] = [];
  try {
    names = readdirSync(RETIRED_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory() && NAME_RE.test(d.name) && d.name !== SECRETARY && !agents.has(d.name) && !existsSync(join(AGENTS_DIR, d.name, "agent.md")) && existsSync(join(RETIRED_DIR, d.name, "agent.md")))
      .map((d) => d.name);
  } catch {}
  const sig = names.map((n) => `${n}:${mtime(join(RETIRED_DIR, n, "agent.md"))}:${mtime(join(RETIRED_DIR, n, "session.json"))}`).join("|");
  if (sig === retiredSig) return retiredList;
  retiredSig = sig;
  retiredList = names
    .map((name) => {
      const r = peekRetired(name);
      // しまった時刻：サーバーが書いたもの。なければ（サーバーが止まっている間にしまった・この版より前）控えかフォルダの更新時刻
      const at = typeof r.retiredAt === "string" && !isNaN(Date.parse(r.retiredAt)) ? r.retiredAt : new Date(mtime(join(RETIRED_DIR, name, "session.json")) || mtime(join(RETIRED_DIR, name))).toISOString();
      return { name, ...retiredMeta(name), retiredAt: at, sessionId: r.lastTs && typeof r.id === "string" && SESSION_ID_RE.test(r.id) ? r.id : "" };
    })
    .sort((a, b) => b.retiredAt.localeCompare(a.retiredAt));
  for (const k of retiredItems.keys()) if (!retiredList.some((x) => x.name === k)) retiredItems.delete(k);
  return retiredList;
}
export const isRetired = (name: string) => retired().some((x) => x.name === name);

// しまったエージェントの項目の全文（moreOf のしまった版。既定の実行体で、会話ファイルの該当の行を読み直す）
export function retiredMoreOf(name: string, itemId: string): More | null {
  const x = retired().find((r) => r.name === name);
  const it = x?.sessionId ? retiredItemsOf(name).find((i) => i.id === itemId) : undefined;
  return x && it?.more ? (driverOf()?.readMore?.(x.sessionId, it) ?? null) : null;
}

// しまったエージェントの会話（会話ファイルから読むだけ。会話は起こさない）。直近に開いた 3 つまで手元に持つ
const retiredItems = new Map<string, { id: string; items: Item[] }>();
export function retiredItemsOf(name: string): Item[] {
  const x = retired().find((r) => r.name === name);
  if (!x?.sessionId) return [];
  const c = retiredItems.get(name);
  if (c?.id === x.sessionId) return retiredItems.delete(name), retiredItems.set(name, c), c.items;
  const d = driverOf(); // しまったものの実行体は控えていない：既定の実行体で読む
  const items: Item[] = d ? d.readTranscript(x.sessionId, undefined, { label: x.label, labelOf }).items : [];
  d?.release?.(x.sessionId);
  retiredItems.set(name, { id: x.sessionId, items });
  while (retiredItems.size > 3) retiredItems.delete(retiredItems.keys().next().value!);
  return items;
}

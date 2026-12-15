// しまったエージェント（agents/_retired/<名前>/）の一覧と会話。共通トランスクリプト（core/transcript.ts）から直接読む。
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { agents, labelOf, retiredMeta } from "../app/agents.ts";
import { AGENTS_DIR, NAME_RE, SECRETARY } from "../app/paths.ts";
import { peekRetired } from "../app/record.ts";
import type { Item } from "../core/item.ts";
import type { More } from "../core/ports.ts";
import { readMoreInFile, readTranscriptFile, transcriptIn } from "../core/transcript.ts";

export type Retired = { name: string; label: string; purpose: string; pj: string; retiredAt: string; sessionId: string };
const SESSION_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RETIRED_DIR = join(AGENTS_DIR, "_retired");
let retiredSig = "";
let retiredList: Retired[] = [];
let retiredSeen = { at: 0, live: "" };

const mtime = (p: string) => {
  try {
    return statSync(p).mtimeMs;
  } catch {
    return 0;
  }
};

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
      const at = typeof r.retiredAt === "string" && !isNaN(Date.parse(r.retiredAt)) ? r.retiredAt : new Date(mtime(join(RETIRED_DIR, name, "session.json")) || mtime(join(RETIRED_DIR, name))).toISOString();
      return { name, ...retiredMeta(name), retiredAt: at, sessionId: r.lastTs && typeof r.id === "string" && SESSION_ID_RE.test(r.id) ? r.id : "" };
    })
    .sort((a, b) => b.retiredAt.localeCompare(a.retiredAt));
  for (const k of retiredItems.keys()) if (!retiredList.some((x) => x.name === k)) retiredItems.delete(k);
  return retiredList;
}
export const isRetired = (name: string) => retired().some((x) => x.name === name);

const retiredTranscriptPath = (name: string, sessionId: string) => transcriptIn(join(RETIRED_DIR, name), sessionId);

export function retiredMoreOf(name: string, itemId: string): More | null {
  const x = retired().find((r) => r.name === name);
  const it = x?.sessionId ? retiredItemsOf(name).find((i) => i.id === itemId) : undefined;
  return x && it?.more ? readMoreInFile(retiredTranscriptPath(name, x.sessionId), it) : null;
}

const retiredItems = new Map<string, { id: string; items: Item[] }>();
export function retiredItemsOf(name: string): Item[] {
  const x = retired().find((r) => r.name === name);
  if (!x?.sessionId) return [];
  const c = retiredItems.get(name);
  if (c?.id === x.sessionId) return retiredItems.delete(name), retiredItems.set(name, c), c.items;
  const items = readTranscriptFile(retiredTranscriptPath(name, x.sessionId), undefined, undefined, { label: x.label, labelOf }).items;
  retiredItems.set(name, { id: x.sessionId, items });
  while (retiredItems.size > 3) retiredItems.delete(retiredItems.keys().next().value!);
  return items;
}

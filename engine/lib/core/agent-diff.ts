// 定義を読み直した前後の差（純粋な計算。読み取り・控えへの書き込み・知らせは呼ぶ側）
import type { Agent, AgentDiff, DefText } from "./agent-types.ts";

export function diffAgents(before: Map<string, Agent>, next: Map<string, Agent>, saved: (name: string) => DefText | undefined, persist: (a: Agent) => Partial<DefText> | undefined): AgentDiff {
  const out: AgentDiff = { defChanged: [], modelChanged: [], procChanged: [], removed: [], newDefs: [] };
  for (const a of next.values()) {
    const d = saved(a.name);
    // 会話の最初に記録した指示は、要約されるまで変わらないので、本人に知らせる
    if (d && (d.body !== a.body || d.label !== a.label)) out.defChanged.push(a.name);
    // モデル・エフォートは、動いている会話にもすぐ効かせる（知らせなくてよい）
    if (d && (d.model !== a.model || d.effort !== a.effort)) out.modelChanged.push(a);
    const old = before.get(a.name);
    if (old && old.procSig !== a.procSig) out.procChanged.push(a.name);
    const nd: DefText = { label: a.label, pj: a.pj, body: a.body, purpose: a.purpose, archive: a.archive, model: a.model, effort: a.effort, runtime: a.runtime, tools: a.tools, ...persist(a) };
    if (JSON.stringify(nd) !== JSON.stringify(d)) out.newDefs.push({ name: a.name, def: nd });
  }
  for (const name of before.keys()) if (!next.has(name)) out.removed.push(name);
  return out;
}

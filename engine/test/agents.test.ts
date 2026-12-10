// 定義の読み方（adapters/claude-code/definition.ts）と読み直しの差（core/agent-diff.ts）。偽の差分・一時フォルダだけ
import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { claudeDefReader } from "../lib/adapters/claude-code/definition.ts";
import { diffAgents } from "../lib/core/agent-diff.ts";
import type { Agent, DefText } from "../lib/core/agent-types.ts";

const agent = (name: string, o: Partial<Agent> = {}): Agent => ({ name, label: `L-${name}`, pj: "", purpose: "", body: "B", runtime: "claude-code", tools: ["github-watch"], driverConfig: { plugin: false }, procSig: "p0", ...o });
const persist = (a: Agent) => claudeDefReader.persist(a.driverConfig);
const saved = (a: Agent, o: Partial<DefText> = {}): DefText => ({ label: a.label, pj: a.pj, body: a.body, purpose: a.purpose, model: a.model, effort: a.effort, runtime: a.runtime, tools: a.tools, ...persist(a), ...o });

describe("読み直しの差（diffAgents）", () => {
  test("指示か label が変わった・model か effort が変わった・実行体の設定が変わった・しまわれた、を分ける。控えと同じものは書き直さない", () => {
    const a = agent("a");
    const same = diffAgents(new Map([["a", a]]), new Map([["a", a]]), () => saved(a), persist);
    expect(same).toEqual({ defChanged: [], modelChanged: [], procChanged: [], removed: [], newDefs: [] });
    const b = agent("b", { body: "B2", model: "opus", procSig: "p1" });
    const r = diffAgents(new Map([["b", agent("b")], ["gone", agent("gone")]]), new Map([["b", b]]), () => saved(agent("b")), persist);
    expect(r.defChanged).toEqual(["b"]);
    expect(r.modelChanged).toEqual([b]);
    expect(r.procChanged).toEqual(["b"]);
    expect(r.removed).toEqual(["gone"]);
    expect(r.newDefs.map((x) => [x.name, x.def.body, x.def.model])).toEqual([["b", "B2", "opus"]]);
  });

  test("label だけの変更は指示の変更として、effort だけの変更はモデルの変更として数える（model と本文は同じ）", () => {
    const a = agent("a", { model: "opus", effort: "high" });
    const lab = diffAgents(new Map([["a", a]]), new Map([["a", agent("a", { model: "opus", effort: "high", label: "別" })]]), () => saved(a), persist);
    expect(lab.defChanged).toEqual(["a"]);
    expect(lab.modelChanged).toEqual([]);
    const eff = diffAgents(new Map([["a", a]]), new Map([["a", agent("a", { model: "opus", effort: "max" })]]), () => saved(a), persist);
    expect(eff.defChanged).toEqual([]);
    expect(eff.modelChanged.map((x) => x.name)).toEqual(["a"]);
  });

  test("控えがまだないエージェントは、知らせず（指示・モデル）、控えに書く。前の一覧にないものは、設定の変更として数えない", () => {
    const c = agent("c", { procSig: "x" });
    const r = diffAgents(new Map(), new Map([["c", c]]), () => undefined, persist);
    expect(r.defChanged).toEqual([]);
    expect(r.modelChanged).toEqual([]);
    expect(r.procChanged).toEqual([]);
    expect(r.newDefs.length).toBe(1);
  });
});

describe("Claude Code の定義の読み方", () => {
  const withDir = (f: (d: string) => void) => {
    const d = mkdtempSync(join(tmpdir(), "aw-def-"));
    try {
      f(d);
    } finally {
      rmSync(d, { recursive: true, force: true });
    }
  };

  test("model・effort の検証（正しくない値は黙って外す。effort は大小文字を問わない）と、settings.json・skills の取り込み。部品が変われば印も変わる", () => {
    withDir((d) => {
      const a = claudeDefReader.read(d, { model: "opus", effort: "HIGH" });
      expect(a).toMatchObject({ model: "opus", effort: "high", driverConfig: { plugin: false } });
      expect(claudeDefReader.read(d, { model: "bad model!", effort: "ultra" })).toMatchObject({ model: undefined, effort: undefined });
      writeFileSync(join(d, "settings.json"), JSON.stringify({ k: 1 }));
      mkdirSync(join(d, "skills"));
      writeFileSync(join(d, "skills", "s.md"), "x");
      const b = claudeDefReader.read(d, {});
      expect(b.driverConfig).toEqual({ settings: { k: 1 }, plugin: true });
      expect(b.sig).not.toBe(a.sig);
      writeFileSync(join(d, "settings.json"), JSON.stringify({ k: 2 }));
      expect(claudeDefReader.read(d, {}).sig).not.toBe(b.sig);
    });
  });

  test("settings.json が壊れている・{ ... } の形でないと、読めない定義として断る", () => {
    withDir((d) => {
      writeFileSync(join(d, "settings.json"), "{ oops");
      expect(() => claudeDefReader.read(d, {})).toThrow("settings.json を読めない");
      writeFileSync(join(d, "settings.json"), "[1]");
      expect(() => claudeDefReader.read(d, {})).toThrow("{ ... } の形");
    });
  });

  test("控えから戻す：新しい控え（driverConfig）も古い控え（settings）も読む。控えには driverConfig の settings だけを残す", () => {
    withDir((d) => {
      expect(claudeDefReader.restore(d, { label: "l", body: "b", driverConfig: { settings: { a: 1 } } }).driverConfig).toEqual({ settings: { a: 1 }, plugin: false });
      expect(claudeDefReader.restore(d, { label: "l", body: "b", settings: { a: 2 } }).driverConfig).toEqual({ settings: { a: 2 }, plugin: false });
      expect(claudeDefReader.persist({ settings: { a: 1 }, plugin: true })).toStrictEqual({ driverConfig: { settings: { a: 1 } } });
      expect(claudeDefReader.persist({ plugin: true })).toStrictEqual({ driverConfig: {} });
    });
  });
});

// Windows のメモ帳・PowerShell が書いた UTF-8（先頭に BOM）でも、定義が同じように読める（lib/core/read-text.ts）
describe("BOM 付きの定義", () => {
  const BOM = "﻿";
  test("settings.json（Claude Code の定義の読み方）", () => {
    const d = mkdtempSync(join(tmpdir(), "aw-def-bom-"));
    try {
      writeFileSync(join(d, "settings.json"), `${BOM}{ "a": 1 }`);
      expect((claudeDefReader.read(d, {}).driverConfig as any).settings).toEqual({ a: 1 });
    } finally {
      rmSync(d, { recursive: true, force: true });
    }
  });

  test("agent.md（読み込み）と、しまったものの agent.md（retiredMeta）", async () => {
    const A = await import("../lib/app/agents.ts?bom-test"); // 別の実例（一覧を、ほかの試験と分ける）
    A.registerRuntime("claude-code", claudeDefReader);
    const { AGENTS_DIR } = await import("../lib/app/paths.ts");
    const dir = join(AGENTS_DIR, "bom-agent");
    const gone = join(AGENTS_DIR, "_retired", "bom-gone");
    mkdirSync(dir, { recursive: true });
    mkdirSync(gone, { recursive: true });
    try {
      writeFileSync(join(dir, "agent.md"), `${BOM}---\nlabel: 名前\npurpose: 目的\n---\n本文\n`);
      writeFileSync(join(gone, "agent.md"), `${BOM}---\nlabel: しまった\npurpose: 目的 2\n---\n本文\n`);
      A.loadAgents({ unreadable: () => {}, defChanged() {}, modelChanged() {}, procChanged() {}, removed() {} } as any);
      expect(A.agents.get("bom-agent")?.label).toBe("名前");
      expect(A.agents.get("bom-agent")?.body).toBe("本文");
      expect(A.retiredMeta("bom-gone")).toEqual({ label: "しまった", purpose: "目的 2", pj: "" });
    } finally {
      rmSync(dir, { recursive: true, force: true });
      rmSync(gone, { recursive: true, force: true });
    }
  });
});

describe("道具の選び方（agent.md の tools 欄）", () => {
  // 一覧を別の実例にする。ワークスペースは preload の一時フォルダ
  async function setup(tag: string) {
    const A = await import(`../lib/app/agents.ts?${tag}`);
    A.registerRuntime("claude-code", claudeDefReader);
    const { AGENTS_DIR } = await import("../lib/app/paths.ts");
    const events = { unreadable: [] as string[], procChanged: [] as string[] };
    const ev: any = { unreadable: (n: string, msg: string) => events.unreadable.push(`${n}|${msg}`), defChanged() {}, modelChanged() {}, procChanged: (n: string) => events.procChanged.push(n), removed() {} };
    const write = (n: string, text: string) => {
      mkdirSync(join(AGENTS_DIR, n), { recursive: true });
      writeFileSync(join(AGENTS_DIR, n, "agent.md"), text);
    };
    return { A, ev, events, write, dir: (n: string) => join(AGENTS_DIR, n) };
  }

  test("書かなければ既定（github-watch）。書けばその並び。空なら道具なし。procSig は tools で変わり、変わると procChanged が出る", async () => {
    const { A, ev, events, write, dir } = await setup("tools-read");
    try {
      write("tk-none", "---\nlabel: a\n---\n本文\n");
      write("tk-one", "---\nlabel: b\ntools: [github-watch]\n---\n本文\n");
      write("tk-empty", "---\nlabel: c\ntools: []\n---\n本文\n");
      A.loadAgents(ev, false);
      expect(A.agents.get("tk-none")!.tools).toEqual(["github-watch"]);
      expect(A.agents.get("tk-one")!.tools).toEqual(["github-watch"]);
      expect(A.agents.get("tk-empty")!.tools).toEqual([]);
      const before = A.agents.get("tk-none")!.procSig;
      write("tk-none", "---\nlabel: a\ntools: []\n---\n本文\n");
      A.loadAgents(ev, false);
      expect(A.agents.get("tk-none")!.procSig).not.toBe(before);
      expect(events.procChanged).toEqual(["tk-none"]);
    } finally {
      for (const n of ["tk-none", "tk-one", "tk-empty"]) rmSync(dir(n), { recursive: true, force: true });
    }
  });

  test("知らない名前・配列でない書き方は、読めない定義として扱う（前の定義があればそのまま動かす。2 回続けて同じなら 1 回だけ知らせる）", async () => {
    const { A, ev, events, write, dir } = await setup("tools-bad");
    try {
      write("tk-bad", "---\nlabel: a\ntools: [github-watch, nope]\n---\n本文\n");
      write("tk-str", "---\nlabel: b\ntools: github-watch\n---\n本文\n");
      write("tk-ok", "---\nlabel: c\ntools: [github-watch]\n---\n本文\n");
      A.loadAgents(ev, false);
      A.loadAgents(ev, false);
      expect(A.agents.has("tk-bad")).toBe(false);
      expect(A.agents.has("tk-str")).toBe(false);
      expect(events.unreadable.some((x) => x.startsWith("tk-bad|") && x.includes("nope"))).toBe(true);
      expect(events.unreadable.some((x) => x.startsWith("tk-str|"))).toBe(true);
      write("tk-ok", "---\nlabel: c\ntools: [github-watch, nope]\n---\n本文\n");
      A.loadAgents(ev, false);
      A.loadAgents(ev, false);
      expect(A.agents.get("tk-ok")!.tools).toEqual(["github-watch"]); // 前の定義のまま
      expect(A.agents.get("tk-ok")!.defError).toContain("nope");
    } finally {
      for (const n of ["tk-bad", "tk-str", "tk-ok"]) rmSync(dir(n), { recursive: true, force: true });
    }
  });

  test("控え（session.json の定義）にも tools が残り、agent.md が読めないまま起動しても、控えの tools で復元する", async () => {
    const { A, ev, write, dir } = await setup("tools-rec1");
    try {
      write("tk-rec", "---\nlabel: a\ntools: [github-watch]\n---\n本文\n");
      A.loadAgents(ev, false);
      const { rec } = await import("../lib/app/record.ts");
      expect(rec("tk-rec").def?.tools).toEqual(["github-watch"]);
      write("tk-rec", "---\nlabel: [\n---\n"); // 壊れた agent.md で、別の実例（起動したばかり）が読む
      const B = await import("../lib/app/agents.ts?tools-rec2");
      B.registerRuntime("claude-code", claudeDefReader);
      B.loadAgents(ev, false);
      expect(B.agents.get("tk-rec")).toMatchObject({ tools: ["github-watch"], defError: expect.any(String) });
      rec("tk-rec").def = { label: "a", body: "本文" }; // 古い控え（tools の欄がない）は既定になる
      const C = await import("../lib/app/agents.ts?tools-rec3");
      C.registerRuntime("claude-code", claudeDefReader);
      C.loadAgents(ev, false);
      expect(C.agents.get("tk-rec")!.tools).toEqual(["github-watch"]);
    } finally {
      rmSync(dir("tk-rec"), { recursive: true, force: true });
    }
  });
});

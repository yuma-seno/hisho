// 定義の読み方（adapters/claude-code/definition.ts）と読み直しの差（core/agent-diff.ts）。偽の差分・一時フォルダだけ
import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { claudeDefReader } from "../lib/adapters/claude-code/definition.ts";
import { diffAgents } from "../lib/core/agent-diff.ts";
import type { Agent, DefText } from "../lib/core/agent-types.ts";

const agent = (name: string, o: Partial<Agent> = {}): Agent => ({ name, label: `L-${name}`, pj: "", purpose: "", body: "B", runtime: "claude-code", tools: ["github-watch"], driverConfig: { plugin: false }, procSig: "p0", ...o });
const persist = (a: Agent) => claudeDefReader.persist(a.driverConfig);
const saved = (a: Agent, o: Partial<DefText> = {}): DefText => ({ label: a.label, pj: a.pj, body: a.body, purpose: a.purpose, archive: a.archive, model: a.model, effort: a.effort, runtime: a.runtime, tools: a.tools, ...persist(a), ...o });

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

  test("秘書の既定は model: opus・effort: medium。agent.md があるのに effort を書かない秘書にも、既定が効く", async () => {
    expect(claudeDefReader.secretaryDefault).toEqual({ model: "opus", effort: "medium" });
    const A = await import("../lib/app/agents.ts?sec-default");
    A.registerRuntime("claude-code", claudeDefReader);
    const { AGENTS_DIR } = await import("../lib/app/paths.ts");
    const dir = join(AGENTS_DIR, "secretary");
    mkdirSync(dir, { recursive: true });
    try {
      // ひな形と同じ先頭設定から effort の行を外したもの。秘書は agent.md があるときだけ一覧に入る
      writeFileSync(join(dir, "agent.md"), "---\nlabel: 秘書\npurpose: あなたの窓口\nmodel: opus\n---\n本文\n");
      A.loadAgents({ unreadable: () => {}, defChanged() {}, modelChanged() {}, procChanged() {}, removed() {} } as any, false);
      expect(A.agents.get("secretary")).toMatchObject({ model: "opus", effort: "medium" });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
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

describe("保存庫の新着の受け取り（agent.md の archive 欄）", () => {
  test("archive: notify だけが受け取り手になり、控えから戻しても残る。ほかの値・無記入は受け取らない", async () => {
    const A = await import("../lib/app/agents.ts?archive-key");
    A.registerRuntime("claude-code", claudeDefReader);
    const { AGENTS_DIR } = await import("../lib/app/paths.ts");
    const mk = (n: string, head: string) => (mkdirSync(join(AGENTS_DIR, n), { recursive: true }), writeFileSync(join(AGENTS_DIR, n, "agent.md"), `---\nlabel: ${n}\n${head}---\n本文\n`));
    const names = ["ar-on", "ar-off", "ar-typo"];
    try {
      mk("ar-on", "archive: notify\n");
      mk("ar-off", "");
      mk("ar-typo", "archive: notfy\n");
      A.loadAgents({ unreadable() {}, defChanged() {}, modelChanged() {}, procChanged() {}, removed() {} } as any, false);
      expect(A.agents.get("ar-on")!.archive).toBe("notify");
      expect(A.agents.get("ar-off")!.archive).toBeUndefined();
      expect(A.agents.get("ar-typo")!.archive).toBeUndefined();
      expect(A.archiveRecipients().filter((n: string) => n.startsWith("ar-"))).toEqual(["ar-on"]);
    } finally {
      for (const n of names) rmSync(join(AGENTS_DIR, n), { recursive: true, force: true });
    }
  });
  test("控え（DefText）に archive が入り、同じなら書き直さない", () => {
    const a = agent("a", { archive: "notify" });
    expect(diffAgents(new Map([["a", a]]), new Map([["a", a]]), () => saved(a), persist).newDefs).toEqual([]);
    expect(diffAgents(new Map([["a", a]]), new Map([["a", a]]), () => saved(agent("a")), persist).newDefs[0].def.archive).toBe("notify");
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

  test("書かなければ既定（github-watch と render）。書けばその並び。空なら道具なし。procSig は tools で変わり、変わると procChanged が出る", async () => {
    const { A, ev, events, write, dir } = await setup("tools-read");
    try {
      write("tk-none", "---\nlabel: a\n---\n本文\n");
      write("tk-one", "---\nlabel: b\ntools: [github-watch]\n---\n本文\n");
      write("tk-empty", "---\nlabel: c\ntools: []\n---\n本文\n");
      A.loadAgents(ev, false);
      expect(A.agents.get("tk-none")!.tools).toEqual(["github-watch", "render"]);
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
      expect(C.agents.get("tk-rec")!.tools).toEqual(["github-watch", "render"]);
    } finally {
      rmSync(dir("tk-rec"), { recursive: true, force: true });
    }
  });
});

// 画面の「…」→ 名前を変える（lib/web/ws.ts の rename → app/agents.ts の setLabel）は、定義の label の行だけを書き換える
describe("画面からの表示名の変更（setLabel）", () => {
  async function setup(tag: string) {
    const A = await import(`../lib/app/agents.ts?${tag}`);
    A.registerRuntime("claude-code", claudeDefReader);
    const { AGENTS_DIR } = await import("../lib/app/paths.ts");
    const changed: string[] = [];
    const ev: any = { unreadable() {}, defChanged: (n: string) => changed.push(n), modelChanged() {}, procChanged() {}, removed() {} };
    const dir = (n: string) => join(AGENTS_DIR, n);
    const write = (n: string, text: string) => {
      mkdirSync(dir(n), { recursive: true });
      writeFileSync(join(dir(n), "agent.md"), text);
    };
    const read_ = (n: string) => readFileSync(join(dir(n), "agent.md"), "utf8");
    return { A, ev, changed, write, dir, read: read_ };
  }

  test("label の行だけが変わる（ほかの欄も、本文の label: で始まる行もそのまま）。読み直すと新しい label になり、知らせは 1 回", async () => {
    const { A, ev, changed, write, dir, read } = await setup("label-set");
    try {
      const before = "---\nlabel: 旧名\npurpose: 目的\nmodel: opus\n---\n本文\nlabel: 本文の行\n";
      write("lb-one", before);
      A.loadAgents(ev, false);
      A.setLabel("lb-one", "  新しい　名前 ");
      expect(read("lb-one")).toBe(before.replace("label: 旧名", 'label: "新しい 名前"'));
      A.loadAgents(ev); // 見回しと同じで、知らせも出す
      expect(A.agents.get("lb-one")!.label).toBe("新しい 名前");
      expect(A.agents.get("lb-one")!.purpose).toBe("目的");
      expect(changed).toEqual(["lb-one"]);
    } finally {
      rmSync(dir("lb-one"), { recursive: true, force: true });
    }
  });

  test("label の行がない定義には、囲みの先頭に行を足すだけ（ほかはそのまま）", async () => {
    const { A, ev, write, dir, read } = await setup("label-insert");
    try {
      write("lb-none", "---\npurpose: 目的\n---\n本文\n");
      A.loadAgents(ev, false);
      A.setLabel("lb-none", "名前");
      expect(read("lb-none")).toBe('---\nlabel: "名前"\npurpose: 目的\n---\n本文\n');
    } finally {
      rmSync(dir("lb-none"), { recursive: true, force: true });
    }
  });

  test("CRLF の定義（Windows のメモ帳）は、行末を変えない", async () => {
    const { A, ev, write, dir, read } = await setup("label-crlf");
    try {
      write("lb-crlf", "---\r\nlabel: 旧\r\npurpose: 目的\r\n---\r\n本文\r\n");
      A.loadAgents(ev, false);
      A.setLabel("lb-crlf", "新");
      expect(read("lb-crlf")).toBe('---\r\nlabel: "新"\r\npurpose: 目的\r\n---\r\n本文\r\n');
    } finally {
      rmSync(dir("lb-crlf"), { recursive: true, force: true });
    }
  });

  test("現名と同じなら書かない（引用符の付いた書き方のまま）", async () => {
    const { A, ev, write, dir, read } = await setup("label-same");
    try {
      write("lb-same", '---\nlabel: "同じ"\n---\n本文\n');
      A.loadAgents(ev, false);
      A.setLabel("lb-same", "同じ");
      expect(read("lb-same")).toBe('---\nlabel: "同じ"\n---\n本文\n');
    } finally {
      rmSync(dir("lb-same"), { recursive: true, force: true });
    }
  });

  test("空・長すぎ・いない名前・囲みのない定義は断る（画面には toast で返る）", async () => {
    const { A, ev, write, dir, read } = await setup("label-bad");
    try {
      write("lb-ok", "---\nlabel: 名\n---\n本文\n");
      write("lb-open", "label: 名\n本文\n");
      A.loadAgents(ev, false);
      expect(() => A.setLabel("lb-ok", "  ")).toThrow("名前が空です");
      expect(() => A.setLabel("lb-ok", "あ".repeat(41))).toThrow("名前が長すぎます");
      expect(() => A.setLabel("lb-absent", "名")).toThrow("はいません");
      expect(() => A.setLabel("lb-open", "名")).toThrow("囲みがない");
      expect(read("lb-ok")).toBe("---\nlabel: 名\n---\n本文\n");
    } finally {
      for (const n of ["lb-ok", "lb-open"]) rmSync(dir(n), { recursive: true, force: true });
    }
  });

  test("\\ は YAML の逃げ文字として重ねて書き、読み直すと元の文字列に戻る（BOM は残す）", async () => {
    const { A, ev, write, dir, read } = await setup("label-escape");
    try {
      write("lb-esc", "\ufeff---\nlabel: 旧\n---\n本文\n");
      A.loadAgents(ev, false);
      A.setLabel("lb-esc", "a\\b");
      expect(read("lb-esc")).toBe("\ufeff---\n" + 'label: "a\\\\b"' + "\n---\n本文\n");
      A.loadAgents(ev, false);
      expect(A.agents.get("lb-esc")!.label).toBe("a\\b");
    } finally {
      rmSync(dir("lb-esc"), { recursive: true, force: true });
    }
  });
});

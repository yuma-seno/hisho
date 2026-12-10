// PJ ラベル（agent.md の先頭の YAML の pj）の読み書き。整え方・行単位の書き戻し・読み直し（差の知らせを出さないこと）・しまったものの PJ
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { claudeDefReader } from "../lib/adapters/claude-code/definition.ts";
import { cleanPj, withPj } from "../lib/core/agent-pj.ts";

const NOOP = { unreadable: () => {}, defChanged: () => {}, modelChanged: () => {}, procChanged: () => {}, removed: () => {} };

describe("PJ の整え方（cleanPj。label の cleanLabel のならい）", () => {
  test("見えない文字を除き、空白を 1 つに詰める。空・未設定は空", () => {
    expect(cleanPj("  経費精算  ")).toBe("経費精算");
    expect(cleanPj("経費\u200b精算")).toBe("経費精算"); // 幅のない空白
    expect(cleanPj("採用\n\u0000")).toBe("採用");
    expect(cleanPj("経費  精算")).toBe("経費 精算");
    expect(cleanPj(undefined)).toBe("");
    expect(cleanPj(null)).toBe("");
    expect(cleanPj("   ")).toBe("");
  });
  test("全角の英数字はそろえる（NFKC。label と同じ）", () => {
    expect(cleanPj("ＰＪ２０２６")).toBe("PJ2026");
  });
});

describe("agent.md への書き戻し（withPj。行単位で、ほかの行は触らない）", () => {
  const body = "---\nlabel: 経理\npurpose: 経費を締める\n---\n\n本文\n2 行目\n";
  test("未設定なら YAML の最後に足す。ほかの行はそのまま", () => {
    expect(withPj(body, "経費精算")).toBe("---\nlabel: 経理\npurpose: 経費を締める\npj: 経費精算\n---\n\n本文\n2 行目\n");
  });
  test("既にある pj の行は置き換える（足さない）", () => {
    const has = withPj(body, "経費精算");
    expect(withPj(has, "採用")).toBe("---\nlabel: 経理\npurpose: 経費を締める\npj: 採用\n---\n\n本文\n2 行目\n");
    expect(withPj(has, "採用").match(/^pj:/gm)!.length).toBe(1);
  });
  test("空にすると pj の行を外す（ほかの行と本文はそのまま）", () => {
    expect(withPj(withPj(body, "経費精算"), "")).toBe(body);
    expect(withPj(withPj(body, "経費精算"), "   ")).toBe(body);
  });
  test("pj だけの YAML は、外したときに囲みごと消える（本文は残る）", () => {
    expect(withPj("---\npj: 経費精算\n---\n本文\n", "")).toBe("本文\n");
    expect(withPj("---\npj: 経費精算\n---\n本文\n", "採用")).toBe("---\npj: 採用\n---\n本文\n");
  });
  test("先頭に YAML がなければ作る（本文はその後ろ）。空にするときは何もしない", () => {
    expect(withPj("本文\n", "経費精算")).toBe("---\npj: 経費精算\n---\n本文\n");
    expect(withPj("本文\n", "")).toBe("本文\n");
  });
  test("YAML の意味の変わる字（: など）は囲む。読むと元の文に戻る", () => {
    const text = withPj(body, "A: B");
    expect(text).toContain('pj: "A: B"');
    const y: any = Bun.YAML.parse(text.replace(/^---\n/, "").split("\n---")[0]);
    expect(y.pj).toBe("A: B");
    expect(y.label).toBe("経理"); // ほかの欄は壊さない
    expect(y.purpose).toBe("経費を締める");
  });
  test("CRLF のファイルは CRLF のまま書き戻す", () => {
    expect(withPj("---\r\nlabel: 経理\r\n---\r\n本文\r\n", "経費精算")).toBe("---\r\nlabel: 経理\r\npj: 経費精算\r\n---\r\n本文\r\n");
  });
});

describe("定義として読む・付け替える（app/agents.ts）", () => {
  async function setup(tag: string) {
    const A = await import(`../lib/app/agents.ts?${tag}`);
    A.registerRuntime("claude-code", claudeDefReader);
    const { AGENTS_DIR } = await import("../lib/app/paths.ts");
    // この試験が見るのは自分の作ったエージェント（pj- で始まる名前）だけ。秘書は、読み込みのたびに base を書くなどで印が動くことがある（ここでは対象外）
    const mine = (n?: string): boolean => !!n?.startsWith("pj-");
    const events = { defChanged: [] as string[], modelChanged: [] as string[], procChanged: [] as string[] };
    const ev: any = { unreadable: () => {}, defChanged: (n: string) => mine(n) && events.defChanged.push(n), modelChanged: (a: any) => mine(a.name) && events.modelChanged.push(a.name), procChanged: (n: string) => mine(n) && events.procChanged.push(n), removed: () => {} };
    const write = (n: string, text: string) => {
      mkdirSync(join(AGENTS_DIR, n), { recursive: true });
      writeFileSync(join(AGENTS_DIR, n, "agent.md"), text);
    };
    return { A, ev, events, write, file: (n: string) => join(AGENTS_DIR, n, "agent.md"), dir: (n: string) => join(AGENTS_DIR, n) };
  }

  test("agent.md の pj を読む（空・未設定は空）。付け替えるとファイルが書き変わり、読み直す。定義が変わった・モデルが変わった・起こし直すの知らせは出ない", async () => {
    const { A, ev, events, write, file, dir } = await setup("pj-read");
    try {
      write("pj-a", "---\nlabel: 経理\npj: 経費精算\n---\n本文\n");
      write("pj-b", "---\nlabel: 採用\n---\n本文\n");
      A.loadAgents(ev, false);
      expect(A.agents.get("pj-a")!.pj).toBe("経費精算");
      expect(A.agents.get("pj-b")!.pj).toBe("");
      const body = A.agents.get("pj-a")!.body;
      // 付け替え（画面からの pjSet と同じ道）
      A.setPj("pj-a", "採用");
      expect(readFileSync(file("pj-a"), "utf8")).toBe("---\nlabel: 経理\npj: 採用\n---\n本文\n");
      A.loadAgents(ev); // 知らせを出す側（notify=true）でも、PJ はどれにも数えない
      expect(A.agents.get("pj-a")!.pj).toBe("採用");
      expect(A.agents.get("pj-a")!.body).toBe(body);
      expect(events).toEqual({ defChanged: [], modelChanged: [], procChanged: [] });
      // 空にすると外れる
      A.setPj("pj-a", "");
      A.loadAgents(ev);
      expect(A.agents.get("pj-a")!.pj).toBe("");
      expect(readFileSync(file("pj-a"), "utf8")).toBe("---\nlabel: 経理\n---\n本文\n");
      expect(events).toEqual({ defChanged: [], modelChanged: [], procChanged: [] });
    } finally {
      for (const n of ["pj-a", "pj-b"]) rmSync(dir(n), { recursive: true, force: true });
    }
  });

  test("いないエージェント・定義が読めないものは、書かずに断る", async () => {
    const { A, ev, write, dir } = await setup("pj-refuse");
    try {
      write("pj-c", "---\nlabel: 経理\n---\n本文\n");
      A.loadAgents(ev, false);
      expect(() => A.setPj("pj-nobody", "採用")).toThrow();
      rmSync(join(dir("pj-c"), "agent.md"));
      expect(() => A.setPj("pj-c", "採用")).toThrow(/読めない/);
    } finally {
      rmSync(dir("pj-c"), { recursive: true, force: true });
    }
  });

  test("しまったものにも PJ が出る（agent.md を読めなければ、最後に読めた控えから）", async () => {
    const { A, write, dir } = await setup("pj-retired");
    const { AGENTS_DIR } = await import("../lib/app/paths.ts");
    const gone = join(AGENTS_DIR, "_retired", "pj-gone");
    try {
      write("pj-live", "---\nlabel: 経理\npj: 経費精算\n---\n本文\n");
      A.loadAgents(NOOP as any, false);
      mkdirSync(gone, { recursive: true });
      writeFileSync(join(gone, "agent.md"), "---\nlabel: 経理\npj: 経費精算\npurpose: 締める\n---\n本文\n");
      expect(A.retiredMeta("pj-gone")).toEqual({ label: "経理", purpose: "締める", pj: "経費精算" });
      expect(A.agents.get("pj-live")!.pj).toBe("経費精算");
      // agent.md を読めなくなったら、しまったときの控え（session.json）の pj
      writeFileSync(join(gone, "agent.md"), "---\nlabel: [\n---\n");
      writeFileSync(join(gone, "session.json"), JSON.stringify({ def: { label: "経理", body: "本文", purpose: "締める", pj: "採用" } }));
      expect(A.retiredMeta("pj-gone")).toEqual({ label: "経理", purpose: "締める", pj: "採用" });
    } finally {
      rmSync(dir("pj-live"), { recursive: true, force: true });
      rmSync(gone, { recursive: true, force: true });
    }
  });
});

// 実行体の能力の申告（core/ports.ts の RuntimeCapabilities）と、登録の関所（app/session.ts の registerDriver）の試験（#290）。
// 3 つの実行体を最小の依存で組み、同じ検査を通す。新しい実行体を足すときのチェックリストでもある。CLI は起こさず、登録とログだけを見る
import "./preload.ts";
import { describe, expect, spyOn, test } from "bun:test";
import { antigravityDefReader } from "../lib/adapters/antigravity/definition.ts";
import { antigravityDriver } from "../lib/adapters/antigravity/driver.ts";
import { claudeDefReader } from "../lib/adapters/claude-code/definition.ts";
import { claudeDriver } from "../lib/adapters/claude-code/driver.ts";
import { codexDefReader } from "../lib/adapters/codex/definition.ts";
import { codexDriver } from "../lib/adapters/codex/driver.ts";
import { driverOf, registerDriver } from "../lib/app/session.ts";
import type { ProcessHost, RuntimeCapabilities, RuntimeDriver } from "../lib/core/ports.ts";

// 実行体は起こさない（見るのは登録の検査だけ）。CLI の探索も失敗で固定する
const os: ProcessHost = { detached: true, tagEnv: () => ({}), group: () => ({ add: () => true, kill() {} }), killTree() {}, cmdlineOf: () => "" };
const find = () => ({ ok: false as const, message: "この試験では実行体を起こさない" });

const real = () => [
  { id: "claude-code", reader: claudeDefReader, driver: claudeDriver({ transcriptPath: (id) => `/nonexistent/${id}.jsonl`, claudeDir: "/nonexistent", os, find }) },
  { id: "antigravity", reader: antigravityDefReader, driver: antigravityDriver({ homes: () => [], os, find }) },
  { id: "codex", reader: codexDefReader, driver: codexDriver({ homes: () => [], os, find }) },
];

// log（core/util.ts）は日時を添えて console.log に書く。日時を落として行だけを控える（session.test.ts と同じ見方）
function capture(fn: () => void): string[] {
  const lines: string[] = [];
  const spy = spyOn(console, "log").mockImplementation((...a: unknown[]) => void lines.push(a.slice(1).join(" ")));
  try {
    fn();
  } finally {
    spy.mockRestore();
  }
  return lines;
}

// 新しい実行体と同じ形（4 軸とも最上位でない）の偽物。gaps だけを差し替えて検査を見る
const CAPS = (over: Partial<RuntimeCapabilities> = {}): RuntimeCapabilities => ({
  model: "requested",
  subagents: "unseparated",
  permission: "preapproved",
  usage: { tokens: true, cost: false },
  ...over,
});

const fake = (id: string, capabilities: RuntimeCapabilities): RuntimeDriver => ({
  id,
  label: id,
  capabilities,
  preflight: () => ({ ok: true }),
  checkDef: () => null,
  hasConversation: () => false,
  confirmDelivered: () => new Set<string>(),
  readTranscript: () => ({ items: [], next: "0" }),
  start: () => {
    throw new Error("この試験では起こさない");
  },
  reap: () => {},
  attachMemory: async () => {},
});

describe("実行体の能力の申告", () => {
  // 画面（設定・使用量のダイアログ）は実行体の名前を持たない。実行体が名乗る表示名を、そのまま出す
  test("実行体は表示名（label）を名乗る。新しい実行体を足すときは、ここにも名前を書く", () => {
    expect(real().map((r) => [r.driver.id, r.driver.label])).toEqual([
      ["claude-code", "Claude Code"],
      ["antigravity", "Antigravity"],
      ["codex", "Codex"],
    ]);
  });
  // 利用枠を読む口（RuntimeSession.usage）を持たない実行体は、その理由を名乗る。画面はこれで「まだ取れていない（hisho の宿題）」と
  // 「この実行体は報告しない（経路が無い）」を書き分ける（session.ts の usage.runtimes[].reports）。
  // Codex は notyet のまま: 枠は codex exec --json の出来事には乗らないが、会話の控えの token_count に残る（実測。確認 7）。
  // 経路はあるので never（報告しない実行体）ではなく、控えから読む実装（#331）を待つ宿題
  test("利用枠を読まない実行体は、その理由（quota）を名乗る（Codex はいま、まだ読んでいない）", () => {
    expect(real().map((r) => [r.driver.id, r.driver.quota])).toEqual([
      ["claude-code", undefined],
      ["antigravity", undefined],
      ["codex", "notyet"],
    ]);
  });
  test("3 つの実行体は登録を通り、軸と未達の理由が 1 行ずつログに出る", () => {
    const lines = capture(() => {
      for (const d of real()) registerDriver(d.driver, d.reader);
    });
    const line = (id: string) => lines.find((l) => l.startsWith(`[実行体] ${id}:`));
    expect(line("claude-code")).toContain("model=actual subagents=separated permission=interactive usage=tokens:あり/cost:あり");
    expect(line("claude-code")).toContain("未達なし");
    // agy・codex は子の発言を親の出力に載せないので subagents は最上位（分ける処理は要らない）。model はどちらも会話の出力に
    // 実モデルが無いが、閉じる側は 2 つで違う：agy は会話ごとのモデルを答えられる経路が無い（cli。#294 で確定）、codex は
    // 控えを読む実装を入れたが、控えにモデルが残ることを実機で確かめていない（hisho）。permission・usage は CLI の制約
    for (const id of ["antigravity", "codex"]) {
      expect(line(id)).toContain("model=requested subagents=separated permission=preapproved usage=tokens:あり/cost:なし");
      expect(line(id)).not.toContain("subagents（");
      expect(line(id)).toContain("permission（cli:");
      expect(line(id)).toContain("usage（cli:");
    }
    expect(line("antigravity")).toContain("未達 model（cli:");
    expect(line("codex")).toContain("未達 model（hisho:");
  });

  test("最上位でない軸に理由が無ければ登録を断り、登録もしない", () => {
    const d = fake("fake-weak", CAPS());
    const lines = capture(() => {
      expect(() => registerDriver(d, claudeDefReader)).toThrow("実行体「fake-weak」の capabilities が最上位でないのに、その理由（gaps）が無い: model・subagents・permission・usage");
      // 理由は軸ごと。書いてある軸以外は、やはり断る
      expect(() => registerDriver(fake("fake-partial", CAPS({ gaps: { model: { by: "cli", text: "実モデルを出さない" } } })), claudeDefReader)).toThrow(": subagents・permission・usage");
    });
    expect(driverOf("fake-weak")).toBeUndefined();
    expect(driverOf("fake-partial")).toBeUndefined();
    expect(lines).toEqual([]); // 断った実行体のログは出ない
  });

  test("理由を書けば、最上位でない軸のままでも登録できる", () => {
    const gaps: RuntimeCapabilities["gaps"] = {
      model: { by: "cli", text: "実モデルを出さない" },
      subagents: { by: "hisho", text: "まだ分けていない" },
      permission: { by: "cli", text: "カードを出せない" },
      usage: { by: "cli", text: "金額を出さない" },
    };
    const d = fake("fake-gapped", CAPS({ gaps }));
    const lines = capture(() => registerDriver(d, claudeDefReader));
    expect(driverOf("fake-gapped")).toBe(d);
    expect(lines.find((l) => l.startsWith("[実行体] fake-gapped:"))).toContain("未達 model（cli: 実モデルを出さない） subagents（hisho: まだ分けていない）");
  });
});

// 実行体の能力（#290）を画面に出す所の試験：一覧の行の caps と札、会話の見出しの札、設定の実行体の欄の gaps、使用量の重みの注記。
// 画面（public/js）は軸の名前も値の意味も知らない（vocab.test.ts の規約）。札を作るのはサーバー（lib/web/caps.ts）で、画面は並べるだけ。
// 3 つの実行体は、能力の試験（capabilities.test.ts）と同じく、CLI を起こさずに最小の依存で組む
import "./preload.ts";
import { describe, expect, spyOn, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { antigravityDefReader } from "../lib/adapters/antigravity/definition.ts";
import { antigravityDriver } from "../lib/adapters/antigravity/driver.ts";
import { claudeDefReader } from "../lib/adapters/claude-code/definition.ts";
import { claudeDriver } from "../lib/adapters/claude-code/driver.ts";
import { codexDefReader } from "../lib/adapters/codex/definition.ts";
import { codexDriver } from "../lib/adapters/codex/driver.ts";
import { registerDriver } from "../lib/app/session.ts";
import type { ProcessHost } from "../lib/core/ports.ts";
import { capsOf, quotaNoteOf, runtimesWire, usageNoteOf, weightNoteOf } from "../lib/web/caps.ts";
import { sessionsMsg } from "../lib/web/view.ts";

const os: ProcessHost = { detached: true, tagEnv: () => ({}), group: () => ({ add: () => true, kill() {} }), killTree() {}, cmdlineOf: () => "" };
const find = () => ({ ok: false as const, message: "この試験では実行体を起こさない" });
const real = () => [
  claudeDriver({ homes: () => [], claudeDir: "/nonexistent", os, find }),
  antigravityDriver({ homes: () => [], os, find }),
  codexDriver({ homes: () => [], os, find }),
];
const driverOf = (id: string) => real().find((d) => d.id === id);
const src = (rel: string) => readFileSync(join(import.meta.dir, "..", rel), "utf8");

describe("一覧の行に載せる caps と札", () => {
  test("最上位の実行体（claude-code）は、どの軸にも札を付けない", () => {
    const c = capsOf(driverOf("claude-code"));
    expect(c).toMatchObject({ model: "actual", subagents: "separated", permission: "interactive", usage: { tokens: true, cost: true } });
    expect(c.marks).toEqual({ model: "", subagents: "", permission: "" });
  });
  test("ACP 統一後の antigravity・codex は model=actual / permission=interactive になり、金額見積もり（usage.cost）だけ出さない", () => {
    for (const id of ["antigravity", "codex"]) {
      const c = capsOf(driverOf(id));
      expect(c).toMatchObject({ model: "actual", subagents: "separated", permission: "interactive", usage: { tokens: true, cost: false } });
      expect(c.marks).toEqual({ model: "", subagents: "", permission: "" });
    }
  });
  test("登録の無い実行体（もう無い実行体の会話）も、何も足さない（壊れているとは出さない）", () => {
    expect(capsOf(undefined).marks).toEqual({ model: "", subagents: "", permission: "" });
  });
});

describe("画面が並べるだけ（札の置き場所）", () => {
  test("モデル：実モデルでなければ、モデルの後ろに「（指定）」が付く", async () => {
    const { modelText } = await import("../public/js/state.js");
    const reqOnly = capsOf({ capabilities: { model: "requested", subagents: "separated", permission: "preapproved", usage: { tokens: true, cost: false } } });
    expect(modelText({ runtime: "antigravity", modelLabel: "Gemini 3", effortLabel: "high", caps: reqOnly })).toBe("antigravity · Gemini 3（指定） · high");
    expect(modelText({ runtime: "claude-code", modelLabel: "Opus 4.5", effortLabel: "high", caps: capsOf(driverOf("claude-code")) })).toBe("claude-code · Opus 4.5 · high");
    expect(modelText({ modelLabel: "M" })).toBe("M");
  });
  test("会話の見出し：状態・モデル・実行体の札・PJ・目的の順に並べる", async () => {
    const { headSub } = await import("../public/js/state.js");
    const a = { runtime: "codex", modelLabel: "gpt-5", caps: capsOf(driverOf("codex")), pj: "hisho", purpose: "窓口" };
    expect(headSub(a, "手すき")).toBe("手すき · codex · gpt-5 · PJ：hisho · 窓口");
    const reqCaps = capsOf({ capabilities: { model: "requested", subagents: "separated", permission: "preapproved", usage: { tokens: true, cost: false } } });
    expect(headSub({ runtime: "codex", modelLabel: "gpt-5", caps: reqCaps, pj: "hisho", purpose: "窓口" }, "手すき")).toBe("手すき · codex · gpt-5（指定） · 許可：事前設定 · PJ：hisho · 窓口");
    expect(headSub({ runtime: "claude-code", modelLabel: "Opus 4.5", caps: capsOf(driverOf("claude-code")) }, "作業中")).toBe("作業中 · claude-code · Opus 4.5");
  });
  test("一覧（snapshot）の行に caps が載る。会話の画面は caps を読まない（見出しの札は state.js が作る）", () => {
    expect(src("lib/web/view.ts")).toContain("caps: capsOf(drv)");
    // 権限のカード（S.cards から描く）とサブエージェント欄（spawn の子だけ）は、能力で変えない
    expect(src("public/js/views/chat.js")).not.toContain("caps");
  });
});

describe("設定の実行体の欄（gaps）", () => {
  test("登録された実行体を順に並べ、最上位でない軸の理由と、閉じる側（cli・hisho）を出す", () => {
    const rows = runtimesWire(real());
    expect(rows.map((r) => r.id)).toEqual(["claude-code", "antigravity", "codex"]);
    // 表示名は実行体（driver）が名乗る。画面は id ではなくこれを出す（使用量のダイアログのプルダウンも同じ札を使う）
    expect(rows.map((r) => [r.id, r.label])).toEqual([
      ["claude-code", "Claude Code"],
      ["antigravity", "Antigravity"],
      ["codex", "Codex"],
    ]);
    expect(rows[0].gaps).toEqual([]); // 最上位は理由が無い（「4 軸とも Claude Code と同じ」と出る）
    expect(rows[1].gaps.map((g) => [g.axis, g.label, g.by])).toEqual([["usage", "使用量", "cli"]]);
    expect(rows[2].gaps.map((g) => [g.axis, g.label, g.by])).toEqual([["usage", "使用量", "cli"]]);
    for (const row of rows.slice(1)) for (const g of row.gaps) expect(g.text.length).toBeGreaterThan(0);
  });
  test("一覧の電文（sessionsMsg）に、登録された実行体と、その未達の理由が載る", () => {
    const spy = spyOn(console, "log").mockImplementation(() => {}); // 登録のログ（capabilities.test.ts が見る）は黙らせる
    try {
      registerDriver(real()[0], claudeDefReader);
      registerDriver(real()[1], antigravityDefReader);
      registerDriver(real()[2], codexDefReader);
    } finally {
      spy.mockRestore();
    }
    const m = sessionsMsg("0.0.0");
    expect(m.runtimes.map((r) => r.id)).toEqual(["claude-code", "antigravity", "codex"]);
    expect(m.runtimes.map((r) => r.label)).toEqual(["Claude Code", "Antigravity", "Codex"]); // 画面に出す札も、一覧の電文に載る
    expect(m.runtimes[0].gaps).toEqual([]);
    expect(m.runtimes[1].gaps.map((g) => g.by)).toEqual(["cli"]);
    expect(m.runtimes[2].gaps.map((g) => g.by)).toEqual(["cli"]);
  });
  test("設定の画面は、サーバーが付けた札をそのまま出す", () => {
    expect(src("public/js/views/settings.js")).toContain("${g.label}（${g.by}）：${g.text}");
  });
});

describe("使用量の内訳の重み（cost の有無）", () => {
  test("金額を出す実行体だけなら金額、出さない実行体だけなら今までどおりトークン数", () => {
    expect(weightNoteOf(["claude-code"], driverOf)).toBe("金額の見積もり");
    expect(weightNoteOf(["codex"], driverOf)).toBe("トークン数で重み付け");
  });
  test("混ざるとき（と、申告の分からない実行体のとき）は、両方に触れる文にする", () => {
    expect(weightNoteOf(["claude-code", "antigravity"], driverOf)).toBe("金額を出す実行体は金額の見積もり、出さない実行体はトークン数で重み付け");
    expect(weightNoteOf([], driverOf)).toBe("金額を出す実行体は金額の見積もり、出さない実行体はトークン数で重み付け");
  });
  test("画面は、サーバーが付けた重みの文をそのまま出し、実行体ごとの枠の文もサーバーの note をそのまま出す", () => {
    const usage = src("public/js/usage.js");
    expect(usage).toContain("${D.weightNote}");
    expect(usage).toContain("live?.note"); // #329：実行体ごとの枠が空のときの文（画面は組み立てない）
  });
});

describe("実行体ごとの利用枠が空のときの文（#329）", () => {
  test("取れているときは何も足さない（枠の行をそのまま出す）", () => {
    expect(usageNoteOf({ windows: [{ usedPercent: 42 }], reports: "yes" })).toBe("");
  });
  test("hisho がまだ読んでいない（notyet）・経路が無い（never）は、その旨を出す（0% とは出さない）", () => {
    expect(usageNoteOf({ windows: [], reports: "notyet" })).toBe("利用枠はまだ取っていない（hisho の未実装）");
    expect(usageNoteOf({ windows: [], reports: "never" })).toBe("この実行体には利用枠を取る経路がない");
  });
  test("読もうとして取れなかったときは、実行体が言った理由をそのまま出す", () => {
    expect(usageNoteOf({ windows: [], reports: "yes", error: "authentication failed or timed out" })).toBe("authentication failed or timed out");
    expect(usageNoteOf({ windows: [{ usedPercent: 42 }], reports: "yes", error: "取れなかった" })).toBe("取れなかった（前に取った値）");
    expect(usageNoteOf({ windows: [], reports: "yes" })).toBe("利用枠の情報がありません");
  });
  test("一覧の電文（sessionsMsg）の usage.runtimes に、その文が載る", () => {
    expect(src("lib/web/view.ts")).toContain("note: usageNoteOf(r)");
  });
});

describe("利用枠（5 時間・週間）を報告する実行体が動いているか", () => {
  test("報告できるときは何も足さない（今までどおり枠の線を出す）", () => {
    expect(quotaNoteOf(true)).toBe("");
  });
  test("報告できないときは、溜まらないことを書く（「まだ取れていません」「起動し直したあとから溜まります」の代わり）", () => {
    expect(quotaNoteOf(false)).toContain("利用枠（5 時間・週間）を報告する実行体が動いていない");
    expect(quotaNoteOf(false)).toContain("トークン数だけ");
  });
  test("空の枠に出す文は、画面ではなくサーバーが決める（画面は D.quotaNote をそのまま出す）", () => {
    const usage = src("public/js/usage.js");
    expect(usage).toContain("D?.quotaNote ||");
    // 嘘になる 2 つの文は、quotaNote が無いときだけ出る（報告する実行体が動いているとき）
    expect(usage).toMatch(/note\(D\?\.quotaNote \|\| noSeries\(\)\)/);
  });
});

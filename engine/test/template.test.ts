// ひな形の文面の試験（逆向き）：道具に依らない層（AGENTS.md・秘書の定義・スキル）に Claude Code の語が出ない。Claude Code の語は入口の CLAUDE.md の対応表にだけある。
// 文面の言い換えそのものは差分で見る。ここは「語が漏れない」「入口の形が崩れない」「文字どおり突き合わせる文を変えない」だけを守る
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { templateFiles } from "../lib/boot/assets.ts";
import { normText } from "../lib/remind/ops.ts";
import { listLine, parseRule, ruleText, type Rule } from "../lib/remind/rule.ts";

const all = templateFiles();
// base/ の中身は "base/common/AGENTS.md" の形、ひな形は template/ からの相対。
// base/ は出し分け（<!-- if:条件 --> の段を外す。lib/core/sections.ts）を通す前の文面で見る：どの OS・機能でも読む文が漏れていないかは、ここで全部を見る（出し分けそのものは sections.test.ts）
const text = async (rel: string) => {
  if (rel.startsWith("base/")) return readFileSync(new URL(`../../base/${rel.slice(5)}`, import.meta.url), "utf8").replaceAll("\r\n", "\n");
  const f = all.find((x) => x.rel === rel);
  expect(f, rel).toBeDefined();
  return Buffer.from(await f!.bytes()).toString("utf8");
};

// Claude Code の語（道具に依らない層には出さない）
const FORBIDDEN: [string, RegExp][] = [
  ["run_in_background", /run_in_background/],
  ["Monitor", /\bMonitor\b/],
  ["AskUserQuestion", /AskUserQuestion/],
  ["SendMessage", /SendMessage/],
  ["Agent ツール", /Agent ツール/],
  ["Bash", /\bBash\b/],
  ["Read", /\bRead\b/],
  ["ToolSearch", /ToolSearch/],
  [".claude/", /\.claude\//],
  ["CLAUDE.md", /CLAUDE\.md/],
  ["Claude（Claude Code・claude_ai など。実行体の名前 claude-code は別）", /claude(?![-_a-z])/i],
  ["自動メモリ", /自動メモリ/],
  ["mcp__", /mcp__/],
  [".mcp.json", /\.mcp\.json/],
  ["timeout（待ち受けの上限の付け方）", /\btimeout\b/],
  ["description（画面の一覧に出る説明の付け方。スキルの先頭の description: は別）", /description[「（(]|`description`/],
  ["cat（出力を読む操作）", /\bcat\b/],
  ["hisho:・hisho-secretary:・secretary:（スキルの呼び方。名前の対応は入口のファイルの表だけ）", /\b(hisho|hisho-secretary|secretary):[a-z]/],
  ["agents/secretary/skills/（スキルの場所）", /secretary\/skills\//],
];

// エンジンのスキル（base/claude-code/plugins/<プラグイン>/skills/<スキル>/SKILL.md）も、道具に依らない文面の対象
const pluginSkills = (readdirSync(new URL("../../base/claude-code/plugins", import.meta.url), { recursive: true }) as string[])
  .map((f) => f.replaceAll("\\", "/"))
  .filter((f) => /^[^/]+\/skills\/[^/]+\/SKILL\.md$/.test(f))
  .map((f) => `base/claude-code/plugins/${f}`);
const neutral = [...pluginSkills, "base/common/AGENTS.md", "base/common/secretary.md"];

describe("道具に依らない層の文面", () => {
  test("対象のファイルが見つかっている（本文・秘書の定義・スキルの全部）", () => {
    expect([...neutral].sort()).toEqual([
      "base/claude-code/plugins/hisho-secretary/skills/agents/SKILL.md",
      "base/claude-code/plugins/hisho-secretary/skills/checkups/SKILL.md",
      "base/claude-code/plugins/hisho-secretary/skills/knowledge/SKILL.md",
      "base/claude-code/plugins/hisho-secretary/skills/onboarding/SKILL.md",
      "base/claude-code/plugins/hisho-secretary/skills/scheduling/SKILL.md",
      "base/claude-code/plugins/hisho/skills/deck-making/SKILL.md",
      "base/claude-code/plugins/hisho/skills/receivers/SKILL.md",
      "base/claude-code/plugins/hisho/skills/review-and-test/SKILL.md",
      "base/claude-code/plugins/hisho/skills/sources/SKILL.md",
      "base/claude-code/plugins/hisho/skills/writing/SKILL.md",
      "base/common/AGENTS.md",
      "base/common/secretary.md",
    ]);
  });

  test("AGENTS.md・秘書の定義（agent.md）・スキルのひな形に、Claude Code の語が出ない", async () => {
    for (const f of neutral) {
      const t = await text(f);
      for (const [name, re] of FORBIDDEN) expect(re.test(t), `${f} に「${name}」が出ている`).toBe(false);
    }
  });

  test("Claude Code の語は、入口の CLAUDE.md の対応表にある（本文から消した語が、どこにも無くならない）", async () => {
    const t = await text("base/claude-code/claude-code.md");
    for (const w of ["run_in_background", "Monitor", "AskUserQuestion", "SendMessage", "Agent", "Bash", "Read", "ToolSearch", ".claude/", "CLAUDE.md", "mcp__claude_ai_Microsoft_365__", ".mcp.json", "timeout", "description", "hisho-secretary:onboarding", "hisho:receivers", "hisho:writing", "hisho:review-and-test", "hisho:sources", "hisho:deck-making", "hisho-secretary:checkups", "hisho-secretary:agents", "hisho-secretary:knowledge"]) expect(t, w).toContain(w);
  });

  test("入口の CLAUDE.md（ひな形）は、1 行目が @.hisho/AGENTS.md・2 行目が @.hisho/claude-code.md の取り込みで、その下は書き足しの所だけ（本文も表も持たない）。本文・表は base/ にある", async () => {
    const t = await text("claude-code/CLAUDE.md.tmpl");
    expect(t.split(/\r?\n/).slice(0, 2)).toEqual(["@.hisho/AGENTS.md", "@.hisho/claude-code.md"]);
    expect(t).toContain("書き足しはここに");
    expect(t.length).toBeLessThan(600);
    const agents = await text("base/common/AGENTS.md"); // 長さでなく、主な見出しと核の 1 文があるかで守る（決まりをスキルへ移しても、本文の骨が残る）
    for (const h of ["## 登場するもの", "## ユーザーに伝える・聞く", "## フォルダ", "## 仕事の進め方", "## ほかのエージェントとのやりとり", "## 承認と外向きの操作", "## スクリプト", "## メモリ"]) expect(agents, h).toContain(h);
    expect(agents).toContain("書く前に目的（何をなぜ伝え、相手をどう動かしたいか）を決め、要る文だけを簡潔に書く");
    expect(await text("base/claude-code/claude-code.md")).toContain("| 決まりの言葉 | Claude Code での姿 |");
  });

  test("AGENTS.md と秘書の定義は、自分のフォルダに置かないものに、決まりの本文 AGENTS.md を数える（入口のファイルの一種とは書かない）", async () => {
    for (const rel of ["base/common/AGENTS.md", "base/claude-code/plugins/hisho-secretary/skills/agents/SKILL.md"]) {
      const t = await text(rel);
      expect(t, rel).toContain("入口のファイル・決まりの本文（`AGENTS.md`）は置かない");
      expect(t, rel).not.toContain("入口のファイル（`AGENTS.md` を含む）");
    }
    expect(await text("base/common/AGENTS.md")).toContain("全員共通のもの（この決まりの本文 `AGENTS.md`");
  });

  test("エージェントの作り方のスキルは、memory/MEMORY.md（見出しだけ）と work/archive/ も作らせる", async () => {
    const t = await text("base/claude-code/plugins/hisho-secretary/skills/agents/SKILL.md");
    expect(t).toContain("`agents/<名前>/memory/MEMORY.md`");
    expect(t).toContain("`agents/<名前>/work/archive/`");
  });

  // ---- 見直しのリマインドの表（見直しのスキル。登録する文の正本）と、秘書の定義の突き合わせ・指す先 ----
  const checkups = () => text("base/claude-code/plugins/hisho-secretary/skills/checkups/SKILL.md");
  const tableRows = (t: string) => {
    const rows = new Map<string, { rule: string; text: string }>();
    for (const line of t.split(/\r?\n/)) {
      const m = /^\| ([A-F]) \| (.+?) \| (.+) \|$/.exec(line);
      if (m) rows.set(m[1]!, { rule: m[2]!, text: m[3]! });
    }
    return rows;
  };
  const RULES: Record<string, string> = {
    A: "`平日 08:00-20:00 30 分ごと`",
    F: "`平日 20:00-08:00 120 分ごと` と `休日 120 分ごと`（2 件）",
    C: "`平日 12:00` と `平日 18:00`（2 件）",
    D: "`平日 07:00`",
    E: "`平日 09:00`",
    B: "`平日 08:00-20:00 60 分ごと`",
  };
  const TEXT_HEADS: Record<string, string> = { A: "見直しの時間：", C: "昼と夕方の点検：", D: "仕組みとエージェントの動きの見直し：", E: "朝の見直し：", B: "取りこぼしの確認：" };
  // 表の文（F は A と同じ文なので除く）。バッククォートで囲んだ中身が、登録する文
  const tableTexts = (rows: ReturnType<typeof tableRows>) =>
    Object.keys(TEXT_HEADS).map((k) => {
      const m = /^`([^`]+)`$/.exec(rows.get(k)!.text);
      expect(m, `表の ${k} の文がバッククォート 1 組で囲まれている`).not.toBeNull();
      return { k, text: m![1]! };
    });

  test("見直しのスキルの表に、6 行（8 件分）の規則と文がある。文は、手順を載せる見直しの名前で始まる", async () => {
    const rows = tableRows(await checkups());
    expect([...rows.keys()].sort()).toEqual(["A", "B", "C", "D", "E", "F"]);
    for (const [k, rule] of Object.entries(RULES)) expect(rows.get(k)!.rule, `表の ${k} の規則`).toBe(rule);
    for (const k of Object.keys(RULES)) for (const [, r] of rows.get(k)!.rule.matchAll(/`([^`]+)`/g)) {
      const p = parseRule(r!);
      expect(typeof p, `表の ${k} の規則「${r}」が読める`).not.toBe("string");
      expect(ruleText(p as Rule), `表の ${k} の規則「${r}」が保存される形`).toBe(r);
    }
    for (const { k, text: t } of tableTexts(rows)) expect(t.startsWith(TEXT_HEADS[k]!), `表の ${k} の文の頭`).toBe(true);
    expect(rows.get("F")!.text).toBe("A と同じ文");
  });

  test("見直しの時間の文 A は、確かめるより先に、秘書側で進められるものを進める（状態を確かめただけで終わらせない）", async () => {
    const a = tableTexts(tableRows(await checkups())).find((x) => x.k === "A")!.text;
    const body = a.slice(TEXT_HEADS.A!.length); // 「見直しの時間：」のあと
    expect(body.startsWith("仕事の図の済んでいない葉から、秘書側で進められるものを 1 つ以上進める"), "文 A の先頭").toBe(true);
    expect(body.indexOf("進める"), "進めるのは hisho audit より先").toBeLessThan(body.indexOf("hisho audit"));
  });

  test("見直しの時間の節に、進められなかった回の理由をノードの memo に残す指示がある（何も進めない回も、理由は残る）", async () => {
    const lines = (await checkups()).split(/\r?\n/);
    const from = lines.indexOf("## 見直しの時間");
    const end = lines.findIndex((l, i) => i > from && /^## /.test(l));
    expect(lines.slice(from, end < 0 ? undefined : end).join("\n")).toContain("進められなかったら、その理由をノードの memo に残す");
  });

  test("秘書の定義に、古いリマインドの文と、各見直しの手順が残っていない（文は見直しのスキルだけにある）", async () => {
    const t = await text("base/common/secretary.md");
    for (const s of ["hisho audit", "昼と夕方の点検", "朝の見直し", "仕組みとエージェントの動きの見直し", "取りこぼしの確認", "（定義の「"]) expect(t, s).not.toContain(s);
  });

  test("秘書の定義に、会話の始めに見直しのスキルの表と突き合わせる決まりと、止める・変えるときの 1 行がある", async () => {
    const t = await text("base/common/secretary.md");
    for (const s of [
      "見直しのスキルの表のリマインドがそろっているかを見る（規則と文の**両方**が表と同じものを「ある」とみなす",
      "`agents/secretary/agent.md` に「表の X は足さない」「X は〈規則〉にした」と書く。突き合わせは、表より先にそれを見る",
    ])
      expect(t, s).toContain(s);
  });

  test("表の文は、remindAdd が保存する形（空白を詰めた形）のまま。バッククォートと縦線も含まない（ずれると突き合わせが毎回外れ、会話のたびに足し直す）", async () => {
    for (const { k, text: t } of tableTexts(tableRows(await checkups()))) {
      expect(normText(t), `表の ${k} の文`).toBe(t);
      expect(t, `表の ${k} の文`).not.toMatch(/[`|]/);
    }
  });

  test("見直しのスキルに、A・F・B へ skipQuiet を付ける指示と、まだ付いていない分だけを足し直す道（止まる条件）がある", async () => {
    const t = await checkups();
    expect(t).toContain("A・F・B は `skipQuiet: true` を付けて足す");
    expect(t).toContain("`remind_list` の行に「（変化がなければ飛ばす）」が出ないものは、`remind_rm` して `skipQuiet: true` を付けて足し直す。出ているもの（欄が付いているもの）は触らない");
    // スキルが探す印は、remind_list が実際に出すもの（ずれると、付いている項目まで足し直し続ける）
    const shown = listLine({ id: "r1", at: "2026-11-18 09:00", text: "x", createdAt: "2026-11-17T00:00:00.000Z", every: "平日 09:00", skipQuiet: true }, () => false, Date.parse("2026-11-17T00:00:00Z"));
    expect(shown).toContain("（変化がなければ飛ばす）");
    expect(listLine({ id: "r2", at: "2026-11-18 09:00", text: "x", createdAt: "2026-11-17T00:00:00.000Z", every: "平日 09:00" }, () => false, Date.parse("2026-11-17T00:00:00Z"))).not.toContain("変化がなければ飛ばす");
  });

  test("表の文が指す「見直しのスキルの『X』の節」は、スキルの見出しにある。文 A の観点の名前は、見直しの時間の観点の見出しにそろっている", async () => {
    const skill = await checkups();
    const heads = new Set(skill.split(/\r?\n/).filter((l) => /^#{2,3} /.test(l)).map((l) => l.replace(/^#+ /, "")));
    const texts = tableTexts(tableRows(skill));
    const refs = texts.flatMap(({ text: t }) => [...t.matchAll(/「([^」]+)」の節/g)].map((m) => m[1]!));
    expect(refs).toContain("見直しの時間");
    for (const x of refs) expect(heads.has(x), `見出し「${x}」`).toBe(true);
    const lines = skill.split(/\r?\n/);
    const from = lines.indexOf("## 見直しの時間");
    expect(from, "「## 見直しの時間」の節").toBeGreaterThanOrEqual(0);
    const end = lines.findIndex((l, i) => i > from && /^## /.test(l));
    const views = new Set(lines.slice(from + 1, end < 0 ? undefined : end).filter((l) => /^### /.test(l)).map((l) => l.replace(/^### /, "")));
    const a = texts.find((x) => x.k === "A")!.text;
    for (const v of ["印（新規・返信あり・実施中）", "AI の作業", "番と待たせている話", "先回り", "新着", "業務の札"]) {
      expect(a, `文 A に観点「${v}」`).toContain(v);
      expect(views.has(v), `「見直しの時間」の節の見出し「${v}」`).toBe(true);
    }
  });

  test("本文・スキルに出る「〇〇のスキル」は、入口の対応表に行がある。対応表の hisho:・hisho-secretary: の名前は、実在するスキルのフォルダ", async () => {
    const cc = await text("base/claude-code/claude-code.md");
    const ccRows = cc.split(/\r?\n/).filter((l) => l.startsWith("| "));
    // 表の「〇〇のスキル」の行（1 列目）。本文の「…のスキル」は、その行の名前で終わっていること（「このスキル」は指示語なので除く）
    const keys = ccRows.map((r) => r.split(" | ")[0]!.slice(2)).filter((k) => k.endsWith("のスキル"));
    const used = new Set<string>();
    for (const f of neutral)
      for (const m of (await text(f)).matchAll(/([ぁ-んァ-ヶ一-龠ー]*)のスキル/g)) {
        const phrase = m[1] + "のスキル";
        if (m[1] === "" || m[1] === "こ") continue;
        const k = keys.find((x) => phrase.endsWith(x));
        expect(k, `${f} の「${phrase}」が対応表の行にある`).toBeDefined();
        used.add(k!);
      }
    for (const w of ["書き方", "レビューとテスト", "情報源", "資料づくり", "見直し", "エージェント", "受信の部品"]) expect([...used], w).toContain(w + "のスキル");
    const pairs = [...cc.matchAll(/`(hisho|hisho-secretary):([a-z-]+)`/g)];
    expect(pairs.length).toBeGreaterThanOrEqual(8);
    for (const m of pairs) expect(existsSync(new URL(`../../base/claude-code/plugins/${m[1]}/skills/${m[2]}/SKILL.md`, import.meta.url)), `${m[1]}:${m[2]}`).toBe(true);
  });

  test("スキルと本文に出る「定義の『X』」は、秘書の定義の見出しか太字の語にある（見出しは「情報源（…）」のように続きがあってよい）", async () => {
    const sec = await text("base/common/secretary.md");
    const heads = sec.split(/\r?\n/).filter((l) => /^#{2,3} /.test(l)).map((l) => l.replace(/^#+ /, ""));
    const bolds = [...sec.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]!);
    const known = (x: string) => [...heads, ...bolds].some((h) => h === x || h === x + "。" || h.startsWith(x + "（"));
    let n = 0;
    for (const f of neutral)
      for (const m of (await text(f)).matchAll(/定義の「([^」]+)」/g)) {
        n++;
        expect(known(m[1]!), `${f} の「定義の「${m[1]}」」`).toBe(true);
      }
    expect(n).toBeGreaterThan(0);
  });

  test("保存庫は archive_search で探して archive_read で読む。clock・chat-archive の見張りの手順（コマンド）は残っていない", async () => {
    const t = await text("base/common/secretary.md");
    expect(t).toContain("archive_search");
    expect(t).toContain("archive_read");
    expect(await text("base/claude-code/plugins/hisho/skills/sources/SKILL.md")).not.toMatch(/archive_search`（place/);
    for (const rel of ["base/common/AGENTS.md", "base/common/secretary.md", "base/claude-code/plugins/hisho-secretary/skills/onboarding/SKILL.md"]) expect(await text(rel), rel).not.toMatch(/clock (wait|tick|remind|race|offdays)|chat-archive (notify|search)/);
  });

  test("外へ送るものは、承認を取ってから秘書の側が送る（ユーザーに送らせる前提の文は残っていない）", async () => {
    const stale = /送るのはユーザー|コピーして貼れる|送る文を引用|下書きを引用|案内するだけ|入れるのはユーザー/;
    for (const rel of neutral) expect(await text(rel), rel).not.toMatch(stale);
    expect(readFileSync(new URL("../../docs/dev/design.md", import.meta.url), "utf8")).not.toMatch(stale);
    const agents = await text("base/common/AGENTS.md");
    for (const s of ["承認は、そのとき見せた文面と送り先にだけ有効で、変えたら取り直す", "秘書の側が自分から調べ、作り、つなぐ", "認証（OAuth のログイン・API キーの発行・画面へのログイン）と承認だけ"]) expect(agents, s).toContain(s);
    const secretary = await text("base/common/secretary.md");
    for (const s of ["### 外へ送るもの", "問いのカードで送るか・直すかを聞く", "承認された文面と送り先をそのまま渡し", "`reask` を同じ `node_edit` で行う"]) expect(secretary, s).toContain(s);
  });

  test("定義の先頭の設定（エンジンが読む欄）は残っている", async () => {
    const t = await text("common/agents/secretary/agent.md.tmpl");
    expect(t.split(/\r?\n/).slice(0, 8)).toEqual(["---", "label: 秘書", "purpose: あなたの窓口（チャットと仕事）", "model: opus", "effort: medium", "tools: [github-watch, render]", "archive: notify", "---"]);
    expect(t).toContain("書き足し"); // 本文は base/common/secretary.md（エンジンが前につなぐ）。ここは設定と書き足しの所だけ
    expect(t.length).toBeLessThan(500);
  });
});

// サンプルの机（todo.json version 4・changes.jsonl）を作る。出力先は mock/sample/desk/（リポジトリの外）。
// 実行: bun /tmp/atomaton-workspace/mock/make-sample.ts
// 形は engine/lib/core/node-types.ts・desk-types.ts（Change）に合わせ、検査は engine/public/js/flow-logic.js の checkNodes で確かめる。
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { checkNodes } from "/home/runner/work/hisho/hisho/engine/public/js/flow-logic.js";

const OUT = join(import.meta.dir, "sample", "desk");
const AT = "2026-12-30T00:00:00.000Z";
const node = (id: string, o: Record<string, unknown> = {}) => ({ id, title: "", after: [] as string[], askRev: 1, createdAt: AT, updatedAt: AT, ...o });

const card = (o: Record<string, unknown>) => ({ unknown: [] as string[], ...o });

const nodes = [
  // ---- 案件 1：経費精算の見直し ----
  node("n1", { title: "経費精算の見直し", quote: "経費の件を進めて", link: "https://example.com/mail/1" }),
  node("n2", { title: "締め日", in: "n1" }),
  node("n3", {
    title: "締め日を何日にするか決める", in: "n2", kind: "decide", priority: 90, weight: "heavy", mins: 30, due: "2027-01-04",
    card: card({
      background: "経費の締め日は月末のままで、申請が月末に集中している",
      problem: "締め日が決まらないと、周知の通知を出せない",
      ask: "締め日を何日にするか",
      options: [
        { value: "25", label: "毎月25日", outcome: "今月から適用", good: "月末の混雑が減る", risk: "周知の期間が短い" },
        { value: "end", label: "月末のまま", outcome: "変えない", good: "手間がない", risk: "混雑が続く" },
      ],
      recommend: { value: "25", why: "今月中に周知すれば間に合う" },
      meanwhile: "通知文の下書きを作る",
      unknown: ["経理の締め作業に何日かかるか"],
    }),
  }),
  node("n4", { title: "申請フォームの項目を確かめる", in: "n2", kind: "check", priority: 55, weight: "light", mins: 15, due: "2027-01-02", note: "経理のシートと照らす" }),
  node("n5", { title: "周知メールの文面を直す", in: "n1", kind: "hand", priority: 35, weight: "mid", mins: 20, due: "2027-01-06" }),

  // ---- 案件 2：採用（エンジニア2名） ----
  node("n6", { title: "採用（エンジニア2名）", quote: "採用の候補、二人まで絞って" }),
  node("n7", { title: "候補者へ面接案内を送る", in: "n6", kind: "hand", priority: 75, weight: "mid", mins: 20, due: "2027-01-01", link: "https://example.com/mail/2" }),
  node("n8", {
    title: "面接日程の候補を選ぶ", in: "n6", kind: "decide", priority: 60, weight: "mid", mins: 25, due: "2027-01-05",
    card: card({
      background: "候補者の二人とも、1 月の午後なら空きがある",
      problem: "面接官の空きが合わず、日程が決まらない",
      ask: "面接の日程をどの候補で送るか",
      options: [
        { value: "8pm", label: "1月8日 午後", outcome: "週明けに面接", good: "候補者の希望に近い", risk: "面接官の準備が短い" },
        { value: "9pm", label: "1月9日 午後", outcome: "一週間後に面接", good: "準備の時間がある", risk: "候補者が他社に進むかも" },
        { value: "10am", label: "1月10日 午前", outcome: "週末前に面接", good: "二人とも空きがある", risk: "午前は候補者の希望外" },
      ],
      recommend: { value: "8pm", why: "二人とも空いていて、返事の締めにも間に合う" },
      meanwhile: "候補者への連絡文を整える",
    }),
  }),
  node("n9", { title: "新メンバーに案件の流れを教える", in: "n6", kind: "teach", priority: 40, mins: 60, due: "2027-01-10" }),

  // ---- 案件 3：社内サイト移行 ----
  node("n10", { title: "社内サイト移行", quote: "旧サイトは来月で止める" }),
  node("n11", { title: "旧サーバーの停止日を伝える", in: "n10", kind: "hand", priority: 80, mins: 15, doneAt: "2026-12-31T04:15:00.000Z", doneBy: "user" }),
  node("n12", {
    title: "移行日を決める", in: "n10", kind: "decide", priority: 100, weight: "heavy", mins: 45, due: "2027-01-01", after: ["n11"],
    card: card({
      background: "旧サイトの契約は 1 月末まで",
      problem: "移行日が決まらないと、リンクの直し作業を始められない",
      ask: "新サイトへの切り替えをいつにするか",
      options: [
        { value: "20", label: "1月20日", outcome: "契約の切れる前に余裕がある", good: "直す時間がとれる", risk: "作業が年明けに集中" },
        { value: "27", label: "1月27日", outcome: "契約の最終日に切り替え", good: "直し作業を後ろに回せる", risk: "切り替えが遅れると戻せない" },
      ],
      recommend: { value: "20", why: "契約の切れる前に、リンクの直し作業を終えられる" },
      meanwhile: "リンク一覧の作業を待つ",
    }),
  }),
  node("n14", { title: "リンク一覧を作る", in: "n10", kind: "ai", priority: 30, mins: 10 }),
  node("n15", { title: "ベンダーの返事を待つ", in: "n10", kind: "wait", priority: 10 }),
  node("n16", { title: "英語版の案内を作る", in: "n10", kind: "hand", priority: 15, dropped: true, doneAt: "2026-12-31T06:00:00.000Z", doneBy: "user", doneNote: "今回は日本語だけにする" }),
];

const bad = checkNodes(nodes);
if (bad.errors.length) {
  console.error("サンプルが検査に通らない:\n" + bad.errors.join("\n"));
  process.exit(1);
}

const changes = [
  { id: "c01", ts: "2026-12-30T00:30:00.000Z", by: "user", action: "add", todo: "n1", title: "経費精算の見直し", summary: "経費の件を進めて、と頼まれた", detail: "案件を作り、締め日と申請フォームの確認を分けた。" },
  { id: "c02", ts: "2026-12-30T00:40:00.000Z", by: "secretary", action: "add", todo: "n3", title: "締め日を何日にするか決める", summary: "判断の材料をそろえて、あなたの番にした", detail: "申請の集中日と、選べる案 2 つを載せた。" },
  { id: "c03", ts: "2026-12-30T00:41:00.000Z", by: "secretary", action: "add", todo: "n4", title: "申請フォームの項目を確かめる", summary: "確認の作業を追加した", detail: "" },
  { id: "c04", ts: "2026-12-30T06:40:00.000Z", by: "user", action: "update", todo: "n3", title: "締め日を何日にするか決める", summary: "優先度を 90 に上げた", detail: "月内に周知が要るので、先に決める。", diff: [{ field: "priority", before: "70", after: "90" }] },
  { id: "c05", ts: "2026-12-30T08:00:00.000Z", by: "user", action: "add", todo: "n6", title: "採用（エンジニア2名）", summary: "採用の案件を追加した", detail: "" },
  { id: "c06", ts: "2026-12-30T08:20:00.000Z", by: "secretary", action: "add", todo: "n7", title: "候補者へ面接案内を送る", summary: "送る作業を追加した", detail: "面接案内の文面は下書き済み。送るのはあなた。" },
  { id: "c07", ts: "2026-12-31T01:00:00.000Z", by: "secretary", action: "add", todo: "n8", title: "面接日程の候補を選ぶ", summary: "日程の候補を 3 つ出した", detail: "候補者の二人とも、1 月の午後なら空いている。" },
  { id: "c08", ts: "2026-12-31T04:15:00.000Z", by: "user", action: "done", todo: "n11", title: "旧サーバーの停止日を伝える", summary: "停止日を伝え終えた", detail: "ベンダーに連絡し、返事をもらった。" },
  { id: "c09", ts: "2026-12-31T06:00:00.000Z", by: "user", action: "drop", todo: "n16", title: "英語版の案内を作る", summary: "今回は日本語だけにする", detail: "海外の候補者はいない、と分かった。" },
  { id: "c10", ts: "2027-01-01T00:20:00.000Z", by: "secretary", action: "add", todo: "n12", title: "移行日を決める", summary: "移行日の判断を追加した", detail: "旧サイトの契約が 1 月末まで。候補は 2 つ。" },
];

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "todo.json"), JSON.stringify({ version: 4, seq: 100, workSeq: 100, nodes }, null, 1));
writeFileSync(join(OUT, "changes.jsonl"), changes.map((c) => JSON.stringify(c)).join("\n") + "\n");
console.log(`wrote ${OUT}/todo.json（ノード ${nodes.length} 件）と changes.jsonl（${changes.length} 件）。検査の警告: ${bad.warnings.length}`);

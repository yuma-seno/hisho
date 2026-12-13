// 道具 spawn の実物：使い捨ての子（サブエージェント）を 1 ターンだけ動かし、最終応答の本文を返す。
// session.json に載せず、list_agents にも出ない（会話のファイルは実行体の置き場所に残るが、次に開くことはない）。
// 画面の内訳は核の RuntimeEvent ではなく、親の一覧（Sess.setChildTask）に app が直接出す：この道は実行体に依らない。
// 子には道具を渡さない（核の道具も、実行体が自前で持つ道具も）。許可を聞いてきたら親と同じ経路（session.ts の childHost）を通る。
import { randomUUID } from "node:crypto";
import { agents, labelOf } from "./agents.ts";
import { childHost, driverOf, type Sess } from "./session.ts";
import { memoryDir } from "../core/memory-dir.ts";
import { appHome } from "../os/app-home.ts";
import { agentDir, ROOT } from "./paths.ts";
import type { LaunchSpec, RuntimeDriver } from "../core/ports.ts";

const CHILD_LABEL = "使い捨ての子"; // 画面に出す種類の名前
let seq = 0; // 子のプロセスの印（同時に動く子を、閉じる相手と取り違えない。Mac の印は空白を含められない）

// 子に渡す指示。道具を持たないので、できるのは自分の知識で考えることだけ
const childInstructions = (parent: Sess) =>
  [
    `# あなたの役目: ${parent.label} に頼まれた、使い捨ての下請け`,
    "",
    "- 会話は 1 往復だけ。頼まれたことを考えて、答えを本文に書いて終わる。",
    "- 道具は無い（ファイルを読む・コマンドを動かす・ほかのエージェントに送る、はできない）。道具を使おうとしない。",
    "- 分からなければ「分からない」と書く。ユーザーにも、ほかのエージェントにも聞けない。",
    "- 前置き・挨拶・自分の説明は書かない。頼まれた答えだけを書く。",
  ].join("\n");

// 子の最後の発言（本文）。実行体ごとの会話ファイルは、どちらのドライバーも readTranscript で読める
function lastText(driver: RuntimeDriver, id: string, parent: Sess): string {
  const items = driver.readTranscript(id, undefined, { label: parent.label, labelOf }).items;
  return (items.filter((i) => i.kind === "assistant" && i.text.trim()).pop()?.text ?? "").trim();
}

// 子を 1 ターンだけ動かして、最終応答の本文を返す。起こせない・子が失敗した・親が中断したときは、理由を投げる（道具は isError にする）
export async function spawnChild(parent: Sess, req: { task: string; runtime?: string; model?: string }): Promise<string> {
  const mine = driverOf(parent.rec.runtime); // 親の会話を作った実行体（無ければ既定）
  const driver = driverOf(req.runtime ?? parent.rec.runtime);
  if (!driver) throw new Error(`実行体がない: ${req.runtime ?? "既定の実行体"}`);
  const pre = driver.preflight();
  if (!pre.ok) throw new Error(pre.message);
  if (req.model) {
    const bad = driver.checkDef({ model: req.model }); // モデル名は実行体ごとに違う（別の実行体を指したときも、その実行体の形で確かめる）
    if (bad) throw new Error(bad);
  }
  // モデル・エフォートの既定は親と同じ。別の実行体を指したときは親の値が通じないので渡さない（その実行体の既定で動かす）
  const same = driver === mine;
  const def = agents.get(parent.agent);
  const id = randomUUID(); // 子の会話 ID。控えには書かないので、この 1 回だけのもの
  const title = req.task.replace(/\s+/g, " ").slice(0, 120);
  const spec: LaunchSpec = {
    agent: `${parent.agent}:child${++seq}`,
    sessionId: id,
    resume: false,
    title,
    cwd: ROOT, // 作業ディレクトリは親と同じ
    instructions: childInstructions(parent),
    model: req.model ?? (same ? def?.model : undefined),
    effort: same ? def?.effort : undefined,
    tools: [], // 深さ 1 に固定する：spawn・send・机の道具は渡さない
    toolInstructions: "",
    toolKits: [],
    memoryDir: memoryDir(ROOT),
    agentHome: agentDir(parent.agent),
    hishoHome: appHome("hisho"),
    noBuiltinTools: true, // 実行体が自前で持つ道具（Read・Write・Bash・サブエージェントの Agent も）を使わせない
  };
  // 画面の行（トークンは入れない：子の使用量はターンが終わったときにしか分からず、その時点で行は消える）
  const task = { id, title, kind: "agent" as const, foreground: true, countsForIdle: false, label: CHILD_LABEL, startedAt: Date.now(), model: spec.model };
  const rt = driver.start(spec, childHost(parent));
  parent.setChildTask(id, task);
  const stop = parent.onStop(() => rt.close()); // 親が中断・終了したら、子も閉じる
  let ok = false;
  let failure = "";
  let text = "";
  try {
    rt.send({ id: randomUUID(), text: req.task, fromHuman: false });
    for await (const e of rt.events) {
      if (e.t !== "turnEnd") continue;
      ok = e.ok;
      if (!e.ok) failure = `子のターンが失敗した · ${e.message ?? "理由は不明"}`;
      break;
    }
    if (ok) text = lastText(driver, id, parent);
  } finally {
    stop();
    rt.close();
    driver.release?.(id);
    parent.setChildTask(id, null);
  }
  if (failure) throw new Error(failure);
  if (!ok) throw new Error("子の会話が返事の前に終わった（親が中断したか、実行体が落ちた）");
  if (!text) throw new Error("子の返事が読めなかった（会話ファイルに本文が無い）");
  return text;
}

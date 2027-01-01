// 会話（1 エージェントに 1 本）をつなぐ所：核（core/delivery.ts の Sess）に、実行体（adapters。どれを使うかはエージェントの runtime が決める）・定義・記録・画面・通知をつなぐ。
// 会話の中身（配達・失敗・閉じる判定）は核にある。ここは、会話を取り出す・作り直す・しまう・中継する・利用枠を取る
import { randomUUID } from "node:crypto";
import { agentSkillsDir, writeAgentSkills } from "./agent-skills.ts";
import { agents, defHash, defRel, labelOf, registerRuntime, secretaryBaseOpenPath, type Agent } from "./agents.ts";
import { autoApprove, setAutoApproveValue } from "./config.ts";
import { Sess, coversOf, newDelivery, type Delivery, type DeliverOpts, type DeliveryEnv, type Task } from "../core/delivery.ts";
import { serverNote, wrap } from "../core/envelope.ts";
import { Emitter } from "../core/events.ts";
import { PermissionBook, type Pending } from "../core/permission.ts";
import type { CapabilityAxis, CoreEvent, PermissionRequest, RuntimeCapabilities, RuntimeDriver, UsageWindow } from "../core/ports.ts";
import type { DefReader } from "../core/agent-types.ts";
import { changed } from "../web/hub.ts";
import { appHome } from "../os/app-home.ts";
import { lowMemory } from "../os/proc.ts";
import { agentDir, agentRel, DEFAULT_RUNTIME, ROOT, SECRETARY } from "./paths.ts";
import { paused, setPaused } from "./pause.ts";
import { flush, isNewer, rec, save, saveSoon } from "./record.ts";
import { recordLimits, recordUsage } from "./spend.ts";
import { toolDefsFor, toolInstructions } from "./tool-context.ts";
import { toolKitsFor, toolRouteOf } from "./tool-kits.ts";
import { log } from "../core/util.ts";
import { pushNotifier } from "../web/push-notifier.ts";

export { Sess, coversOf, newDelivery };
export type { DeliverOpts, Task };

export const MIN_FREE = 2 * 1024 ** 3; // これより空きメモリが少なければ、新しく起こすのを待たせる

export const sessions = new Map<string, Sess>(); // エージェント → 会話

// ---------------- 核の出来事（画面につなぐのは boot/wire.ts） ----------------

export const coreEvents = new Emitter<CoreEvent>((e) => log(`[出来事] 受け取り側の例外: ${String(e).slice(0, 200)}`));

// ---------------- 許可の確認 ----------------

const book = new PermissionBook({
  emit: (e) => coreEvents.emit(e),
  notifier: pushNotifier(),
  log,
  answerTimeoutMs: 10 * 60 * 1000, // 許可のカードに返事がなければ断る
  secretary: SECRETARY,
});
export const pending: Map<string, Pending> = book.pending;
export const cardsOf = (s: Sess) => book.count(s);
export const askPermission = (s: Sess, req: PermissionRequest) => book.ask(s, req);

// ---------------- 会話をつなぐ ----------------

// 秘書の定義は、共通の本文（エンジンが持つ。パスは boot が渡す）と agents/secretary/agent.md の書き足しをつないだもの。どちらが変わったかは分けず、両方を指す
export const defNoticeText = (name: string) => {
  const base = name === SECRETARY ? secretaryBaseOpenPath() : "";
  return serverNote(`定義が変わった（${defRel(name)}${base ? `・共通の本文 ${base}` : ""}）。読み直して、これからはその内容に従う。`);
};

// CLAUDE.md を読まない実行体に指示で届ける決まりと読み替えの表（base/ を読む boot が差し込む）
let runtimeRules: (runtime: string, isSecretary: boolean) => string = () => "";
export const setRuntimeRules = (read: typeof runtimeRules) => void (runtimeRules = read);

// エージェントの指示と、この会話のこと。会話の最初に 1 度だけ記録される（会話が要約されると、そのときの内容で作り直される）
function appendFor(s: Sess, def: Agent) {
  const home = agentRel(s.agent);
  // 決まりは先頭に置く：役目と「この会話」が指示の末尾にあることを、決まりの本文が前提にしている
  const rules = runtimeRules(def.runtime ?? DEFAULT_RUNTIME, s.agent === SECRETARY);
  const lines = [...(rules ? [rules] : []), `# あなたの役目: ${def.label}（エージェント名 ${s.agent}）`, "", def.body, "", "# この会話", ""];
  lines.push(`- あなたのフォルダ: ${home}/（定義は agent.md。今の仕事の続きは ${home}/work/、仕事で覚えたことは ${home}/memory/ に置く）`);
  lines.push(`- 起動のとき・要約のあとに読むメモリは、shared/memory/user.md と ${home}/memory/MEMORY.md の 2 つだけ。ほかのメモ（shared/memory/ の people/・projects/・companies/、MEMORY.md から分けたファイル）は、要るときに読む。`);
  if (s.agent === SECRETARY) lines.push("- あなたは秘書。チャット・仕事の図（chat_*・node_* の道具）を扱い、ユーザーの直しは 1 行にしてメモ係に送る（メモ係が shared/memory/ を書く）。");
  else lines.push('- あなたは秘書ではない。自分の memory/ には書いてよい。shared/memory/ はメモ係だけが書く。ユーザーに伝えたいこと・聞きたいこと（通常のレスポンスはユーザーにも他のエージェントにも届かない。send は MCP ツールで、`hisho send` CLI は使わない）は、report で秘書に送る（秘書宛ては send ではなく report）。人・場・ユーザーの直しは 1 行にして、send でメモ係に送るか report で秘書に送る。');
  return lines.join("\n");
}

// ACP の実行体に渡すスキルの根を、今のスキルに合わせて返す。書けなくても会話は起こす（ここで投げると、会話が起こしかけのまま止まる）
function agentSkills(agent: string, toolKits: { id: string; root: string }[]) {
  const dir = agentSkillsDir(ROOT, agent);
  try {
    writeAgentSkills(dir, [...toolKits, { id: agent, root: agentDir(agent) }]);
  } catch (e) {
    log(`[警告] ${agent} のスキルの根（${dir}）を書けなかった: ${String(e).slice(0, 200)}`);
  }
  return dir;
}

// 使える実行体（定義の読み方と対で登録する）。会話は、作った実行体（控えの runtime）のドライバーで確かめる。省略は既定（claude-code）
const drivers = new Map<string, RuntimeDriver>();

// 能力の軸のうち最上位（Claude Code と同じ）でないものと、その申告された理由。値の良し悪しは各実行体の申告どおりで、ここでは最上位だけを知る
function weakAxes(c: RuntimeCapabilities) {
  const weak: CapabilityAxis[] = [];
  if (c.model !== "actual") weak.push("model");
  if (c.subagents !== "separated") weak.push("subagents");
  if (c.permission !== "interactive") weak.push("permission");
  if (!c.usage.tokens || !c.usage.cost) weak.push("usage");
  return weak.map((axis) => ({ axis, gap: c.gaps?.[axis] }));
}

export function registerDriver(d: RuntimeDriver, reader: DefReader) {
  // 最上位でない軸には理由（gaps）を書かせる。型が必須なので無申告は起きないが、弱い値を理由なしで通すと、未達が黙って残る
  const weak = weakAxes(d.capabilities);
  const missing = weak.filter((g) => !g.gap?.text).map((g) => g.axis);
  if (missing.length) throw new Error(`実行体「${d.id}」の capabilities が最上位でないのに、その理由（gaps）が無い: ${missing.join("・")}`);
  drivers.set(d.id, d);
  registerRuntime(d.id, reader);
  // 起動のたびに、軸と未達の理由を 1 行残す（設定画面に出す gaps と同じ材料を、ログからも追えるように）
  const { model, subagents, permission, usage } = d.capabilities;
  const axes = `model=${model} subagents=${subagents} permission=${permission} usage=tokens:${usage.tokens ? "あり" : "なし"}/cost:${usage.cost ? "あり" : "なし"}`;
  const why = weak.flatMap(({ axis, gap }) => (gap ? [`${axis}（${gap.by}: ${gap.text}）`] : []));
  log(`[実行体] ${d.id}: ${axes}${why.length ? ` / 未達 ${why.join(" ")}` : " / 未達なし"}`);
}
export const driverOf = (runtime?: string) => drivers.get(runtime ?? DEFAULT_RUNTIME);

// ターンの原因（上限・ログイン切れ）の知らせ口。alerts-instance.ts は session.ts を読むので、ここから alerts は読まず、boot/server.ts が差し込む
let onTurnCause: DeliveryEnv["onTurnCause"];
export const setTurnCause = (fn: DeliveryEnv["onTurnCause"]) => void (onTurnCause = fn);

const env: DeliveryEnv = {
  driverOf,
  events: coreEvents,
  cards: book,
  timing: {
    idleCloseMs: Number(process.env.WS_IDLE_CLOSE_MS) || 10 * 60 * 1000, // 手すきの会話のプロセスを閉じるまで（試験のときは環境変数で短くできる）
    startTimeoutMs: Number(process.env.WS_START_TIMEOUT_MS) || 2 * 60 * 1000, // 起こしてからつながるまでの待ち
  },
  secretary: SECRETARY,
  agents: {
    has: (n) => agents.has(n),
    runtimeOf: (n) => agents.get(n)?.runtime,
    labelOf,
    defHash: (n) => {
      const d = agents.get(n);
      return d ? defHash(d) : undefined;
    },
    defNotice: defNoticeText,
  },
  rec,
  save,
  saveSoon,
  lowMemory: () => lowMemory(MIN_FREE),
  paused,
  launchSpec: (s) => {
    const def = agents.get(s.agent)!; // open() で、定義があることを確かめてある
    const runtime = def.runtime ?? DEFAULT_RUNTIME;
    const toolKits = toolKitsFor(runtime, s.agent === SECRETARY, def.tools);
    return {
      cwd: ROOT,
      instructions: appendFor(s, def),
      model: def.model,
      effort: def.effort,
      tools: toolDefsFor(s),
      toolInstructions: toolInstructions(s.agent === SECRETARY),
      // 道具の bin は、どの実行体も toolKits から PATH に入れる。スキルは、Claude Code は toolKits をプラグインとして、Antigravity・Codex は agentSkills を読む
      toolKits,
      agentSkills: toolRouteOf(runtime) === "acp" ? agentSkills(s.agent, toolKits) : undefined,
      autoApprove: autoApprove(),
      agentHome: agentDir(s.agent),
      hishoHome: appHome("hisho"),
      driverConfig: def.driverConfig,
    };
  },
  notifyAgent: (to, body) => notify(to, body),
  recordUsage,
  onTurnCause: (rt, e) => onTurnCause?.(rt, e),
  onConnected: () => {
    if (!usage) setTimeout(() => refreshUsage(true).catch(() => {}), 2000);
  },
  log,
};

// ---------------- 会話を取り出す・作り直す・中継する ----------------

// そのエージェントの会話（まだなければ ID を決めて控える。最初に届いたときに起きる）
export function sessionFor(agent: string) {
  const r = rec(agent);
  if (!r.id) {
    r.id = randomUUID();
    save(agent);
  }
  let s = sessions.get(agent);
  if (!s) sessions.set(agent, (s = new Sess(agent, r.id, env)));
  return s;
}

// 会話を作り直す（画面のボタンから）。新しい ID で始める。前の会話ファイルはホームに残る。
// まだ取り込まれていなかったもの（あなたやほかのエージェントが送ったもの）は、新しい会話に届ける
export function rebuildSession(agent: string) {
  // 新しい版の控えには、新しい ID を書き戻せない（起動し直すと古い会話に戻る）。作り直したように見せず、断る
  if (isNewer(rec(agent))) {
    sessionFor(agent).notice("この会話の控え（session.json）は新しい版のエンジンが書いたもので、作り直しても残せない。エンジンを新しい版へ上げてから作り直す", "warn");
    return;
  }
  const old = sessions.get(agent);
  let carry: Delivery[] = [];
  if (old) {
    old.stopWatches();
    for (const d of [...old.inflight, ...old.waiting]) old.settle(d, false); // 決着を待つもの（新着・リマインド）は新しい会話へ運ばず、持ち主が出し直す
    carry = [...old.inflight.filter((d) => !d.taken), ...old.waiting].filter((d) => !d.volatile && (d.kind === "user" || d.kind === "peer" || d.kind === "notice"));
    old.inflight = [];
    old.waiting = [];
    old.close();
    old.drop(); // 前の会話の読み進みの控えを捨てる
    if (old.queuedUser.length) (old.queuedUser = []), coreEvents.emit({ t: "queued", agent, texts: [] });
    sessions.delete(agent);
  }
  const r = rec(agent);
  const oldId = r.id;
  r.id = randomUUID();
  r.lastTs = r.last = r.defHash = r.pending = r.busy = r.tasks = r.watches = undefined;
  save(agent);
  const s = sessionFor(agent);
  log(`[${agent}] 会話を作り直した（前の会話: ${oldId ?? "なし"}）`);
  coreEvents.emit({ t: "reset", agent });
  for (const d of carry) s.deliver(d.text, { user: d.user, from: d.from, kind: d.kind });
  changed();
}

// 新しい版の session.json の会話で、閉じて届け物を持っているか（届け物は控えに書けないので、エンジンを起こし直すと失う）
export const holdsNewer = (s: Sess) => !!s.blocked && s.waiting.length > 0 && isNewer(rec(s.agent));
export const heldNewerCount = () => [...sessions.values()].filter(holdsNewer).length;

// 実行体の準備ができず、届けるものを持っていた会話を起こす（準備ができたとき。claude が見つかった、など）。持っているものが無ければ、理由の控えだけ外す
export function reopenBlocked() {
  for (const s of sessions.values()) {
    if (!s.blocked) continue;
    if (s.waiting.length) s.open();
    else s.blocked = "";
  }
}

// しまわれたエージェントの会話を閉じて、手元から外す
export function retireSession(agent: string) {
  sessions.get(agent)?.retire();
  sessions.delete(agent);
}

// エージェントの言葉を届ける（送り主はサーバーが付ける）
export const relay = (fromLabel: string, fromAgent: string, to: string, body: string, o: DeliverOpts = {}) => sessionFor(to).deliver(wrap(fromLabel, fromAgent, body), { from: fromAgent, ...o });
// サーバーからの知らせを届ける
export const notify = (to: string, body: string, o: DeliverOpts = {}) => sessionFor(to).deliver(serverNote(body), { kind: "notice", ...o });

export function setAutoApprove(on: boolean): boolean {
  if (!setAutoApproveValue(on)) return false;
  for (const s of sessions.values()) s.setAutoApprove(on);
  log(`[設定] すべて自動許可: ${on ? "オン" : "オフ"}`);
  changed();
  return true;
}

// ---------------- 全エージェントの停止・再開（Web 画面から） ----------------

// 止める：控えを先に置き（新しい届けは配達の門で待ちに入る）、動いている会話のプロセスを閉じる（shutdown と同じ s.rt?.close()）。
// 閉じたあとの後始末（届け途中の控え・「続きをやる」）は落ちたあとと同じ道（core/delivery.ts）が行う（異常としては数えない）
export function pauseAgents(): boolean {
  if (!setPaused(true)) return false;
  for (const s of sessions.values()) s.closeForPause();
  flush(); // 控え（pending）をすぐ書く。停止中にサーバーが落ちても、再開したときに届け直せるように
  changed();
  log("[停止] 全エージェントを止めた");
  return true;
}

// 再開：控えを消し、待っているもののある会話を起こす（届け直し・「続きをやる」は既存の決まりが運ぶ）。
// 見張りを張って待っていたエージェントの会話は閉じているので、秘書に確かめて張り直させる（起動時の知らせと同じ趣旨）
export function resumeAgents(): boolean {
  if (!setPaused(false)) return false;
  for (const s of sessions.values()) if (s.waiting.length) s.open();
  if (agents.has(SECRETARY))
    notify(SECRETARY, "全エージェントを再開した（Web 画面から）。止めていた間に届いたものは、これから届く。見張りを張って待っていたエージェントは、会話が閉じて見張りも消えていることがある。list_agents で閉じているものを確かめ、見張りが要るものには send で「見張りを張り直して」と頼む。");
  changed();
  log("[停止] 全エージェントを再開した");
  return true;
}

// ---------------- 利用枠 ----------------

// 動いている会話の実行体ごとの利用枠（5 分ごとに取る）。枠の id・label・並びは実行体が決める（Claude Code は 5 時間・週間・モデルごとの週）。
// 画面（usage.js）は windows をそのまま並べる。reports は「枠がなぜ出ないか」まで分かる 3 つ：取れた（yes）・hisho がまだ読んでいない
// （notyet。実行体が名乗る。core/ports.ts の quota）・この実行体に枠を返す経路が無い（never）。取れなかった（error）とも別。
// runtimes は、入っている（preflight が ok の）実行体の分。windows・error は、そのうち秘書の実行体（秘書がいなければ既定の実行体）の分で、前からの形（1 実行体の環境の画面）をそのまま読めるように残す。runtime はその実行体
export type RuntimeUsage = { runtime: string; windows: UsageWindow[]; reports: "yes" | "notyet" | "never"; error?: string };
export let usage: { at: string; runtime?: string; windows?: UsageWindow[]; error?: string; runtimes?: RuntimeUsage[] } | null = null;
let usageAt = 0;

// 利用枠を取る相手は、入っている（preflight が ok の）実行体。会話の有無は見ない（会話の接続を使い回すかは driver の中の事情）
const usageDrivers = () => [...drivers.values()].filter((d) => d.preflight().ok);
// 利用枠を報告できる（usage の口を持つ）実行体が入っているか。空の枠に出す文（web/caps.ts の quotaNoteOf）に使う
export const canReportQuota = () => usageDrivers().some((d) => !!d.usage);
let usageRun: Promise<void> | null = null; // 実行中の取得。前の取得が終わらないうちに重ねない
export function refreshUsage(force = false): Promise<void> {
  if (usageRun) return usageRun;
  if (!force && Date.now() - usageAt < 5 * 60 * 1000) return Promise.resolve();
  usageAt = Date.now();
  return (usageRun = collectUsage().finally(() => (usageRun = null)));
}
async function collectUsage() {
  const at = new Date().toISOString();
  const runtimes = await Promise.all(
    usageDrivers().map(async (d): Promise<RuntimeUsage> => {
      const runtime = d.id;
      // 口を持たない実行体、または口が「いまは取れない」（null）と答えた実行体。「取れなかった」ではなく、まだ読んでいない（notyet）か、経路が無い（never）か。
      // どちらかは実行体（driver）が名乗る（core/ports.ts の quota）。名乗らなければ notyet（hisho の側の宿題）として扱う
      const none: RuntimeUsage = { runtime, windows: [], reports: d.quota ?? "notyet" };
      if (!d.usage) return none;
      try {
        const r = await d.usage();
        if (!r) return none;
        if (r.unavailable) return { runtime, windows: [], reports: "yes", error: r.unavailable };
        const of = (id: string) => r.windows.find((x) => x.id === id)?.usedPercent ?? null;
        recordLimits(runtime, of("five_hour"), of("seven_day")); // 推移のグラフ用に、実行体ごとに控える（無い枠は null）
        return { runtime, windows: r.windows, reports: "yes" };
      } catch (e) {
        // 取れなかったときは、前に取れた値を残す（画面は「前に取った値」と添えて出す。なかったことにしない）
        const prev = usage?.runtimes?.find((x) => x.runtime === runtime);
        return { runtime, windows: prev?.windows ?? [], reports: "yes", error: `利用枠を取れなかった: ${String(e).slice(0, 80)}` };
      }
    }),
  );
  // 前からの形（windows・error）には、秘書の実行体の分を置く（1 実行体の環境の画面が、そのまま読める）。秘書がいなければ既定の実行体。
  // runtime はその実行体で、推移の線（spend.ts の limits）がどの実行体の系列を渡すかもこれで決まる
  const secretary = agents.get(SECRETARY)?.runtime ?? DEFAULT_RUNTIME;
  const primary = runtimes.find((x) => x.runtime === secretary) ?? runtimes[0];
  usage = { at, runtime: primary?.runtime, windows: primary?.windows ?? [], ...(primary?.error ? { error: primary.error } : {}), runtimes };
  changed();
}

// 前のサーバーが残した実行体のプロセスを止める（起動時。Windows はジョブが止めているので、たいてい何もいない）
export function killLeftover(agent: string) {
  const r = rec(agent);
  driverOf(r.runtime)?.reap({ pid: r.pid, sessionId: r.id }); // 残したのは、その会話を作った実行体
  r.pid = undefined;
}

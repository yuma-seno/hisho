// エージェントに渡す道具の定義（ワークスペースの道具。SDK の形にするのは adapters/claude-code/mcp.ts）。
// 外のこと（相手へ送る・通知・業務状態）は ToolContext 越しに頼む。ここは node 標準と zod だけを使う
import { existsSync, readFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { z } from "zod";
import { checkNodes } from "../../public/js/flow-logic.js";
import { readMedia, writeMedia, type MediaCopy } from "./card-media.ts";
import { WEIGHTS } from "./desk-types.ts";
import { fmt, NODE_STATES, noTodo, requestText } from "./desk-view.ts";
import type { EditOp } from "./node-edit.ts";
import type { Card } from "./node-types.ts";
import type { RuntimeReport, TokenCount, ToolContext, ToolDef } from "./ports.ts";

export const WATCH_DEFAULT_SECONDS = 30 * 60;
export const WATCH_MAX_SECONDS = 2 * 60 * 60; // 最長 2 時間

const SECRETARY = "secretary";
const DESK_TOOLS = ["request", "work_set", "chat_post", "chat_tag", "chat_read", "node_list", "node_read", "node_edit", "ticket_list", "ticket_read", "offday_list", "offday_add", "offday_rm"];
export const TOOL_NAMES = ["send", "report", "list_agents", "remind_add", "remind_list", "remind_rm", "watch_add", "archive_search", "archive_read", ...DESK_TOOLS, "runtime_status"];

export const toolInstructions = (withDesk: boolean) =>
  "ワークスペースのほかの常設エージェントとやりとりする道具。send は相手を待たずにすぐ戻る（相手の返事は、あとで <workspace-message> として届く）。会話への通常のレスポンスは他のエージェントに届かず意味がないので、伝えるときは必ず道具を使う。秘書以外には send（send は MCP ツールで、`hisho send` CLI は使わない）。単発のサブエージェントは各自の実行体自身の機能を使う。出来事を待つのは watch_add（会話とは別のプロセスで動き、すぐ戻る。終わるか時間切れになると 1 回だけ届く。最長 2 時間）。時刻で待つ・間隔の合図は、自分宛てのリマインド（remind_add）で受ける。" +
  (withDesk ? "秘書には、チャット（chat_*）・仕事の図（node_*）の道具もある。ユーザーが見るのは仕事の図とチャットで、会話に書いた文は見ない。ユーザーへの返事・連絡・相談はチャット（chat_post）に書く。" : "秘書への返事・報告は report で送る。");

// 道具 1 つ。f が投げたら、その文を isError で返す。入力は input で確かめてから f に渡す（SDK 側でも確かめるが、道具に依らず核で確かめる）
function def<S extends z.ZodRawShape>(name: string, description: string, shape: S, f: (a: z.infer<z.ZodObject<S>>, signal?: AbortSignal) => string | Promise<string>): ToolDef {
  const input = z.object(shape);
  return {
    name,
    description,
    input,
    async handle(raw, signal) {
      const p = input.safeParse(raw);
      if (!p.success) return { text: p.error.issues.map((i) => `${i.path.join(".") || "入力"}：${i.message}`).join(" / "), isError: true };
      try {
        return { text: await f(p.data, signal) };
      } catch (e) {
        return { text: String((e as Error)?.message ?? e), isError: true };
      }
    },
  };
}

// withDesk は秘書だけ（チャット・仕事の図・過去のチケットの読み・request・work_set）。report は秘書以外
export function toolsFor(ctx: ToolContext, withDesk: boolean): ToolDef[] {
  const base: ToolDef[] = [
    def(
      "send",
      'ほかのエージェントに伝える。to はエージェント名（agents/ のフォルダ名。秘書宛てはこれではなく report）。相手の会話が閉じていても、開き直して届ける。返事への返事は要らない。通常のレスポンス（会話への出力）は相手に届かないので、返事も必ずこの send ツールで送る。これは MCP ツールで、`hisho send` CLI は使わない。',
      { to: z.string(), message: z.string() },
      (a) => {
        if (!ctx.has(a.to)) throw new Error(`エージェントがない: ${a.to}（いるもの: ${ctx.names().join(", ")}）`);
        if (a.to === ctx.self.agent) throw new Error("自分には送れない");
        if (a.to === SECRETARY) throw new Error("秘書宛ては send ではなく report で送る（kind・evidence・assumptions を付ける）");
        ctx.relay(a.to, a.message);
        return `送った: ${ctx.labelOf(a.to)}`;
      },
    ),
    def("list_agents", "エージェントの一覧（名前・画面に出す名前・役目・PJ・会話の状態・実行体）。PJ は自由文の短い札で、画面の一覧はこの札ごとにまとまる（未設定は「PJ なし」）。", {}, () =>
      ctx
        .listAgents()
        .map((r) => `${r.name} | ${r.label} | ${r.purpose} | ${r.pj || "PJ なし"} | ${r.phase}${r.busy ? "（作業中）" : ""} | ${r.runtime}`)
        .join("\n"),
    ),
    ...(withDesk ? [] : [reportTool(ctx)]),
    ...remindTools(ctx, withDesk),
    ...watchTools(ctx),
    ...archiveTools(ctx),
  ];
  return withDesk ? [...base, ...deskTools(ctx), ...runtimeTools(ctx)] : base;
}

// 実行体ごとの状況（秘書だけ）。仕事を振る先（どの実行体に任せるか）を決める材料
function runtimeTools(ctx: ToolContext): ToolDef[] {
  return [
    def(
      "runtime_status",
      "実行体（Claude Code・Antigravity・Codex）ごとに、使えるか・今日と直近 1 時間の利用料（トークン数）・利用枠の割合（5 時間・週間）を返す。仕事を振る先を決めるときに使う。金額は出ない。",
      {},
      () => runtimeReportText(ctx.runtimeReport()),
    ),
  ];
}

const commas = (n: number) => n.toLocaleString("ja-JP"); // 桁区切り（トークン数は 4 桁以上になる）
const tokensText = (t: TokenCount) => `${commas(t.input + t.output)} トークン（入力 ${commas(t.input)}・出力 ${commas(t.output)}・キャッシュ ${commas(t.cacheRead + t.cacheWrite)}）`;

// 実行体ごとの状況の文（道具 runtime_status の返り）。1 実行体 2 行（使えるか・今日と直近 1 時間の利用料）と、利用枠の 1 行
function runtimeReportText(r: RuntimeReport): string {
  const lines = r.rows.map((e) => `- [${e.id}] ${e.label}: ${e.ok ? "使える" : `見つからない（${e.message ?? "理由なし"}）`}\n  今日 ${tokensText(e.day)}／直近 1 時間 ${tokensText(e.hour)}`);
  const pct = (v: number | null) => (v === null ? "—" : `${Math.round(v)}%`);
  const limits = r.limits
    ? `利用枠: 5 時間 ${pct(r.limits.fiveHour)}・週間 ${pct(r.limits.weekly)}（${fmt(r.limits.at)} に取った値。${r.limits.runtime} の分）`
    : "利用枠: まだ取れていない（会話が動いていれば、次に取れたときに出る）";
  return [lines.length ? lines.join("\n") : "実行体が 1 つも無い（判定口が返した一覧が空）", limits].join("\n");
}

// terms を語の配列にする。文字列は空白で分ける。「["山田"]」のように配列を文字列にして渡された場合は、その配列として読む（読めなければ空白で分ける）。
// 配列の要素も空白で分ける（検索側が語を空白で分けるので、語に空白は入れられない）。空の語は捨てる
function searchWords(terms: string | string[] | undefined): string[] {
  let list: string[];
  if (Array.isArray(terms)) list = terms;
  else {
    const s = (terms ?? "").trim();
    let parsed: unknown;
    if (s.startsWith("[")) {
      try { parsed = JSON.parse(s); } catch { /* 配列として読めないものは空白で分ける */ }
    }
    list = Array.isArray(parsed) && parsed.every((x) => typeof x === "string") ? (parsed as string[]) : [s];
  }
  return list.flatMap((t) => t.split(/\s+/)).filter(Boolean);
}

// 裏で待つコマンド（全員）。サーバーが会話とは別に動かすので、中断・手すきの終了・定義変更の起こし直しで止まらない
function watchTools(ctx: ToolContext): ToolDef[] {
  return [
    def(
      "watch_add",
      "出来事が起きたら終わるコマンドを、裏の待ち受けとして動かし、すぐ戻る。会話とは別のプロセスで動くので、ターンの中断や会話が閉じる操作では止まらない。終了・時間切れになると、説明・終了コード・出力の末尾が 1 回だけ届く（会話が閉じていれば開き直す）。作業フォルダと道具の bin を足した PATH は会話と同じ。時刻で待つ・間隔の合図は remind_add を使う。",
      {
        command: z.string().min(1).describe("裏で動かすコマンド（出来事が起きたら終わるもの）"),
        description: z.string().min(1).describe("何を待つかの短い説明（画面の一覧と終わりの知らせに出る）"),
        timeout_seconds: z.number().int().min(1).max(WATCH_MAX_SECONDS).optional().describe(`上限の秒数（既定 ${WATCH_DEFAULT_SECONDS} = 30 分、最長 ${WATCH_MAX_SECONDS} = 2 時間）。過ぎると止めて知らせる`),
      },
      (a, signal) => ctx.watch.add({ command: a.command, description: a.description, timeoutSeconds: a.timeout_seconds }, signal),
    ),
  ];
}

// 保存庫の検索と読み取り（全員。保存庫の設定がある PC だけ）。引数の読み取り・検索は子プロセスの hisho archive search・read（口は app/archive-search.ts）
function archiveTools(ctx: ToolContext): ToolDef[] {
  if (!ctx.archive.available()) return [];
  const opt = (d: string) => z.string().optional().describe(d);
  return [
    def(
      "archive_search",
      "チャットの保存庫（入れた部品が取り込んだ発言。GitHub の通知など）を、この PC の中だけで引く。語はすべて含むもの（AND。全角・半角・大文字小文字はそろえる）で、新しい順。画像だけの発言も出る（画像は hisho archive image <ID> で開く）。抜粋は 120 字まで。各行の時刻・source・場所の ID・発言 ID を archive_read に渡すと、その前後を全文で読める。terms・re・from のどれかは要る。",
      {
        terms: z.union([z.string(), z.array(z.string())]).optional().describe("語（空白で分けた文字列か、語の配列。すべて含むもの）。「--」で始まる語は使えない"),
        re: opt("正規表現（JavaScript。本文を引く。ほかで絞らないと全件をなめて数秒かかる）"),
        source: opt("読む先のキー（保存庫の設定の sources のキー）"),
        from: opt("送り主の名前の一部"),
        since: opt("この日から（YYYY-MM-DD、日本時間）"),
        until: opt("この日まで（YYYY-MM-DD、日本時間）"),
        limit: z.number().int().min(1).max(500).optional().describe("件数（既定 20、最大 500）"),
      },
      (a) => {
        const words = searchWords(a.terms);
        if (words.some((w) => w.startsWith("--"))) throw new Error("語は「--」で始められない（terms の中身を確かめる）");
        const argv = [...words];
        for (const k of ["re", "source", "from", "since", "until"] as const) if (a[k]) argv.push(`--${k}`, a[k]!);
        if (a.limit) argv.push("--limit", String(a.limit));
        return ctx.archive.search(argv);
      },
    ),
    def(
      "archive_read",
      "保存庫の場所（チャット）の、ある発言の前後を時刻順・全文で読む。archive_search の結果の行にある場所の ID と、発言の ID（id）か時刻（at）を渡す。画像は hisho archive image <ID> で開く。",
      {
        place: z.string().min(1).describe("場所の ID（archive_search の結果の place）"),
        source: opt("読む先のキー（結果の source。省くと全読む先から場所の ID で引く。複数にあれば断る）"),
        at: opt("起点の時刻（YYYY-MM-DD HH:MM、日本時間）。id とどちらか 1 つ"),
        id: opt("起点の発言の ID（結果の id）。at とどちらか 1 つ"),
        count: z.number().int().min(1).max(50).optional().describe("前後を合わせた件数（起点を含む。既定 10、最大 50）"),
      },
      (a) => {
        if (!a.at === !a.id) throw new Error("起点は at（時刻）か id（発言の ID）のどちらか 1 つ");
        const argv: string[] = [];
        for (const k of ["place", "source", "at", "id"] as const) if (a[k]) argv.push(`--${k}`, a[k]!);
        if (a.count) argv.push("--count", String(a.count));
        return ctx.archive.read(argv);
      },
    ),
  ];
}

// リマインド（全員）。to を省くと自分宛て（待つ・間隔の合図もこれ）。秘書以外は、自分宛てのものしか足せず、見られず、消せない
function remindTools(ctx: ToolContext, withDesk: boolean): ToolDef[] {
  const self = ctx.self.agent;
  const to = z.string().optional();
  const addDoc = "リマインドを足す。決めた時刻（at：日本時間の「YYYY-MM-DD HH:MM」。時が 1 桁でもよい：2026-11-17 8:05）か、くり返しの規則（every：「毎日 09:00」「平日 08:00-20:00 30 分ごと」など）のどちらか 1 つ。時刻が来ると、サーバーが text を会話に届ける。くり返しの「間隔ごと」の回は、時計の区切り（平日の業務中は 15 分、ほかは 0 分）でまとめて届く。";
  return [
    def(
      "remind_add",
      addDoc + (withDesk ? "to を省くと自分宛て。ほかのエージェントにも足せる（to はエージェント名）。" : "宛先は自分だけ（to は要らない）。"),
      { at: z.string().optional(), every: z.string().optional(), text: z.string(), to, skipQuiet: z.boolean().optional().describe("true で、新着も期限もない回は届けない（変化がなければ飛ばす。届けずに「鳴った」にし、くり返しは次の回へ進む）。every のくり返しにだけ付けられる（1 回きりは断る）") },
      (a) => {
        if (!withDesk && a.to !== undefined && a.to !== self) throw new Error("自分宛てのリマインドだけ足せる（to は要らない）");
        if (a.to !== undefined && a.to !== self && !ctx.has(a.to)) throw new Error(`エージェントがない: ${a.to}（いるもの: ${ctx.names().join(", ")}）`);
        return ctx.remind.add({ to: a.to ?? self, at: a.at, every: a.every, text: a.text, skipQuiet: a.skipQuiet });
      },
    ),
    def(
      "remind_list",
      "リマインドの一覧（まだ鳴っていないもの。all で鳴ったものも）。" + (withDesk ? "to を渡すとその宛先の分だけ。" : "自分宛ての分だけ見える。"),
      { all: z.boolean().optional(), to },
      (a) => ctx.remind.list({ all: a.all, to: withDesk ? a.to : self }),
    ),
    def(
      "remind_rm",
      "リマインドを取り消す（ID は remind_list で見る）。くり返しは、次の回からすべて止まる。" + (withDesk ? "" : "自分宛てのものだけ。"),
      { id: z.string() },
      (a) => ctx.remind.rm(a.id, withDesk ? undefined : self),
    ),
  ];
}

// ノードのカード（人に聞く中身）はワークスペースの JSON に書き、道具はパスだけを受け取って、呼んだ時点の中身を写しにする（元のファイルは編集しない）
function readCard(workspace: string, path: string): Card {
  const file = resolve(workspace, path);
  const shown = `渡した値：「${path}」`;
  if (!file.startsWith(resolve(workspace) + sep)) throw new Error(`カードのパス（cardPath）はワークスペースの中だけ。${shown}`);
  if (!existsSync(file)) throw new Error(`カードのファイルがない。${shown}（先に書いて、書き終えてから同じターンでこの道具を呼ぶ）`);
  let card: unknown;
  try {
    card = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    throw new Error(`カードのファイルが JSON として読めない。${shown}：${(e as Error).message}`);
  }
  if (!card || typeof card !== "object" || Array.isArray(card)) throw new Error(`カードはオブジェクトで書く。${shown}`);
  return card as Card;
}

// 秘書でないエージェントが秘書に伝える口（report）。必須の欄は種類ごとに違う。届く文は、証拠 → 本文 → 仮定の順にサーバーが組む
const REPORT_KINDS = { done: "終わった", blocked: "止まった", decision: "判断が要る", answer: "調べた答え" } as const;
const REPORT_NEEDS = { done: [], blocked: ["waitingFor"], decision: ["cardPath"], answer: ["body"] } as const;

function reportTool(ctx: ToolContext): ToolDef {
  return def(
    "report",
    "秘書に報告する（秘書宛ては send ではなくこれ）。kind：done＝終わった／blocked＝止まった（waitingFor：何を待つか）／decision＝ユーザーの判断が要る（cardPath：問いのカードの JSON。形は { html, options: [{value,label,desc}], recommend: \"案の value\", fields }。説明・理由・案の良い点と危うさは html に書く）／answer＝調べた答え（body）。evidence は確かめられる証拠を 1 件以上。assumptions は自分で仮定して進めたこと（なければ []）。done を送っても、ノードは自動では済にならない。",
    {
      kind: z.enum(Object.keys(REPORT_KINDS) as (keyof typeof REPORT_KINDS)[]),
      evidence: z.array(z.object({ type: z.enum(["link", "file", "output"]), value: z.string().min(1) })).min(1),
      assumptions: z.array(z.string()),
      body: z.string().optional(),
      waitingFor: z.string().optional(),
      cardPath: z.string().optional().describe("decision だけ。ワークスペースからの相対パス"),
      plan: z.string().optional().describe("このあとの段取りの案"),
      node: z.string().optional().describe("関係するノードの ID（依頼に書いてあれば付ける）"),
    },
    async (a) => {
      for (const key of REPORT_NEEDS[a.kind]) if (!a[key]?.trim()) throw new Error(`${a.kind} には ${key} が必須`);
      if (a.cardPath !== undefined && a.kind !== "decision") throw new Error("cardPath を書けるのは decision だけ");
      if (a.node !== undefined && !ctx.desk.get(a.node)) throw new Error(noTodo(a.node));
      if (a.cardPath !== undefined) {
        // カードの中身の検査は、秘書が node_edit に渡したときと同じ
        const card = readCard(ctx.workspace, a.cardPath);
        const probe = { id: "card", title: "card", after: [], kind: "decide", priority: 0, quote: "card", card };
        const bad = checkNodes([probe]).errors;
        if (bad.length) throw new Error(bad.join("\n"));
        await readMedia(card, ctx.workspace); // html の危ないものと画像・動画のファイルもここで断る。写すのは node_edit（ここでは何も書かない）
      }
      const section = (title: string, text: string | undefined) => (text?.trim() ? [`## ${title}\n${text.trim()}`] : []);
      const lines = [
        `報告（${a.kind}：${REPORT_KINDS[a.kind]}）${a.node ? ` ノード：${a.node}` : ""}`,
        ...section("証拠", a.evidence.map((e) => `- ${e.type}: ${e.value}`).join("\n")),
        ...section("本文", a.body),
        ...section("待っているもの", a.waitingFor),
        ...section("問いのカード", a.cardPath),
        ...section("段取りの案", a.plan),
        ...section("仮定", a.assumptions.map((x) => `- ${x}`).join("\n") || "なし"),
      ];
      ctx.relay(SECRETARY, lines.join("\n\n"));
      return "秘書に報告した";
    },
  );
}

function deskTools(ctx: ToolContext): ToolDef[] {
  const desk = ctx.desk;
  const quote = z.string().describe("元の言葉。ユーザー（や依頼元）が書いた文を、言い換えずにそのまま引く（要約・言い換えは不可）。元がチャットのメッセージ（m12）や過去のチケットなら、そのユーザーの書き込みにそのまま入っている文だけ通る（空白を除いて 4 字以上、または書き込み 1 件の全文）");
  const link = z.string().describe("元の場所。チャットのメッセージなら m12 の形（#/chat/m12 のリンクでもよい）、過去のチケットなら k27 の形。複数書いたときは、どれか 1 つに言葉が入っていればよい。ほかは URL かワークスペースのファイルのパス。ユーザーの言葉がない TODO（見張りなど）は、元になった出来事（届いた知らせ・メールなど）の場所");
  const urgent = z.boolean().optional().describe("true で、業務外でも通知する（朝まで待てないものだけ）");
  const todoIds = z.array(z.string()).describe("付け先のノードの ID（n1・t12・s3）の配列");
  const suggestions = z.array(z.string()).optional().describe("返信の案（0〜3 件、各項目は空でない文）");

  const logNotify = (r: { sent: number; note?: string }) => {
    if (!r.sent && r.note !== DROPPED) ctx.log(`[通知] 机の通知が届いていない: ${r.note}`);
  };
  // 通知を鳴らす（秘書がチャットに書いたとき）。押すと、そのメッセージを開く。業務外は鳴らさない（urgent のものは鳴らす）。鳴らしたら true
  const pushDesk = (body: string, id: string, urgent: boolean) => {
    if (!ctx.work().on && !urgent) return false;
    ctx.notifier
      .notify({ title: "秘書からメッセージ", body: body.replace(/\s+/g, " ").slice(0, 160), tag: `desk-${id}`, urgency: "high", target: { kind: "chat", id } })
      .then(logNotify)
      .catch(() => {});
    return true;
  };
  const quiet = (pushed: boolean) =>
    pushed ? "" : "（業務外なので通知していない。書き込みは保存済みなので書き直さない。朝まで待てないものは、次から最初に urgent: true を付ける）";

  // 秘書が業務中・業務外を切り替えたことを、1 通知らせる。それまでに出した机の通知が済んでから送るので、業務終了の知らせは送る順で最後になる（届く順は通知サービス次第）。
  // 待っている間に状態が戻されたら（画面の札など）、古い知らせは送らない
  const pushWork = (on: boolean) => {
    const hm = ctx.workTime(ctx.work().since).split(" ")[1] ?? "";
    ctx.notifier
      .notify({ title: "ワークスペース", body: `秘書が${on ? "業務開始" : "業務終了"}にしました（${hm}）`, tag: "work-state", urgency: "high", target: { kind: "todo" } }, () => ctx.work().on === on)
      .then(logNotify)
      .catch(() => {});
  };

  // 書く前に、届いているのにまだ読んでいないユーザーの書き込みがあれば、何も保存せず断って、その全文を返す（書いている間に届いたものを見ないまま書かない）。断った書き込みは、その本文で渡したことになり、プロンプトとしては流れない。1 件につき 1 回まで
  const unseen = (what: "書" | "保存", tool: string) => {
    const list = ctx.takeUnseenChat();
    if (!list.length) return;
    throw new Error(`${what === "書" ? "書かなかった" : "保存しなかった"}（何も保存していない）。あなたがまだ読んでいないユーザーの書き込みが届いている（${list.map((u) => u.m).join("・")}）。読んで、内容を見直してから、もう一度 ${tool} する（そのままでよければ、もう一度呼べば通る）。\n\n${list.map((u) => u.text).join("\n\n")}`);
  };

  const offdays = [
    def("offday_list", "ユーザーの休みの日の一覧（土日・年末年始・祝日はもとから休みで、ここには出ない）。", {}, () => ctx.remind.offdayList()),
    def("offday_add", "ユーザーの休みの日を足す（date：YYYY-MM-DD、why：理由）。足した日は、くり返しのリマインドと業務時間の判定で休みになる。", { date: z.string(), why: z.string().optional() }, (a) => ctx.remind.offdayAdd(a.date, a.why ?? "")),
    def("offday_rm", "ユーザーの休みの日を外す（date：YYYY-MM-DD）。", { date: z.string() }, (a) => ctx.remind.offdayRm(a.date)),
  ];

  // 仕事の図の「あなたの番」の通知はここからは出さない。机の保存（desk.ts）が前後を比べて出す
  return [
    def(
      "request",
      "ほかのエージェントに仕事を頼む（send の代わり。返事・知らせは send）。message は頼む中身。node はその仕事のノードの ID。quote・link は元の言葉と場所で、サーバーが message の後ろに「元の言葉」として添えて届ける（受けた係が、あなたの要約でなく元の言葉を直接読める）。どちらかが空なら何も送らない。link にメッセージ（m12・#/chat/m12）や過去のチケット（k27）があれば、quote がそのユーザーの書き込みにそのまま入っていないと断る（空白を除いて 4 字に満たない言葉は、書き込み 1 件の全文のときだけ通る）。",
      { to: z.string().describe("エージェント名（agents/ のフォルダ名）"), message: z.string(), node: z.string().describe("その仕事のノードの ID（なければ先に node_edit で足す）"), quote, link },
      (a) => {
        if (!ctx.has(a.to)) throw new Error(`エージェントがない: ${a.to}（いるもの: ${ctx.names().join(", ")}）`);
        if (a.to === ctx.self.agent) throw new Error("自分には頼めない");
        if (!a.message.trim()) throw new Error("頼む中身（message）が空");
        if (!desk.get(a.node)) throw new Error(noTodo(a.node));
        desk.checkQuote(a.quote, a.link); // 元の言葉・場所を確かめる。おかしければここで断る（何も送らない）
        ctx.relay(a.to, requestText(a.message, a.node, a.quote, a.link));
        return `頼んだ: ${ctx.labelOf(a.to)}`;
      },
    ),
    def(
      "work_set",
      "業務中・業務外を切り替える（ユーザーに「今日は終わり」「寝る」「始める」などと言われたとき）。業務外の間は、チャットの通知を止める（urgent: true のものは届く）。仕事の図・チャットの書き込みは止まらない。切り替えると、1 通知らせる（業務終了の知らせは、それまでに出したチャットの通知より後に送る。あとから届くのは urgent と許可の確認だけ）。ユーザーが画面の札で切り替えたときは、サーバーが知らせてくる。",
      { on: z.boolean().describe("true＝業務中（通知する）／false＝業務外（通知を止める）") },
      (a) => {
        const name = a.on ? "業務中" : "業務外";
        const w = ctx.work();
        if (w.on === a.on) return `もう${name}${w.since ? `（${ctx.workTime(w.since)} から）` : ""}。何もしていない`;
        ctx.setWork(a.on);
        pushWork(a.on);
        ctx.changed();
        return `${name}にした（通知を送る。通知を受ける端末がない・送れないときは届かない）`;
      },
    ),
    def(
      "chat_post",
      "ユーザーへのメッセージを書く（返事・連絡・相談・報告。会話に書いた文はユーザーに見えない）。1 メッセージ 1 議題。todos には、その話の付け先（ノード）を付ける。付けるのは、そのノードの中身に触れたメッセージだけで、付け先の無い話・その場で済む問答は todos: []（手近なノードに寄せない）。どの話かは todos で示し、本文に ID や題を書かない。前のメッセージを指す必要があるときだけ、本文に m12 のように ID を書く（画面で押せるリンクになる）。選んでもらうときはノードの問いのカードで出し、本文にも suggestions にも選択肢を並べない。suggestions は、選択を求めない返信の案（ユーザーが返しそうな一言。例「詳しく教えて」）を 0〜3 件付ける欄（画面でその文面のボタンになり、押されるとユーザーがその文をそのまま、このメッセージへの返事として送る。要らなければ付けない）。ユーザーに通知される（業務外は urgent のときだけ）。",
      { text: z.string().describe("本文。結論を先に。顧客名は書かない"), todos: todoIds.optional().describe("付け先のノードの ID の配列。渡さないと断られる。付け先の無い話なら []。受けるだけの返事（「進めます」など）は付けない（付けるとノードの印が実施中に戻る）"), urgent, suggestions },
      (a) => {
        unseen("書", "chat_post");
        const r = desk.chatPost(SECRETARY, { text: a.text, todos: a.todos, urgent: a.urgent, suggestions: a.suggestions });
        return `書いた: ${r.message.id}${quiet(pushDesk(a.text, r.message.id, !!a.urgent))}`;
      },
    ),
    def(
      "chat_tag",
      "メッセージの付け先を変える（ユーザーのメッセージにも付けられる。付け忘れ・付け直しに使う）。id だけなら、その 1 通の付け先を渡した全件に置き換える（付けないなら []）。to も渡すと、id から to までの間のメッセージ全部（両端を含み、ユーザー・秘書のどちらも）に、今付いている付け先を消さずに足す。範囲に別の話が混ざったら、そのメッセージだけ id で置き換え直す。範囲の中にないメッセージがあれば、1 通も付けずに断る。",
      { id: z.string().describe("メッセージの ID（m12）。to を渡すときは範囲の始まり"), to: z.string().optional().describe("範囲の終わり（m20 の形。id からこの 1 通まで）"), todos: todoIds },
      (a) => {
        if (a.to === undefined) {
          const m = desk.chatTag(SECRETARY, a.id, a.todos);
          return `付けた: ${m.id} → ${m.todos.length ? m.todos.join(",") : "（なし）"}`;
        }
        const { messages, added } = desk.chatTagRange(SECRETARY, a.id, a.to, a.todos);
        return `付けた: ${messages[0].id}〜${messages.at(-1)!.id}（${messages.length} 通）→ ${added.length ? added.join(",") : "（足すものなし）"}`;
      },
    ),
    def(
      "chat_read",
      "チャットのメッセージを読む（古い順。1 行に ID・誰・日時・付け先・本文）。todo でその付け先（ノード）に付いたものだけ、before でその m より前、after でその m より後、around でその m の前後。limit は既定 30・最大 100。1 回に返すのは 8,000 字までで、入らない分は案内の before:／after: で続きを読む。長いメッセージは中を省くので、全文は id で読む（分かれたら案内の offset: で続き）。",
      { todo: z.string().optional().describe("付け先のノードの ID（n1・t12）"), before: z.string().optional().describe("この m の ID より前を読む"), after: z.string().optional().describe("この m の ID より後を読む"), around: z.string().optional().describe("この m の前後を読む"), limit: z.number().int().optional(), id: z.string().optional().describe("全文を読む m の ID（ほかの指定は使わない）"), offset: z.number().int().optional().describe("id の全文を何字目から読むか（案内の値）") },
      (a) => desk.chatText({ todo: a.todo || undefined, before: a.before || undefined, after: a.after || undefined, around: a.around || undefined, limit: a.limit, id: a.id || undefined, offset: a.offset }),
    ),
    def(
      "node_list",
      "仕事の図を読む。引数なしは、一番上（プロジェクト）の集計とあなたの番（ユーザーの番）だけ。in で 1 つのノードの中、depth で何段下まで、state で葉をその状態のものだけにする。1 回に返すのは 8,000 字までで、続きは案内の from: で読む。",
      { in: z.string().optional(), depth: z.number().int().min(1).optional(), state: z.enum(NODE_STATES).optional().describe("done／later（前が終わっていない）／ai／wait／preparing（問いの準備中）／answered（回答済み）／you（ユーザーの番）"), from: z.number().int().optional() },
      (a) => desk.nodeList(a),
    ),
    def(
      "node_read",
      "1 つのノードの中身（詳細・元の言葉・カード・回答・直接の前後・変更の理由）。前の版で済んだ記録（t・s の番号）も読める。長ければ案内の offset: で続き。",
      { id: z.string(), offset: z.number().int().optional() },
      (a) => desk.nodeRead(a.id, a.offset),
    ),
    def(
      "node_edit",
      "仕事の図を変える。ops の操作を順に全部適用してから 1 回だけ検査し、全部通るか、何も保存しないか。add（足す。ref に @a のような仮の名前を付けると、同じ呼び出しの in・after で指せる）／set（渡した欄だけ変える。空文字で消す。reword: true は問いの文の言い直しだけのときで、聞き直しにしない）／done（済にする。note は閉じたわけ）／drop（取りやめる。後ろは止めない）／reopen／reask（もう一度聞く）／move（並び替え・親の移動。in は移す先の親で、省くと今の親のまま、空文字で一番上。before はその直前に置く兄弟で、省くと末尾。中のノードも一緒に動き、ids は渡した順に並ぶ）。set・done・drop・move は、id の代わりに ids でまとめて指せる。kind は葉だけ：decide（決める）・check（確かめる）・hand（手を動かす）・teach（教える）はユーザー、ai は AI、wait は返事待ちと、外の人や別の仕組みが進めている作業で、who（相手・担当）が必須。葉には priority が必須。ユーザーの葉は、自分か祖先に quote か link が要る。add・set の link にチャットのメッセージを書くと、そのメッセージの付け先にこのノードが自動で足される（今の付け先は残る）。decide はカード（cardPath）がそろうまでユーザーの番にならない。新しくユーザーの番になったノードと、番の間に回答欄・問いや案の文・期限が変わったノードは、「あなたの番」としてユーザーに通知される（1 回の呼び出しで 1 通。業務外は urgent のノードだけ）。通知で伝わることを chat_post で重ねない。",
      {
        ops: z.array(
          z.strictObject({
            op: z.enum(["add", "set", "done", "drop", "reopen", "reask", "move"]),
            id: z.string().optional().describe("add 以外で必須（ids を書くときは省く）"),
            ids: z.array(z.string()).optional().describe("set・done・drop・move：まとめて指す"),
            ref: z.string().optional().describe("add の仮の名前（@a）"),
            title: z.string().optional().describe("それだけで中身が分かる短い 1 文"),
            in: z.string().optional().describe("親のノード。空文字で一番上"),
            before: z.string().optional().describe("move：この兄弟の直前に置く。省くと末尾"),
            after: z.array(z.string()).optional().describe("何の後か"),
            kind: z.enum(["decide", "check", "hand", "teach", "ai", "wait", ""]).optional(),
            who: z.string().optional().describe("担当・相手の名前。wait には必須"),
            priority: z.number().int().min(0).max(100).optional().describe("大きいほど先。葉には必須"),
            weight: z.enum([...WEIGHTS, ""]).optional(),
            due: z.string().optional().describe("YYYY-MM-DD"),
            urgent: z.boolean().optional(),
            note: z.string().optional().describe("箱に出す 1 行。done では閉じたわけ"),
            memo: z.string().optional().describe("進み具合・待ち先・次にやること"),
            quote: quote.optional(),
            link: link.optional(),
            cardPath: z.string().optional().describe('カードの JSON（ワークスペースからの相対）。形は { html, options: [{value,label,desc}], recommend: "案の value", fields }。html は自由な HTML（script・on*・外の読み込み・iframe・form などは使えない）。呼んだ時点の中身を写しにする。空文字で消す'),
            reword: z.boolean().optional(),
          }),
        ),
        summary: z.string().describe("変更の理由の要約（一言）"),
        detail: z.string().describe("変更の理由の詳細（リンク・経緯・元の文の要点など）"),
      },
      async (a) => {
        // 画像と動画の読み込みは、unseen より前に済ませる（読んでいない書き込みの確かめと保存の間に、待ちを入れない）
        const copies: MediaCopy[] = [];
        const ops = [];
        for (const { cardPath, ...o } of a.ops) {
          if (cardPath === undefined) ops.push(o);
          else if (!cardPath) ops.push({ ...o, card: "" });
          else {
            const media = await readMedia(readCard(ctx.workspace, cardPath), ctx.workspace);
            copies.push(...media.copies);
            ops.push({ ...o, card: media.card });
          }
        }
        unseen("保存", "node_edit");
        writeMedia(ctx.workspace, copies); // カードが指すより先に置く。保存を断られて残った写しは、どこからも指されないだけ
        const r = desk.edit(SECRETARY, { ops: ops as EditOp[], summary: a.summary, detail: a.detail });
        const list = (title: string, items: string[]) => (items.length ? [`${title}: ${items.join(", ")}`] : []);
        const added = r.added.map((x) => `${x.ref ? `${x.ref}=` : ""}${x.id}「${x.title}」`);
        const named = (ids: string[]) => ids.map((id) => `${id}「${desk.get(id)!.title}」`);
        return [
          ...list("足した", added),
          ...list("変えた", r.touched.map((x) => x.id).filter((id) => !r.added.some((x) => x.id === id))),
          ...list("新しくユーザーの番になった", named(r.yours)),
          ...list("問いの準備が要る", named(r.preparing)),
          ...list("始められる AI の作業", named(r.startable)),
          ...r.unblocked.filter((u) => u.after.length).map((u) => `${u.dropped} を取りやめた。後ろの ${u.after.join(", ")} は止まらない`),
          ...r.warnings.map((w) => `注意：${w}`),
        ].join("\n");
      },
    ),
    def("ticket_list", "過去のチケットの一覧（読むだけ。いまの連絡はチャット）。closed: true で閉じたもの（閉じた順に直近 30 件）。", { closed: z.boolean().optional() }, (a) => desk.ticketListText(!!a.closed)),
    def("ticket_read", "過去のチケットの中身（書き込みを全部。読むだけ）。", { id: z.number().int().describe("チケットの番号（k27 なら 27）") }, (a) => {
      const t = desk.ticket(a.id);
      if (!t) throw new Error(`チケットがない: k${a.id}`);
      return desk.ticketText(t);
    }),
    ...offdays,
  ];
}

// Notifier が「when が false で送らなかった」ときに note に入れる文字（ログに出さない目印）
export const DROPPED = "取り下げ";

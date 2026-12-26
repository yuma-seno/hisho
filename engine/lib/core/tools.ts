// エージェントに渡す道具の定義（ワークスペースの道具。SDK の形にするのは adapters/claude-code/mcp.ts）。
// 外のこと（相手へ送る・通知・業務状態）は ToolContext 越しに頼む。ここは node 標準と zod だけを使う
import { existsSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { z } from "zod";
import { PJ_MAX, TURN_LABEL, TURNS, WEIGHT_LABEL, WEIGHTS } from "./desk-types.ts";
import { fmt, requestText } from "./desk-view.ts";
import type { RuntimeReport, TokenCount, ToolContext, ToolDef } from "./ports.ts";

export const WATCH_DEFAULT_SECONDS = 30 * 60;
export const WATCH_MAX_SECONDS = 2 * 60 * 60; // 最長 2 時間

const SECRETARY = "secretary";
const DESK_TOOLS = ["request", "work_set", "chat_post", "chat_tag", "chat_read", "todo_list", "todo_add", "todo_update", "todo_done", "todo_reopen", "todo_next", "task_add", "task_update", "task_done", "task_list", "ticket_list", "ticket_read", "offday_list", "offday_add", "offday_rm"];
export const TOOL_NAMES = ["send", "list_agents", "remind_add", "remind_list", "remind_rm", "watch_add", "archive_search", "archive_read", ...DESK_TOOLS, "runtime_status"];

export const toolInstructions = (withDesk: boolean) =>
  "ワークスペースのほかの常設エージェント（秘書を含む）とやりとりする道具。send は相手を待たずにすぐ戻る（相手の返事は、あとで <workspace-message> として届く）。会話への通常のレスポンスは他のエージェントに届かず意味がないので、伝えるときは必ずこの send ツールを使う（send は MCP ツールで、`hisho send` CLI は使わない）。単発のサブエージェントは各自の実行体自身の機能を使う。出来事を待つのは watch_add（会話とは別のプロセスで動き、すぐ戻る。終わるか時間切れになると 1 回だけ届く。最長 2 時間）。時刻で待つ・間隔の合図は、自分宛てのリマインド（remind_add）で受ける。" +
  (withDesk ? "秘書には、チャット（chat_*）・TODO（todo_*）・作業（task_*）の道具もある。ユーザーが見るのは TODO・作業（画面のタブ）・チャットで、会話に書いた文は見ない。ユーザーへの返事・連絡・相談はチャット（chat_post）に書く。" : "");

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

// withDesk は秘書だけ（チャット・TODO・作業・過去のチケットの読み・request・work_set）
export function toolsFor(ctx: ToolContext, withDesk: boolean): ToolDef[] {
  const base: ToolDef[] = [
    def(
      "send",
      'ほかのエージェントに伝える。to はエージェント名（agents/ のフォルダ名。秘書は "secretary"）。相手の会話が閉じていても、開き直して届ける。返事への返事は要らない。通常のレスポンス（会話への出力）は相手に届かないので、返事も必ずこの send ツールで送る。これは MCP ツールで、`hisho send` CLI は使わない。',
      { to: z.string(), message: z.string() },
      (a) => {
        if (!ctx.has(a.to)) throw new Error(`エージェントがない: ${a.to}（いるもの: ${ctx.names().join(", ")}）`);
        if (a.to === ctx.self.agent) throw new Error("自分には送れない");
        ctx.relay(a.to, a.message);
        return `送った: ${ctx.labelOf(a.to)}`;
      },
    ),
    def("list_agents", "エージェントの一覧（名前・画面に出す名前・役目・PJ・会話の状態・実行体）。PJ は TODO と同じ語彙の自由文で、画面の一覧はこの札ごとにまとまる（未設定は「PJ なし」）。", {}, () =>
      ctx
        .listAgents()
        .map((r) => `${r.name} | ${r.label} | ${r.purpose} | ${r.pj || "PJ なし"} | ${r.phase}${r.busy ? "（作業中）" : ""} | ${r.runtime}`)
        .join("\n"),
    ),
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

// TODO の説明は、本文ではなくワークスペースの `todos/<ID>.html` に書く（部品と色は docs/dev/design.md の「説明の HTML」）。
// 道具はパスだけを受け取り、呼んだ時点の中身を写しにして保存する（元のファイルは編集しない。画面に出るのは写しだけ）。
// パスの確かめは、ほかの道具の入力と同じく、呼ばれたときにここで断る（todos/ の外・.html でない・読めない・空）。
// 写しの元のパス（bodyFile）も返す：点検（tools/review/audit.ts）が写しと元のずれを見るのに使う
function todoBodyCopy(workspace: string, path: string): { body: string; bodyFile: string } {
  const dir = join(workspace, "todos");
  const file = resolve(workspace, path);
  const shown = `渡した値：「${path}」`;
  if (!file.startsWith(dir + sep) || !file.toLowerCase().endsWith(".html"))
    throw new Error(`説明のパス（bodyPath）は todos/ の中の .html だけ（ワークスペースからの相対で todos/t12.html。../ で外に出るパスは断る）。${shown}`);
  if (!existsSync(file)) throw new Error(`説明のファイルがない。${shown}（先に todos/ に書いて、書き終えてから同じターンでこの道具を呼ぶ）`);
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch (e) {
    throw new Error(`説明のファイルが読めない。${shown}：${(e as Error).message}`);
  }
  if (!text.trim()) throw new Error(`説明のファイルが空。${shown}（中身を書いてから、同じターンでこの道具を呼ぶ）`);
  return { body: text, bodyFile: relative(workspace, file).split(sep).join("/") };
}

function deskTools(ctx: ToolContext): ToolDef[] {
  const desk = ctx.desk;
  // 説明のパスを、その時点の写しにする（渡されなければ今の写しのまま。空文字は写しを消す）
  const bodyOf = (p: string | undefined) => (p === undefined ? {} : p.trim() ? todoBodyCopy(ctx.workspace, p) : { body: "" });
  const turnNames = TURNS.map((t) => `${t}（${TURN_LABEL[t]}）`).join("・");
  const turn = z.enum(TURNS, { error: (i) => `区分は ${turnNames}だけ（付けないのがふつう＝無印）。渡した値：「${String(i.input)}」` }).describe(`${TURN_LABEL.waiting}＝waiting（外の人の返事・結果待ち。待ちは秘書が見張りか作業 s で持つ）。付けない（省く）と無印で、ボールの所在は、TODO に付いたチャットの書き込みから出る（新規・返信あり・実施中）`);
  const turnClear = turn.or(z.literal("")).describe(`${TURN_LABEL.waiting}＝waiting（外の人の返事・結果待ち）。空文字で外す（無印に戻す。外の人が返したら外す）`);
  const priorityErr = { error: (i: { input?: unknown }) => (i.input === undefined ? "優先度（priority）は必須（0〜100 の整数。大きいほど先）" : undefined) };
  const reasonErr = { error: (i: { input?: unknown }) => (i.input === undefined ? "閉じる理由（reason）は必須（閉じるわけ。移した先があればその ID）" : undefined) };
  const priority = z.number(priorityErr).int().min(0).max(100).describe("優先度（足すときは必須）。0〜100 の整数で、大きいほど先に並ぶ（同じなら期限の近い順、期限なしは後ろ）");
  // PJ（案件）の札。自由文の短い文字列（中央の登録簿は作らず、同じ値どうしがまとまる。表記は自分でそろえる）
  const pj = z.string().optional().describe(`PJ（案件）の札。短い自由文（例「経費精算」「採用」。${PJ_MAX} 字まで）。同じ案件は同じ書き方にそろえる（値ごとにまとまる。表記が違うと別の PJ になる）。付け替えはもう一度渡す。空文字で外す（「PJ なし」にまとまる）`);
  // 重さ（軽・中・重）。付けるのは秘書だけで、優先度とは別（並びは変えない）。付けなくてよい
  const weight = z.enum(WEIGHTS, { error: (i) => `重さ（weight）は ${WEIGHTS.map((w) => `${w}（${WEIGHT_LABEL[w]}）`).join("・")}のどれか。渡した値：「${String(i.input)}」` }).describe("重さ（軽・中・重）。どれから手を付けるかを一覧で決めるための目印で、優先度（並びを決める 0〜100）とは別の欄。付けなくてよい");
  // 作業 s の優先度（TODO と同じ 0〜100。並びは優先度の順で、同じなら足した順。期限では並べない）
  const workPriority = z.number(priorityErr).int().min(0).max(100).describe("優先度（足すときは必須）。0〜100 の整数で、大きいほど先に並ぶ（同じなら足した順）");
  const why = {
    summary: z.string().describe("変更の理由の要約（一言。差分の一覧に出る。例「追加：A さんから Teams で依頼」。顧客名は書かない）"),
    detail: z.string().describe("変更の理由の詳細（リンク・経緯・元の文の要点など。差分を開くと出る）"),
  };
  const quote = z.string().describe("元の言葉。ユーザー（や依頼元）が書いた文を、言い換えずにそのまま引く（要約・言い換えは不可）。元がチャットのメッセージ（m12）や過去のチケットなら、そのユーザーの書き込みにそのまま入っている文だけ通る（空白を除いて 4 字以上、または書き込み 1 件の全文）");
  const link = z.string().describe("元の場所。チャットのメッセージなら m12 の形（#/chat/m12 のリンクでもよい）、過去のチケットなら k27 の形。複数書いたときは、どれか 1 つに言葉が入っていればよい。ほかは URL かワークスペースのファイルのパス。ユーザーの言葉がない TODO（見張りなど）は、元になった出来事（届いた知らせ・メールなど）の場所");
  const urgent = z.boolean().optional().describe("true で、業務外でも通知する（朝まで待てないものだけ）");
  const mirror = z.string().optional().describe("ユーザー本人がチャットで言ったことをそのまま写す変更のとき、元のユーザーのメッセージの ID（m12）。変化の一覧に出さない（ユーザーが知っていることのため）");
  const todoIds = z.array(z.string()).describe("付け先の TODO の ID（t12 の形）の配列。作業 s は付けられない");
  const suggestions = z.array(z.string()).optional().describe("返信の案（0〜3 件、各項目は空でない文）");

  const report = (r: { sent: number; note?: string }) => {
    if (!r.sent && r.note !== DROPPED) ctx.log(`[通知] 机の通知が届いていない: ${r.note}`);
  };
  // 通知を鳴らす（秘書がチャットに書いたとき）。押すと、そのメッセージを開く。業務外は鳴らさない（urgent のものは鳴らす）。鳴らしたら true
  const pushDesk = (body: string, id: string, urgent: boolean) => {
    if (!ctx.work().on && !urgent) return false;
    ctx.notifier
      .notify({ title: "秘書からメッセージ", body: body.replace(/\s+/g, " ").slice(0, 160), tag: `desk-${id}`, urgency: "high", target: { kind: "chat", id } })
      .then(report)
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
      .then(report)
      .catch(() => {});
  };

  const offdays = [
    def("offday_list", "ユーザーの休みの日の一覧（土日・年末年始・祝日はもとから休みで、ここには出ない）。", {}, () => ctx.remind.offdayList()),
    def("offday_add", "ユーザーの休みの日を足す（date：YYYY-MM-DD、why：理由）。足した日は、くり返しのリマインドと業務時間の判定で休みになる。", { date: z.string(), why: z.string().optional() }, (a) => ctx.remind.offdayAdd(a.date, a.why ?? "")),
    def("offday_rm", "ユーザーの休みの日を外す（date：YYYY-MM-DD）。", { date: z.string() }, (a) => ctx.remind.offdayRm(a.date)),
  ];

  // TODO・作業の変化では通知しない（ユーザーが TODO の画面で変更一覧を確かめる）。鳴らすのは、秘書がチャットに書いたときだけ
  return [
    def(
      "request",
      "ほかのエージェントに仕事を頼む（send の代わり。返事・知らせは send）。message は頼む中身。quote・link は元の言葉と場所で、サーバーが message の後ろに「元の言葉」として添えて届ける（受けた係が、あなたの要約でなく元の言葉を直接読める）。どちらかが空なら何も送らない。link にメッセージ（m12・#/chat/m12）や過去のチケット（k27）があれば、quote がそのユーザーの書き込みにそのまま入っていないと断る（空白を除いて 4 字に満たない言葉は、書き込み 1 件の全文のときだけ通る）。",
      { to: z.string().describe("エージェント名（agents/ のフォルダ名）"), message: z.string(), quote, link },
      (a) => {
        if (!ctx.has(a.to)) throw new Error(`エージェントがない: ${a.to}（いるもの: ${ctx.names().join(", ")}）`);
        if (a.to === ctx.self.agent) throw new Error("自分には頼めない");
        if (!a.message.trim()) throw new Error("頼む中身（message）が空");
        desk.checkQuote(a.quote, a.link); // 元の言葉・場所を確かめる。おかしければここで断る（何も送らない）
        ctx.relay(a.to, requestText(a.message, a.quote, a.link));
        return `頼んだ: ${ctx.labelOf(a.to)}`;
      },
    ),
    def(
      "work_set",
      "業務中・業務外を切り替える（ユーザーに「今日は終わり」「寝る」「始める」などと言われたとき）。業務外の間は、チャットの通知を止める（urgent: true のものは届く）。TODO・チャットの書き込みは止まらない。切り替えると、1 通知らせる（業務終了の知らせは、それまでに出したチャットの通知より後に送る。あとから届くのは urgent と許可の確認だけ）。ユーザーが画面の札で切り替えたときは、サーバーが知らせてくる。",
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
      "ユーザーへのメッセージを書く（返事・連絡・相談・報告。会話に書いた文はユーザーに見えない）。1 メッセージ 1 議題。todos には、その話の付け先（TODO の t）を付ける。付けるのは、その TODO の中身に触れたメッセージだけで、付け先の無い話を手近な TODO に寄せない。作業 s は付けられない（作業の話・その場で済む問答は todos: []）。どの話かは todos で示し、本文に ID や題を書かない。前のメッセージを指す必要があるときだけ、本文に m12 のように ID を書く（画面で押せるリンクになる）。選択肢を出すときは suggestions に返信の案を 0〜3 件付ける（画面でその文面のボタンになり、押されるとユーザーがその文をそのまま、このメッセージへの返事として送る。報告だけ・選択肢ではないときは付けない）。ユーザーに通知される（業務外は urgent のときだけ）。",
      { text: z.string().describe("本文。結論を先に。顧客名は書かない"), todos: todoIds.optional().describe("付け先（t）の ID の配列。渡さないと断られる。付け先の無い話なら []。受けるだけの返事（「進めます」など）は付けない（付けると TODO の印が実施中に戻る）"), urgent, suggestions },
      (a) => {
        // 書く前に、届いているのにまだ読んでいないユーザーの書き込みがあれば、何も保存せず断って、その全文を返す（書いている間に届いたものを見ないまま書かない）。断った書き込みは、その本文で渡したことになり、プロンプトとしては流れない。1 件につき 1 回まで
        const unseen = ctx.takeUnseenChat();
        if (unseen.length) throw new Error(`書かなかった（何も保存していない）。あなたがまだ読んでいないユーザーの書き込みが届いている（${unseen.map((u) => u.m).join("・")}）。読んで、書く内容を見直してから、もう一度 chat_post する（そのまま書くなら、もう一度呼べば書ける）。\n\n${unseen.map((u) => u.text).join("\n\n")}`);
        const r = desk.chatPost(SECRETARY, { text: a.text, todos: a.todos, urgent: a.urgent, suggestions: a.suggestions });
        return `書いた: ${r.message.id}${quiet(pushDesk(a.text, r.message.id, !!a.urgent))}`;
      },
    ),
    def(
      "chat_tag",
      "メッセージの付け先（t）を変える（ユーザーのメッセージにも付けられる。付け忘れ・付け直しに使う）。id だけなら、その 1 通の付け先を渡した全件に置き換える（付けないなら []）。to も渡すと、id から to までの間のメッセージ全部（両端を含み、ユーザー・秘書のどちらも）に、今付いている付け先を消さずに足す。範囲に別の話が混ざったら、そのメッセージだけ id で置き換え直す。範囲の中にないメッセージがあれば、1 通も付けずに断る。",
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
      "チャットのメッセージを読む（古い順。1 行に ID・誰・日時・付け先・本文）。todo でその付け先（t）に付いたものだけ、before でその m より前、after でその m より後、around でその m の前後。limit は既定 30・最大 100。1 回に返すのは 8,000 字までで、入らない分は案内の before:／after: で続きを読む。長いメッセージは中を省くので、全文は id で読む（分かれたら案内の offset: で続き）。",
      { todo: z.string().optional().describe("付け先の TODO の ID（t12）"), before: z.string().optional().describe("この m の ID より前を読む"), after: z.string().optional().describe("この m の ID より後を読む"), around: z.string().optional().describe("この m の前後を読む"), limit: z.number().int().optional(), id: z.string().optional().describe("全文を読む m の ID（ほかの指定は使わない）"), offset: z.number().int().optional().describe("id の全文を何字目から読むか（案内の値）") },
      (a) => desk.chatText({ todo: a.todo || undefined, before: a.before || undefined, after: a.after || undefined, around: a.around || undefined, limit: a.limit, id: a.id || undefined, offset: a.offset }),
    ),
    def(
      "todo_list",
      "TODO の一覧（無印と待ちに分けて、優先度の高い順で ID・題名・状態（印：新規・返信あり・実施中）・優先度・期限・PJ・メッセージ・作業・本文があるか。本文は出さない）。id を渡すと、その 1 件の本文まで出す。done: true で直近 7 日の済んだものも一覧に出す。済んだ TODO の id を渡すと、閉じた理由も出す。",
      { id: z.string().optional().describe("中身を見る TODO の ID（例 t12）"), done: z.boolean().optional() },
      (a) => (a.id ? desk.todoDetail(a.id) : desk.todoText(!!a.done) || "（空）"),
    ),
    def(
      "todo_add",
      "TODO を 1 件足す。1 件は、ユーザーのボールの、一度に済ませられる 1 つの行動か 1 つの判断。相手（顧客・チームの人）から見てユーザーのボールでない秘書の作業は、TODO にせず task_add だけで足す。title は動きで書く（例「A さんの PR #12 をレビューしてマージする」）。一覧の行は題名しか出さない（説明は開いた人だけが見る）ので、題名はそれだけで中身が分かる短い 1 文にする（誰に・何を、動きで。40 字ほどまで）。説明（本文）は bodyPath に、ワークスペースの todos/ に書いた HTML のパスを渡す（todos/t12.html の形。.html だけ。todos/ の外は断る。中身は docs/dev/design.md の「説明の HTML」の部品と色の変数だけで書く）。呼んだ時点の中身を写しにして保存するので、あとでファイルを直したら、同じターンで todo_update にパスを渡す（画面に出るのは写しだけ）。ID は足したあとに決まるから、説明は足してから todos/<ID>.html に書く。quote・link（元の言葉と場所）は必須で、空だと足せない（TODO を開くと説明の上に出る）。pj は案件の札で、案件の TODO には付ける（ユーザーは一覧を PJ ごとに切り替えて見られる）。通知はしない（ユーザーは TODO の画面で変更一覧を確かめる）。",
      { turn: turn.optional(), title: z.string(), priority, weight: weight.optional(), due: z.string().optional().describe("期限。日付だけ（YYYY-MM-DD。例 2026-11-12）。「今日」・曜日・時刻・文は断られる（曜日は画面が付ける。時刻や補足は説明に）"), pj, bodyPath: z.string().optional().describe("説明の HTML のパス（ワークスペースからの相対で todos/t12.html。.html だけ、todos/ の外は断る）。呼んだ時点の中身を写しにする。説明がなければ省く"), quote, link, mirror, ...why },
      (a) => {
        const { bodyPath, ...t } = a;
        return `足した: ${desk.add(SECRETARY, { ...t, ...bodyOf(bodyPath) } as any).todo.id}`;
      },
    ),
    def(
      "todo_update",
      "TODO を変える（待ちの付け外し・題名・優先度・重さ・期限・PJ・説明・元の言葉と場所）。渡した欄だけ変わる（期限・PJ・説明・待ちは空文字で消す。題名・元の言葉・元の場所は消せない）。題名を変えるときも、一覧の行は題名しか出さないので、それだけで中身が分かる短い 1 文にする（誰に・何を、動きで。40 字ほどまで）。説明は bodyPath に、ワークスペースの todos/ の HTML のパスを渡す（todos/t12.html の形。.html だけ。todos/ の外は断る）。呼んだ時点の中身で写しを全部置き換える（元のファイルは編集しない。画面に出るのは写しだけなので、todos/ を直したら、同じターンでこれを呼ぶ。空文字で写しを消す）。通知はしない（ユーザーは TODO の画面で変更一覧を確かめる）。",
      { id: z.string(), turn: turnClear.optional(), title: z.string().optional(), priority: priority.optional().describe("優先度（0〜100 の整数・大きいほど先）。外せない"), weight: weight.optional(), due: z.string().optional().describe("期限。日付だけ（YYYY-MM-DD）。空文字で消す"), pj, bodyPath: z.string().optional().describe("説明の HTML のパス（ワークスペースからの相対で todos/t12.html。.html だけ、todos/ の外は断る）。呼んだ時点の中身を写しにする。空文字で写しを消す"), quote: quote.optional(), link: link.optional(), mirror, ...why },
      (a) => {
        const { bodyPath, ...t } = a;
        return `変えた: ${desk.update(SECRETARY, { ...t, ...bodyOf(bodyPath) } as any).todo.id}`;
      },
    ),
    def(
      "todo_done",
      "TODO を閉じる（「済んだ」にする）。やり終えたときも、要らなくなった・重複・誤り・ほかへ移したときも、これで閉じる（消す道具はない）。summary・detail に閉じるわけと、移した先があればその ID（t12・s3）を書く（todo_list の id で読み返せる）。閉じたものは 7 日「済んだ」に並び、そのあとも番号で開ける。間違えたら todo_reopen で戻す。通知はしない（ユーザーは TODO の画面で変更一覧を確かめる）。付いた作業は外れない（作業側で task_done する）。",
      { id: z.string(), mirror, ...why },
      (a) => `済んだにした: ${desk.done(SECRETARY, a).todo.id}`,
    ),
    def("todo_reopen", "済んだ TODO を未完了に戻す（区分は済む前のまま。7 日より前に済んだものも戻せる）。通知はしない（ユーザーは TODO の画面で変更一覧を確かめる）。", { id: z.string(), mirror, ...why }, (a) => `未完了に戻した: ${desk.reopen(SECRETARY, a).todo.id}`),
    def(
      "todo_next",
      "次の一手を書く。TODO 画面のいちばん上に 1 行で出る（手が空いたら次に何をするかが分かるように）。1 行・120 字まで。空文字で消す。前のものは置き換わる。通知はしない。",
      { text: z.string().describe("次の一手（例「m12 の返事を見て t40 の文面を直す」。t12・m12 は画面で押せる）。空文字で消す") },
      (a) => (desk.setNext(a.text) ? `次の一手を書いた: ${desk.next!.text}` : "次の一手を消した"),
    ),
    def(
      "task_add",
      "作業（秘書がやること）を 1 件足す。画面の作業のタブに出る（変化の一覧には出ない）。todo を付けると、その TODO に付いた作業になる（1 つの TODO に複数の作業を付けてよい）。memo は進み具合・待ち先・次にやること。",
      { title: z.string(), memo: z.string().optional(), todo: z.string().optional().describe("付ける TODO の ID（開いている t12 の形。付けないなら省く）"), priority: workPriority, due: z.string().optional().describe("期限（YYYY-MM-DD）") },
      (a) => `足した: ${desk.taskAdd({ ...a, todo: a.todo || undefined }).id}`,
    ),
    def(
      "task_update",
      "作業を変える（題名・memo・結ぶ TODO・優先度・期限）。渡した欄だけ変わる。memo は全部を置き換える（空文字で消す）。todo は空文字で外す。済んだ作業は変えられない。",
      { id: z.string().describe("作業の ID（s12）"), title: z.string().optional(), memo: z.string().optional(), todo: z.string().optional().describe("空文字で外す"), priority: workPriority.optional(), due: z.string().optional().describe("空文字で消す") },
      (a) => `変えた: ${desk.taskUpdate(a).id}`,
    ),
    def(
      "task_done",
      "作業を閉じる（「済んだ」にする）。やり終えたときも、要らなくなった・重複・誤り・ほかへ移したときも、これで閉じる。reason は memo の末尾に足し、task_list（all）と画面のメモに出る。閉じた作業は戻せない（要るなら新しく足す）。",
      { id: z.string().describe("作業の ID（s12）"), reason: z.string(reasonErr).describe("閉じるわけ（todo_done の summary に当たる。例「s99 に移した」「重複（s40）」）。移した先があればその ID を書く") },
      (a) => `済んだにした: ${desk.taskDone(a.id, a.reason).id}`,
    ),
    def("task_list", "作業の一覧（開いているもの。優先度の高い順で、メモも出す）。all: true で直近 7 日の済んだものも出す（済んだもののメモの末尾は閉じた理由）。1 回に返すのは 8,000 字までで、入らない作業は案内の from: で続きを読む。長いメモは中を省くので、全文は id で読む（分かれたら案内の offset: で続き）。", { all: z.boolean().optional(), from: z.number().int().optional().describe("何件目から読むか（案内の値）"), id: z.string().optional().describe("全文を読む作業の ID（s12）"), offset: z.number().int().optional().describe("id の全文を何字目から読むか（案内の値）") }, (a) => desk.taskText(!!a.all, { from: a.from, id: a.id || undefined, offset: a.offset })),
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

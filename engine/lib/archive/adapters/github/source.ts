// GitHub の新着（通知）の取り込み口。読むだけ（gh CLI の GET。道と形の縛りは gh.ts）。
// 拾うのは、ユーザーへのレビュー依頼・メンション（チームへのメンション含む）・ユーザーが作った Issue/PR へのコメント。
// 通知（スレッド）の updated_at は、通知に値しない変化（push・ラベルなど）でも動き、reason は最初の購読の理由のまま残る。
// そこで通知の reason は「どのスレッドを見るか」だけに使い、新着は、スレッドごとに前に見た時刻以降のコメント・レビューを 1 件 1 行で入れる（ID はコメントの ID）。
// 新しいコメントがなければ何も入れない。ただしレビュー依頼・担当の指名は、スレッドそのものが知らせなので、スレッドごとに最初の 1 回だけ 1 行入れる。
// 通知には本人の書き込みが出ないので、別に 60 秒に 1 回、検索（commenter:<login>）で本人のコメントを拾う（readSelf）。
// DB に置くのは、題名・書いた人・本文の頭（500 字）・リンクまで。
import { ReadError, type Item, type ItemStore, type NewsItem, type Source, type SourceAlerts, type SourceStatus } from "../api.ts";
import { AUTH_HOWTO, cleanConditional, ghGet, nextPage, type Conditional, type GhResponse, type Run } from "./gh.ts";

// 設定 reasons に書ける通知の理由。既定で見るのは DEFAULT_REASONS の 4 つ（comment・assign は既定では見ない）
export const KNOWN_REASONS = ["review_requested", "mention", "team_mention", "author", "assign", "comment", "state_change", "subscribed", "approval_requested", "invitation", "manual"];
export const DEFAULT_REASONS = ["review_requested", "mention", "team_mention", "author"];
// スレッドそのものが知らせになる理由（コメントを辿らない。スレッドごとに最初の 1 回だけ入れる）
const FOLLOW_THREAD_REASON = "review_requested"; // スレッドの 1 行のあとも、コメントを追う理由
const THREAD_LABEL: Record<string, string> = { review_requested: "レビュー依頼", assign: "担当に指名", approval_requested: "承認の依頼" };
const LABEL_QUIET = ["スレッドのコメント", "更新"]; // 「すぐ」にしない行の見出し
const PAGE = 50;
export const MAX_PAGES = 5; // 1 回の読みで通知の一覧は最大 250 件
export const MARGIN_MS = 10 * 60_000; // 前回の位置から戻って読む余白。重なりは ID で除く
export const INITIAL_MS = 7 * 24 * 3_600_000; // 初回に遡る長さ
export const GIVE_UP = 3; // 1 つのスレッドが通信で読めなかった回数。これに達したら本文なしで入れて先へ進む
const BODY_MAX = 500;
const LIST_PER_PAGE = 100;
export const LIST_PAGES = 5; // コメント・レビューの一覧は、1 本あたり最大 500 件
export const MIN_ROWS_FOR_SHAPE = 4; // 通知の一覧が、これより少ない件数のときは、変なものを飛ばすだけ（半分以上が変でも shape にしない）
const BARE_LABEL: Record<string, string> = { mention: "メンション（本文は読めない）", team_mention: "チームへのメンション（本文は読めない）", author: "自分の Issue/PR の更新（本文は読めない）" };

export const NEWS_FROM_KEY = "github_news_from"; // 初回の読みの始まり。これより前の更新は知らせない（初回に溢れない）
export const WM_KEY = "github_wm"; // 通知の一覧を最後まで読み終えた回の始まりの時刻（ms）
export const LOGIN_KEY = "github_login"; // ユーザー本人の login（user で初回に取る）
export const RELOGIN_KEY = "github_relogin"; // 認証が切れたあとは、入り直したアカウントが違うかもしれないので、login を取り直す印
export const SELF_WM_KEY = "github_self_wm"; // 本人のコメントの検索を、最後まで読めた回の始まりの時刻（ms）
const selfSeenKey = (repo: string, num: number) => `github_s:${repo}#${num}`; // Issue・PR ごとに、検索で前に見た updated_at（ms）
export const SEARCH_EVERY_MS = 60_000; // 検索の間隔。検索は別枠（30 回/分）で、304 の割引をあてにしないので、通知の間隔とは別の定数
const seenKey = (id: string) => `github_t:${id}`; // スレッドごとに、前に見た updated_at（ms）
const thrKey = (id: string, reason: string) => `github_thr:${id}:${reason}`; // スレッドそのものを入れた印（値は、そのときの通知の時刻 ms）
const failKey = (id: string) => `github_f:${id}`; // スレッドが通信で読めなかった回数

export const DEFAULT_INTERVAL_SEC = 15; // 通知の一覧は条件つきの読み（変わっていなければ 304 で rate limit に数えられない）なので、短い間隔で読める
export const MIN_INTERVAL_SEC = 10;
export type GithubCfg = { label: string; intervalMs: number; reasons: string[] };
export function parseGithubConfig(cfg: unknown): GithubCfg {
  if (typeof cfg !== "object" || !cfg || Array.isArray(cfg)) throw new Error("github の設定がオブジェクトでない");
  const c = cfg as Record<string, unknown>;
  if (c.label !== undefined && typeof c.label !== "string") throw new Error("github の設定 label は文字列にする");
  const iv = c.intervalSec ?? DEFAULT_INTERVAL_SEC;
  if (typeof iv !== "number" || !Number.isFinite(iv) || iv < MIN_INTERVAL_SEC || iv > 86_400) throw new Error(`github の設定 intervalSec は ${MIN_INTERVAL_SEC}〜86400 の数にする`);
  const reasons = c.reasons ?? DEFAULT_REASONS;
  if (!Array.isArray(reasons) || !reasons.length || reasons.some((r) => typeof r !== "string" || !KNOWN_REASONS.includes(r)))
    throw new Error(`github の設定 reasons は ${KNOWN_REASONS.join("・")} の配列にする`);
  return { label: (c.label as string | undefined) ?? "GitHub", intervalMs: iv * 1000, reasons: reasons as string[] };
}

// subject の API の URL（Issue・PR だけ。コミット・リリース・Discussion などは null）
export function parseSubject(u: unknown): { repo: string; kind: "issues" | "pulls"; num: number } | null {
  const m = typeof u === "string" ? /^https:\/\/api\.github\.com\/repos\/([^/]+\/[^/]+)\/(pulls|issues)\/(\d+)$/.exec(u) : null;
  return m ? { repo: m[1]!, kind: m[2] as "issues" | "pulls", num: Number(m[3]) } : null;
}
// subject の API の URL から、画面の URL を作る（pulls → pull、commits → commit、issues はそのまま）。作れなければ null
export function htmlFromApi(u: unknown): string | null {
  const m = typeof u === "string" ? /^https:\/\/api\.github\.com\/repos\/([^/]+\/[^/]+)\/(pulls|issues|commits)\/([\w.-]+)$/.exec(u) : null;
  return m ? `https://github.com/${m[1]}/${m[2] === "pulls" ? "pull" : m[2] === "commits" ? "commit" : "issues"}/${m[3]}` : null;
}

// 本文に @本人 があるか（me）、チームへのメンション（@組織/チーム）があるか（team）
export function mentionKind(body: string, me: string): "me" | "team" | null {
  const esc = me.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (new RegExp(`(^|[^\\w@/.-])@${esc}(?![\\w-])`, "i").test(body)) return "me";
  return /(^|[^\w@/.-])@[A-Za-z0-9_.-]+\/[A-Za-z0-9_-]+/.test(body) ? "team" : null;
}
// メンションの見出し。メンションは本文に実際にあるときだけ（reason は最初の理由のまま残るので当てにしない）。なければ null
export function mentionLabel(reason: string, body: string, me: string): string | null {
  const k = mentionKind(body, me);
  if (k === "me") return "メンション";
  return k === "team" && reason === "team_mention" ? "チームへのメンション" : null;
}
// 本人が書いたコメントの見出し。通知の読みと検索の読みで本文の 1 行目を同じにするため、書いた人を先に見る（違うと upsert のたびに本文が変わる）
export const SELF_LABEL = "自分のコメント";
export function commentLabel(reason: string, body: string, me: string, login: string | null = null): string {
  if (login !== null && login.toLowerCase() === me.toLowerCase()) return SELF_LABEL;
  return mentionLabel(reason, body, me) ?? (reason === "author" ? "自分の Issue/PR へのコメント" : "スレッドのコメント");
}

const hasId = (c: any) => typeof c?.id === "number" || typeof c?.id === "string";
const one = (s: string) => s.replace(/\s+/g, " ").trim();
const ms = (s: unknown) => { const n = Date.parse(String(s ?? "")); return Number.isFinite(n) ? n : null; };
export const isoSec = (t: number) => new Date(t).toISOString().replace(/\.\d{3}Z$/, "Z");

// 通知 1 件の必須の項目（スレッド ID・reason・updated_at・題名・種類・リポジトリ名）。読めなければ null
export type Base = { id: string; reason: string; updated: string; t: number; title: string; type: string; place: string; subjectUrl: string | null; repoUrl: string };
export function baseOf(n: any): Base | null {
  if (!n || typeof n.id !== "string" || !n.id || typeof n.reason !== "string") return null;
  const t = ms(n.updated_at), s = n.subject, place = n.repository?.full_name;
  if (t === null || !s || typeof s.title !== "string" || typeof s.type !== "string" || typeof place !== "string" || !place) return null;
  return { id: n.id, reason: n.reason, updated: n.updated_at, t, title: one(s.title), type: s.type, place, subjectUrl: typeof s.url === "string" ? s.url : null, repoUrl: typeof n.repository?.html_url === "string" ? n.repository.html_url : `https://github.com/${place}` };
}

export type Entry = { id: string; kind: string; label: string; login: string | null; body: string; htmlUrl: string | null; atMs: number };
// 1 行にする。書いた人・本文があれば添える（本文は頭の 500 字）
export function buildItem(b: Base, e: Entry): Item {
  const body = one(e.body).slice(0, BODY_MAX);
  const htmlUrl = e.htmlUrl ?? htmlFromApi(b.subjectUrl) ?? b.repoUrl;
  return {
    id: e.id, version: 1, type: `GitHub/${b.type}`, sender: e.login, senderName: e.login, composeMs: e.atMs, arrivalMs: e.atMs, editedMs: null, deleted: false,
    text: [`［${e.label}］${b.title}`, ...(e.login ? [`書いた人: ${e.login}`] : []), ...(body ? [body] : [])].join("\n"),
    raw: { threadId: b.id, reason: b.reason, kind: e.kind, updatedAt: b.updated, repo: b.place, subjectType: b.type, subjectUrl: b.subjectUrl, htmlUrl, login: e.login },
  };
}

export type GithubStore = Pick<ItemStore, "putMany" | "getMeta" | "setMeta" | "query">;
export type GithubDeps = {
  store: GithubStore;
  alerts: SourceAlerts;
  status: SourceStatus;
  clock: { now(): number };
  run: Run;
  progress(): void;
  log(s: string): void;
};

export function createGithubSource(key: string, cfgRaw: unknown, deps: GithubDeps): Source {
  const cfg = parseGithubConfig(cfgRaw);
  const reasons = new Set(cfg.reasons);
  const get = (path: string, signal: AbortSignal, cond?: Conditional) => ghGet(deps.run, path, () => deps.clock.now(), signal, cond);
  const meta = (k: string) => deps.store.getMeta(key, k);
  let authDenied = false; // この回に、スレッドごとの読みが SSO・トークンの権限（403）で断られた
  // 通知の一覧の 1 ページ目の条件（前の回を最後まで読めたときだけ持つ。メモリだけ：起動し直せば最初は普通に読む）
  let cond: Conditional | null = null;
  let lastPollSec: number | null = null; // GitHub が言う X-Poll-Interval（秒）。前に見た値
  let blockedUntil = 0; // rate limit で待たされている間は、読みに行かない（時刻 ms）
  // 検索は別の枠（別の待ち時刻）：枠が尽きても通知の読みは止めない
  let searchBlockedUntil = 0;
  let lastSearchAt = 0;

  async function login(signal: AbortSignal): Promise<string> {
    const have = meta(LOGIN_KEY);
    if (have && meta(RELOGIN_KEY) !== "1") return have;
    const j = (await get("user", signal)).json as any;
    if (!j || typeof j.login !== "string" || !j.login) throw new ReadError("shape", "user に login がない");
    deps.store.setMeta(key, LOGIN_KEY, j.login);
    deps.store.setMeta(key, RELOGIN_KEY, "0");
    return j.login;
  }

  // スレッドごとの読み。権限・削除・道が違う（403・404・410・422）は null（本文なしで入れる）。SSO・トークンの権限の 403 は、あとで異常にする。ほかの失敗は投げる
  async function tryGet(path: string, signal: AbortSignal): Promise<GhResponse | null> {
    try {
      return await get(path, signal);
    } catch (e) {
      if (e instanceof ReadError && e.kind === "auth" && e.status === 403) authDenied = true;
      else if (!(e instanceof ReadError) || e.kind === "throttle" || ![403, 404, 410, 422].includes(e.status ?? 0)) throw e;
      deps.log(`github: ${path.split("?")[0]} を読めない（${(e as ReadError).status}）`);
      return null;
    }
  }
  const tryJson = async (path: string, signal: AbortSignal) => (await tryGet(path, signal))?.json ?? null;

  // 一覧を最後のページまで読む（Link の next。最大 LIST_PAGES ページ）。1 ページ目が読めなければ null
  async function getAll(path: string, query: string, signal: AbortSignal): Promise<any[] | null> {
    const out: any[] = [];
    let page = 1;
    for (let n = 0; n < LIST_PAGES; n++) {
      const r = await tryGet(`${path}?${query}${page > 1 ? `&page=${page}` : ""}`, signal);
      if (!r) return n === 0 ? null : out;
      if (Array.isArray(r.json)) out.push(...r.json);
      const next = nextPage(r.headers.link, path);
      if (next === null) return out;
      page = next;
    }
    deps.log(`github: ${path} は ${LIST_PAGES * LIST_PER_PAGE} 件をこえた。読み残した分がある`);
    return out;
  }

  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const loginOf = (c: any) => (typeof c?.user?.login === "string" ? c.user.login : null);
  const urlOf = (c: any) => (typeof c?.html_url === "string" ? c.html_url : null);
  const same = (a: string | null, b: string) => a !== null && a.toLowerCase() === b.toLowerCase();

  // 本文なしの 1 行（スレッドそのもの）。コミット・リリース・Discussion のように辿れないもの、読めなかったものに使う。
  // 見出しは reason から付ける（メンションなどの「すぐ」を失わないため）
  const bare = (b: Base): Item => buildItem(b, { id: `${b.id}@${b.updated}`, kind: "thread", label: BARE_LABEL[b.reason] ?? "更新", login: null, body: "", htmlUrl: null, atMs: b.t });

  // Issue/PR の本文のメンション。本文の編集はコメントと違って印が残らないので、スレッドが動くたびに読み、前に入れたものは ID で除く。
  // 入れる時刻は、作られたのが since 以降なら作られた時刻、そうでなければ更新の時刻
  function bodyMention(b: Base, d: any, me: string, since: number): Item | null {
    const body = str(d?.body), label = mentionLabel(b.reason, body, me);
    const c = ms(d?.created_at), u = ms(d?.updated_at);
    if (!label || u === null || u < since || !hasId(d)) return null;
    return buildItem(b, { id: `body-${d.id}`, kind: "body", label, login: loginOf(d), body, htmlUrl: urlOf(d), atMs: c !== null && c >= since ? c : u });
  }

  // 1 スレッドを読んで入れる。入れる行は、コメント・レビュー 1 件ごと（レビュー依頼などはスレッドの 1 行）
  async function readThread(b: Base, listSince: number, me: string, signal: AbortSignal, forceBare: boolean): Promise<void> {
    const last = Number(meta(seenKey(b.id)) ?? 0) || 0;
    if (last && b.t <= last) return; // 前に見た時刻から動いていない（余白で重なった分）
    const ref = parseSubject(b.subjectUrl);
    const items: Item[] = [];
    let mark: string | null = null;
    const since = last ? last - MARGIN_MS : listSince;
    // review_requested は、最初の 1 行のあとも新しいコメント・レビューを追う（自分がレビュアーなので、そこへのコメントは自分宛て）。assign などは最初の 1 行だけ
    const follow = !THREAD_LABEL[b.reason] || b.reason === FOLLOW_THREAD_REASON;
    const thr = THREAD_LABEL[b.reason] ? meta(thrKey(b.id, b.reason)) : null; // 前にスレッドを入れた時刻
    const entered = !!THREAD_LABEL[b.reason] && thr === null;
    const canRead = !forceBare && ref !== null;
    const d: any = canRead && (entered || follow) ? await tryJson(`repos/${ref.repo}/issues/${ref.num}`, signal) : null;
    if (entered) {
      items.push(buildItem(b, { id: `${b.id}@${b.updated}`, kind: "thread", label: THREAD_LABEL[b.reason]!, login: loginOf(d), body: str(d?.body), htmlUrl: urlOf(d), atMs: b.t }));
      mark = String(b.t);
    } else if (d) {
      const m = bodyMention(b, d, me, since);
      if (m) items.push(m);
    }
    if (follow && !canRead) {
      if (!entered) {
        if (!ref) deps.log(`github: ${b.type} は本文を読まず、題名だけ入れる`);
        items.push(bare(b));
      }
    } else if (follow && ref) {
      const q = `since=${isoSec(since)}&per_page=${LIST_PER_PAGE}`;
      const base = `repos/${ref.repo}`;
      const pr = ref.kind === "pulls";
      const ic = await getAll(`${base}/issues/${ref.num}/comments`, q, signal);
      const rv = pr ? await getAll(`${base}/pulls/${ref.num}/reviews`, `per_page=${LIST_PER_PAGE}`, signal) : []; // reviews は since を渡せない
      const pc = pr ? await getAll(`${base}/pulls/${ref.num}/comments`, q, signal) : [];
      // コメントの時刻は作られた時刻。ただし編集されて返ってきた古いコメントは入れない（編集でメンションが付いたものは拾わない。使われ方が少ないので割り切る）
      for (const c of ic ?? []) {
        const t = ms(c?.created_at);
        if (!hasId(c) || t === null || t < since) continue;
        const body = str(c.body);
        items.push(buildItem(b, { id: `issuecomment-${c.id}`, kind: "issuecomment", label: commentLabel(b.reason, body, me, loginOf(c)), login: loginOf(c), body, htmlUrl: urlOf(c), atMs: t }));
      }
      const submitted = new Map<string, number>(); // レビューの ID → 出した時刻
      let mine = 0; // 本人が出した最後のレビューの時刻
      for (const c of rv ?? []) {
        const t = ms(c?.submitted_at);
        if (!hasId(c) || t === null) continue;
        submitted.set(String(c.id), t);
        if (same(loginOf(c), me)) mine = Math.max(mine, t);
        const body = str(c.body);
        if (t < since || (c.state === "COMMENTED" && !body.trim())) continue; // 本文のない COMMENTED は、行コメントが中身なので入れない
        items.push(buildItem(b, { id: `review-${c.id}`, kind: "review", label: commentLabel(b.reason, body, me, loginOf(c)), login: loginOf(c), body: `${typeof c.state === "string" ? `（レビュー：${c.state}）` : ""}${body}`, htmlUrl: urlOf(c), atMs: t }));
      }
      // 行コメントは、下書きの時刻（created_at）がレビューを出した時刻より前になる。時刻では除かず、ID の重なりで除く。知らせる時刻は、レビューを出した時刻（分かれば）のほう
      for (const c of pc ?? []) {
        const t = ms(c?.created_at);
        if (!hasId(c) || t === null) continue;
        const body = str(c.body);
        items.push(buildItem(b, { id: `pullcomment-${c.id}`, kind: "pullcomment", label: commentLabel(b.reason, body, me, loginOf(c)), login: loginOf(c), body, htmlUrl: urlOf(c), atMs: Math.max(t, submitted.get(String(c.pull_request_review_id)) ?? 0) }));
      }
      // レビューを出したあとに、また依頼された（reason は最初のまま。スレッドの印があるので、ここで見分ける）
      if (thr !== null && mine > (Number(thr) || 0)) {
        const p: any = await tryJson(`${base}/pulls/${ref.num}`, signal);
        if (Array.isArray(p?.requested_reviewers) && p.requested_reviewers.some((u: any) => same(loginOf({ user: u }), me))) {
          items.push(buildItem(b, { id: `${b.id}@${b.updated}`, kind: "thread", label: THREAD_LABEL[b.reason]!, login: loginOf(p), body: str(p.body), htmlUrl: urlOf(p), atMs: b.t }));
          mark = String(b.t);
        }
      }
      if ((pr ? [ic, rv, pc] : [ic]).every((x) => x === null) && !entered) items.push(bare(b)); // どれも読めなかった（権限など）。題名だけ入れる
    }
    if (items.length) deps.store.putMany(key, b.place, items, deps.clock.now());
    if (mark) deps.store.setMeta(key, thrKey(b.id, b.reason), mark);
    deps.store.setMeta(key, seenKey(b.id), String(b.t));
    deps.store.setMeta(key, failKey(b.id), "0");
  }

  // 本人が書いたコメントを、検索（commenter:<login>）で拾う。通知には本人の書き込みが出ないため。
  // 行の ID・場所は通知の読みと同じ（issuecomment-<id>・owner/repo）なので、どちらで先に入っても 1 行（重なりは DB の一意制約で除く）。
  // throttle は検索だけ止める。認証の失敗は投げる。ほかの失敗は記録して、位置を進めずに次の回へ
  async function readSelf(signal: AbortSignal): Promise<void> {
    const now = deps.clock.now();
    if (now < searchBlockedUntil || now - lastSearchAt < SEARCH_EVERY_MS) return;
    lastSearchAt = now;
    const me = await login(signal);
    const wm = Number(meta(SELF_WM_KEY) ?? 0) || 0;
    const from = (wm || now) - MARGIN_MS;
    let deferred = false;
    try {
      const r = await get(`search/issues?q=commenter:${encodeURIComponent(me)}+updated:%3E%3D${isoSec(from)}&sort=updated&per_page=${LIST_PER_PAGE}`, signal);
      const rows = (r.json as any)?.items;
      if (!Array.isArray(rows)) throw new ReadError("shape", "検索の結果に items がない");
      if (Number((r.json as any).total_count) > rows.length) deps.log(`github: 本人のコメントの検索が ${rows.length} 件をこえた。読み残した分がある`);
      for (const n of rows) {
        const m = typeof n?.repository_url === "string" ? /^https:\/\/api\.github\.com\/repos\/([^/]+\/[^/]+)$/.exec(n.repository_url) : null;
        const t = ms(n?.updated_at);
        if (!m || t === null || typeof n.title !== "string" || !Number.isInteger(n.number)) continue;
        const place = m[1]!, num = n.number as number, pr = !!n.pull_request;
        const last = Number(meta(selfSeenKey(place, num)) ?? 0) || 0;
        if (last && t <= last) continue; // 前に見た時刻から動いていない
        const since = last ? last - MARGIN_MS : from;
        const b: Base = { id: `self:${place}#${num}`, reason: "self", updated: n.updated_at, t, title: one(n.title), type: pr ? "PullRequest" : "Issue", place, subjectUrl: `https://api.github.com/repos/${place}/${pr ? "pulls" : "issues"}/${num}`, repoUrl: `https://github.com/${place}` };
        try {
          const cs = await getAll(`repos/${place}/issues/${num}/comments`, `since=${isoSec(since)}&per_page=${LIST_PER_PAGE}`, signal);
          const items: Item[] = [];
          for (const c of cs ?? []) {
            const ct = ms(c?.created_at);
            if (!hasId(c) || ct === null || ct < since || !same(loginOf(c), me)) continue;
            const body = str(c.body);
            items.push(buildItem(b, { id: `issuecomment-${c.id}`, kind: "issuecomment", label: commentLabel(b.reason, body, me, loginOf(c)), login: loginOf(c), body, htmlUrl: urlOf(c), atMs: ct }));
          }
          if (items.length) deps.store.putMany(key, place, items, deps.clock.now());
          deps.store.setMeta(key, selfSeenKey(place, num), String(t));
        } catch (e) {
          if (signal.aborted || !(e instanceof ReadError) || e.kind === "throttle" || e.kind === "auth") throw e;
          deps.log(`github: ${place}#${num} の本人のコメントを読めない（${e.kind}）`);
          deferred = true;
        }
        deps.progress();
      }
      if (!deferred) deps.store.setMeta(key, SELF_WM_KEY, String(Math.max(wm, now)));
      deps.alerts.close("github_search_throttle");
    } catch (e) {
      if (signal.aborted || !(e instanceof ReadError) || e.kind === "auth") throw e;
      if (e.kind === "throttle") {
        const sec = e.retryAfterSec ?? 60;
        searchBlockedUntil = deps.clock.now() + sec * 1000;
        deps.alerts.open("github_search_throttle", `${cfg.label}：GitHub の検索が rate limit。${sec} 秒、本人のコメントの検索だけ止める（通知は読み続ける）`);
      } else deps.log(`github: 本人のコメントの検索に失敗（${e.kind}）。次の回にやり直す`);
    }
  }

  // GitHub が言う読む間隔（X-Poll-Interval）が前より延びたら、秘書に知らせる（待ちを求められている。こちらは勝手に遅くしない）
  function notePoll(r: GhResponse) {
    const sec = Number(r.headers["x-poll-interval"]);
    if (!Number.isFinite(sec) || sec <= 0) return;
    if (lastPollSec !== null && sec > lastPollSec)
      deps.alerts.once("github_poll_interval", `${cfg.label}：GitHub が読む間隔を ${lastPollSec} 秒から ${sec} 秒に延ばすよう求めている（いまの間隔は ${cfg.intervalMs / 1000} 秒）。続くなら settings.json の github の intervalSec を見直す`);
    lastPollSec = sec;
  }

  async function read(signal: AbortSignal) {
    const now = deps.clock.now();
    const firstRead = meta(NEWS_FROM_KEY) === null;
    authDenied = false;
    const me = await login(signal);
    const wm = Number(meta(WM_KEY) ?? 0) || 0;
    const listSince = wm ? wm - MARGIN_MS : now - INITIAL_MS;
    const q = `all=true&since=${isoSec(listSince)}&per_page=${PAGE}`;
    let page = 1, pages = 0, capped = false, deferred = false, maxT = 0;
    const sent = firstRead ? null : cond;
    cond = null; // この回を最後まで読めたときだけ、また持つ（途中で失敗・読み残した回のあとに、304 で飛ばさない）
    let next1: Conditional | null = null;
    for (;;) {
      if (signal.aborted) throw signal.reason ?? new Error("打ち切り");
      if (pages >= MAX_PAGES) { capped = true; break; }
      const r = await get(`notifications?${q}${page > 1 ? `&page=${page}` : ""}`, signal, page === 1 ? sent ?? undefined : undefined); // 一覧が読めないときだけ、回ごと失敗にする
      pages++;
      if (page === 1) {
        notePoll(r);
        if (r.status === 304) { // 変わっていない。何も読まず、読めた回として終わる（位置は、空の回と同じく進める）
          cond = sent;
          deps.store.setMeta(key, WM_KEY, String(Math.max(wm, now)));
          return;
        }
        next1 = cleanConditional(r.headers.etag, r.headers["last-modified"]);
      }
      if (!Array.isArray(r.json)) throw new ReadError("shape", "通知の一覧が配列でない");
      const rows = r.json as any[];
      let bad = 0;
      for (const n of rows) {
        const b = baseOf(n);
        if (!b) { bad++; continue; }
        maxT = Math.max(maxT, b.t);
        if (!reasons.has(b.reason)) continue;
        try {
          await readThread(b, listSince, me, signal, false);
        } catch (e) {
          // 一覧のあとの個別の読みの失敗は、回を止めない：rate limit と認証だけは先へ進めても同じなので投げる
          if (signal.aborted || !(e instanceof ReadError) || e.kind === "throttle" || e.kind === "auth") throw e;
          const f = (Number(meta(failKey(b.id)) ?? 0) || 0) + 1;
          deps.store.setMeta(key, failKey(b.id), String(f));
          deps.log(`github: ${b.place} のスレッドを読めない（${e.kind}、${f} 回目）`);
          if (f < GIVE_UP) deferred = true; // 次の回にもう一度（位置は進めない）
          else await readThread(b, listSince, me, signal, true); // 本文なしで入れて先へ進む
        }
        deps.progress();
      }
      // 少ない件数では、1 件の変なものだけで割合が上がるので、shape にせず飛ばす
      if (rows.length >= MIN_ROWS_FOR_SHAPE && bad * 2 >= rows.length) throw new ReadError("shape", `通知の必須の項目が読めない（${bad}/${rows.length} 件）`);
      if (bad) deps.log(`github: 読めない通知を飛ばした（${bad} 件）`);
      const next = rows.length ? nextPage(r.headers.link, "notifications") : null;
      if (next === null) break;
      page = next;
    }
    // 位置（次の since の下限）は、一覧を最後まで読めた回はこの回の始まりの時刻にする（一覧は updated_at の順ではない）。
    // 上限で打ち切った回は、読んだ通知のうち一番新しい updated_at まで進める（古い分の読み残しは記録だけ残す。進めないと同じ所で止まり続ける）
    if (capped) {
      deps.log(`github: 通知が ${MAX_PAGES * PAGE} 件をこえた`);
      deps.alerts.once("github_overflow", `GitHub：通知が ${MAX_PAGES * PAGE} 件をこえ、古い分を読み残した`);
    }
    if (!deferred && !capped) cond = next1;
    if (!deferred) deps.store.setMeta(key, WM_KEY, String(Math.max(wm, capped ? maxT : now)));
    if (firstRead && !deferred) deps.store.setMeta(key, NEWS_FROM_KEY, String(now)); // 初回が読めてから立てる。これより前の更新は知らせない
    if (authDenied) deps.alerts.open("github_auth", `${cfg.label}：一部のスレッドを読めない（SSO・2 要素認証・トークンの権限）。${AUTH_HOWTO}`);
    else deps.alerts.close("github_auth");
  }

  return {
    key, label: cfg.label, intervalMs: cfg.intervalMs, staleMs: Math.max(15 * 60_000, 5 * cfg.intervalMs),
    quietWorkHours: null, clearOnOk: ["auth", "shape"],
    async readRound(signal: AbortSignal): Promise<void> {
      try {
        const wait = blockedUntil - deps.clock.now();
        if (wait > 0) throw new ReadError("throttle", "rate limit の待ち中", { retryAfterSec: Math.ceil(wait / 1000) }); // 言われた時刻まで、読みに行かない
        await read(signal);
        await readSelf(signal);
      } catch (e) {
        if (e instanceof ReadError && e.kind === "throttle") {
          const sec = e.retryAfterSec ?? 60;
          blockedUntil = deps.clock.now() + sec * 1000;
          deps.alerts.open("github_throttle", `${cfg.label}：GitHub の rate limit（${e.status ?? "待ち中"}）。${sec} 秒（${new Date(blockedUntil).toLocaleTimeString("ja-JP", { timeZone: "Asia/Tokyo" })} まで）読むのを止める。時間が来れば自動で再開する。間隔が短すぎるなら intervalSec を見直す`);
        }
        if (e instanceof ReadError && e.kind === "auth") {
          deps.store.setMeta(key, RELOGIN_KEY, "1"); // 入り直したアカウントが違うかもしれない。次は login を取り直す
          deps.status.login_required = true;
          deps.alerts.open("login", `${cfg.label}：gh が使えない（サインイン切れか権限）。${AUTH_HOWTO}`);
        }
        throw e;
      }
      deps.alerts.close("login");
      deps.alerts.close("github_throttle");
      deps.status.login_required = false;
    },
    // 知らせに出すのは、初回の読みの始まり以降の GitHub の行。まだ一度も読んでいなければ何も出さない。
    // 本人が書いたものも出す：ユーザーが直接頼んだこと（/designer など）を秘書が知るため。fromMe で、芯が「○○が送信」ですぐ出す（Teams と同じ）
    newsCondition: () => {
      const from = Number(meta(NEWS_FROM_KEY) ?? NaN);
      return { sql: "m.type LIKE 'GitHub/%' AND m.arrival_ms >= ?", params: [Number.isFinite(from) ? from : Number.MAX_SAFE_INTEGER] as unknown[] };
    },
    fromMe: (it: { sender: string | null }) => same(it.sender, meta(LOGIN_KEY) ?? ""),
    // ユーザー宛て（レビュー依頼・メンション・自分の Issue/PR へのコメント）はすぐ。スレッドのコメント・更新はまとめ
    urgentWhy(it: NewsItem): string | null {
      const label = /^［(.+?)］/.exec(it.text)?.[1];
      return label && !LABEL_QUIET.includes(label) ? `GitHub：${label}` : null;
    },
    placeName: (place: string) => place,
    link(place: string, id: string): string {
      try {
        const r = deps.store.query("SELECT json_extract(raw, '$.htmlUrl') AS u FROM messages WHERE source=? AND place=? AND id=?", [key, place, id])[0] as { u: unknown } | undefined;
        if (typeof r?.u === "string" && r.u.startsWith("https://github.com/")) return r.u;
      } catch {}
      return `https://github.com/${place}`;
    },
    mentionsMe: () => false,
    ref: (place: string, id: string) => `GitHub ${place}・${id}`,
    summary: (st: SourceStatus) => `GitHub ${st.messages} 件`,
    allowWrite: () => false, // ブラウザは使わない
  };
}
export type GithubSource = ReturnType<typeof createGithubSource>;

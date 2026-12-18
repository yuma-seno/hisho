// GitHub を読むための gh CLI の呼び口。読むだけ：`gh api -X GET -i <許した道>` の形だけを通し、ほかは起動する前に投げる。
// gh はユーザーがすでにサインインしている道具（トークンはこちらで取り出さない）。実行は差し替えられる関数（試験は偽物を渡す）。
// 道は先頭の「/」を付けずに渡す（Git Bash では「/user」がファイルのパスに書き換わる）。
// 注意：環境変数 GH_TOKEN・GITHUB_TOKEN があると、gh はサインイン済みのアカウントよりそちらを使う（収集役の環境に入っていないか）。
import { ReadError } from "../api.ts";

export type RunResult = { code: number; stdout: string; stderr: string };
export type Run = (args: string[], signal?: AbortSignal) => Promise<RunResult>;
export const API_ORIGIN = "https://api.github.com";

const NAME = "[A-Za-z0-9_.-]+";
const REPO = `repos/${NAME}/${NAME}`;
// 呼んでよい道。query を持てるのは、通知の一覧・本人のコメントの検索（search/issues）・コメント・レビューの一覧だけ
const LISTS: RegExp[] = [new RegExp(`^${REPO}/issues/\\d+/comments$`), new RegExp(`^${REPO}/pulls/\\d+/comments$`), new RegExp(`^${REPO}/pulls/\\d+/reviews$`)];
const PLAIN: RegExp[] = [/^user$/, new RegExp(`^${REPO}/issues/\\d+$`), new RegExp(`^${REPO}/pulls/\\d+$`)];
const QUERY = /^[A-Za-z0-9_=&:%.+-]*$/;

export function isAllowedPath(p: unknown): p is string {
  if (typeof p !== "string") return false;
  const q = p.indexOf("?");
  const path = q < 0 ? p : p.slice(0, q);
  if (path.split("/").some((s) => s === "" || s === "." || s === "..")) return false;
  const listLike = path === "notifications" || path === "search/issues" || LISTS.some((re) => re.test(path));
  if (q >= 0 && (!listLike || !QUERY.test(p.slice(q + 1)))) return false;
  return listLike || PLAIN.some((re) => re.test(path));
}

// gh に渡す引数は、この形だけ。違えば（書き込み・別の道・余計な引数）起動の前に投げる
// 条件つきの読み（通知の一覧の 1 ページ目だけ）：前の応答の ETag・Last-Modified を返すと、変わっていなければ 304（rate limit に数えられない）。
// 通せるヘッダは、この 2 つの形だけ
export type Conditional = { etag?: string | null; lastModified?: string | null };
const ETAG = /^(W\/)?"[A-Za-z0-9._-]+"$/;
const HTTP_DATE = /^[A-Za-z]{3}, \d{2} [A-Za-z]{3} \d{4} \d{2}:\d{2}:\d{2} GMT$/;
const HEADER_OK = (h: string) => (h.startsWith("If-None-Match: ") && ETAG.test(h.slice(15))) || (h.startsWith("If-Modified-Since: ") && HTTP_DATE.test(h.slice(19)));
// 応答のヘッダの値を、条件に使える形だけにする（形が違うものは捨てる。捨てないと、次の回の assertReadOnly が ReadError でないものを投げる）
export const cleanConditional = (etag: unknown, lastModified: unknown): Conditional => ({
  etag: typeof etag === "string" && ETAG.test(etag) ? etag : null,
  lastModified: typeof lastModified === "string" && HTTP_DATE.test(lastModified) ? lastModified : null,
});
export function readArgs(path: string, cond: Conditional = {}): string[] {
  const hs = [...(cond.etag ? [`If-None-Match: ${cond.etag}`] : []), ...(cond.lastModified ? [`If-Modified-Since: ${cond.lastModified}`] : [])];
  return ["api", "-X", "GET", "-i", path, ...hs.flatMap((h) => ["-H", h])];
}
export function assertReadOnly(args: readonly string[]): void {
  const extra = args.slice(5);
  const headersOk = extra.length === 0 || (args[4] === "notifications" || String(args[4]).startsWith("notifications?")) && extra.length <= 4 && extra.length % 2 === 0 && extra.every((a, i) => (i % 2 === 0 ? a === "-H" : HEADER_OK(a)));
  if (args.length < 5 || args[0] !== "api" || args[1] !== "-X" || args[2] !== "GET" || args[3] !== "-i" || !isAllowedPath(args[4]) || !headersOk)
    throw new Error(`gh は読むだけ（api -X GET と許した道だけ）。通さなかった：${args.join(" ").slice(0, 200)}`);
}

// 本物の起動。出力は UTF-8 で読む。gh が起動できなければ code 127 で返す（ghGet が network にする）
export type SpawnLike = (cmd: string[], opts: Record<string, unknown>) => { stdout: ReadableStream<Uint8Array>; stderr: ReadableStream<Uint8Array>; exited: Promise<number> };
export const NOT_FOUND_CODE = 127;
export function makeRun(spawn: SpawnLike = Bun.spawn as unknown as SpawnLike): Run {
  return async (args, signal) => {
    assertReadOnly(args);
    const dec = async (s: ReadableStream<Uint8Array>) => new TextDecoder("utf-8", { fatal: false }).decode(await new Response(s).arrayBuffer());
    let p: ReturnType<SpawnLike>;
    try {
      p = spawn(["gh", ...args], { stdout: "pipe", stderr: "pipe", stdin: "ignore", windowsHide: true, signal, env: { ...process.env, GH_PROMPT_DISABLED: "1", GH_NO_UPDATE_NOTIFIER: "1", NO_COLOR: "1" } });
    } catch (e) {
      return { code: NOT_FOUND_CODE, stdout: "", stderr: `gh を起動できない：${String((e as Error)?.message ?? e)}` };
    }
    const [stdout, stderr] = await Promise.all([dec(p.stdout), dec(p.stderr)]);
    return { code: await p.exited, stdout, stderr };
  };
}
export const realRun: Run = makeRun();

export type GhResponse = { status: number; headers: Record<string, string>; json: unknown };

function parseHead(stdout: string): { status: number | null; headers: Record<string, string>; body: string } {
  const m = /\r?\n\r?\n/.exec(stdout);
  const head = m ? stdout.slice(0, m.index) : stdout;
  const body = m ? stdout.slice(m.index + m[0].length) : "";
  const lines = head.split(/\r?\n/);
  const st = /^HTTP\/\S+\s+(\d{3})/.exec(lines[0] ?? "");
  const headers: Record<string, string> = {};
  if (st) for (const l of lines.slice(1)) { const i = l.indexOf(":"); if (i > 0) headers[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim(); }
  return { status: st ? Number(st[1]) : null, headers, body };
}

export const AUTH_HOWTO = "ターミナルで gh auth login を実行して入り直す（権限・SSO の不足なら gh auth refresh。組織が 2 要素認証を求めているなら、GitHub のアカウントで有効にする）";
const first = (s: string) => s.trim().split("\n")[0]?.slice(0, 120) ?? "";

// 1 回読む。失敗は ReadError の種類で分ける：
//   auth：gh の終了コード 4・サインインしていない・401・403（SAML・トークンの権限）／throttle：429・本文に rate limit のある 403／network：5xx・起動できない・切断／shape：JSON の形が違う・想定外の 4xx
// cond を付けたとき、304（変わっていない）は json なしで返す（付けないときの 304 は想定外）
export async function ghGet(run: Run, path: string, now: () => number, signal?: AbortSignal, cond?: Conditional): Promise<GhResponse> {
  const args = readArgs(path, cond);
  assertReadOnly(args);
  const r = await run(args, signal);
  if (signal?.aborted) throw signal.reason ?? new Error("打ち切り");
  if (r.code === 4) throw new ReadError("auth", `gh が認証を求めている（${first(r.stderr)}）。${AUTH_HOWTO}`);
  const { status: headStatus, headers, body } = parseHead(r.stdout);
  const status = headStatus ?? (Number(/\(HTTP (\d{3})\)/.exec(r.stderr)?.[1]) || null);
  if (status === null) {
    if (r.code === 0) throw new ReadError("shape", "gh の出力に状態行（HTTP nnn）がない");
    if (/gh auth login|not logged in|no oauth token/i.test(r.stderr)) throw new ReadError("auth", `gh にサインインしていない。${AUTH_HOWTO}`);
    throw new ReadError("network", `gh が失敗した（終了コード ${r.code}）：${first(r.stderr)}`);
  }
  if (status === 304 && (cond?.etag || cond?.lastModified)) return { status, headers, json: null };
  if (status === 401) throw new ReadError("auth", `GitHub が 401。${AUTH_HOWTO}`, { status });
  if (status === 429 || (status === 403 && /rate limit/i.test(body + r.stderr))) {
    const ra = headers["retry-after"] !== undefined ? Number(headers["retry-after"]) : NaN;
    const reset = headers["x-ratelimit-reset"] !== undefined ? Number(headers["x-ratelimit-reset"]) : NaN;
    const sec = Number.isFinite(ra) && ra >= 0 ? Math.ceil(ra) : Number.isFinite(reset) && headers["x-ratelimit-remaining"] === "0" ? Math.max(1, Math.ceil(reset - now() / 1000)) : 60; // reset まで待つのは、残りが 0 のときだけ（二次制限などは 1 分）
    throw new ReadError("throttle", `GitHub の rate limit（${status}）`, { status, retryAfterSec: sec });
  }
  if (status === 403 && /SAML enforcement|not accessible by personal access token|two-factor authentication/i.test(body + r.stderr)) throw new ReadError("auth", `GitHub が 403（SSO・2 要素認証・権限）。${AUTH_HOWTO}`, { status });
  if (status >= 500) throw new ReadError("network", `GitHub が ${status}`, { status });
  if (status >= 300) throw new ReadError("shape", `想定外の応答 ${status}`, { status });
  let json: unknown;
  try { json = JSON.parse(body); } catch { throw new ReadError("shape", "JSON でない応答"); }
  return { status, headers, json };
}

// Link ヘッダの rel="next" から、次のページの番号を返す。next がなければ null。
// next の URL は、いま読んだ道と同じ所でなければ shape（本物は repos/o/r/… を repositories/<数>/… に書き換えて返すことがある）。
// 道そのものは使わず、ページの番号だけを取る（こちらで決めた道に page を足して送る）
export function nextPage(link: string | undefined, path: string): number | null {
  const m = link && /<([^>]+)>\s*;\s*rel="next"/.exec(link);
  if (!m) return null;
  const bad = () => new ReadError("shape", `Link の next が ${path} の続きでない`);
  let u: URL;
  try { u = new URL(m[1]!); } catch { throw bad(); }
  const tail = path.replace(/^repos\/[^/]+\/[^/]+\//, "");
  const viaId = tail !== path && u.pathname.startsWith("/repositories/") && /^\d+$/.test(u.pathname.split("/")[2] ?? "") && u.pathname.split("/").slice(3).join("/") === tail;
  const pg = u.searchParams.get("page");
  if (u.origin !== API_ORIGIN || (u.pathname !== `/${path}` && !viaId) || pg === null || !/^\d{1,4}$/.test(pg) || Number(pg) < 1) throw bad();
  return Number(pg);
}

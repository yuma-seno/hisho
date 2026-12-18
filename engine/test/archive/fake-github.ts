// 偽の gh（GitHub の API）。本物と同じ形（-i の状態行は LF・ヘッダは CRLF・JSON）を返す。通知の一覧は updated_at の順に並べず、足した順のまま。
// コメントの一覧は新しい順（古い順に決め打ちしない）・ページに分け（Link の next は repositories/<数>/… の形）・since は updated_at で絞る（本物と同じ）。
// 道は先頭の「/」なし。呼ばれた引数を控える
import type { Run, RunResult } from "../../lib/archive/adapters/github/gh.ts";
import { MIN, T0 } from "./fake-clock.ts";
import { FakeStore } from "./fake-source.ts";

export { MIN, T0 };

export type FNote = { id: string; reason: string; updated_at: string; unread: boolean; subject: { title: string; url: string | null; latest_comment_url: string | null; type: string }; repository: { full_name: string; html_url: string } };
type FC = { id: number; user: { login: string }; body: string; html_url: string; created_at?: string; updated_at?: string; submitted_at?: string; state?: string; pull_request_review_id?: number };

const iso = (at: number) => new Date(at).toISOString().replace(/\.\d{3}Z$/, "Z");
export const resp = (status: number, body: unknown, headers: Record<string, string> = {}): RunResult => ({
  code: status < 300 ? 0 : 1,
  stdout: `HTTP/2.0 ${status} X\n${Object.entries({ "Content-Type": "application/json", ...headers }).map(([k, v]) => `${k}: ${v}`).join("\r\n")}\r\n\r\n${typeof body === "string" ? body : JSON.stringify(body)}`,
  stderr: status < 300 ? "" : `gh: X (HTTP ${status})\n`,
});

export class FakeGh {
  notes: FNote[] = [];
  issueComments = new Map<string, FC[]>(); // `repo#番号` → コメント
  pullComments = new Map<string, FC[]>();
  reviews = new Map<string, FC[]>();
  details = new Map<string, { id: number; login: string; body: string; created: number; note: FNote }>(); // `repo#番号` → Issue/PR 本体（作った人・本文）
  requested = new Map<string, string[]>(); // `repo#番号` → レビューを求められている人
  me = "me-user";
  pageSize = 2; // 通知の一覧の 1 ページの件数
  listPage = 100; // コメント・レビューの一覧の 1 ページの件数
  calls: string[][] = [];
  override: ((path: string) => RunResult | null) | null = null;
  n = 0; // 通知（スレッド）の番号
  cid = 0; // コメントの通し番号

  // 通知を足す。返すのは通知。スレッドの番号は numOf
  add(at: number, over: Partial<{ reason: string; title: string; type: string; repo: string; subjectApi: string | null; author: string; body: string; created: number }> = {}): FNote {
    const i = ++this.n;
    const repo = over.repo ?? "org/repo";
    const type = over.type ?? "Issue";
    const kind = type === "PullRequest" ? "pulls" : "issues";
    const subject = over.subjectApi === undefined ? `https://api.github.com/repos/${repo}/${kind}/${i}` : over.subjectApi;
    const note: FNote = {
      id: String(27_000_000_000 + i), reason: over.reason ?? "mention", updated_at: iso(at), unread: true,
      subject: { title: over.title ?? `題名${i}`, url: subject, latest_comment_url: null, type },
      repository: { full_name: repo, html_url: `https://github.com/${repo}` },
    };
    this.details.set(`${repo}#${i}`, { id: 9000 + i, login: over.author ?? "alice", body: over.body ?? `本体の本文${i}`, created: over.created ?? at, note });
    this.notes.push(note);
    return note;
  }
  numOf = (note: FNote) => Number(note.id) - 27_000_000_000;
  keyOf = (note: FNote) => `${note.repository.full_name}#${this.numOf(note)}`;
  setUpdated(note: FNote, at: number) { note.updated_at = iso(at); }
  setBody(note: FNote, body: string) { this.details.get(this.keyOf(note))!.body = body; }
  request(note: FNote, login: string) { this.requested.set(this.keyOf(note), [...(this.requested.get(this.keyOf(note)) ?? []), login]); }

  // コメント・レビューを足す。kind：issue（Issue/PR の会話）・pull（PR の行コメント）・review。edited：編集された時刻（updated_at）
  comment(note: FNote, at: number, over: Partial<{ kind: "issue" | "pull" | "review"; login: string; body: string; state: string; edited: number; reviewId: number }> = {}): FC {
    const repo = note.repository.full_name, num = this.numOf(note), kind = over.kind ?? "issue";
    const id = 5000 + ++this.cid;
    const path = note.subject.type === "PullRequest" ? "pull" : "issues";
    const c: FC = { id, user: { login: over.login ?? "bob" }, body: over.body ?? `コメント${id}`, html_url: `https://github.com/${repo}/${path}/${num}#${kind === "review" ? "pullrequestreview" : "issuecomment"}-${id}` };
    if (kind === "review") { c.submitted_at = iso(at); c.state = over.state ?? "COMMENTED"; } else { c.created_at = iso(at); c.updated_at = iso(over.edited ?? at); if (over.reviewId !== undefined) c.pull_request_review_id = over.reviewId; }
    const map = kind === "issue" ? this.issueComments : kind === "pull" ? this.pullComments : this.reviews;
    const k = `${repo}#${num}`;
    map.set(k, [...(map.get(k) ?? []), c]);
    return c;
  }

  run: Run = async (args) => {
    this.calls.push(args);
    const path = args[4]!;
    const o = this.override?.(path);
    if (o) return o;
    const u = new URL(path, "https://api.github.com/"); // 「/」なしの道を、本物と同じ置き場に解く
    const p = u.pathname.replace(/^\//, "");
    if (p === "user") return resp(200, { login: this.me, id: 1 });
    if (p === "search/issues") { // commenter:<login> updated:>=<時刻>。本物と同じく Issue・PR の updated_at の新しい順
      const q = u.searchParams.get("q") ?? "";
      const login = /commenter:(\S+)/.exec(q)?.[1]?.toLowerCase() ?? "", from = Date.parse(/updated:>=(\S+)/.exec(q)?.[1] ?? "");
      const items = [...this.issueComments].filter(([, cs]) => cs.some((c) => c.user.login.toLowerCase() === login)).map(([k]) => {
        const [repo, num] = k.split("#") as [string, string], note = this.details.get(k)!.note;
        return { number: Number(num), title: note.subject.title, updated_at: note.updated_at, repository_url: `https://api.github.com/repos/${repo}`, ...(note.subject.type === "PullRequest" ? { pull_request: {} } : {}) };
      }).filter((x) => !(Date.parse(x.updated_at) < from)).sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at));
      return resp(200, { total_count: items.length, items });
    }
    if (p === "notifications") {
      const since = u.searchParams.get("since");
      const all = this.notes.filter((x) => !since || !x.updated_at || Date.parse(x.updated_at) >= Date.parse(since)); // 並べ替えない
      const page = Number(u.searchParams.get("page") ?? 1);
      const slice = all.slice((page - 1) * this.pageSize, page * this.pageSize);
      const next = new URL(u);
      next.searchParams.set("page", String(page + 1));
      const more = page * this.pageSize < all.length;
      const etag = `"${Bun.hash(JSON.stringify(all)).toString(16)}"`; // 中身が同じなら同じ ETag。本物は updated_at の新しい順なので、どこが変わっても 1 ページ目が変わる（偽物は並べ替えないので、全体で作る）
      if (args.some((a, i) => args[i - 1] === "-H" && a === `If-None-Match: ${etag}`)) return resp(304, "", { ETag: etag });
      return resp(200, slice, { ETag: etag, "Last-Modified": "Fri, 20 Nov 2026 08:02:46 GMT", "X-Poll-Interval": "60", ...(more ? { Link: `<${next.toString()}>; rel="next", <${next.toString()}>; rel="last"` } : {}) });
    }
    const m = /^repos\/([^/]+\/[^/]+)\/(issues|pulls)\/(\d+)(?:\/(comments|reviews))?$/.exec(p);
    if (m) {
      const key = `${m[1]}#${m[3]}`;
      if (!m[4]) {
        const d = this.details.get(key);
        if (!d) return resp(404, { message: "Not Found" });
        const html_url = `https://github.com/${m[1]}/${m[2] === "pulls" ? "pull" : "issues"}/${m[3]}`;
        if (m[2] === "pulls") return resp(200, { user: { login: d.login }, body: d.body, html_url, requested_reviewers: (this.requested.get(key) ?? []).map((login) => ({ login })) });
        return resp(200, { id: d.id, user: { login: d.login }, body: d.body, html_url, created_at: iso(d.created), updated_at: d.note.updated_at });
      }
      const since = u.searchParams.get("since");
      const list = m[4] === "reviews" ? this.reviews : m[2] === "pulls" ? this.pullComments : this.issueComments;
      const all = (list.get(key) ?? []).filter((c) => m[4] === "reviews" || !since || Date.parse(c.updated_at!) >= Date.parse(since)).reverse(); // 新しい順
      const page = Number(u.searchParams.get("page") ?? 1), size = Math.min(Number(u.searchParams.get("per_page") ?? 30), this.listPage);
      const next = new URL(u);
      next.searchParams.set("page", String(page + 1));
      const link = `<https://api.github.com/repositories/${7000 + Number(m[3])}/${m[2]}/${m[3]}/${m[4]}${next.search}>; rel="next"`; // 本物は repos/o/r/ を repositories/<数>/ にして返す
      return resp(200, all.slice((page - 1) * size, page * size), page * size < all.length ? { Link: link } : {});
    }
    return resp(404, { message: "Not Found" });
  };
  get listCalls() { return this.calls.filter((a) => a[4]!.startsWith("notifications")); }
  get searchCalls() { return this.calls.filter((a) => a[4]!.startsWith("search/")); }
  get commentCalls() { return this.calls.filter((a) => /\/(comments|reviews)(\?|$)/.test(a[4]!)); }
}

// FakeStore に、読み取りの道具（has・query）を足したもの
export class GhStore extends FakeStore {
  has(source: string, place: string, id: string) { return this.rows.has(`${source}|${place}|${id}`); }
  query(_sql: string, params: unknown[] = []): unknown[] {
    const r = this.rows.get(`${params[0]}|${params[1]}|${params[2]}`);
    return r ? [{ u: (r.raw as any).htmlUrl }] : [];
  }
}

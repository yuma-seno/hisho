// GitHub の Issue・PR を見張り、変化があったら 1 行ずつ出して終わる。
// 使い方: gh-watch <owner/repo> <番号> [<owner/repo> <番号> ...] [--by <login>|me] [--every <分>]
//   複数を 1 本で見張れる（Issue と PR が混ざってよい）。変化が出たら、その回に変化したものを全部出して終わる。
//   --every（既定 2 分）は、本数/3 分（切り上げ）より短くしない（GitHub の呼び出し回数の上限に近づかないため）。
//   --by を付けると、その人のコメント・レビューだけを変化として扱う（状態の変化は常に拾う）。me は gh にログインしている人。
// 拾うもの: 新しいコメント・レビュー・レビューコメント、状態（開閉・マージ）、題名・本文の書き換え。
// Windows でも動くよう、gh の出力は UTF-8 で読む。
// 作り：snapshot（今の状態を読む）・diff（基準との差を行にする）・watch（待ちながら繰り返す）は、gh と待ちを引数で受ける関数（試験では偽物を渡す）。main が引数を読んで本物をつなぐ。

// gh api の呼び出し（path を渡すと JSON を返す。ページは全部つないで 1 つの配列にする）
export type Gh = (path: string) => Promise<any>;
export type Item = { key: string; line: string; user: string };
export type Snapshot = { items: Item[]; state: string; kind: "PR" | "Issue" };
export type Target = { repo: string; num: string };

// コマンドに path を付けて呼び、JSON を返す。ms を過ぎても戻らなければ止めて投げる（1 つの gh が戻らなくて、全部の見張りが止まらないように）
export const ghCmd = (cmd: string[], ms = 120_000): Gh => async (path) => {
  const p = Bun.spawn([...cmd, path], { stdout: "pipe", stderr: "pipe" });
  let timer: ReturnType<typeof setTimeout> | undefined;
  // 止めたあとも出力の読みが終わらないことがあるので、読みを待たずに投げる
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      p.kill();
      reject(new Error(`${ms / 1000} 秒で戻らない`));
    }, ms);
  });
  const run = async () => {
    const out = await new Response(p.stdout).text();
    if ((await p.exited) !== 0) throw new Error(await new Response(p.stderr).text());
    const pages = JSON.parse(out);
    return Array.isArray(pages[0]) ? pages.flat() : pages[0];
  };
  try {
    return await Promise.race([run(), timeout]);
  } finally {
    clearTimeout(timer);
  }
};
export const realGh = ghCmd(["gh", "api", "--paginate", "--slurp"]);

export const oneLine = (s?: string) => (s ?? "").replace(/\s+/g, " ").slice(0, 150);

// 今の状態（状態の文字＝開閉・マージ｜題名｜本文の長さ、と、コメント・レビュー・行コメントの一覧、PR か Issue か）
export async function snapshot(gh: Gh, repo: string, num: string): Promise<Snapshot> {
  const issue = (await gh(`repos/${repo}/issues/${num}`)) as any;
  const isPr = !!issue.pull_request;
  let state = `${issue.state}`;
  if (isPr) {
    const pr = (await gh(`repos/${repo}/pulls/${num}`)) as any;
    state = pr.merged ? "merged" : pr.state;
  }
  state += `｜${issue.title}｜${(issue.body ?? "").length}`;
  const items: Item[] = [];
  for (const c of await gh(`repos/${repo}/issues/${num}/comments`))
    items.push({ key: `c${c.id}:${c.updated_at}`, user: c.user.login, line: `コメント｜${c.user.login}｜${c.html_url}｜${oneLine(c.body)}` });
  if (isPr) {
    for (const r of await gh(`repos/${repo}/pulls/${num}/reviews`))
      items.push({ key: `r${r.id}:${r.state}`, user: r.user.login, line: `レビュー（${r.state}）｜${r.user.login}｜${r.html_url}｜${oneLine(r.body)}` });
    for (const c of await gh(`repos/${repo}/pulls/${num}/comments`))
      items.push({ key: `p${c.id}:${c.updated_at}`, user: c.user.login, line: `行コメント｜${c.user.login}｜${c.html_url}｜${oneLine(c.body)}` });
  }
  return { items, state, kind: isPr ? "PR" : "Issue" };
}

// 基準（first）と今（now）の差を、出す行にする。状態は first と違えば出す。コメントなどは seen に無いものだけ（by があればその人のものだけ）
export function diff(first: Snapshot, now: Snapshot, seen: Set<string>, by?: string): string[] {
  const out: string[] = [];
  if (now.state !== first.state) out.push(`状態｜${first.state} → ${now.state}`);
  for (const i of now.items) if (!seen.has(i.key) && (!by || i.user === by)) out.push(i.line);
  return out;
}

export type WatchDeps = { gh: Gh; sleep: (ms: number) => Promise<void>; log: (line: string) => void; err: (line: string) => void };

export const label = (t: Target) => `${t.repo}#${t.num}`;
// 間隔（分）：--every（無ければ 2 分）を、本数による下限より短くしない。
// PR は 1 回の読みで gh を 5 回呼ぶ。1 分に 3 本までなら毎時 900 回ほどで、上限（毎時 5000 回。同じログインのほかの gh と共有）の 2 割に収まる
export const everyFor = (count: number, every?: number) => Math.max(every ?? 2, Math.ceil(count / 3));

// 見張りを始め、変化が出たら、その回に変化したものを全部（対象ごとの見出しと行で）出して戻る。
// 読めなかったときは、どれかを標準エラーに出して次の回に回す（始めの読みで 1 つでも読めなければ、どれかを付けて投げる）
export async function watch(targets: Target[], by: string | undefined, every: number, d: WatchDeps): Promise<void> {
  const states = [];
  for (const t of targets) {
    try {
      const first = await snapshot(d.gh, t.repo, t.num);
      states.push({ t, first, seen: new Set(first.items.map((i) => i.key)) });
    } catch (e) {
      throw new Error(`${label(t)} が読めない：${e instanceof Error ? e.message : String(e)}`);
    }
  }
  d.log(`見張り開始：${states.map((s) => `${label(s.t)}（${s.first.kind}）`).join("、")}（${by ? `${by} の書き込みと` : "書き込みと"}状態の変化。${every} 分ごと）`);
  for (;;) {
    await d.sleep(every * 60_000);
    const out: string[] = [];
    const failed: string[] = [];
    for (const s of states) {
      let now: Snapshot;
      try {
        now = await snapshot(d.gh, s.t.repo, s.t.num);
      } catch (e) {
        d.err(`読めなかった（次で再試行）：${label(s.t)}：${oneLine(String(e))}`);
        failed.push(label(s.t));
        continue;
      }
      const lines = diff(s.first, now, s.seen, by);
      if (lines.length) out.push(`${label(s.t)}（${now.kind}）に変化：`, ...lines);
    }
    if (out.length) {
      for (const l of out) d.log(l);
      for (const f of failed) d.log(`${f}：読めなかった（変化は未確認）`);
      return;
    }
  }
}

const USAGE = "使い方: gh-watch <owner/repo> <番号> [<owner/repo> <番号> ...] [--by <login>|me] [--every <分>]";

// 引数を、見張る対象・--by・--every にする。誤りなら null（使い方を出して何も見張らない）
export function parseArgs(args: string[]): { targets: Target[]; by?: string; every?: number } | null {
  const pos: string[] = [];
  let by: string | undefined;
  let every: number | undefined;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--by" || a === "--every") {
      const v = args[++i];
      if (v === undefined || v === "" || v.startsWith("--")) return null;
      if (a === "--by") by = v;
      else {
        every = Number(v);
        if (!(every > 0)) return null;
      }
    } else if (a.startsWith("--")) return null;
    else pos.push(a);
  }
  if (pos.length === 0 || pos.length % 2 !== 0) return null;
  const targets: Target[] = [];
  for (let i = 0; i < pos.length; i += 2) {
    const [repo, num] = [pos[i], pos[i + 1]];
    if (!/^[^/\s]+\/[^/\s]+$/.test(repo) || !/^[1-9]\d*$/.test(num)) return null;
    targets.push({ repo, num });
  }
  return { targets, by, every };
}

// d は試験で gh・待ち・出力を差し替えるため（既定は本物）
export async function main(args: string[], d: Partial<WatchDeps> = {}): Promise<number> {
  const p = parseArgs(args);
  if (!p) {
    console.error(USAGE);
    return 2;
  }
  let by = p.by;
  // --by me は、gh にログインしている人（ふつうはユーザー本人）
  const gh = d.gh ?? realGh;
  if (by === "me") by = ((await gh("user")) as any).login;
  await watch(p.targets, by, everyFor(p.targets.length, p.every), { gh, sleep: d.sleep ?? ((ms) => Bun.sleep(ms)), log: d.log ?? ((s) => console.log(s)), err: d.err ?? ((s) => console.error(s)) });
  return 0;
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));

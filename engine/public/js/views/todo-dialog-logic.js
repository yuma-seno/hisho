// TODO の詳細の、元のメッセージと外のリンクの取り出し。DOM を持たない（試験が直接呼べるように）。todo-dialog.js が使う。

const URL_RE = /https?:\/\/[!-~]+/g; // URL は ASCII の続きだけ（日本語の句読点・括弧で止まる）
const TAIL = /[)\]>"'`,.;:!?*|]+$/; // 文の区切り・閉じ括弧・太字や表の記号は、リンクに含めない
const MAX_LINKS = 4;

// 文の中の URL（出てきた順）。Markdown の `[文字](URL)` は、文字が URL のときも 1 本にする
const urlsIn = (text) => [...String(text ?? "").matchAll(URL_RE)].map((m) => m[0].split("](")[0].replace(TAIL, "")).filter((u) => u.length > 8);

// GitHub の Issue・PR：重なりを見る key（`owner/repo#番号`・小文字。#issuecomment-… などのアンカーは無視）と、札の名前（「リポジトリ #番号」）。ほかは null
export function githubRef(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const gh = /^\/([^/]+)\/([^/]+)\/(?:pull|issues)\/(\d+)/.exec(u.pathname);
  return u.hostname === "github.com" && gh ? { key: `${gh[1]}/${gh[2]}#${gh[3]}`.toLowerCase(), label: `${gh[2]} #${gh[3]}` } : null;
}

// 元の箱の札の名前：GitHub の Issue・PR は「リポジトリ #番号」、Teams は「Teams」、そのほかはホスト名だけ（パスは出さない）
export function sourceLabel(url) {
  const g = githubRef(url);
  if (g) return g.label;
  try {
    const host = new URL(url).hostname;
    return host === "teams.microsoft.com" || host.endsWith(".teams.microsoft.com") ? "Teams" : host;
  } catch {
    return url;
  }
}

// 元の言葉（quote）と元の場所（link）。chat：m の ID（m12・#/chat/m12）／url：最初の URL（label は札の名前）／path：ファイルのパス／other：それ以外（k の ID など）。
// links：本文の GitHub の Issue・PR（元の箱と同じもの・アンカー違いは重ねない。MAX_LINKS 件まで）。Teams などほかの URL は、本文の中のリンクで読める
export function sourceOf(t) {
  const link = String(t?.link ?? "").trim();
  const chat = /^(?:#\/chat\/)?(m\d+)$/.exec(link)?.[1] ?? null;
  const url = chat ? null : (urlsIn(link)[0] ?? null);
  const path = !chat && !url && /^[^\s]+\.[A-Za-z0-9]{1,8}$/.test(link) && link.includes("/") ? link : null;
  const other = !chat && !url && !path && link ? link : null;
  const seen = new Set([githubRef(url)?.key]);
  const links = [];
  for (const u of urlsIn(t?.body)) {
    const g = githubRef(u);
    if (g && !seen.has(g.key)) (seen.add(g.key), links.push({ url: u, label: g.label }));
  }
  return { quote: String(t?.quote ?? "").trim(), chat, url, path, other, label: url ? sourceLabel(url) : null, links: links.slice(0, MAX_LINKS) };
}

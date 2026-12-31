// 画面でファイルを開くときの、パスの解き方と断り（PC のどこでも開ける。断るのは秘密の置き場所・UNC・デバイスのパスなど）
// 純粋な関数だけ（ROOT・realpath・stat・readFile・moved は引数で受ける。web.ts にも hub にも依存しない）。試験は test/fileview.test.ts が直接呼ぶ
import { isAbsolute, relative, resolve } from "node:path";

export type Why = "bad-path" | "secret" | "not-found" | "not-file" | "too-big" | "binary" | "unread"; // unread：あって stat もできたが、読めなかった（OneDrive などクラウドの未ダウンロードの可能性）
export type Fail = { err: string; why: Why };
export type Located = { abs: string; rel: string };
export type Deps = {
  root: string;
  realpath: (p: string) => Promise<string>; // ネイティブの実体のパス（fs/promises の realpath）
  stat: (p: string) => Promise<{ isFile(): boolean; size: number; mtimeMs: number }>;
  readFile: (p: string) => Promise<Uint8Array>;
  moved?: (f: Located) => Located; // しまったエージェントへの読み替え（ワークスペースの中のときだけ呼ぶ）
};

export const MAX_TEXT = 2 * 1024 * 1024;
export const MAX_IMAGE = 10 * 1024 * 1024;
export const SECRET_MSG = "秘密のファイルなので、画面では開けない";
export const BAD_MSG = "このパスは画面では開けない";
export const NET_MSG = "ネットワーク上のファイルは画面では開けない";
const fail = (why: Why, err: string): Fail => ({ why, err });

// ---------------- 秘密の置き場所 ----------------

// パスの段（小文字・`/` 区切り。Windows が捨てる末尾の . と空白も落とす）
const segsOf = (p: string) =>
  p
    .replace(/\\/g, "/")
    .toLowerCase()
    .split("/")
    .map((s) => s.replace(/[. ]+$/, ""))
    .filter(Boolean);

// 段の並び（どこかに続けて現れれば断る。部分文字列では比べない）
const SEQS = [
  ".ssh", ".gnupg", "appdata/roaming/gnupg", ".aws", ".azure", ".azd", ".kube", ".docker/config.json", ".fx", ".terraform.d", "appdata/roaming/gcloud",
  ".codex/auth.json", ".codex/sessions", ".gemini", "github-copilot", "filezilla", ".cargo/credentials", ".cargo/credentials.toml", "nuget/nuget.config", ".m2/settings.xml", ".config/git/credentials",
  "github cli", "devtunnels", "microsoft/credentials", "microsoft/protect", "microsoft/vault", "microsoft/usersecrets",
  "tokenbroker", "oneauth", "identitycache", ".identityservice", "user data", "mozilla/firefox/profiles", "dbeaverdata", "storageexplorer",
  "appdata/roaming/mysql", "windows/powershell/psreadline", "appdata/local/chat-archive", "appdata/local/hisho/chat-archive",
  ".claude/ide", ".claude/session-env", ".claude/shell-snapshots", ".claude/file-history", "data/push.json",
].map((s) => s.split("/"));
// 段の頭の一致（直前の段, 次の段の頭）。Windows のストアアプリの置き場所（Packages\<アプリ名>_<ID>）のうち、サインインの控えを持つもの。
// どのチャットを使うかに関わらず、この PC に入っているものを断る（添付ファイルの置き場所ではない）
const HEADS: [string, string][] = [["packages", "microsoft.aad.brokerplugin_"], ["packages", "msteams_"]];
const NAMES = new Set(["cookies", "login data", "login data for account", "web data", "local state", ".vault-token", "rclone.conf", ".credentials.json", ".git-credentials", ".netrc", "_netrc", ".npmrc", ".yarnrc.yml", ".pypirc", ".pgpass", ".envrc", ".env", "local.settings.json", ".mcp.json", "mcp.json"]);
// cookies・login data・web data・local state：Chromium 系のブラウザのプロファイル（置き場所を変えたものも）のログインの控え
const NAME_STARTS = [".claude.json", ".env.", "id_rsa", "id_dsa", "id_ecdsa", "id_ed25519", "terraform.tfstate"];
const NAME_HAS = ["token.cache"];
const ENV_SAMPLE = /^\.env\.(example|sample|template)$/; // 見本は鍵が入らないので通す
const BACKUP_EXTS = new Set(["bak", "old", "orig", "backup", "tmp", "copy"]); // x.pem.old のように、写しの印の 1 つ前が鍵の拡張子なら断る
const EXTS = new Set(["pem", "key", "pfx", "p12", "p8", "ppk", "jks", "keystore", "kdbx", "ovpn", "tfvars"]);

// 打った文の履歴を家に残す実行体（Claude Code・Codex の history.jsonl。Antigravity の家 .gemini は丸ごと断る）
// 断らないもの：.codex/config.toml（鍵は隣の auth.json にあり、そちらは断る）と、hisho がエージェントの家に置く会話の写し
// （agents/secretary/codex/… は .claude/projects と同じく画面で開ける。実行体の家の写しは断る）
const HISTORY_HOMES = new Set([".claude", ".codex"]);

export function isSecretPath(p: string): boolean {
  const segs = segsOf(p);
  for (const seq of SEQS) for (let i = 0; i + seq.length <= segs.length; i++) if (seq.every((s, k) => segs[i + k] === s)) return true;
  for (let i = 0; i + 1 < segs.length; i++) for (const [a, b] of HEADS) if (segs[i] === a && segs[i + 1].startsWith(b)) return true;
  const name = segs.at(-1) ?? "";
  if (NAMES.has(name) || (NAME_STARTS.some((s) => name.startsWith(s)) && !ENV_SAMPLE.test(name)) || NAME_HAS.some((s) => name.includes(s))) return true;
  if ((name.startsWith(".") && name.includes("_history")) || name === "consolehost_history.txt") return true; // .python_history・PowerShell の履歴。notes_history.md などは通す
  if (name.endsWith(".env") || (name.startsWith("client_secret") && name.includes(".json"))) return true;
  if (name === "history.jsonl" && HISTORY_HOMES.has(segs.at(-2) ?? "")) return true;
  const parts = name.split(".");
  const last = parts.at(-1)!;
  return (parts.length >= 2 && EXTS.has(last)) || (parts.length >= 3 && BACKUP_EXTS.has(last) && EXTS.has(parts.at(-2)!)); // x.pem・x.pem.old は断る。notes.key.md は通す
}

// Windows 以外の仮想の場所（段の並びの根の /proc・/sys・/dev。環境変数や鍵が読める・読むと止まる）。Windows の C:/dev/x は当たらない
export function isSystemPath(p: string): boolean {
  return ["proc", "sys", "dev"].includes(segsOf(p)[0] ?? "");
}

// ---------------- パスの解き方（fs に触らない） ----------------

const UNC = /^[\\/]{2}/; // \\h\s・//h/s・/\h\s・\\?\C:\・\\.\pipe\x（デバイス）。ほかの PC へ SMB で取りにいくのを防ぐ
const DEVICE = /^[\\/]{2}[?.][\\/]/;
const netFail = (p: string) => (DEVICE.test(p) ? fail("bad-path", BAD_MSG) : fail("bad-path", NET_MSG)); // UNC・割り当てたネットワークドライブは「ネットワーク上」、デバイスのパスは今までの断り

// 生のパスを整える（前後の引用符・file:///・{root}。%XX は戻さない。引用符を外したあとの前後の空白も削る）
const clean = (raw: string, root: string) => raw.trim().replace(/^["'`]+|["'`]+$/g, "").trim().replace(/^file:\/+/i, "").replaceAll("{root}", root);

const isInsideRel = (rel: string) => rel === "" || (!isAbsolute(rel) && rel.split(/[\\/]/)[0] !== ".."); // startsWith("..") にしない（..foo という名前がある）

// 断るか、絶対パスにする。rel：ワークスペースの中なら相対（/ 区切り）、外なら絶対パスを / 区切りにしたもの
export function locate(raw: string, root: string): (Located & { inside: boolean }) | Fail {
  if (raw.includes("\0")) return fail("bad-path", BAD_MSG); // fs の呼び出しが NUL で例外を投げたり、その手前で切れたりするのを避ける
  const p = clean(raw, root);
  if (!p) return fail("bad-path", BAD_MSG);
  if (UNC.test(p)) return netFail(p);
  if (/^[A-Za-z]:(?![\\/])/.test(p) || p.replace(/^[A-Za-z]:/, "").includes(":")) return fail("bad-path", BAD_MSG); // ドライブからの相対（C:foo）／ADS（x.pem::$DATA）
  const abs = /^[A-Za-z]:[\\/]/.test(p) || isAbsolute(p) ? resolve(p) : resolve(root, p);
  if (UNC.test(abs)) return netFail(abs);
  if (isSystemPath(abs)) return fail("bad-path", BAD_MSG);
  const rel = relative(root, abs);
  const inside = isInsideRel(rel);
  return { abs, rel: (inside ? rel : abs).replace(/\\/g, "/"), inside };
}

// 開く実体のパスまで決める（realpath が失敗したら読まない。実体が UNC・秘密なら断る）
export async function resolveReal(raw: string, d: Deps): Promise<(Located & { inside: boolean }) | Fail> {
  const at = locate(raw, d.root);
  if ("err" in at) return at;
  const f = at.inside && d.moved ? { ...d.moved({ abs: at.abs, rel: at.rel }), inside: true } : at;
  if (isSecretPath(f.abs)) return fail("secret", SECRET_MSG);
  let real: string;
  try {
    real = await d.realpath(f.abs);
  } catch {
    return fail("not-found", `見つからない: ${f.rel}`);
  }
  if (UNC.test(real)) return netFail(real); // 割り当てたネットワークドライブも、実体が UNC なので断る
  if (isSystemPath(real)) return fail("bad-path", BAD_MSG);
  if (isSecretPath(real)) return fail("secret", SECRET_MSG);
  return { abs: real, rel: f.inside ? f.rel : real.replace(/\\/g, "/"), inside: f.inside };
}

// ---------------- 読む ----------------

// 文字のファイル（2MB まで・NUL を含まない）。abs は実体の絶対パス（画面の「パスをコピー」が使う）
export async function viewFile(raw: string, d: Deps): Promise<{ abs: string; rel: string; text: string } | Fail> {
  const r = await resolveReal(raw, d);
  if ("err" in r) return r;
  const unread = () => fail("unread", `読めなかった: ${r.rel}（OneDrive などクラウドの未ダウンロードのファイルかもしれない。しばらくしてから、もう一度開く）`);
  let st: { isFile(): boolean; size: number; mtimeMs: number };
  try {
    st = await d.stat(r.abs);
  } catch (e) {
    // 無い（ENOENT）と、あって読めない（未ダウンロードなど）を分ける。realpath は通っているので、ふつうは無いほうにはならない
    return (e as NodeJS.ErrnoException)?.code === "ENOENT" ? fail("not-found", `見つからない: ${r.rel}`) : unread();
  }
  try {
    if (!st.isFile()) return fail("not-file", "ファイルではない（フォルダかもしれない）");
    if (st.size > MAX_TEXT) return fail("too-big", `大きすぎて画面では開けない（${Math.round(st.size / 1024)} KB）`);
    const buf = await d.readFile(r.abs); // ここで失敗するのは、あって stat もできるが読めないとき（未ダウンロードなど）
    if (buf.length > MAX_TEXT) return fail("too-big", `大きすぎて画面では開けない（${Math.round(buf.length / 1024)} KB）`);
    if (buf.includes(0)) return fail("binary", "文字のファイルではないので、画面では開けない");
    return { abs: r.abs, rel: r.rel, text: new TextDecoder().decode(buf) };
  } catch {
    return unread();
  }
}

// 画像（png・jpg・webp・gif。10MB まで）。その場所と種類と版（更新時刻と大きさ。上書きされたら変わる）と、実体がワークスペースの中か（ジャンクションで外を指す中のパスは外）。開けなければ null
export async function viewImage(raw: string, d: Deps): Promise<{ abs: string; type: string; etag: string; inside: boolean } | null> {
  const ext = raw.trim().match(/\.(png|jpe?g|webp|gif)["'`]*$/i)?.[1]?.toLowerCase();
  if (!ext) return null;
  const r = await resolveReal(raw, d);
  if ("err" in r) return null;
  try {
    const st = await d.stat(r.abs);
    if (!st.isFile() || st.size > MAX_IMAGE) return null;
    const realRoot = await d.realpath(d.root).catch(() => d.root); // ワークスペース自体がジャンクションのとき、実体の根と比べる
    return { abs: r.abs, type: ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`, etag: `"${Math.floor(st.mtimeMs)}-${st.size}"`, inside: isInsideRel(relative(realRoot, r.abs)) };
  } catch {
    return null;
  }
}

// .html・.css・フォントも、/api/view で隣のファイルとして返す（HTML をそのまま iframe で描くため）。画像は viewImage。上限 10MB。開けなければ null
const ASSET_TYPES: Record<string, string> = { html: "text/html; charset=utf-8", htm: "text/html; charset=utf-8", css: "text/css; charset=utf-8", woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", otf: "font/otf" };
export async function viewAsset(raw: string, d: Deps): Promise<{ abs: string; type: string; etag: string; inside: boolean; doc: boolean } | null> {
  const ext = raw.trim().match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase() ?? "";
  if (!(ext in ASSET_TYPES)) {
    const img = await viewImage(raw, d);
    return img && { ...img, doc: false };
  }
  const r = await resolveReal(raw, d);
  if ("err" in r) return null;
  try {
    const st = await d.stat(r.abs);
    if (!st.isFile() || st.size > MAX_IMAGE) return null;
    const realRoot = await d.realpath(d.root).catch(() => d.root);
    return { abs: r.abs, type: ASSET_TYPES[ext], etag: `"${Math.floor(st.mtimeMs)}-${st.size}"`, inside: isInsideRel(relative(realRoot, r.abs)), doc: ext === "html" || ext === "htm" || ext === "css" };
  } catch {
    return null;
  }
}

// 画像の返事のヘッダー。中の画像は端末に控えてよい（同じ URL で読み直すときは版を確かめる）。外の画像は控えさせない。
// X-Abs は実体の絶対パス（画面は img 要素で読むので、ヘッダーで渡す。「パスをコピー」と「アプリで開く」が使う）
export function imageHeaders(img: { abs: string; type: string; etag: string; inside: boolean }, base: Record<string, string>): Record<string, string> {
  return { "Content-Type": img.type, ...base, "Cache-Control": img.inside ? "private, no-cache" : "no-store", ETag: img.etag, "X-Abs": encodeURIComponent(img.abs) };
}

// ファイルのパスの扱い（画面の部品に依存しない純粋な関数。試験は test/fileview.test.ts が直接呼ぶ）

// フォルダ base から見た相対パス p を畳む（「.」「..」を消す。「\」は先に「/」にそろえる）。
// base がワークスペースの外（サーバーが返す、外のファイルの rel。`C:/…`、Windows 以外は `/…`）なら、その根（`C:` か `/`）を根にして、それより上の「..」は捨てる。
// ワークスペースの中なら、外へ出る分はそのまま残す（サーバーが ROOT から解く）。先頭が「/」の p は、base を使わず、ワークスペースからの相対
export function joinPath(base, p) {
  const b = base.replace(/\\/g, "/");
  const q = p.replace(/\\/g, "/");
  const fromBase = !q.startsWith("/");
  const segs = `${fromBase ? b : ""}/${q}`.split("/");
  const drive = fromBase && /^[A-Za-z]:$/.test(segs[0]) ? segs[0] : "";
  const slashRoot = fromBase && !drive && b.startsWith("/"); // Windows 以外の外の rel（`/home/u/…`）。その「/」を根として残す
  const out = drive ? [drive] : [];
  const fixed = drive ? 1 : 0;
  for (const s of drive ? segs.slice(1) : segs) {
    if (!s || s === ".") continue;
    if (s !== "..") out.push(s);
    else if (out.length > fixed && out[out.length - 1] !== "..") out.pop();
    else if (!drive && !slashRoot) out.push(s);
  }
  if (drive) return out.length === 1 ? `${drive}/` : out.join("/");
  return slashRoot ? `/${out.join("/")}` : out.join("/");
}

// 「パスをコピー」に入れる形：`C:/…` は Windows の `\` 区切りに戻す
export const copyForm = (p) => (/^[A-Za-z]:\//.test(p) ? p.replace(/\//g, "\\") : p);

// リンク・画像の行き先を、サーバーに頼むファイルのパスにする（ファイルでないもの：空・「#」だけ・「mailto:」などは null）
export function localPath(raw, base) {
  let p = raw.replace(/[?#].*$/, ""); // 「?」「#」から後はファイル名ではない
  if (!p || (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(p) && !/^[A-Za-z]:[\\/]/.test(p))) return null;
  try {
    p = decodeURIComponent(p);
  } catch {}
  return /^[A-Za-z]:[\\/]/.test(p) ? p : joinPath(base, p);
}

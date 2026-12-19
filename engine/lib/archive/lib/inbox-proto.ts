// 新着の子（bin/notify.ts --wait）とサーバー（app/inbox.ts）のあいだの約束：位置の形・引数・出力の形。
// 位置（Pos）はサーバーが data/inbox.json に持つ。子は引数で受け取り、知らせを 1 通出して終わるときに、次の位置を出力に添える（子は控えを書かない）
export type Pos = {
  rowid: number; // ここまで届けた messages の rowid
  marker: string; // DB の印（meta の db_marker）。違えば DB が作り直されている
  edit?: number; // ここまで知らせた編集の順番（messages の edit_seq）。無い古い位置は、子が今の最大から始める
  events: number; // events.jsonl のここまでの行の数（異常の記録の読み位置）
  downSince: number; // 収集役の止まりを見つけた時刻（見張りの状態。0 は止まっていない）
  collectorDown: boolean; // 収集役の異常を書き済みか
};
export type ChildOut = { text: string; next: Pos };
export type ChildIn = { after?: number; edit?: number; marker?: string; events?: number; downSince?: number; down?: boolean };

const num = (v: unknown, min = 0): v is number => typeof v === "number" && Number.isFinite(v) && v >= min;
export function parsePos(v: unknown): Pos | null {
  const p = v as Partial<Pos> | null;
  if (!p || typeof p !== "object") return null;
  if (!Number.isInteger(p.rowid) || !num(p.rowid) || typeof p.marker !== "string" || !Number.isInteger(p.events) || !num(p.events) || !num(p.downSince) || typeof p.collectorDown !== "boolean") return null;
  return { rowid: p.rowid, ...(num(p.edit) && Number.isInteger(p.edit) ? { edit: p.edit } : {}), marker: p.marker, events: p.events, downSince: p.downSince, collectorDown: p.collectorDown };
}

// 子へ渡す引数（位置がなければ付けない。子が最初の位置を作る）
export const posArgs = (p: Pos | null): string[] =>
  p ? ["--after", String(p.rowid), ...(p.edit === undefined ? [] : ["--edit", String(p.edit)]), "--marker", p.marker, "--events", String(p.events), "--down-since", String(p.downSince), "--down", p.collectorDown ? "1" : "0"] : [];

export function parseChildArgs(argv: string[]): ChildIn {
  const get = (n: string) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
  const n = (s: string | undefined) => (s === undefined || s === "" || !Number.isFinite(Number(s)) ? undefined : Number(s));
  const down = get("--down");
  return { after: n(get("--after")), edit: n(get("--edit")), marker: get("--marker"), events: n(get("--events")), downSince: n(get("--down-since")), down: down === undefined ? undefined : down === "1" };
}

// 子の出力から、知らせと次の位置を取り出す（最後の「{」で始まる行。ほかの出力が混ざっても読める）。形が違えば null
export function parseChildOut(stdout: string): ChildOut | null {
  const line = stdout.split(/\r?\n/).reverse().find((l) => l.startsWith("{"));
  if (!line) return null;
  try {
    const o = JSON.parse(line) as { text?: unknown; next?: unknown };
    const next = parsePos(o.next);
    return typeof o.text === "string" && next ? { text: o.text, next } : null;
  } catch {
    return null;
  }
}

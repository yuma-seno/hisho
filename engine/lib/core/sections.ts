// 決まりの本文（base/）とスキルの本文にある段の出し分け。`<!-- if:条件 -->` と `<!-- /if:条件 -->` で囲んだ段を、
// 今の OS と使っている機能に合わせて外す（マーカーの行は書き出さない）。入れ子はできない（段の対を追えなくなるため）。
// 知らない条件名・対になっていないマーカー・1 行に 2 つ書いたマーカーは本文の誤りとして投げる（黙って素通りさせると、要らない段が出続ける）
export type SectionContext = { platform: string; archive: boolean; receivers: boolean };

const PLATFORMS = ["win32", "darwin", "linux"]; // OS（process.platform の名前）
const FEATURES = ["archive", "receivers"]; // 使っている機能：保存庫の設定がある・受信の部品がある
const MARK = /^[ \t]*<!--[ \t]*(\/)?[ \t]*if:([^\s>]+)[ \t]*-->[ \t]*$/;

// 条件が今の文脈で成り立つか。`!` は否定（例：!win32）
function holds(raw: string, ctx: SectionContext, where: string): boolean {
  const negate = raw.startsWith("!");
  const name = negate ? raw.slice(1) : raw;
  const on = PLATFORMS.includes(name)
    ? ctx.platform === name
    : name === "archive"
      ? ctx.archive
      : name === "receivers"
        ? ctx.receivers
        : undefined;
  if (on === undefined) throw new Error(`知らない条件「${raw}」（使えるのは ${[...PLATFORMS, ...FEATURES].join("・")}。否定は先頭に !）${where}`);
  return negate ? !on : on;
}

// 段を外した本文を返す。label は誤りの知らせに添える出どころ（"common/AGENTS.md" など）
export function applySections(text: string, ctx: SectionContext, label = ""): string {
  const where = label ? `（${label}）` : "";
  const fail = (msg: string): never => {
    throw new Error(`${msg}${where}`);
  };
  const out: string[] = [];
  let open: { cond: string; keep: boolean } | null = null;
  for (const line of text.split("\n")) {
    const m = line.match(MARK);
    if (!m) {
      if (/<!--[ \t]*\/?[ \t]*if:/.test(line)) fail(`段のマーカーは 1 行に 1 つだけ書く（前後にほかの文を置かない）: ${line.trim()}`);
      if (!open || open.keep) out.push(line);
      continue;
    }
    const cond = m[2]!;
    if (m[1]) {
      const cur = open;
      if (!cur) fail(`<!-- /if:${cond} --> に対になる <!-- if:${cond} --> がない`);
      else if (cur.cond !== cond) fail(`<!-- /if:${cond} --> が開いている段（<!-- if:${cur.cond} -->）を閉じていない。入れ子はできない`);
      open = null;
      continue;
    }
    if (open) fail(`<!-- if:${cond} --> が入れ子になっている（先に <!-- /if:${open.cond} --> で閉じる）`);
    open = { cond, keep: holds(cond, ctx, where) };
  }
  if (open) fail(`<!-- if:${open.cond} --> が閉じていない`);
  return out.join("\n");
}

// 画面の「押すと全文を開く」（会話ファイルの 1 行を、場所から読み直して返す）の試験。リリースの exe には入らない
// 流し方：bun test engine/test/transcript-more.test.ts（サーバーは立てない。lib を直接呼び、会話ファイルは一時フォルダの作り物）
// 変異テスト用：T_BAIL=1 なら最初の失敗で止める。中身はすべて作り物（本物の会話は使わない）
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const sys = resolve(join(import.meta.dir, ".."));
const T: typeof import("../lib/adapters/claude-code/transcript.ts") = await import(join(sys, "lib", "adapters", "claude-code", "transcript.ts"));
const M: typeof import("../lib/web/more.ts") = await import(join(sys, "lib", "web", "more.ts"));
const S: typeof import("../lib/web/search-hit.ts") = await import(join(sys, "lib", "web", "search-hit.ts"));
type Item = import("../lib/core/item.ts").Item;

let bad = 0,
  n = 0;
const check = (label: string, ok: boolean, info: unknown = "") => {
  n++;
  if (!ok) bad++;
  console.log(ok ? "ok" : "NG", label, ok ? "" : JSON.stringify(info));
  if (!ok && process.env.T_BAIL) process.exit(1);
};

const dir = mkdtempSync(join(tmpdir(), "more-test-"));
let seq = 0;

// 行（オブジェクト）を会話ファイルに書き、読んで変換する。open は、押したときと同じ読み直し
function run(lines: object[]) {
  const path = join(dir, `t${++seq}.jsonl`);
  writeFileSync(path, lines.map((l) => JSON.stringify(l)).join("\n") + "\n");
  const conv = new T.Converter("テスト", (x) => x);
  const items: Item[] = [];
  for (const { o, at } of T.readNewLinesAt({ path, offset: 0 })) items.push(...conv.convert(o, at));
  return { path, items, open: (it: Pick<Item, "id" | "more">) => T.fullOf(it, (p) => T.readLineAt(path, p)) };
}

const ts = "2026-01-01T00:00:00.000Z";
let u = 0;
const uid = () => `u-${++u}`;
const userStr = (content: string, extra: object = {}) => ({ type: "user", uuid: uid(), timestamp: ts, message: { role: "user", content }, ...extra });
const notice = (body: string) => userStr(`<workspace-message from="サーバー">\n${body}\n</workspace-message>`);
const asst = (...content: object[]) => ({ type: "assistant", uuid: uid(), timestamp: ts, message: { role: "assistant", content } });
const use = (id: string, name: string, input: object) => ({ type: "tool_use", id, name, input });
const result = (...rs: { id: string; content: unknown; err?: boolean }[]) => ({
  type: "user",
  uuid: uid(),
  timestamp: ts,
  message: { role: "user", content: rs.map((r) => ({ type: "tool_result", tool_use_id: r.id, content: r.content, ...(r.err ? { is_error: true } : {}) })) },
});
const handback = (report: string, extra = "[Subagent hand-back]") =>
  userStr(`Another Claude session sent a message:\n<agent-message from="x">\n${extra} 作業が終わった。 The report follows:\n${report.split("\n").map((l) => "  " + l).join("\n")}\n</agent-message>\n\nThat "other Claude session" is …`, { isMeta: true });
// 作業中に届いたもの（queued_command）として入る報告。閉じタグの後ろに文はない
const queuedReport = (report: string) => ({ type: "attachment", uuid: uid(), timestamp: ts, attachment: { type: "queued_command", source_uuid: "sq", prompt: `<agent-message from="x">\n[Subagent hand-back] 作業が終わった。 The report follows:\n${report.split("\n").map((l) => "  " + l).join("\n")}\n</agent-message>` } });

// ---------------- 1. 開ける知らせの条件（見出しが全文と違うときだけ） ----------------
{
  const L = (len: number) => "あ".repeat(len);
  const r = run([notice("短い知らせ"), notice(L(120)), notice(L(121)), notice("1 行目\n2 行目\n3 行目")]);
  check("知らせ：短い 1 行は開かない", r.items[0].more === undefined, r.items[0]);
  check("知らせ：ちょうど 120 字の 1 行は開かない（見出しが全文）", r.items[1].more === undefined, r.items[1]);
  check("知らせ：121 字は開ける", r.items[2].more !== undefined, r.items[2]);
  check("知らせ：121 字は全文が返る", (r.open(r.items[2]) as any).md === L(121), r.open(r.items[2]));
  check("知らせ：複数行は開ける", r.items[3].more !== undefined, r.items[3]);
  const full = r.open(r.items[3]) as any;
  check("知らせ：開いた本文は、見出しに出した 1 行目を外した残り", full.md === "2 行目\n3 行目", full);
  check("知らせ：見出しは今までどおり 1 行目", r.items[3].text === "1 行目", r.items[3]);
}

// ---------------- 2. 報告の拾い方（サブエージェントの返しだけ。ほかの isMeta は出さない） ----------------
{
  const r = run([
    userStr("<system-reminder>meta</system-reminder>", { isMeta: true }),
    userStr('Another Claude session sent a message:\n<agent-message from="x">\nただの連絡です\n</agent-message>', { isMeta: true }),
    userStr("ただの文字列", { isMeta: true }),
    handback("# 結果\n\n- 一つ目\n- 二つ目"),
  ]);
  check("報告：返し以外の isMeta は出さない", r.items.length === 1, r.items);
  const it = r.items[0];
  check("報告：見出し", it?.kind === "notice" && it.text === "サブエージェントの報告 · 結果" && it.tone === "ok", it);
  const f = it && (r.open(it) as any);
  check("報告：全文は 2 字下げを戻し、見出しに出した 1 行目を外した形", f?.md === "- 一つ目\n- 二つ目", f);
  check("報告：閉じタグと後ろの定型文は入らない", !JSON.stringify(f).includes("</agent-message>") && !JSON.stringify(f).includes("other Claude session"), f);
  check("報告：「Another Claude…」の前置きは出さない", !JSON.stringify(f).includes("Another Claude"), f);
  // 報告の本文が閉じタグを引いていても（2 字下がっている）、そこで切らない
  const quoted = run([handback("# 結果\n\n閉じタグ </agent-message> を引く\n後ろの行")]);
  check("報告：本文の中の閉じタグ（行頭でない）では切らない", (quoted.open(quoted.items[0]) as any)?.md?.includes("後ろの行"), quoted.open(quoted.items[0]));
  const lineStart = run([handback("# 結果\n\n</agent-message>\n後ろの行")]);
  check("報告：本文の行頭の閉じタグ（2 字下がり）でも切らない", (lineStart.open(lineStart.items[0]) as any)?.md?.includes("後ろの行"), lineStart.open(lineStart.items[0]));
}

// ---------------- 3・4. 道具：入力と結果（tool_use_id の突き合わせ・上限） ----------------
{
  const r = run([
    asst(use("A", "Bash", { command: "echo a", description: "一つ目" }), use("B", "Bash", { command: "echo b" })),
    result({ id: "B", content: "出力B" }, { id: "A", content: "出力A" }),
  ]);
  const [a, b] = r.items;
  check("道具：入力が全部返る（文字の項目は「名前: 値」）", (r.open(a) as any).input === "command: echo a\ndescription: 一つ目", r.open(a));
  check("道具：結果は自分の tool_use_id のもの（A）", (r.open(a) as any).result === "出力A", r.open(a));
  check("道具：結果は自分の tool_use_id のもの（B）", (r.open(b) as any).result === "出力B", r.open(b));
  // 結果の行が別の呼び出しのものなら読めない
  const o2 = run([asst(use("A", "Bash", { command: "x" })), result({ id: "Z", content: "別" })]);
  const lines2 = T.readNewLinesAt({ path: o2.path, offset: 0 });
  const forged = `${T.parseMore(o2.items[0].more!)!.at.start}+${T.parseMore(o2.items[0].more!)!.at.len}#0|${lines2[1].at.start}+${lines2[1].at.len}`;
  const fr = o2.open({ id: o2.items[0].id, more: forged }) as any;
  check("道具：結果の行の tool_use_id が合わなければ読めない", fr.missing === "gone" && fr.result === undefined, fr);
  check("道具：合わない結果は、つなぎ時にも付かない（入力だけ・結果待ち）", (o2.open(o2.items[0]) as any).missing === "notyet", o2.open(o2.items[0]));
}
{
  const mk = (len: number) => {
    const r = run([asst(use("A", "Bash", { command: "c" })), result({ id: "A", content: "x".repeat(len) })]);
    return r.open(r.items[0]) as any;
  };
  const exact = mk(T.LIMIT.tool);
  check("上限：ちょうど上限の字数は切らない", exact.result === "x".repeat(T.LIMIT.tool), exact.result?.length);
  const over = mk(T.LIMIT.tool + 1);
  check("上限：上限より 1 字多いと切って字数を添える", over.result === "x".repeat(T.LIMIT.tool) + "…（1 字を略）", over.result?.length);
  check("上限：（関数）ちょうどは切らない", T.limitText("abc", 3) === "abc" && T.limitText("abcd", 3) === "abc…（1 字を略）");
  const sur = T.limitText("a😀b", 2); // 2 字目は絵文字の前半
  check("上限：絵文字の途中では切らない", sur === "a…（3 字を略）", sur);
}
{
  const r = run([
    asst(use("A", "Bash", { command: "c" }), use("B", "Bash", { command: "d" }), use("C", "Bash", { command: "e" }), use("D", "Bash", { command: "f" })),
    result(
      { id: "A", content: [{ type: "text", text: "文" }, { type: "image", source: {} }] },
      { id: "B", content: [{ type: "tool_reference", tool_name: "x" }] },
      { id: "C", content: "失敗した", err: true },
      { id: "D", content: "" },
    ),
  ]);
  check("結果：画像は「（画像）」", (r.open(r.items[0]) as any).result === "文\n（画像）", r.open(r.items[0]));
  check("結果：文字でない中身", (r.open(r.items[1]) as any).result === "（文字でない中身）", r.open(r.items[1]));
  check("結果：エラーの印を残す", (r.open(r.items[2]) as any).error === true && (r.open(r.items[0]) as any).error === undefined, r.open(r.items[2]));
}
{
  const r = run([asst(use("A", "Read", { file_path: "C:/x/a.txt" }), use("S", "ToolSearch", { query: "q" }), use("P", "mcp__workspace__send", { to: "a", message: "m" }), use("N", "Bash", { command: "c" }))]);
  check("道具：ファイルを開く道具は path を添える", (r.open(r.items[0]) as any).path === "C:/x/a.txt", r.open(r.items[0]));
  check("道具：Bash は path を持たない", (r.open(r.items[2]) as any).path === undefined, r.open(r.items[2]));
  check("道具：ToolSearch は出さない・send は peer-out で開かない", r.items.length === 3 && r.items[1].kind === "peer-out" && r.items[1].more === undefined, r.items);
  check("道具：結果がまだ来ていない", (r.open(r.items[0]) as any).missing === "notyet" && (r.open(r.items[0]) as any).input !== undefined, r.open(r.items[0]));
}

// ---------------- 5. uuid の確かめ（ファイルが別物なら読めない） ----------------
{
  const r = run([notice("一\n二"), notice("三\n四")]);
  const [a, b] = r.items;
  check("uuid：自分の行は読める", (r.open(a) as any).md === "二", r.open(a));
  check("uuid：別の項目の手がかりでは読めない", (r.open({ id: b.id, more: a.more }) as any).missing === "gone", r.open({ id: b.id, more: a.more }));
  const t = run([asst(use("A", "Bash", { command: "c" }))]);
  check("uuid：道具の行も、id の uuid が違えば読めない", (t.open({ id: "other:0", more: t.items[0].more }) as any).missing === "gone", t.open({ id: "other:0", more: t.items[0].more }));
  check("uuid：番号が違えば読めない", (t.open({ id: t.items[0].id.replace(/:0$/, ":1"), more: t.items[0].more }) as any).missing === "gone");
  check("読めない：手がかりがない・壊れている", (r.open({ id: a.id }) as any).missing === "gone" && (r.open({ id: a.id, more: "abc" }) as any).missing === "gone");
  check("読めない：ファイルが短くなった", (T.fullOf({ id: a.id, more: "99999+10#0" }, (p) => T.readLineAt(r.path, p)) as any).missing === "gone");
}

// ---------------- 6. 行の場所（日本語を含む行でも、バイトでぴったり） ----------------
{
  const lines = [{ type: "x", text: "日本語の行" }, notice("かな\n漢字"), { type: "x", text: "最後 😀" }];
  const path = join(dir, "pos.jsonl");
  writeFileSync(path, lines.map((l) => JSON.stringify(l)).join("\n") + "\n");
  const got = T.readNewLinesAt({ path, offset: 0 });
  check("場所：行の数", got.length === 3, got.length);
  got.forEach((g, i) => check(`場所：${i + 1} 行目は、その行のバイトにぴったり`, T.readLineAt(path, g.at) === JSON.stringify(lines[i]), { at: g.at, line: T.readLineAt(path, g.at) }));
  const bytes = (s: string) => Buffer.byteLength(s);
  check("場所：2 行目の開始は 1 行目のバイト数 + 改行", got[1].at.start === bytes(JSON.stringify(lines[0])) + 1, got[1].at);
  check("場所：長さはバイトで数え、改行を含まない", got[1].at.len === bytes(JSON.stringify(lines[1])), got[1].at);
  check("場所：読み位置は前回の続きから（途中からでも合う）", (() => {
    const t = { path, offset: got[1].at.start };
    const g2 = T.readNewLinesAt(t);
    return g2.length === 2 && g2[0].at.start === got[1].at.start;
  })());
  check("場所：大きさが 0 や負なら読まない", T.readLineAt(path, { start: 0, len: 0 }) === null && T.readLineAt(path, { start: 0, len: -1 }) === null);
}

// ---------------- 要約・待ち受けの知らせ ----------------
{
  const summary = userStr("This session is being continued…\n要約の本文です。", { isCompactSummary: true });
  const boundary = { type: "system", subtype: "compact_boundary", uuid: uid(), timestamp: ts };
  const r = run([boundary, { type: "x" }, { type: "x" }, summary]);
  check("要約：「会話を要約」の行に手がかり", r.items.length === 1 && r.items[0].text === "会話を要約" && !!r.items[0].more, r.items);
  check("要約：本文が md で返る", (r.open(r.items[0]) as any).md === "This session is being continued…\n要約の本文です。", r.open(r.items[0]));
  const early = run([boundary]);
  check("要約：本文がまだ来ていない", (early.open(early.items[0]) as any).missing === "notyet", early.open(early.items[0]));
  const big = run([boundary, userStr("y".repeat(T.LIMIT.summary + 1), { isCompactSummary: true })]);
  check("要約：上限は 20000 字", (big.open(big.items[0]) as any).md === "y".repeat(T.LIMIT.summary) + "…（1 字を略）");
}
{
  const task = (ev: string) => userStr(`<task-notification>\n<summary>Monitor event: "見張り"</summary>\n<event>${ev}</event>\n</task-notification>`);
  const long = "e".repeat(150);
  const r = run([task("短い"), task(long)]);
  check("待ち受け：短い 1 行は開かない", r.items[0].more === undefined, r.items[0]);
  check("待ち受け：長いものは全文を開ける", (r.open(r.items[1]) as any).result === long, r.open(r.items[1]));
}
{
  // 作業中に届いた入力（queued_command）と、1 行に 2 通まとまった user 行
  const q = { type: "attachment", uuid: uid(), timestamp: ts, attachment: { type: "queued_command", source_uuid: "s1", prompt: '<workspace-message from="サーバー">\n一\n二\n</workspace-message>' } };
  const two = userStr('<workspace-message from="サーバー">\nA\nB\n</workspace-message>\n<workspace-message from="サーバー">\nC\nD\n</workspace-message>');
  const r = run([q, two]);
  check("取り込み：queued_command の知らせも開ける", (r.open(r.items[0]) as any).md === "二", r.open(r.items[0]));
  check("取り込み：まとまった 2 通は、それぞれ自分の分が開く", (r.open(r.items[1]) as any).md === "B" && (r.open(r.items[2]) as any).md === "D", [r.open(r.items[1]), r.open(r.items[2])]);
}

// ---------------- 作業中に届いた報告・開く本文の 1 行目・id のない行 ----------------
const L121 = "い".repeat(121);
{
  const r = run([queuedReport("# 結果\n\n- 一つ\n- 二つ"), userStr('<agent-message from="x">\n古い形の報告\n- 中身\n</agent-message>')]);
  const it = r.items[0];
  check("queued の報告：吹き出し（user）でなく知らせになる", it?.kind === "notice" && it.text === "サブエージェントの報告 · 結果" && it.tone === "ok", it);
  check("queued の報告：開くと報告（1 行目は外れる）", (r.open(it) as any).md === "- 一つ\n- 二つ", r.open(it));
  check("古い形の <agent-message> も知らせになる", r.items[1]?.kind === "notice", r.items[1]);
  const long = run([handback("あ".repeat(121) + "\n二行目"), notice(L121 + "\n二行目")]);
  check("報告：1 行目が 120 字を超えて見出しで切れていれば、開くと全文", (long.open(long.items[0]) as any).md === "あ".repeat(121) + "\n二行目", long.open(long.items[0]));
  check("知らせ：1 行目が 120 字を超えて切れていれば、開くと全文", (long.open(long.items[1]) as any).md === L121 + "\n二行目", long.open(long.items[1]));
  const one = run([handback("結果だけ")]);
  check("報告：見出しが全文なら開かない", one.items[0].more === undefined, one.items[0]);
  const bare = run([notice("見出し\n\n")]);
  check("知らせ：残りが空なら開かない", bare.items.length === 1 && bare.items[0].more === undefined, bare.items[0]);
}
{
  // uuid も source_uuid もない queued（照らし合わせの id を作る側と揃っているか）と、source_uuid だけある形
  const noId = { type: "attachment", timestamp: ts, attachment: { type: "queued_command", prompt: '<workspace-message from="サーバー">\n一\n二\n</workspace-message>' } };
  const srcOnly = { type: "attachment", timestamp: ts, attachment: { type: "queued_command", source_uuid: "s9", prompt: '<workspace-message from="サーバー">\n三\n四\n</workspace-message>' } };
  const r = run([noId, srcOnly]);
  check("id のない queued：開ける", (r.open(r.items[0]) as any).md === "二", r.open(r.items[0]));
  check("source_uuid だけの queued：開ける", (r.open(r.items[1]) as any).md === "四", r.open(r.items[1]));
}

// ---------------- 7. 検索：空白の並び（/\s+/） ----------------
{
  check("検索：「s」を含む言葉を見つける", S.hitText("this is a test", "test") === "this is a test");
  check("検索：空白の並びは 1 つに畳んで探す", S.hitText("a  b\n\nc", "a b c") === "a b c");
  check("検索：「s」の文字で空白を畳まない", S.hitText("sss と s", "ss と") === "sss と s", S.hitText("sss と s", "ss と"));
  check("検索：見つからなければ null", S.hitText("abc", "zzz") === null);
}

// ---------------- 8. 秘密の置き場所（本物の tool_use・結果の行を通す） ----------------
{
  const tools: [string, object][] = [
    ["Read", { file_path: "C:/u/.env" }],
    ["Edit", { file_path: "C:/u/.env", old_string: "a", new_string: "b" }],
    ["Write", { file_path: "C:/u/.env", content: "KEY=1" }],
    ["NotebookEdit", { notebook_path: "C:/u/.ssh/id_rsa", new_source: "x" }],
    ["MultiEdit", { file_path: "C:/u/.env", edits: [] }],
    ["Grep", { pattern: "k", path: "C:/Users/u/.ssh" }],
    ["Grep", { pattern: "k", glob: "*.env" }],
  ];
  const r = run([asst(...tools.map(([name, input], i) => use(`S${i}`, name, input))), result(...tools.map((_, i) => ({ id: `S${i}`, content: "SECRET-BODY" })))]);
  tools.forEach(([name, input], i) => {
    const m = M.moreReply(r.open(r.items[i]) as any);
    check(`秘密：${name} ${JSON.stringify(input).slice(0, 40)} は入力も結果も返さない`, m.input === undefined && m.result === undefined && m.missing === "gone" && !!m.note, m);
  });
  const okGrep = run([asst(use("G", "Grep", { pattern: "k", path: "C:/work" })), result({ id: "G", content: "ヒット" })]);
  const g = M.moreReply(okGrep.open(okGrep.items[0]) as any);
  check("秘密でない Grep は返す", g.result === "ヒット" && g.input !== undefined && !("path" in g), g);
}
// ---------------- 8. 秘密の置き場所の道具は、入力も結果も返さない（path を手で渡す） ----------------
{
  const secret = M.moreReply({ input: "file_path: C:/u/.env", result: "KEY=abc", path: "C:/u/.env" });
  check("秘密：入力も結果も返さない", secret.input === undefined && secret.result === undefined && secret.missing === "gone" && !!secret.note, secret);
  const ssh = M.moreReply({ input: "i", result: "r", path: "C:/Users/u/.ssh/id_rsa" });
  check("秘密：鍵の置き場所も断る", ssh.result === undefined, ssh);
  const ok = M.moreReply({ input: "i", result: "r", path: "C:/work/a.txt" });
  check("秘密でなければ中身を返す。path は渡さない", ok.input === "i" && ok.result === "r" && !("path" in ok), ok);
  check("読めなかったときは gone", M.moreReply(null).missing === "gone");
  check("道具が path を持たなければそのまま", M.moreReply({ md: "x" }).md === "x");
}

rmSync(dir, { recursive: true, force: true });
console.log(`\n${n - bad}/${n} ok`);
// 全部の試験を 1 回で流す（bun test）とき、process.exit は試験の流れごと終わらせる（ここより後の試験が出ない）。落ちたものがあれば例外で知らせる
if (bad) throw new Error(`transcript-more：NG ${bad} 件`);

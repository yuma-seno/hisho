// 変異テスト：守る処理を 1 か所ずつ壊し、テストが落ちる（捕まえる）ことを確かめる
// 使い方：bun dev/mutate/mutate.ts <case ファイル> [ラベルの絞り込み文字]
//   MUT_JOBS=n 並列数（既定は CPU 数 − 1）／ MUT_DRY=1 壊す場所の確認だけ／ MUT_CALIBRATE=1 全節・止めずに流し、捕まえた節を出す（MUT_CAL_OUT=ファイル に JSON で書く。sections を決める材料）
// case ファイル（default export）：
//   { src: 元のルート, copy: 写す相対パス[], tests: (w) => [{ name, cmd: string[], sections?: string[] }],
//     defaultSections?: { 壊すファイル: 節[] }, killMs?: 打ち切り(既定 20000),
//     mutations: [{ file, label, from, to, sections? }] }   from / to は文字列か、同じ長さの配列
// テストは環境変数を読む：T_BAIL=1 なら最初の失敗で非 0 終了／T_ONLY=a,b ならその節だけ流す（sections を持つテストだけに渡す）
// 結果：落ちた（捕まえた）／時間切れ（捕まえた扱い。別に数える）／生き残った（テストの穴）。生き残りか from の不一致があれば終了コード 1
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

type Test = { name: string; cmd: string[]; sections?: string[] };
type Mut = { file: string; label: string; from: string | string[]; to: string | string[]; sections?: string[] };
type Case = { src: string; copy: string[]; tests: (w: string) => Test[]; defaultSections?: Record<string, string[]>; killMs?: number; mutations: Mut[] };

const [caseArg, only] = process.argv.slice(2);
if (!caseArg) (console.error("使い方：bun dev/mutate/mutate.ts <case ファイル> [ラベルの絞り込み文字]"), process.exit(2));
const C: Case = (await import(resolve(caseArg))).default;
const calibrate = !!process.env.MUT_CALIBRATE;
const arr = (x: string | string[]) => (Array.isArray(x) ? x : [x]);
const t0 = Date.now();
const root = mkdtempSync(join(tmpdir(), "aw-mut-"));
const live = new Set<ReturnType<typeof Bun.spawn>>();
let cleaned = false;
const killTree = (p: ReturnType<typeof Bun.spawn>) => {
  try { process.platform === "win32" ? Bun.spawnSync(["taskkill", "/PID", String(p.pid), "/T", "/F"], { stdout: "ignore", stderr: "ignore" }) : p.kill(); } catch {}
};
const cleanup = () => {
  if (cleaned) return;
  cleaned = true;
  for (const p of live) killTree(p);
  try { rmSync(root, { recursive: true, force: true }); } catch {}
};
process.on("exit", cleanup);
process.on("SIGINT", () => (cleanup(), process.exit(130)));

// 1 本のテストを流す。env のほかに、一時フォルダを worker のものにして、あとで消せるようにする
type Run = { name: string; code: number; out: string; killed?: boolean };
function start(t: Test, w: string, env: Record<string, string>) {
  const p = Bun.spawn(t.cmd, { stdout: "pipe", stderr: "pipe", stdin: "ignore", env: { ...process.env, ...env, TEMP: join(w, "_tmp"), TMP: join(w, "_tmp"), TMPDIR: join(w, "_tmp") } });
  live.add(p);
  const dec = async (s: ReadableStream<Uint8Array>) => new TextDecoder("utf-8", { fatal: false }).decode(await new Response(s).arrayBuffer());
  const done = (async (): Promise<Run> => {
    const [o, e] = await Promise.all([dec(p.stdout as ReadableStream<Uint8Array>), dec(p.stderr as ReadableStream<Uint8Array>)]);
    const code = await p.exited;
    live.delete(p);
    return { name: t.name, code, out: (o + e).replace(/\r/g, "") };
  })();
  return { p, done };
}

// 1 回分のテスト：全部を同時に流し、どれかが落ちたら残りを止める。killMs を超えたら時間切れ
async function runTests(tests: Test[], w: string, env: Record<string, string>, killMs: number): Promise<{ fail?: Run; timeout?: boolean; runs: Run[] }> {
  const rs = tests.map((t) => start(t, w, env));
  let settle!: (v: { fail?: Run; timeout?: boolean }) => void;
  const first = new Promise<{ fail?: Run; timeout?: boolean }>((r) => (settle = r));
  let left = rs.length;
  const results: Run[] = [];
  for (const r of rs) r.done.then((x) => { results.push(x); if (x.code !== 0 && !calibrate) settle({ fail: x }); else if (--left === 0) settle({ fail: results.find((y) => y.code !== 0) }); });
  const timer = setTimeout(() => settle({ timeout: true }), killMs);
  const res = await first;
  clearTimeout(timer);
  if (res.fail || res.timeout) for (const r of rs) if (r.p.exitCode === null) killTree(r.p);
  // 止めたものの終了を待つ（出力の口を孫が握っていても 3 秒で見切る）
  await Promise.race([Promise.all(rs.map((r) => r.done)), new Promise((r) => setTimeout(r, 3000))]);
  return { ...res, runs: results };
}

const sectionsOf = (m: Mut) => m.sections ?? C.defaultSections?.[m.file];
const envFor = (secs?: string[]) => ({ T_BAIL: calibrate ? "" : "1", ...(secs && !calibrate ? { T_ONLY: secs.join(",") || "-" } : {}) });
const testsFor = (all: Test[], secs?: string[]) => (secs && !calibrate ? all.filter((t) => !t.sections || t.sections.some((s) => secs.includes(s))) : all);

// ---- 壊す場所の確かめ（from は元のファイルにちょうど 1 か所）----
const killMs = C.killMs ?? 20_000;
const texts: Record<string, string> = {};
const orig = (f: string) => (texts[f] ??= readFileSync(join(C.src, f), "utf8"));
let bad = 0;
let todo = C.mutations.filter((m) => !only || m.label.includes(only));
todo = todo.filter((m) => {
  const f = arr(m.from), t = arr(m.to);
  let why = "";
  if (!existsSync(join(C.src, m.file))) why = `ファイルが無い ${m.file}`;
  else if (f.length !== t.length) why = "from と to の数が違う";
  else if (f.every((x, i) => x === t[i])) why = "from と to が同じ（何も壊さない）";
  else {
    const src = orig(m.file);
    const n = f.map((x) => src.split(x).length - 1);
    if (n.some((x) => x !== 1)) why = `壊す場所が 1 か所に決まらない（${n.join("・")} か所）`;
  }
  if (why) { bad++; console.log(`${why}：${m.file} ${m.label}`); return false; }
  return true;
});
if (process.env.MUT_DRY) { console.log(`dry：${todo.length} 件を確かめた${bad ? `（だめ ${bad} 件）` : ""}`); process.exit(bad ? 1 : 0); }

// ---- worker：写しは 1 回だけ。壊すときは 1 ファイルだけ書き、流したら元に戻す ----
const jobs = Math.max(1, Math.min(Number(process.env.MUT_JOBS) || cpus().length - 1, todo.length + 1));
const dirs: string[] = [];
for (let i = 0; i < jobs; i++) {
  const w = join(root, `w${i}`);
  mkdirSync(join(w, "_tmp"), { recursive: true });
  for (const c of C.copy) { mkdirSync(dirname(join(w, c)), { recursive: true }); cpSync(join(C.src, c), join(w, c), { recursive: true, filter: (p) => !p.endsWith("node_modules") }); const nm = join(C.src, c, "node_modules"); if (existsSync(nm)) symlinkSync(realpathSync(nm), join(w, c, "node_modules"), "junction"); } // node_modules は写さずつなぐ（Windows の通常権限ではリンクを写せない）
  const root_nm = join(C.src, "node_modules"); // 根の node_modules も、写さずつなぐ（zod などを引く試験のため）
  if (existsSync(root_nm) && !existsSync(join(w, "node_modules"))) symlinkSync(realpathSync(root_nm), join(w, "node_modules"), "junction");
  dirs.push(w);
}

// 壊す前の流し（全節）。ここで落ちるなら、壊した結果は何も言えない
const plain = await runTests(C.tests(dirs[0]), dirs[0], { T_BAIL: "1" }, 10 * 60_000);
if (plain.fail || plain.timeout) { console.log("壊す前から落ちる\n" + (plain.fail ? `[${plain.fail.name}]\n${plain.fail.out.split("\n").filter((l) => l.startsWith("NG")).join("\n") || plain.fail.out.slice(-1500)}` : "時間切れ")); process.exit(1); }
console.log(`壊す前：通った（${((Date.now() - t0) / 1000).toFixed(0)} 秒）。${todo.length} 件を ${jobs} 並列で流す`);

const cal: Record<string, string[]> = {};
type Out = { kind: "caught" | "timeout" | "survived"; line: string };
const outs: Out[] = new Array(todo.length);
let next = 0, doneN = 0;
async function worker(w: string) {
  while (next < todo.length) {
    const i = next++;
    const m = todo[i];
    const orig0 = orig(m.file);
    const f = arr(m.from), t = arr(m.to);
    const target = join(w, m.file);
    const secs = sectionsOf(m);
    const ts = Date.now();
    writeFileSync(target, f.reduce((s, x, k) => s.replace(x, () => t[k]), orig0));
    let r: Awaited<ReturnType<typeof runTests>>;
    try { r = await runTests(testsFor(C.tests(w), secs), w, envFor(secs), killMs); }
    finally { writeFileSync(target, orig0); }
    const nglines = (r.fail?.out ?? "").split("\n").filter((l) => l.startsWith("NG"));
    const sec = [...new Set(r.runs.flatMap((x) => [...x.out.matchAll(/^NG \[([^\]]+)\]/gm)].map((y) => y[1])))];
    const kind: Out["kind"] = r.timeout ? "timeout" : r.fail ? "caught" : "survived";
    const note = r.timeout ? "時間切れ" : nglines[0]?.slice(0, 110) ?? (r.fail ? r.fail.out.split("\n").filter((l) => /error/i.test(l))[0]?.slice(0, 110) ?? "" : "");
    if (calibrate) cal[m.label] = sec;
    const calTxt = calibrate ? ` 節[${sec.join(",")}]` : "";
    outs[i] = { kind, line: `${kind === "caught" ? "落ちた" : kind === "timeout" ? "時間切れ" : "生き残った"} ${m.label}${calTxt} | ${note} (${((Date.now() - ts) / 1000).toFixed(1)}s)` };
    console.error(`[${++doneN}/${todo.length}] ${outs[i].line}`);
  }
}
await Promise.all(dirs.map(worker));

const surv = outs.filter((o) => o.kind === "survived");
const tos = outs.filter((o) => o.kind === "timeout");
if (surv.length) console.log("生き残り（テストの穴）：\n" + surv.map((o) => "  " + o.line).join("\n"));
if (tos.length) console.log("時間切れ（捕まえた扱い）：\n" + tos.map((o) => "  " + o.line).join("\n"));
console.log(`${todo.length} 件：落ちた ${outs.length - surv.length - tos.length}・時間切れ ${tos.length}・生き残り ${surv.length}${bad ? `・場所が決まらない ${bad}` : ""}｜${((Date.now() - t0) / 60_000).toFixed(1)} 分`);
if (calibrate && process.env.MUT_CAL_OUT) writeFileSync(process.env.MUT_CAL_OUT, JSON.stringify(cal, null, 1));
cleanup();
process.exit(surv.length || bad ? 1 : 0);

// hisho init [dir] ：ワークスペースを作る（ひな形を置く・記録の置き場を作る・場所を覚える・自動起動）
//   hisho init [dir] [--port 8790] [--no-autostart] [--runtime <実行体>] [--no-ask]
// - 秘書の実行体（runtime）は、使える実行体（boot/executables.ts の findExecutables）から決める。1 つだけなら聞かずにそれ、複数なら番号で聞く（--runtime で指定・--no-ask で聞かない）。
//   決めた名前は、置いたばかりの agents/secretary/agent.md の先頭設定に runtime: として書き足す（実行体が違うときは、ひな形の model:（Claude Code の名前）も消す）。ひな形は上書きしない＝既にある agent.md は触らない（README「更新で入れ替わるのは版と .hisho\ だけ」）
// - ひな形は engine/template/ の層（common・<実行体>・<実行体>-<OS>）に分かれている。互いに重ならない（同じ置き先を 2 つの層に置かない。重なれば何も置かずに止める）。
//   init は、選んだ層（common・秘書の実行体・その OS 版）のファイルを「置き先の名前（.tmpl を外したもの）→ 中身」の 1 つの表にまとめてから置く。OS は init を動かしたときに選ぶ（引数 platform で差し替えられる）。
//   実行体の層は、秘書の runtime: と一致するときだけ選ぶ（claude-code の層＝CLAUDE.md・.claude/ は、秘書が claude-code のときだけ置く）。層の無い実行体（今は codex・antigravity）は common だけ
//   OS だけで道具に依らない層（common-<OS>）は、要るときに足す（今は無い）
// - ひな形は、ワークスペースにないファイルだけを置く（今あるものは 1 つも上書きしない。ひな形と違えば知らせる）。ひな形の名前は全部 .tmpl で終わり、それを外した名前で置く
// - 決まりの本文（.hisho/AGENTS.md・.hisho/claude-code.md）はひな形ではなく、エンジンが起動のたびに上書きする（base.ts）。init も 1 回書く。CLAUDE.md（ひな形）は、それを @ で取り込む 2 行と書き足しの所だけ。既にある CLAUDE.md に取り込みの行が無ければ（古い全文のもの）、[警告] で知らせる
// - 置いたときのひな形の写しを data/template-base/<版>-<中身のハッシュ>/ に、.tmpl の名前のまま残す（あとで新しいひな形との違いを見る元。層の名前は外す）
// - 場所は %LOCALAPPDATA%\hisho\config.json の workspace に覚える（hisho start が --workspace なしで見つける）
// paths.ts を読まない（ワークスペースが決まる前でも動く）。副作用は init() の中だけ
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import pkg from "../../../package.json" with { type: "json" };
import { baseContext, templateFiles, type TemplateFile } from "./assets.ts";
import { autostartOn } from "../os/autostart.ts";
import { currentCommand } from "./self-cmd.ts";
import { baseFiles, writeBase } from "./base.ts";
import { writeSkillAdds } from "./skill-adds.ts";
import { entryProblem } from "../adapters/claude-code/entry-check.ts";
import { flagValue, rememberWorkspace, resolveWorkspace } from "./home.ts";
import { readText } from "../core/read-text.ts";
import { CONFIG_VERSION, configIsNewer } from "../app/config-form.ts";
import { die } from "../core/util.ts";
import { executableLines, findExecutables, DEFAULT_RUNTIME, type Executable } from "./executables.ts";

export const VERSION: string = pkg.version;

export type InitOptions = {
  ws: string;
  port?: number;
  autostart: boolean;
  env?: NodeJS.ProcessEnv; // LOCALAPPDATA・CLAUDE_CONFIG_DIR など（試験で差し替える）
  version?: string;
  platform?: NodeJS.Platform; // OS の層を選ぶ（試験で差し替える。既定は動いている OS）
  files?: TemplateFile[]; // ひな形の一覧（試験で差し替える。既定は engine/template/）
  runtime?: string; // 秘書の実行体（--runtime）。使える実行体の判定を通さず、これを書く
  ask?: Ask; // 実行体を聞く口（試験で差し替える）。渡さなければ聞かない＝--no-ask と同じ
};
// 聞き取りの口：質問を出して、利用者の答え（1 行）を返す。答えが無ければ undefined（既定で進む）
export type Ask = (question: string) => string | undefined | Promise<string | undefined>;
export type InitResult = { placed: string[]; differs: string[]; lines: string[] };

const writeNew = (file: string, bytes: Uint8Array) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, bytes, { flag: "wx" }); // あれば失敗する（上書きしない）
};

const SECRETARY_AGENT = "agents/secretary/agent.md";
// 共有の置き場と秘書の家。mkdir -p なので、あるものには触れない（中身は空のまま。ひな形のファイルではないので置いた一覧には出さない）
// 同じ場所か。大文字小文字を区別しないのは Windows だけ
const same = (a: string, b: string) => (process.platform === "win32" ? resolve(a).toLowerCase() === resolve(b).toLowerCase() : resolve(a) === resolve(b));

const WORKSPACE_DIRS = ["shared/memory/people", "shared/memory/projects", "shared/memory/companies", "shared/archive", "agents/secretary"];
type Usable = Extract<Executable, { ok: true }>;
// ひな形の層：OS だけで道具に依らない common・秘書の実行体の層・その OS 版。層の無い実行体（今は codex・antigravity）は common だけが選ばれる
export const layersFor = (platform: string, runtime: string = DEFAULT_RUNTIME) => ["common", runtime, `${runtime}-${platform}`];
const stripTmpl = (rel: string) => (rel.endsWith(".tmpl") ? rel.slice(0, -".tmpl".length) : rel);

export type Placement = { to: string; src: string; layer: string; bytes: () => Promise<Uint8Array> };
// 層のファイルを、置き先の名前 → 中身の 1 つの表にまとめる（置き先の順）。選んだ層の中で同じ置き先が重なれば止める
export function placements(files: TemplateFile[], platform: string, runtime: string = DEFAULT_RUNTIME): Placement[] {
  const layers = layersFor(platform, runtime);
  const table = new Map<string, Placement>();
  for (const f of files) {
    const i = f.rel.indexOf("/");
    if (i < 0) throw new InitStop(`ひな形 ${f.rel} が層のフォルダの中にない`);
    const layer = f.rel.slice(0, i);
    if (!layers.includes(layer)) continue; // 別の OS・別の実行体の層
    const src = f.rel.slice(i + 1);
    const to = stripTmpl(src);
    const prev = table.get(to);
    if (prev) throw new InitStop(`ひな形の層が重なっている: ${to}（${prev.layer} と ${layer}）。同じ置き先を 2 つの層に置かない。何も置かずに止めた`);
    table.set(to, { to, src, layer, bytes: f.bytes });
  }
  return [...table.values()].sort((a, b) => (a.to < b.to ? -1 : 1));
}

// 置く内容の短い印（置き先の名前と中身から。版を上げなくても、ひな形が変われば別の写しの置き場所になる）
async function contentHash(pl: Placement[]) {
  const h = createHash("sha256");
  for (const p of pl) h.update(`${p.to}|`).update(await p.bytes()).update("|");
  return h.digest("hex").slice(0, 8);
}

// 既存の設定（data/config.json）。無ければ {}。フォルダ・JSON として読めない・オブジェクトでないときは、何も書かずに止める（読めないものを {} として上書きすると、中身を失う）
export class InitStop extends Error {}
export function readInitConfig(file: string): Record<string, unknown> {
  if (!existsSync(file)) return {};
  if (!statSync(file).isFile()) throw new InitStop(`${file} がファイルではない（フォルダなど）ので、何も書かずに止めた。動かすか消してから、もう一度 hisho init を打つ`);
  let text: string;
  try {
    text = readText(file);
  } catch (e) {
    throw new InitStop(`${file} を読めなかった（OneDrive などの未ダウンロードのファイルかもしれない。${e instanceof Error ? e.message : String(e)}）ので、何も書かずに止めた。ダウンロードを待つか、別の名前に移してから、もう一度 hisho init を打つ`);
  }
  let j: unknown;
  try {
    j = JSON.parse(text);
  } catch (e) {
    throw new InitStop(`${file} が JSON として読めない（${e instanceof Error ? e.message : String(e)}）ので、何も書かずに止めた。直すか、別の名前に移してから、もう一度 hisho init を打つ`);
  }
  if (!j || typeof j !== "object" || Array.isArray(j)) throw new InitStop(`${file} の中身が JSON のオブジェクトではないので、何も書かずに止めた。直すか、別の名前に移してから、もう一度 hisho init を打つ`);
  return j as Record<string, unknown>;
}

// 先頭の設定（--- で囲んだ所）。行と、閉じる --- の行番号。設定が無ければ null
const frontMatter = (text: string) => {
  const lines = text.split("\n");
  const end = lines[0]?.trim() === "---" ? lines.findIndex((l, i) => i > 0 && l.trim() === "---") : -1;
  return end < 0 ? null : { lines, end, settings: lines.slice(1, end) };
};
// 先頭の設定の「名前: 値」の値（書いていなければ undefined）
const settingOf = (settings: string[], name: string) => {
  const line = settings.find((l) => new RegExp(`^${name}\\s*:`).test(l));
  return line?.slice(line.indexOf(":") + 1).trim() || undefined;
};

// 置いたばかりの秘書の定義に、選んだ実行体を書いた本文。runtime: を 1 行足す
// ひな形の model:（opus）は Claude Code の名前で、codex は -m、agy は --model にそのまま渡すので、実行体が違えば消す（opus はどちらの model でもない）。
// effort（medium）は 3 つとも受け付けるので残す。すでに runtime: が書いてあればひな形の設定に任せる（二重に書かない）。設定が無ければ何もしない
function withRuntime(text: string, runtime: string): string {
  const fm = frontMatter(text);
  if (!fm || settingOf(fm.settings, "runtime")) return text;
  const kept = runtime === DEFAULT_RUNTIME ? fm.settings : fm.settings.filter((l) => !/^model\s*:/.test(l));
  fm.lines.splice(1, fm.end - 1, ...kept, `runtime: ${runtime}`);
  return fm.lines.join("\n");
}

// init が先頭設定に書いた runtime:（無ければ undefined）
const runtimeOf = (text: string) => {
  const fm = frontMatter(text);
  return fm && settingOf(fm.settings, "runtime");
};

// 今あるファイルがひな形と同じか。秘書の定義だけは init が先頭設定を書き換えるので、今あるファイルの runtime: で組み立て直してから比べる
// （init が足した行を「利用者が直した」と取り違えて「ひな形と違う」と出さない）
const sameAsTemplate = (to: string, template: Uint8Array, now: Buffer) => {
  const runtime = to === SECRETARY_AGENT ? runtimeOf(now.toString("utf8")) : undefined;
  if (!runtime) return Buffer.from(template).equals(now);
  return Buffer.from(withRuntime(Buffer.from(template).toString("utf8"), runtime)).equals(now);
};

// 秘書の実行体（runtime）を決める。使えるのが 1 つなら聞かずにそれ、複数なら聞いて選ぶ。聞かないときは既定（claude-code）で、それも使えなければ決めない
// 1 つも使えないときは、hisho status と同じ行（[異常] まで）を出して init はそのまま続ける（会話が動かないことだけ知らせる）
async function decideRuntime(o: InitOptions, env: NodeJS.ProcessEnv, platform: NodeJS.Platform): Promise<{ runtime?: string; lines: string[] }> {
  if (o.runtime) return { runtime: o.runtime, lines: [] };
  const list = findExecutables(env, platform);
  const usable = list.filter((e): e is Usable => e.ok);
  if (usable.length === 0) return { lines: executableLines(list) };
  if (usable.length === 1) return { runtime: usable[0].id, lines: [] };
  const fallback = usable.find((e) => e.id === DEFAULT_RUNTIME);
  if (!o.ask) {
    return fallback
      ? { runtime: fallback.id, lines: [] }
      : { lines: [`秘書の実行体を決めていない（聞いていないので既定の ${DEFAULT_RUNTIME} を使うが、使える実行体に無い）。--runtime <実行体> で選ぶか、端末から hisho init を打ち直す`] };
  }
  const question = [
    "秘書に使う実行体を選んでください（agents/secretary/agent.md の runtime: に書きます）",
    ...usable.map((e, i) => `  ${i + 1}) ${e.label}`),
    `番号で答えて Enter（空のまま Enter で ${usable[0].label}）: `,
  ].join("\n");
  const answer = ((await o.ask(question)) ?? "").trim();
  const n = Number(answer);
  const picked = answer === "" ? usable[0] : Number.isInteger(n) && n >= 1 && n <= usable.length ? usable[n - 1] : usable.find((e) => e.id === answer);
  if (picked) return { runtime: picked.id, lines: [] };
  return { runtime: usable[0].id, lines: [`答え（${answer}）は選択肢に無いので、${usable[0].label} にした`] };
}

// 秘書の実行体。ひな形の層を選ぶのと、置いた agent.md に書くのに要るので、ひな形を置く前に決める
//   もう agent.md があるワークスペース：書いてある runtime: をそのまま使う（init は既にある agent.md を書き換えないので、聞かない）
//   これから置くとき：使える実行体から決める（decideRuntime。--runtime・聞き取り）
//   agent.md を置かない init（ひな形を差し替えた呼び出し）：決めない・聞かない（既定の層で進む）
async function secretaryRuntime(o: InitOptions, env: NodeJS.ProcessEnv, platform: NodeJS.Platform, ws: string, files: TemplateFile[]): Promise<{ runtime?: string; lines: string[] }> {
  const agentFile = join(ws, SECRETARY_AGENT);
  if (existsSync(agentFile)) return { runtime: runtimeWrittenAt(agentFile) ?? DEFAULT_RUNTIME, lines: [] };
  if (!files.some((f) => stripTmpl(f.rel) === `common/${SECRETARY_AGENT}`)) return { runtime: DEFAULT_RUNTIME, lines: [] };
  return decideRuntime(o, env, platform);
}

// agent.md に書いてある runtime:（無ければ undefined）。読めないときも undefined（init は書かないので、決められなければ既定の層で進む）
function runtimeWrittenAt(file: string): string | undefined {
  try {
    return runtimeOf(readText(file));
  } catch {
    return undefined;
  }
}

export async function init(o: InitOptions): Promise<InitResult> {
  const env = o.env ?? process.env;
  const ws = resolve(o.ws);
  const version = o.version ?? VERSION;
  const lines: string[] = [];
  const placed: string[] = [];
  const platform = o.platform ?? process.platform;
  const differs: string[] = [];
  const cfgFile = join(ws, "data", "config.json");
  const cfg = readInitConfig(cfgFile); // 読めなければ、何も置く前に止まる
  mkdirSync(ws, { recursive: true });
  const files = o.files ?? templateFiles();

  // ひな形の層は秘書の実行体で選ぶので、置く前に実行体を決める（決め方は secretaryRuntime）
  const decided = await secretaryRuntime(o, env, platform, ws, files);
  const runtime = decided.runtime ?? DEFAULT_RUNTIME; // 決められなければ既定の層（common と claude-code）
  // ひな形（ないものだけ）と、その写し。先に表にまとめる（重なれば、何も置く前に止まる）
  const table = placements(files, platform, runtime);
  const base = join(ws, "data", "template-base", `${version}-${await contentHash(table)}`);
  const keepBase = !existsSync(base);
  for (const p of table) {
    const bytes = await p.bytes();
    const to = join(ws, p.to);
    if (existsSync(to)) {
      // 読めない既存のファイル（OneDrive などの未ダウンロード）は、ひな形と比べられない。上書きはせず、[警告] で知らせて続ける
      let now: Buffer | null = null;
      try {
        now = readFileSync(to);
      } catch (e) {
        lines.push(`[警告] ${p.to} を読めなかった（OneDrive などの未ダウンロードのファイルかもしれない）ので、ひな形と比べられなかった（${e instanceof Error ? e.message : String(e)}）。上書きしていない`);
      }
      if (now && !sameAsTemplate(p.to, bytes, now)) differs.push(p.to);
    } else {
      writeNew(to, bytes);
      placed.push(p.to);
    }
    if (keepBase) writeNew(join(base, p.src), bytes);
  }
  for (const d of WORKSPACE_DIRS) mkdirSync(join(ws, d), { recursive: true });
  if (placed.length) lines.push(`ひな形を置いた: ${placed.join("・")}`);
  if (differs.length) lines.push(`ひな形と違うもの（上書きしていない。置いたときのひな形は ${base}）: ${differs.join("・")}`);

  // 決めた実行体を、置いたばかりの agent.md にだけ書く（ひな形を上書きしない。既にある agent.md は 1 文字も変えない）
  if (placed.includes(SECRETARY_AGENT)) {
    lines.push(...decided.lines);
    const file = join(ws, SECRETARY_AGENT);
    const text = readText(file);
    const next = decided.runtime ? withRuntime(text, decided.runtime) : text;
    if (next !== text) {
      writeFileSync(file, next);
      lines.push(`秘書の実行体を ${decided.runtime} にした（${SECRETARY_AGENT} の runtime:）`);
    }
  }
  const ctx = baseContext(platform, ws); // 置き先の ws で文脈を決める（動いているワークスペースとは限らない）
  const wrote = writeBase(ws, baseFiles(ctx)); // 決まりの本文（.hisho/）。エンジンのものなので、あれば中身を入れ替える
  if (wrote.length) lines.push(`決まりの本文を書いた: ${wrote.join("・")}（起動のたびに上書きされる。書き足しは CLAUDE.md へ）`);
  const composed = writeSkillAdds(ws, ctx); // 組み込みのスキルへの書き足し（skills-add/）。あれば合成して .hisho/plugins/ へ
  if (composed.length) lines.push(`スキルへの書き足しを合成した: ${composed.join("・")}（起動のたびに書き直される。置き場所は skills-add/）`);
  // 入口（CLAUDE.md）と決まりの本文の組は、claude-code のワークスペースでだけ確かめる（ほかの実行体は CLAUDE.md を読まない）
  if (runtime === DEFAULT_RUNTIME) {
    const broken = entryProblem(ws);
    if (broken) lines.push(`[警告] ${broken}`);
  }

  // 設定（ポート。ポートを指定したときと、まだ無いときだけ書く。ほかの設定は残す）。新しい版が書いた config.json（version が今より大きい）には書かない
  const newerCfg = configIsNewer(cfg);
  if (newerCfg !== undefined) {
    lines.push(`[警告] data/config.json が新しい版の形（version ${newerCfg}）。この版は version ${CONFIG_VERSION} までしか読めないので、書き換えていない${o.port !== undefined ? `（--port ${o.port} は書いていない）` : ""}。エンジンを新しい版へ上げてから、もう一度 hisho init を打つ`);
  } else if (o.port !== undefined || cfg.port === undefined) {
    cfg.port = o.port ?? 8790;
    cfg.allowHosts ??= [];
    mkdirSync(dirname(cfgFile), { recursive: true });
    writeFileSync(cfgFile, JSON.stringify(cfg, null, 1) + "\n");
  }

  const prev = rememberWorkspace(ws, env);
  lines.push(`ワークスペース: ${ws}`);
  if (prev && !same(prev, ws)) lines.push(`覚えていた場所を切り替えた: ${prev} → ${ws}（hisho start が --workspace なしで使うのは、これからは新しい方。前のワークスペースは消していない）`);

  if (o.autostart) lines.push(`自動起動を登録した: ${autostartOn(ws, currentCommand)}`);
  else lines.push("自動起動は登録していない");
  return { placed, differs, lines };
}

// 端末に聞く口（--no-ask のときは渡さない）。端末でなければ聞かない（パイプ・CI では聞かずに既定で進む）
const askTerminal: Ask = async (question) => {
  if (!process.stdin.isTTY) return undefined;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return await rl.question(question);
  } finally {
    rl.close();
  }
};

// hisho init の入口
export async function initCommand(argv: string[]) {
  const flags = new Set(argv.filter((a) => a.startsWith("--") && !a.includes("=")).map((a) => a.slice(2)));
  const valueOf = new Set(["--port", "--workspace", "--runtime"]);
  const rest = argv.filter((a, i) => !a.startsWith("--") && !valueOf.has(argv[i - 1]));
  const dir = rest[0] || flagValue(argv, "workspace") || resolveWorkspace(argv);
  if (!dir) die("使い方: hisho init <ワークスペースにするフォルダ> [--port 8790] [--no-autostart] [--runtime <実行体>] [--no-ask]");
  const portText = flagValue(argv, "port");
  const port = portText === undefined ? undefined : Number(portText);
  if (port !== undefined && !(Number.isInteger(port) && port > 0 && port < 65536)) die(`ポートの番号が正しくない: ${portText}`);
  const runtime = flagValue(argv, "runtime");
  if (runtime !== undefined) {
    const usable = findExecutables().filter((e): e is Usable => e.ok); // 使える実行体だけを選ばせる（入っていない名前を書くと、秘書が動かない）
    if (!usable.some((e) => e.id === runtime)) die(`実行体「${runtime}」は使えない（使えるのは: ${usable.map((e) => e.id).join("・") || "なし。Claude Code・Antigravity・Codex のどれも見つからない"}）`);
  }
  let r: InitResult;
  try {
    r = await init({ ws: dir, port, autostart: !flags.has("no-autostart"), runtime, ask: flags.has("no-ask") ? undefined : askTerminal });
  } catch (e) {
    if (e instanceof InitStop) die(e.message);
    throw e;
  }
  for (const l of r.lines) console.log(l);
  console.log("次は hisho start で起こす");
}

// m602 C（形の番号の共通部品と机の取り違え）の変異試験。newer の判定・控えの失敗のときに移さない・番号の比べ方を壊すと、試験が落ちるか
//   bun dev/mutate/mutate.ts dev/mutate/cases/m602-c.ts
import { join, resolve } from "node:path";

const F = "engine/lib/core/form.ts";
const D = "engine/lib/core/desk.ts";
const DS = "engine/lib/adapters/files/desk-store.ts";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });
const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => [T(w, "form.test.ts"), T(w, "desk.test.ts"), T(w, "desk-chat.test.ts")],
  killMs: 60000,
  mutations: [
    m(F, "classify：新しい番号を newer にしない（ok にする）", 'return v < known ? "migrate" : v > known ? "newer" : "ok";', 'return v < known ? "migrate" : "ok";'),
    m(F, "classify：新しい番号を migrate にする（今の取り違え）", 'return v < known ? "migrate" : v > known ? "newer" : "ok";', 'return v === known ? "ok" : "migrate";'),
    m(F, "classify：古い番号を migrate にしない", 'return v < known ? "migrate" : v > known ? "newer" : "ok";', 'return v > known ? "newer" : "ok";'),
    m(F, "classify：番号が無いものを 1 とみなさない（ok にする）", 'const v = found === undefined || found === null ? 1 : found;', 'const v = found === undefined || found === null ? known : found;'),
    m(F, "classify：整数でない番号を newer にしない", 'if (typeof v !== "number" || !Number.isInteger(v)) return "newer";', 'if (typeof v !== "number") return "newer";'),
    m(F, "控え：写さずに名前だけ返す", "  copyFileSync(file, out);\n", ""),
    m(F, "控え：写せなくても握りつぶす（移してしまう）", "  copyFileSync(file, out);\n", "  try { copyFileSync(file, out); } catch {}\n"),
    m(F, "控え：元が無くても作ろうとする", "  if (!existsSync(file)) return null;\n", ""),
    m(F, "控えの名前：旧と新を逆にする", "`bak-v${from}-to-v${to}-${stampOf(at)}`", "`bak-v${to}-to-v${from}-${stampOf(at)}`"),
    m(D, "机：新しい番号でも読み取り専用にしない", 'this.readOnly = `todo.json が新しい版の形', 'void `todo.json が新しい版の形'),
    m(D, "机：新しい番号を秘書に知らせない", "        this.note(`todo.json が新しい版の形", "        ((_: string) => 0)(`todo.json が新しい版の形"),
    m(D, "机：控えが作れなくても移す（読み取り専用にしない）", 'if (!bak) this.readOnly = "移す前の控えが作れない";', "if (!bak) void 0;"),
    m(D, "机：移す控えの名前に番号を入れない", "this.store.backup(backupSuffix(Number.isInteger(t.version) ? t.version! : 1, DESK_VERSION))", 'this.store.backup(`bak-chat-${stamp()}`)'),
    m(D, "机：今の番号（2）を ok にしない（毎回移す）", "const form = classify(t.version, DESK_VERSION);", 'const form = t.version === 2 ? "migrate" as const : classify(t.version, DESK_VERSION);'),
    m(D, "机：書き出す番号を上げる", "this.store.saveTodos({ version: DESK_VERSION,", "this.store.saveTodos({ version: DESK_VERSION + 1,"),
    m(DS, "置き場：新しい番号でも items の形を先に確かめる（早い return を消す）", 'if (classify(t.version, DESK_VERSION) === "newer") return t as TodoFile;', "void 0;"),
    m(DS, "置き場：控えを写さずに名前だけ返す（desk の控え）", "const out = copyAside(todoFile, tag);", "const out = `${todoFile}.${tag}`;"),
    m(D, "机：読み取り専用でも、壊れた chat-read.json を退ける", "this.store.loadChatRead(!this.readOnly)", "this.store.loadChatRead(true)"),
    m(D, "机：読み取り専用でも、壊れたチケットを退ける", "this.store.loadTickets(!this.readOnly)", "this.store.loadTickets(true)"),
    m(DS, "置き場：aside が false でも chat-read.json を退ける", "${aside ? `${setAside(chatReadFile)} に退けた`", "${true ? `${setAside(chatReadFile)} に退けた`"),
    m(DS, "置き場：aside が false でもチケットを退ける", "${aside ? `${setAside(path)} に退けた`", "${true ? `${setAside(path)} に退けた`"),
    m(D, "机：新しい版の知らせが、書き込みが断られることを伝えない", "チャット・TODO・作業への書き込みは断られるので、試さない。", "ユーザーに伝える。"),
  ],
};

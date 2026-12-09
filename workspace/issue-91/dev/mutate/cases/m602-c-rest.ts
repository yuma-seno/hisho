// m602 C の残り（机の残り・リマインドの表・work.json・config.json・session.json・保存庫 DB）の変異試験。
// 壊す場所は、新しい番号の判定・読み取り専用で書かない所・知らない欄を残す所・DB の版を下げない所・上げる移行の前の控えに絞る（表記だけのものは壊さない）。
//   bun dev/mutate/mutate.ts dev/mutate/cases/m602-c-rest.ts
import { join, resolve } from "node:path";

const DS = "engine/lib/adapters/files/desk-store.ts";
const RS = "engine/lib/remind/store.ts";
const RP = "engine/lib/remind/patrol.ts";
const RO = "engine/lib/remind/ops.ts";
const WK = "engine/lib/app/work.ts";
const CF = "engine/lib/app/config.ts";
const IN = "engine/lib/boot/init.ts";
const CFF = "engine/lib/app/config-form.ts";
const RC = "engine/lib/app/record.ts";
const AS = "engine/lib/core/agent-state.ts";
const RV = "engine/lib/core/recovery.ts";
const SS = "engine/lib/app/session.ts";
const SN = "engine/lib/boot/startup-notes.ts";
const SV = "engine/lib/boot/server.ts";
const DB = "engine/lib/archive/lib/db.ts";
const CO = "engine/lib/archive/lib/collect.ts";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });
const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "install", "base", "tools", "package.json", "bunfig.toml"],
  tests: (w: string) => [
    T(w, "desk.test.ts"),
    T(w, "remind/rule.test.ts"),
    T(w, "remind/patrol.test.ts"),
    T(w, "remind/ops.test.ts"),
    T(w, "work.test.ts"),
    T(w, "read-text.test.ts"),
    T(w, "init.test.ts"),
    T(w, "record-newer.test.ts"),
    T(w, "session.test.ts"),
    T(w, "recovery.test.ts"),
    T(w, "update.test.ts"),
    T(w, "archive/db-version.test.ts"),
  ],
  killMs: 90000,
  mutations: [
    // 机：chat-read.json・changes.jsonl・chat.jsonl
    m(DS, "chat-read：新しい番号でも書き換え止めにしない", "chatReadNewer = true;", "chatReadNewer = false;"),
    m(DS, "chat-read：新しい番号のとき書き込みを止めない", "if (!chatReadNewer) write(chatReadFile", "if (true) write(chatReadFile"),
    m(DS, "chat-read：新しい番号の id を読まない", 'return typeof r.id === "string" ? r.id : null;\n        }', "return null;\n        }"),
    m(DS, "chat-read：新しい番号を判定しない", 'if (classify(r.version, CHAT_READ_VERSION) === "newer") {', 'if (false) {'),
    m(DS, "chat-read：書くとき version を付けない", "write(chatReadFile, { version: CHAT_READ_VERSION, id })", "write(chatReadFile, { id })"),
    m(DS, "changes：読めない行を数えない", "unreadable++;", ""),
    m(DS, "changes：読めない行があっても知らせない", "if (todo === undefined && unreadable) {", "if (false) {"),
    // リマインド reminders.json
    m(RS, "reminders：新しい番号を判定しない", 'classify((o as { version?: unknown }).version, REMIND_VERSION) === "newer"', "false"),
    m(RS, "reminders：新しい番号でも error を付けない（書く側が断らない）", "return { data: empty, newer: ver, ...(\"data\" in v ? { readable: v.data } : {}), error:", "return { data: empty, newer: ver, ...(\"data\" in v ? { readable: v.data } : {}), error: undefined && "),
    m(RS, "reminders：新しい番号の version を控えない（断りの文・異常の文に出せない）", "return { data: empty, newer: ver,", 'return { data: empty, newer: "",'),
    m(RS, "reminders：一番上の知らない欄を、\"__proto__\" を落とす作り方で集める", "const extra = Object.fromEntries(Object.entries(top).filter(([k]) => !TOP_KEYS.includes(k)));", "const extra: Record<string, unknown> = {};\n  for (const k of Object.keys(top)) if (!TOP_KEYS.includes(k)) extra[k] = top[k];"),
    m(RS, "reminders：項目の知らない欄を、\"__proto__\" を落とす作り方で集める", "const unknownOf = (r: Reminder) => Object.fromEntries(Object.entries(r).filter(([k]) => !ITEM_KEYS.includes(k)));", "const unknownOf = (r: Reminder) => {\n    const o: Record<string, unknown> = {};\n    for (const k of Object.keys(r)) if (!ITEM_KEYS.includes(k)) o[k] = (r as any)[k];\n    return o;\n  };"),
    m(RP, "reminders：新しい番号の異常を、読めない表と同じ文にする", "loaded.newer ? `リマインドの表が新しい版の形", "false ? `リマインドの表が新しい版の形"),
    m(RO, "reminders：新しい番号の断りに「消してから」を勧める", "l.newer ? `${basename(env.file)} は新しい版", "false ? `${basename(env.file)} は新しい版"),
    m(RS, "reminders：新しい番号の表を一覧用にも返さない", '...("data" in v ? { readable: v.data } : {}), error', "error"),
    m(RS, "reminders：項目の知らない欄を落とす", "...unknownOf(r) });", "});"),
    m(RS, "reminders：一番上の知らない欄を読まない", "...(Object.keys(extra).length ? { extra } : {}),", ""),
    m(RS, "reminders：書くとき一番上の知らない欄を落とす", "...(data.extra ?? {}),", ""),
    m(RS, "reminders：書くとき version を落とす", "...(data.version !== undefined ? { version: data.version } : {}),", ""),
    m(RS, "reminders：version が null でも受ける", "top.version === null || ", ""),
    m(RS, "reminders：version が 0 以下でも受ける", 'classify(top.version, REMIND_VERSION) !== "ok"', 'classify(top.version, REMIND_VERSION) === "newer"'),
    // 業務の控え work.json
    m(WK, "work：新しい番号を判定しない", 'newer = o.v !== null && classify(o.v, WORK_VERSION) === "newer" ? `v${JSON.stringify(o.v)}` : undefined;', "newer = undefined;"),
    m(WK, "work：新しい番号でも書き込みを止めない", "if (frozen) return;\n", ""),
    m(WK, "work：新しい番号を状態の行に添えない", "return frozen ? `${line}（", "return false ? `${line}（"),
    m(WK, "work：新しい番号のとき状態の行が実際の状態を出さない", "const line = `状態：${cur.on ?", "const line = `状態：${frozen || cur.on ?"),
    m(WK, "work：新しい番号を起動の知らせにしない", "return newer ? `work.json（業務中", "return false ? `work.json（業務中"),
    // config.json
    m(CFF, "config：新しい番号を判定しない", 'return classify(v, CONFIG_VERSION) === "newer" ? JSON.stringify(v) : undefined;', "return undefined;"),
    m(CF, "config：新しい番号を起動の知らせにしない", "if (ver === undefined) return null;", "if (true) return null;"),
    m(IN, "init：新しい番号の config.json にも書く", "if (newerCfg !== undefined) {", "if (false) {"),
    m(SN, "起動の知らせに config.json の新しい版を入れない", "[configNewer(files.config), workNewer(files.work), ...sessionNewerNotes()]", "[workNewer(files.work), ...sessionNewerNotes()]"),
    m(SN, "起動の知らせに work.json の新しい版を入れない", "[configNewer(files.config), workNewer(files.work), ...sessionNewerNotes()]", "[configNewer(files.config), ...sessionNewerNotes()]"),
    m(SN, "起動の知らせに session.json の新しい版を入れない", "[configNewer(files.config), workNewer(files.work), ...sessionNewerNotes()]", "[configNewer(files.config), workNewer(files.work)]"),
    m(SV, "起動の知らせに新しい版の形の知らせをつながない", "...newerFormNotes()]", "]"),
    // session.json
    m(AS, "session：新しい番号を判定しない", 'export const isNewer = (r: Rec) => classify(r.version, SESSION_VERSION) === "newer";', "export const isNewer = (_r: Rec) => false;"),
    m(RV, "起動の立て直し：新しい番号でも届け途中を引き継ぐ", "newer ? [] : (r.pending ?? [])", "(r.pending ?? [])"),
    m(RV, "起動の立て直し：新しい番号でも作業中の続きをやるを頼む", "!newer && !!r.busy && created", "!!r.busy && created"),
    m(RV, "起動の立て直し：新しい番号でも裏の処理の消えた知らせを出す", "newer ? [] : (r.tasks ?? [])", "(r.tasks ?? [])"),
    m(SS, "session：新しい番号の会話も作り直す", "if (isNewer(rec(agent))) {", "if (false) {"),
    m(RC, "session：新しい番号でも保存する", "if (isNewer(r)) return true; // 新しい版の形：書き戻さない", "if (false) return true; //"),
    m(RC, "session：新しい番号でもしまうときに書く（retireFile）", "|| r.id !== id || isNewer(r)) return;", "|| r.id !== id) return;"),
    m(RC, "session：新しい番号でも片付けで書く（scrubFile）", "if (isNewer(r) || !scrub(r)) return;", "if (!scrub(r)) return;"),
    m(RC, "session：新しい番号を秘書に知らせない", "[...cache].filter(([, r]) => isNewer(r))", "[...cache].filter(([, r]) => false)"),
    m(SV, "session：しまわれた側の新しい番号の控えも拾い直す", "if (isNewer(r)) continue;", ""),
    // 保存庫 DB
    m(DB, "DB：新しい user_version でも読み取り専用にしない", "if (uv > CORE_VERSION) asReadOnly(", "if (false) asReadOnly("),
    m(DB, "DB：user_version の比べ方を 1 つずらす", "if (uv > CORE_VERSION) asReadOnly(", "if (uv > CORE_VERSION + 1) asReadOnly("),
    m(DB, "DB：新しい取り込み口の表でも読み取り専用にしない", "else if (newer.length) asReadOnly(", "else if (false) asReadOnly("),
    m(DB, "DB：取り込み口の版を下げる（新しい版も移す）", "    if (from > to) continue;\n", ""),
    m(DB, "DB：取り込み口の新しい版を判定しない", "a.migrate && fromOf(db, a) > toOf(a));\n// 既にある", "a.migrate && false);\n// 既にある"),
    m(DB, "DB：移す前に写さない", "this.backupPath = backupDb(db, path, fromOf(db, up[0]!), toOf(up[0]!), opts.at);", "void 0;"),
    m(DB, "DB：上げる移行が落ちても読み取り専用にせず投げる（起こし直しを繰り返す）", "          const bak = this.backupPath;\n          if (bak === undefined) {", "          const bak = this.backupPath;\n          if (true) {"),
    m(DB, "DB：上げる移行のない普段の起動の失敗も読み取り専用にする（一時的な失敗が戻らない）", "          if (bak === undefined) {\n            db.close();\n            throw e;\n          }\n", ""),
    m(DB, "DB：失敗した移行の控えを消さない（ディスクを埋める）", "            rmSync(bak, { force: true });", "            void 0;"),
    m(DB, "DB：失敗した移行の控えの場所を残す", "          this.backupPath = undefined;\n          asReadOnly(", "          asReadOnly("),
    m(DB, "DB：前の控えを使い回す（同じ名前があれば新しく取らない）", "  const tmp = `${out}.tmp`;\n  try {", "  if (existsSync(out)) return out;\n  const tmp = `${out}.tmp`;\n  try {"),
    m(DB, "DB：残った .tmp を消さない（組を問わず）", "n.endsWith(\".tmp\")) rmSync(join(dir, n), { force: true });", "n.endsWith(\".tmp\")) void 0;"),
    m(DB, "DB：起動のとき .tmp を掃除しない", "if (path !== \":memory:\") sweepBackupTmp(path);", "void 0;"),
    m(DB, "DB：控えそのものも消す（.tmp だけでない）", "if (n.startsWith(head) && n.endsWith(\".tmp\")) rmSync", "if (n.startsWith(head)) rmSync"),
    m(DB, "DB：今回の旧・新の組の .tmp しか消さない", "if (n.startsWith(head) && n.endsWith(\".tmp\")) rmSync", "if (n.startsWith(head) && n.endsWith(\".tmp\") && n.includes(\"-v1-to-v2-\")) rmSync"),
    m(DB, "DB：同じ名前の前の .tmp を消さずに写す", "    rmSync(tmp, { force: true });\n    db.query(", "    db.query("),
    m(DB, "DB：同じ名前がフォルダでも置き換えを試みる（確かめない）", "if (existsSync(out) && !statSync(out).isFile()) throw", "if (false) throw"),
    m(DB, "DB：数でない取り込み口の版を、新しい版として扱わない", "? Number(v) : Infinity;", "? Number(v) : 0;"),
    m(DB, "DB：写せなくても移す", "          ok = false;\n", ""),
    m(DB, "DB：初めて作る表（from 0）でも写す", "fromOf(db, a) >= 1 && fromOf(db, a) < toOf(a)", "fromOf(db, a) < toOf(a)"),
    m(DB, "DB：上げる移行でないとき（同じ版）も写す", "fromOf(db, a) >= 1 && fromOf(db, a) < toOf(a)", "fromOf(db, a) >= 1 && fromOf(db, a) <= toOf(a)"),
    m(DB, "DB：空きの検査をしない", "if (free(dir) < size * 1.2) throw", "if (false) throw"),
    m(DB, "DB：空きの検査の倍率を外す", "free(dir) < size * 1.2", "free(dir) < size"),
    m(DB, "DB：同じ名前の控えがあれば投げる（置き換えない）", "if (existsSync(out) && !statSync(out).isFile()) throw", "if (existsSync(out)) throw"),
    m(DB, "DB：写し損ねた途中のファイルを消さない", "      rmSync(tmp, { force: true });\n", ""),
    // 起動し直すと届け物を失う会話・DB を開く間の猶予
    m("engine/lib/core/update.ts", "更新：新しい版の控えで届け物を持つ会話も手すきと数える", '|| r.holds) return false;', ') return false;'),
    m(SS, "holdsNewer：新しい版の控えでなくても数える", "&& isNewer(rec(s.agent));", ";"),
    m(SS, "holdsNewer：届け物を持っていなくても数える", "!!s.blocked && s.waiting.length > 0 &&", "!!s.blocked &&"),
    m("engine/lib/archive/lib/health.ts", "収集役：DB を開く間の猶予を見ない", "&& !(st.busy_until !== undefined && now < st.busy_until);", ";"),
    m("engine/lib/archive/lib/health.ts", "収集役：猶予の上限を過ぎても猶予にする", "now < st.busy_until", "true"),
    m(CO, "収集：読み取り専用のあいだの待ちを 1 分にしない", "if (this.d.readOnly?.() != null) return MIN;", ""),
    m(CO, "収集：読み取り専用でも読む", "    if (ro !== null) {\n", "    if (false) {\n"),
    m(CO, "収集：読み取り専用の異常を開かない", "this.d.alerts(\"all\").open(READONLY_KIND, ro);", "void ro;"),
  ],
};

// エージェントのフォルダの session.json（設計 4 章）。サーバーだけが書く。
// 形の番号 version：無い＝1（エンジンは書き足さない）。今のコードより新しい番号は、新しい版が書いたもの：今の会話 ID は読んで使うが、どこにも書き戻さない
// （保存・しまう・片付けのどれも）。書き戻さないので、届け途中・作業中（pending・busy・tasks）は起動のときに引き継がない（読んで配ると、起動のたびに繰り返す。core/recovery.ts）。起動のとき秘書に知らせる（sessionNewerNotes）
import { existsSync, readFileSync, renameSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { DefText } from "../core/agent-types.ts";
import { SESSION_VERSION, isNewer, type Cover, type Kind, type Last, type Rec, type Saved } from "../core/agent-state.ts";
import { AGENTS_DIR, agentDir } from "./paths.ts";
import { log } from "../core/util.ts";

export type { Cover, DefText, Kind, Last, Rec, Saved };
export { isNewer };

const cache = new Map<string, Rec>();
const dirty = new Set<string>();
let timer: ReturnType<typeof setTimeout> | null = null;
let failSince = 0; // 書けなくなった時刻（続いたら画面に出す）

const file = (agent: string) => join(agentDir(agent), "session.json");
const unread = new Set<string>(); // session.json を読めなかったエージェント（OneDrive などの未ダウンロードの可能性）。この間は書き戻さない

// 控えをファイルから読む。無い（ENOENT）・壊れているは空の控え。読めない（未ダウンロードなど）は、
// 空の控えを書き戻すと届け途中・作業中を失うので、unread に印を付けて書き戻さない
function readRecFile(f: string): { rec: Rec; unread?: true } {
  let text: string;
  try {
    text = readFileSync(f, "utf8");
  } catch (e) {
    return (e as NodeJS.ErrnoException)?.code === "ENOENT" ? { rec: {} } : { rec: {}, unread: true };
  }
  try {
    const v = JSON.parse(text);
    return { rec: v && typeof v === "object" && !Array.isArray(v) ? v : {} };
  } catch {
    return { rec: {} }; // 壊れている：今までどおり空として扱う
  }
}
// 読めない・オブジェクトでない控えは空として扱う（書き戻すかは write が決める）
function readRec(f: string): Rec {
  return readRecFile(f).rec;
}

// 動いているエージェントの控え（読んだら手元に持ち、書き換えたら save・saveSoon で書く）
export function rec(agent: string): Rec {
  let r = cache.get(agent);
  if (!r) {
    const got = readRecFile(file(agent));
    cache.set(agent, (r = got.rec));
    if (got.unread) unread.add(agent);
    if (isNewer(r)) log(`[${agent}] session.json が新しい版の形（version ${JSON.stringify(r.version)}）。この版は ${SESSION_VERSION} までしか読めないので、読むだけで書き換えない`);
  }
  return r;
}

// 読めなかった控えを読み直す（OneDrive などの未ダウンロードが終わったかもしれない）。読めるようになっていれば、
// 読めた中身を手元の控えにして（起動し直したときと同じ扱い）、以後は普通に書く。戻したエージェントの名前を返す。
// 呼ぶ場所は見回り（boot/server.ts）。rec は何度も呼ばれるので、その中では読み直さない
export function retryUnreadRecs(): string[] {
  const back: string[] = [];
  for (const agent of [...unread]) {
    const got = readRecFile(file(agent));
    if (got.unread) continue;
    unread.delete(agent);
    const r = cache.get(agent);
    if (r) {
      for (const k of Object.keys(r)) delete (r as Record<string, unknown>)[k];
      Object.assign(r, got.rec);
      if (isNewer(r)) log(`[${agent}] session.json が新しい版の形（version ${JSON.stringify(r.version)}）。この版は ${SESSION_VERSION} までしか読めないので、読むだけで書き換えない`);
    }
    log(`[${agent}] session.json が読めるようになったので読み直した（読めないあいだに作った控えは書き戻していない）`);
    back.push(agent);
  }
  return back;
}

// 起動のとき秘書に知らせる文：読めなかった控え（エージェントごと）
export const sessionUnreadNotes = (): string[] =>
  [...unread].map((a) => `${a} の session.json を読めなかった（OneDrive などの未ダウンロードのファイルかもしれない）。読めるようになるまで控えは書き換えないので、届け途中・作業中の控えは引き継がない。読めるようになれば自動で読み直す。ユーザーに伝える`);

// 起動のとき秘書に知らせる文：手元に持っている控えのうち、新しい版の形だったもの（エージェントごと）
export const sessionNewerNotes = (): string[] =>
  [...cache].filter(([, r]) => isNewer(r)).map(([a, r]) => `${a} の session.json が新しい版の形（version ${JSON.stringify(r.version)}）だった。この版のエンジンは version ${SESSION_VERSION} までしか読めないので、会話の ID は読んで使うが、控えは書き換えない（届け途中・作業中の控えは引き継がない。定義が変わったという知らせが繰り返されることがある。画面の「会話を作り直す」も、新しい ID を残せないので断る）。エンジンを新しい版へ上げるまでこのまま。ユーザーに伝える`);

// 手元に持たずに読む（しまわれたエージェントの名前を出すときなど。持つと、戻したときに空の控えで上書きしてしまう）。
// しまわれていれば、移った先（agents\_retired\<名前>\）の控えを読む
export const peek = (agent: string): Rec => cache.get(agent) ?? readRec(existsSync(file(agent)) ? file(agent) : retiredPath(agent));
// しまった先の控えだけを読む（画面の「しまったもの」。手元の控えは見ない：消したばかりの同じ名前のエージェントの控えが残っていることがある）
const retiredPath = (agent: string) => join(AGENTS_DIR, "_retired", agent, "session.json");
export const peekRetired = (agent: string): Rec => readRec(retiredPath(agent));

// 届け途中・作業中の控えを外す（しまったときに送り主へ知らせ済みのもの。戻したあとに、届け直したり「続きをやる」を送ったりしない）
export function scrub(r: Rec) {
  const had = !!(r.pending || r.busy || r.tasks || r.watches || r.pid);
  r.pending = r.busy = r.tasks = r.watches = r.pid = undefined;
  return had;
}
// 戻された：上に加えて、しまった時刻も外す
export function unretire(r: Rec) {
  const had = scrub(r) || !!r.retiredAt;
  r.retiredAt = undefined;
  return had;
}
// 起動時に、しまったものの控えを片付ける。書き直すと更新時刻（しまった日の代わり）が今になるので、しまった時刻がなければ先に書く
export function scrubFile(f: string) {
  if (!existsSync(f)) return;
  const r = readRec(f);
  if (isNewer(r) || !scrub(r)) return;
  if (typeof r.retiredAt !== "string") r.retiredAt = new Date(statSync(f).mtimeMs).toISOString();
  try {
    writeFileSync(f, JSON.stringify(r, null, 1));
  } catch {}
}

// しまわれた：移った先の控えから届け途中・作業中を外し、しまった時刻を書く。
// 読めない控えと、別の会話の控え（前にしまった同じ名前のフォルダが残っていて、今回は別の名前でしまった・消した）は触らない
export function retireFile(f: string, id: string | undefined) {
  let r: Rec;
  try {
    r = JSON.parse(readFileSync(f, "utf8"));
  } catch {
    return;
  }
  if (!r || typeof r !== "object" || Array.isArray(r) || r.id !== id || isNewer(r)) return;
  scrub(r);
  r.retiredAt = new Date().toISOString();
  try {
    writeFileSync(f, JSON.stringify(r, null, 1));
  } catch {}
}

function write(agent: string) {
  const r = cache.get(agent);
  // フォルダがない（しまわれて、フォルダごと移された）なら書かない。作り直すと、空のエージェントのフォルダが残るため
  if (!r || !existsSync(agentDir(agent))) return true;
  if (isNewer(r)) return true; // 新しい版の形：書き戻さない（書いたことにして、控えの書き直し待ちから外す）
  if (unread.has(agent)) return true; // 読めなかった控え：中身を確かめていないので書き戻さない（空で上書きすると、届け途中・作業中を失う）
  const f = file(agent);
  try {
    writeFileSync(f + ".tmp", JSON.stringify(r, null, 1));
    renameSync(f + ".tmp", f);
    return true;
  } catch (e) {
    // 一時的に書けない（ほかのプログラムが開いているなど）。投げると、渡したあとなのに失敗に見えるので、あとで書き直す
    if (!failSince) (failSince = Date.now()), log(`${f} を書けない（あとで書き直す）: ${e}`);
    return false;
  }
}

export function flush() {
  if (timer) clearTimeout(timer), (timer = null);
  for (const a of [...dirty]) if (write(a)) dirty.delete(a);
  if (dirty.size) timer = setTimeout(flush, 2000);
  else failSince = 0;
}

// すぐ書く（書く前にサーバーごと止まると困るもの：届け途中・作業中）
export function save(agent: string) {
  dirty.add(agent);
  flush();
}

export function saveSoon(agent: string) {
  dirty.add(agent);
  timer ??= setTimeout(flush, 2000);
}

// しまわれたエージェントの控えを手放す（フォルダが戻されたら、次に読むときにファイルから読み直す）
export function forget(agent: string) {
  if (dirty.has(agent)) flush();
  cache.delete(agent);
  dirty.delete(agent);
  unread.delete(agent);
}

export const saveError = () => (failSince && Date.now() - failSince > 30_000 ? "session.json を書けない（届け途中の控えが残らない）" : "");

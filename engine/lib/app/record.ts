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
// 読めない・オブジェクトでない控えは空として扱う
function readRec(f: string): Rec {
  try {
    const v = JSON.parse(readFileSync(f, "utf8"));
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

// 動いているエージェントの控え（読んだら手元に持ち、書き換えたら save・saveSoon で書く）
export function rec(agent: string): Rec {
  let r = cache.get(agent);
  if (!r) {
    cache.set(agent, (r = readRec(file(agent))));
    if (isNewer(r)) log(`[${agent}] session.json が新しい版の形（version ${JSON.stringify(r.version)}）。この版は ${SESSION_VERSION} までしか読めないので、読むだけで書き換えない`);
  }
  return r;
}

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
  const had = !!(r.pending || r.busy || r.tasks || r.pid);
  r.pending = r.busy = r.tasks = r.pid = undefined;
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
}

export const saveError = () => (failSince && Date.now() - failSince > 30_000 ? "session.json を書けない（届け途中の控えが残らない）" : "");

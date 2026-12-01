// 業務中・業務外と、最後にユーザーが画面を見た時刻（設計 6 章「業務中・業務外」）。控えは時計の家の work.json { v, on, since, lastSeen }。
// v は版（無ければ v1。形の意味を変えるときだけ上げる）。書くのも読むのもエンジンだけ（外の道具は読まない）。
// 今のコードより新しい v（整数でないものも）は、新しい版が書いたものなので、書き換えない（読み取り専用。業務中・時刻なしで動き、手元では切り替わるが起動し直すと戻る。
// 起動のとき秘書に知らせ（workNewer）、リマインドの状態の行にも断りを添える）。
// 業務外の間は、秘書の机からの通知を止める（urgent のものは届く）。TODO・チャットの書き込みは止めない。
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { clockHome } from "../os/app-home.ts";
import { log } from "../core/util.ts";
import { classify } from "../core/form.ts";

export type Work = { on: boolean; since: string; lastSeen: string };
export const WORK_VERSION = 1;
export const WORK_FILE = join(clockHome(), "work.json"); // 時計の家（CLOCK_HOME → %LOCALAPPDATA%/hisho/clock）

// 無い・読めない・形の違う欄は、業務中・時刻なしとして扱う（入れたばかりで通知が止まっていることがないように）。
// 知らない版（v が 1 以外。v が無いものは v1）も同じく扱い、記録に残す（エンジンは落とさない。落ちると全員の会話が止まるため）。
// 新しい版（newer）のときは、書き換えない：load が newer を返し、save は何もしない。v が 0 以下・null のものは、形の意味が分からないので次に書くときに v1 で上書きする
export function loadWork(file = WORK_FILE): { work: Work; newer?: string } {
  let o: any = null;
  let newer: string | undefined;
  try {
    o = JSON.parse(readFileSync(file, "utf8"));
  } catch {}
  if (o && typeof o === "object" && "v" in o && o.v !== WORK_VERSION) {
    newer = o.v !== null && classify(o.v, WORK_VERSION) === "newer" ? `v${JSON.stringify(o.v)}` : undefined;
    log(`[業務] work.json の版 v${JSON.stringify(o.v)} は読めない（この版は v${WORK_VERSION}）。業務中・時刻なしとして始める${newer ? "（新しい版の形なので、書き換えない）" : ""}: ${file}`);
    o = null;
  }
  const at = (v: unknown) => (typeof v === "string" && !isNaN(Date.parse(v)) ? v : "");
  return { work: { on: o?.on !== false, since: at(o?.since), lastSeen: at(o?.lastSeen) }, ...(newer ? { newer } : {}) };
}
export const readWork = (file = WORK_FILE): Work => loadWork(file).work;
// 新しい版が書いた work.json なら、秘書に知らせる文（そうでなければ null）
export function workNewer(file = WORK_FILE): string | null {
  const { newer } = loadWork(file);
  return newer ? `work.json（業務中・業務外の控え）が新しい版の形（${newer}）だった。この版のエンジンは v${WORK_VERSION} までしか読めないので、業務中として始め、手元では切り替えても work.json は書き換えない（起動し直すと業務中に戻る）。エンジンを新しい版へ上げるまでこのまま。ユーザーに伝える` : null;
}

// 「11/15 18:40」（日本の時刻）
export const workTime = (iso: string) => {
  const d = new Date(iso);
  if (!iso || isNaN(d.getTime())) return "";
  const p = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${g("month")}/${g("day")} ${g("hour")}:${g("minute")}`;
};

// ---------------- サーバーが持つ今の状態 ----------------

const first = loadWork();
let cur = first.work;
const frozen = first.newer; // 新しい版が書いた work.json を読んだ：書き換えない（再起動するまで）
export const work = (): Readonly<Work> => cur;

function save() {
  if (frozen) return;
  try {
    mkdirSync(clockHome(), { recursive: true });
    const tmp = `${WORK_FILE}.tmp`;
    writeFileSync(tmp, JSON.stringify({ v: WORK_VERSION, ...cur }, null, 2));
    renameSync(tmp, WORK_FILE);
  } catch (e) {
    // 書けなくても、動いている間は手元の状態で動く（次に書けたときに直る）
    log(`[業務] work.json を書けない: ${e}`);
  }
}

// 切り替える。変わらなければ false（何もしない）
export function setWork(on: boolean): boolean {
  if (cur.on === on) return false;
  cur = { ...cur, on, since: new Date().toISOString() };
  save();
  return true;
}

// ユーザーが画面を見た（画面が前に出ている間、1 分ごとに届く）
export function seenNow() {
  cur = { ...cur, lastSeen: new Date().toISOString() };
  save();
}

// 見回りが秘書宛てのリマインドの最後に添える 1 行（今の状態と、最後に画面を見た時刻）
export function workLine(): string {
  const since = workTime(cur.since);
  const seen = workTime(cur.lastSeen);
  const line = `状態：${cur.on ? "業務中" : "業務外"}${since ? `（${since} から）` : ""}${seen ? `。最後に画面を見た時刻は ${seen}` : ""}`;
  return frozen ? `${line}（work.json が新しい版の形 ${frozen} なので保存しない。起動し直すと業務中に戻る）` : line;
}

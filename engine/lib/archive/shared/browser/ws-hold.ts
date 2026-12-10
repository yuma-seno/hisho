// WebSocket がすり抜けたとき、専用プロファイルの Edge を開くのを止める印（止める単位は、読む先ごとではなく Edge のプロファイル 1 つ）。
// 印は DATA_DIR/ws-hold のファイル。すり抜けを記録したその場（browser.ts の onEscape）で書く。収集役・login.ts・backfill のどの経路でも同じ場所で書かれ、
// openBrowser が Edge を起こす直前に見て断る（EdgeHeld）。収集役や supervise が起こし直されても残る。解くのは人（daemon/ws-leak.ts release）だけ。
// 判断は「ファイルがあるか」だけ（中身は表示用。壊れていても、空でも止まる）。書き方も、決まった名前に直接書くだけ（途中で落ちても、ファイルがあれば止まる）。
// 書けなかったときは、そのプロセスの中だけで止める（メモリ）。ほかのプロセスはまた Edge を開いてしまうが、それは受け入れる（書けないほど壊れた環境では、止める手段がほかにない）。
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { WS_HOLD_PATH } from "../../lib/paths.ts";

export type Hold = { since: number; detail: string; raw: string; persisted: boolean };

// 解き方（知らせ・断りの文に付ける。解くのはユーザーの判断のあと。秘書・エージェントは自分では流さない）
export const RELEASE_HOWTO = `ユーザーが判断してから解く（秘書・エージェントは自分では流さない）：hisho archive ws-leak release`;

let mem: Hold | null = null; // 印を書けなかったときだけ使う

// 印を書く。書けたら true（書けなければメモリに持って false）。内容はホスト名・時刻・理由だけ（URL のクエリ・トークンは入れない）
export function markHeld(info: { hosts: string[]; detail: string }, path = WS_HOLD_PATH, now = Date.now()): boolean {
  const raw = JSON.stringify({ since: now, hosts: info.hosts.slice(0, 5), detail: info.detail.slice(0, 300) });
  try {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, raw);
    return true;
  } catch {
    mem = { since: now, detail: info.detail.slice(0, 300), raw, persisted: false };
    return false;
  }
}

// いま止めているか（ファイルとメモリの両方。なければ null）。読めなくても、ファイルがあれば止めている
export function heldNow(path = WS_HOLD_PATH): Hold | null {
  if (existsSync(path)) {
    let raw = "";
    try { raw = readFileSync(path, "utf8"); } catch {}
    let since = 0, detail = "";
    try {
      const j = JSON.parse(raw);
      since = typeof j?.since === "number" ? j.since : 0;
      detail = typeof j?.detail === "string" ? j.detail : "";
    } catch {}
    return { since, detail: detail || "理由は読めない", raw, persisted: true };
  }
  return mem;
}

// 解く（ファイルを消す）。止めていたら true。メモリの控えも捨てる（このプロセスの中の止めも解く）
export function clearHold(path = WS_HOLD_PATH): boolean {
  const had = existsSync(path) || mem !== null;
  try {
    rmSync(path, { force: true });
  } catch {} // 置き場所の親がファイルなどで消せなくても（Bun の Linux では ENOTDIR が EFAULT として出る）、解けないだけで投げない
  mem = null;
  return had;
}

// 印で Edge を開けない（openBrowser が投げる）。取得側は、これを「取れなかった」失敗に数えない（トークンの異常・取り直しの失敗の数を増やさない）
export class EdgeHeld extends Error {
  constructor(public hold: Hold) {
    super(`WebSocket のすり抜けで Edge を開くのを止めている（${hold.detail}）。解くには、${RELEASE_HOWTO}`);
    this.name = "EdgeHeld";
  }
}

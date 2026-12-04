// 全エージェント停止中（Web 画面の「全エージェントを止める」）の控え（設計 5 章）。data/agents.paused があり、中身は止めた時刻（ISO 8601）。
// トレイの一時停止（pause.request）と違い、サーバーは止めない：止めると Web 画面そのものが届かず、再開をブラウザからできなくなる。
// 控えを data/ に置くので、停止中にサーバーが落ちて見守り役が起こし直しても止まったままになる。読むのは起動時に 1 回だけ
// （boot/server.ts が recoverAtBoot のあとに気づく）。届けを止める門は配達の層（core/delivery.ts の Sess）に 1 か所だけ置く。
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { AGENTS_PAUSED, DATA } from "./paths.ts";
import { log } from "../core/util.ts";

export type Pause = { on: boolean; since: string };

// 無い・読めない・時刻でない中身は「停止中（時刻なし）」とする。在ることだけで止まっていると見るので、中身が壊れていても止まったままになる
// （止まっているのに起こすほうが害が大きい）
function load(): Pause {
  let text: string;
  try {
    text = readFileSync(AGENTS_PAUSED, "utf8").trim();
  } catch {
    return { on: false, since: "" };
  }
  return { on: true, since: isNaN(Date.parse(text)) ? "" : text };
}

let cur: Pause = load();
export const pause = (): Readonly<Pause> => cur;
export const paused = () => cur.on;

// 止める（on=true）・再開する（on=false）。変わらなければ false。書けなくても、動いている間は手元の状態で動く（起動し直すと戻る）
export function setPaused(on: boolean): boolean {
  if (cur.on === on) return false;
  const since = new Date().toISOString();
  cur = on ? { on: true, since } : { on: false, since: "" };
  try {
    if (on) {
      mkdirSync(DATA, { recursive: true });
      writeFileSync(AGENTS_PAUSED, since);
    } else if (existsSync(AGENTS_PAUSED)) unlinkSync(AGENTS_PAUSED);
  } catch (e) {
    log(`[停止] 控え（${AGENTS_PAUSED}）を書けない: ${e}。動いている間は手元の状態で動く`);
  }
  return true;
}

// 更新の見張り：新しい版が入った（current の先が自分の版と違う）のに気づいたら、手すきを待って起こし直す（設計「更新の流れ」）。
// 時機の決まりは core/update.ts。ここは、時計・状態・起こし直しを受けて 1 回ごとに進める（試験は全部差し替える）。
// 悪い版（引き継ぎに失敗した版）の控えも、ここで読み書きする（見守り役とサーバーの両方が使う）
import { realpathSync } from "node:fs";
import { rm } from "node:fs/promises";
import { basename, join } from "node:path";
import { CAP_MS, nextIdleSince, QUIET_MS, updateDue } from "../core/update.ts";
import { appHome } from "../os/app-home.ts";
import { SELF_ROOT } from "./self-cmd.ts";
import * as stage from "../../../install/stage.cjs";

// ---------------- 悪い版の控え（<hisho の家>/bad-versions.json。版の置き場の名前の配列。読み書きは install/stage.cjs。入れ直しで新しく写した版は、そこで外れる） ----------------

export const badVersionsFile = (home: string) => join(home, "bad-versions.json");
export const readBadVersions = (home: string): string[] => stage.readBadVersions(home);
export const addBadVersion = (home: string, name: string) => stage.addBadVersion(home, name);

// ---------------- 新しい版が入っているか ----------------

// 版の写しから動いているときだけ見る（リポジトリから動かしているときは常に false）。読めない・悪い版は false（stage.cjs の drifted）
export const driftedNow = (home: string = appHome("hisho"), selfDir: string = SELF_ROOT): boolean => stage.drifted(home, selfDir, readBadVersions(home));
// サーバーが見る：見守り役の下（--supervised）で動いているときだけ、新しい版が入っているか見る（見守り役なしの hisho run は、起こし直しても戻ってこない）
export const driftedIfSupervised = (argv: string[], drifted: () => boolean = () => driftedNow()): boolean => argv.includes("--supervised") && drifted();
// いま current が指している版の名前（悪い版の控えに書く名前）。読めなければ null
export const currentVersionName = (home: string = appHome("hisho")): string | null => {
  const t = stage.currentTarget(home);
  return t ? basename(t) : null;
};

// 引き継ぎに失敗して戻るとき：current を、いま動いている自分の版へ戻す（次のログオン・収集の task・hisho start が、悪い版を動かさないように）。
// tried（引き継ぎ先として試していた版の置き場所の名前。読めなければ null）を渡したときは、current がまだそれを指しているときだけ戻す
// （試している間に人が hisho update --to で別の版へ切り替えたものを、黙って戻さない）。戻したら true、戻さなかったら false
export const restoreCurrent = (home: string = appHome("hisho"), selfDir: string = SELF_ROOT, tried?: string | null): boolean => {
  if (tried !== undefined && currentVersionName(home) !== tried) return false;
  stage.flipCurrent(home, basename(realpathSync(selfDir)));
  return true;
};
// 古い版の写しを片づける（見守り役が、新しい版のサーバーが使える状態になったときに 1 回だけ呼ぶ）：current・current.prev（1 つ前）・使用中の版を残す。
// 自分の版が current と同じときだけ（違うなら、引き継ぎの途中か、新しい版が張り替わる前：何もしない）。版の写しの外（リポジトリから動かしている）でも何もしない。
// 消し残しは、次の入れ替え・起こし直しのときに消える。プロセスの一覧は、先に非同期で取り（Windows のみ）、中身は fs.promises.rm で消す（見守り役のイベントループを止めない）
export const sweepVersions = async (
  home: string = appHome("hisho"),
  selfDir: string = SELF_ROOT,
  log: (m: string) => void = () => {},
  listProcs: () => Promise<stage.Proc[] | null> = stage.listProcessesAsync,
): Promise<void> => {
  if (!stage.isVersionCopy(home, selfDir)) return;
  const self = basename(realpathSync(selfDir));
  const cur = stage.currentTarget(home);
  if (!cur || basename(cur) !== self) return;
  const procs = await listProcs();
  const r = stage.cleanupVersions(home, { keep: 2, protect: [self], deferRemove: true }, { procs: () => procs });
  if (r.skipped) return void log(`古い版の写しは消さなかった（${r.skipped}）`);
  for (const p of r.toRemove) await rm(p, { recursive: true, force: true }).catch(() => {}); // 消せなくても、.complete は無いので、次の片づけで消える
  if (r.removed.length) log(`古い版の写しを消した：${r.removed.join("・")}`);
  if (r.inUse.length) log(`古い版の写しが使用中なので残した：${r.inUse.join("・")}`);
};
// 自分（見守り役・サーバー）が動いている間、版のフォルダに使用中の印を置く（写しの外では何もしない）
export const markSelfInUse = (home: string = appHome("hisho"), selfDir: string = SELF_ROOT) => stage.markInUse(home, selfDir);

// ---------------- 見張り ----------------

export type UpdateWatchDeps = {
  drifted: () => boolean;
  allIdle: () => boolean;
  now: () => number;
  restart: () => void; // 起こし直す（RESTART_REQ と同じ shutdown(exitRestart)）
  log: (m: string) => void;
  capMs?: number;
  quietMs?: number;
};
// 戻り値の tick() を一定の間隔（既定 30 秒）で呼ぶ。起こし直しは 1 回だけ
export function createUpdateWatch(d: UpdateWatchDeps) {
  const capMs = d.capMs ?? CAP_MS;
  const quietMs = d.quietMs ?? QUIET_MS;
  let since: number | null = null;
  let idleSince: number | null = null;
  let fired = false;
  return {
    tick() {
      if (fired) return;
      if (!d.drifted()) {
        since = idleSince = null; // 版が戻った・悪い版になった：待つのをやめる
        return;
      }
      const now = d.now();
      if (since === null) {
        since = now;
        d.log("新しい版が入っているのに気づいた（手すきを待って起こし直す）");
      }
      const allIdle = d.allIdle();
      idleSince = nextIdleSince(idleSince, allIdle, now);
      if (!updateDue({ since, now, allIdle, idleSince, capMs, quietMs })) return;
      fired = true;
      d.log(now - since >= capMs ? "新しい版に気づいてから上限の時間がたったので、起こし直す" : "全員が手すきなので、新しい版で起こし直す");
      d.restart();
    },
  };
}

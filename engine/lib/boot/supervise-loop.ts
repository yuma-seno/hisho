// 見守り役の本体の繰り返し（service.ts の supervise から呼ぶ）。サーバーを子として起こし、終わり方を見て、起こし直す・待つ・引き継ぐ・終わる。
// ファイル・プロセス・時計は全部 deps で受ける（試験は本物を起こさない）。
//
// 試用中（probation）：古い版の見守り役に --handoff で起こされた見守り役は、サーバーが使える状態になる（ready）まで試用中。
//   試用中にサーバーが終わったら、落ち続けた印（PAUSE_REQ）も何も共有の置き場に書かず、終了コード 1 で終わる。
//   後始末（落ち続けた印を消す・current を戻す・SUPERVISOR_PID を戻す）は、古い見守り役が引き継ぎの失敗として行う。試用が明けたら、普通の見守り役
import type { Phase } from "../os/tray/menu.ts"; // 型だけ

export const EXIT_RESTART = 75; // サーバーがこれで終わったら、見守り役はすぐ起こし直す
export const POLL_MS = 200; // サーバーが使える状態になったかを見る間隔

export type LoopDeps = {
  probation: boolean;
  stopRequested: () => boolean; // STOP_REQ がある
  restartRequested: () => boolean; // RESTART_REQ がある
  pausedWhy: () => string | null; // PAUSE_REQ の中身（"" は一時停止、"crashed" は落ち続けた）。頼みが無ければ null
  clearPauseAndRestart: () => void; // 再開：PAUSE_REQ・RESTART_REQ を消す
  writePause: (why: string) => void; // PAUSE_REQ を書く
  drifted: () => boolean; // 新しい版が入っているか
  handOff: () => Promise<"handed" | "stay">;
  spawnServer: () => { pid: number; exited: Promise<number> };
  ready: (serverPid: number) => boolean; // そのサーバーが使える状態か（サーバーが起動の最後に置く印）
  killWorkspace: () => void; // 会話のプロセスを止める
  tray: { set: (p: Phase) => void };
  sleep: (ms: number) => Promise<void>;
  now: () => number;
  log: (m: string) => void;
  // 古い版の写しを片づける（新しい版のサーバーが使える状態になったとき、1 回だけ。待たずに動かし、投げても起動は止めない。消し残しは、次の入れ替え・起こし直しで消える）
  sweepVersions?: () => Promise<void>;
};

// 戻り値：0 ＝ 普通に終わった（止めてと頼まれた・引き継いだ）、1 ＝ 試用中にサーバーが使える状態になる前に終わった（何も書かずに終わる）
export async function superviseLoop(d: LoopDeps): Promise<0 | 1> {
  const crashes: number[] = [];
  let probation = d.probation;
  let next: Phase = "starting";
  let afterRestart = false; // 起こし直しで止まったあとか（新しい版が入っていれば、起こす前に引き継ぐ）
  while (!d.stopRequested()) {
    // 一時停止中・落ちて止まっている間は、頼みのファイルが消える（再開）か、起こし直す・止める頼みが来るまで待つ
    const why = d.pausedWhy();
    if (why !== null) {
      if (why !== "crashed") d.log("一時停止した（再開を待つ）");
      for (let w = why; w !== null && !d.stopRequested() && !d.restartRequested(); w = d.pausedWhy()) {
        d.tray.set(w === "crashed" ? "crashed" : "paused");
        await d.sleep(500);
      }
      if (d.stopRequested()) break;
      d.clearPauseAndRestart();
      crashes.length = 0;
      d.log("再開する");
      next = "starting";
    }
    if (afterRestart && !d.stopRequested() && d.drifted()) {
      afterRestart = false;
      d.tray.set("restarting");
      if ((await d.handOff()) === "handed") break; // 新しい版の見守り役が SUPERVISOR_PID を持っている（トレイも向こうが出す）
    }
    afterRestart = false;
    d.tray.set(next);
    const child = d.spawnServer();
    const st: { code?: number } = {};
    void child.exited.then((c) => (st.code = c));
    let running = false;
    // サーバーが使える状態になったら（起動の最後の印）動作中。試用もここで明ける
    while (st.code === undefined) {
      if (!running && d.ready(child.pid)) {
        running = true;
        probation = false;
        d.tray.set("running");
        const sweep = d.sweepVersions; // 入れ替えが済んで、新しい版が動き出した：古い版を片づける（待たない）
        if (sweep) void Promise.resolve().then(sweep).catch((e) => d.log(`古い版の片づけに失敗した（${e instanceof Error ? e.message : String(e)}）`));
      }
      await Promise.race([child.exited, d.sleep(POLL_MS)]);
    }
    const code = st.code;
    next = "restarting";
    if (probation && !d.stopRequested()) {
      d.log(`引き継いだ新しい版のサーバーが、使える状態になる前に終わった（終了コード ${code}）。何も書き残さず終わる（古い版の見守り役が戻る）`);
      return 1;
    }
    if (code === 0) break; // 止めてと頼まれた
    if (code === EXIT_RESTART) {
      afterRestart = true;
      if (d.pausedWhy() === null) d.log("起こし直す"); // 一時停止のときは、次の回で待つ
      continue;
    }
    d.log(`サーバーが落ちた（終了コード ${code}）。会話のプロセスを止める`);
    d.tray.set("restarting");
    d.killWorkspace();
    crashes.push(d.now());
    while (crashes[0] < d.now() - 60_000) crashes.shift();
    if (crashes.length >= 3) {
      d.log("1 分に 3 回落ちたので、起こし直すのをやめた（直してから、トレイの「再開」か start で起こす）");
      d.writePause("crashed");
      continue;
    }
    await d.sleep(2000);
  }
  return 0;
}

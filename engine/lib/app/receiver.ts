// 保存庫の受信機の親（archive/daemon/supervise.ts。収集役・Edge・取り込み口の子を持つ）の見回り。サーバーが 1 分ごとに呼ぶ。
// 親はサーバーの子ではない（サーバーのジョブから切り離して起こす。サーバーを起こし直しても、Edge と収集役は止まらない）。
// 見るのは、錠（supervise.pid）の持ち主が親として生きているか・版の印（supervise.ver）が今の版と同じか。
// - 居ない：.core を今の版へ張り直してから、親を切り離して起こす（親は <家>/.core/daemon/supervise.ts）
// - 居るが古い版：.core を張り直して待つ（親は 30 秒ごとに .core を見て、版が違えば子を止めて終わる。終わったら次の見回りで新しい版を起こす）。5 分たっても居座れば [異常]
// - 起こしたのに次の見回りで居ない：失敗。3 回続けたら [異常]、今の版の親が居れば [直った]
// 錠・時計・起こし方は差し込む（試験は全部差し替える。本物の登録には触れない）
export type ReceiverDeps = {
  enabled(): boolean; // 保存庫の設定があるか（無い PC では何もしない）
  holder(): number; // 錠（supervise.pid）の持ち主の pid（無ければ 0）
  isParent(pid: number): boolean | null; // その pid が親か（pid の使い回しでないか。確かめられなければ null＝居るものとして扱う）
  parentVersion(): string | null; // 版の印（supervise.ver）
  myVersion(): string; // 親がこれから起きる根（.core の解いた先。coreTarget）
  sameVersion(a: string, b: string): boolean;
  parts(): void; // ワークスペースの受信の部品の .core を張る（app/parts-patrol.ts。投げない。親の様子に関わらず毎回呼ぶ）
  link(): void; // .core を今の版へ（ensureCoreLink({ create: true })。投げうる）
  start(): { pid?: number; breakaway?: boolean }; // 親を切り離して起こす（breakaway が false：サーバーのジョブから抜けられなかった）
  alerts: { raise(key: string, msg: string): boolean; resolve(key: string, msg?: string): boolean };
  log(s: string): void;
  failLimit?: number;
  staleLimit?: number;
};

export const RECEIVER_ALERT = "receiver";

export function createReceiver(d: ReceiverDeps) {
  const failLimit = d.failLimit ?? 3;
  const staleLimit = d.staleLimit ?? 5;
  let launched = false; // 前の見回りで起こした
  let fails = 0;
  let stale = 0;
  let breakawayLogged = false;
  let cleared = false; // 設定が無いと分かって、[異常] を下げた
  const state = { parent: "off" as "off" | "fresh" | "stale" | "down", pid: 0 };

  const failed = (why: string) => {
    fails++;
    d.log(`受信機の親が起きていない（${fails} 回続けて）: ${why}`);
    if (fails === failLimit) d.alerts.raise(RECEIVER_ALERT, `保存庫の受信機の親が ${failLimit} 回続けて起きていない：${why}。collector.log・hisho archive supervise を確かめる`);
  };

  return {
    tick() {
      d.parts(); // 設定の有無に関わらず（設定を足したときに、すぐ読めるように）
      if (!d.enabled()) {
        state.parent = "off";
        if (!cleared) {
          // 設定を外した（保存庫をやめた）最初の見回りで、上げていた [異常] を下げ、数えをやり直す（[異常] が画面に残り続けない）
          cleared = true;
          d.alerts.resolve(RECEIVER_ALERT, "保存庫の設定が外れたので、受信機の見回りをやめた");
          fails = 0;
          stale = 0;
          launched = false;
        }
        return;
      }
      cleared = false;
      const pid = d.holder();
      const up = pid > 0 && d.isParent(pid) !== false;
      const ver = up ? d.parentVersion() : null;
      const fresh = up && ver !== null && d.sameVersion(ver, d.myVersion());
      state.pid = up ? pid : 0;
      if (fresh) {
        state.parent = "fresh";
        launched = false;
        fails = 0;
        stale = 0;
        d.alerts.resolve(RECEIVER_ALERT);
        return;
      }
      if (launched && !up) {
        launched = false;
        failed("起こしたのに次の見回りで居ない");
      }
      try {
        d.link(); // 居ても居なくても、今の版へ張り直す（古い親が自分で気づいて終わる）
      } catch (e) {
        state.parent = up ? "stale" : "down";
        return failed(`.core を張れない（${String((e as Error)?.message ?? e).slice(0, 160)}）`);
      }
      if (up) {
        // 古い版の親（か、起きたばかりで版の印がまだない親）。終わるのを待つ
        state.parent = "stale";
        stale++;
        if (stale === staleLimit) d.alerts.raise(RECEIVER_ALERT, `保存庫の古い版の親（pid ${pid}）が ${staleLimit} 分たっても終わらない。hisho archive supervise stop で止める（サーバーが起こし直す）`);
        return;
      }
      stale = 0;
      state.parent = "down";
      let r: { pid?: number; breakaway?: boolean };
      try {
        r = d.start();
      } catch (e) {
        return failed(`起こせなかった（${String((e as Error)?.message ?? e).slice(0, 160)}）`);
      }
      if (!r.pid) return failed("起こした pid が取れない");
      if (r.breakaway === false && !breakawayLogged) {
        breakawayLogged = true;
        d.log("受信機の親を起こしたが、サーバーのジョブから抜けられなかった（親はサーバーと一緒に止まる。サーバーを起こし直すたびに、次の見回りで起こし直す）");
      }
      launched = true;
      d.log(`受信機の親を起こした（pid ${r.pid}）`);
    },
    status: () => ({ ...state, fails, stale }),
  };
}
export type Receiver = ReturnType<typeof createReceiver>;

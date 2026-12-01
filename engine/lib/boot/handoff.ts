// 見守り役の引き継ぎ（設計「更新の流れ」「戻り」）：新しい版の見守り役を起こし、新しいサーバーが使える状態になるまで最長 waitMs 待つ。
//   使える状態になった（ready。待ち受け・共通の決まりの書き込み・会話の立て直しまで済んだ）→ "handed"（古い見守り役は終わる）
//   ならない（新しい側が落ちた・時間切れ・起こせなかった）→ 戻る（下）。"stay"（古い見守り役は自分の版で続ける）
// 戻る手順：新しい側の見守り役（とサーバー）を止め、止まったのを確かめてから、新しい側が共有の置き場に書いたもの（落ち続けた印・サーバーの PID・使える印・会話のプロセス）を片づけ、
//   current を自分の版へ戻し、その版を悪い版として控え、秘書に知らせる
// 時計・プロセス・ファイルは全部差し替えられる（試験は本物を起こさない）
export type HandoffDeps = {
  spawnNew: () => number | undefined; // 新しい版の見守り役を detached で起こす（--handoff <自分の pid>）。pid が取れなければ undefined
  alive: (pid: number) => boolean;
  ready: () => boolean; // 新しいサーバーが使える状態か（サーバーが起動の最後に置く印。PID が書かれただけでは真にならない）
  serverPid: () => number; // 生きているサーバーの pid（SERVER_PID）。止め残しを止めるのに使う。いなければ 0
  kill: (pid: number) => void; // 子ごと落とす
  sleep: (ms: number) => Promise<void>;
  now: () => number;
  version: () => string | null; // 引き継ぎ先の版の名前（悪い版の控えに書く）
  recordBad: (version: string) => void;
  cleanupNewSide: () => void; // 新しい側が書いた共有のファイルを消し、会話のプロセスを止め、SUPERVISOR_PID を自分に書き戻す
  restoreCurrent: () => void; // current を自分の版へ戻す（投げたら、戻せなかったと秘書に知らせる）
  tellSecretary: (text: string) => void; // 秘書への知らせ（見守り役はサーバーの外なので、ファイルに置いてサーバーが届ける）
  log: (m: string) => void;
  waitMs: number;
  stepMs?: number;
};

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

export async function handOff(d: HandoffDeps): Promise<"handed" | "stay"> {
  const version = d.version();
  const label = version ?? "（版の名前が読めない）";
  const step = d.stepMs ?? 1000;
  d.log(`新しい版（${label}）の見守り役を起こして、引き継ぐ`);
  let pid: number | undefined;
  let why = "";
  try {
    pid = d.spawnNew();
  } catch (e) {
    why = `起こせなかった（${errText(e)}）`;
  }
  if (!why && !pid) why = "起こせなかった（プロセスの番号が取れない）";
  const until = d.now() + d.waitMs;
  while (!why) {
    if (d.ready()) {
      d.log(`新しい版（${label}）のサーバーが使える状態になったので、見守り役を引き継いで終わる`);
      return "handed";
    }
    if (!d.alive(pid!)) why = "新しい版の見守り役が先に終わった";
    else if (d.now() >= until) why = `${Math.round(d.waitMs / 1000)} 秒たってもサーバーが使える状態にならなかった`;
    else await d.sleep(step);
  }
  // 戻る：新しい側の残り（見守り役・起きかけのサーバー）を止める。止まるのを確かめてから、新しい側が書いたものを片づける（止まる前に消すと、また書かれる）
  if (pid) d.kill(pid);
  const leftover = d.serverPid();
  if (leftover) d.kill(leftover);
  for (let i = 0; i < 10 && ((pid && d.alive(pid)) || (leftover && d.alive(leftover))); i++) await d.sleep(step);
  const problems: string[] = [];
  try {
    d.cleanupNewSide();
  } catch (e) {
    problems.push(`新しい側が書いたものを片づけられなかった（${errText(e)}）`);
  }
  try {
    d.restoreCurrent();
  } catch (e) {
    problems.push(`current を今の版へ戻せなかった（${errText(e)}）`);
  }
  if (version) d.recordBad(version);
  const text = `新しい版（${label}）に移れなかった（${why}）。今の版のまま動かし続ける。この版は悪い版として控え、次に別の版が入るまで移らない。${problems.length ? problems.join("。") + "。" : ""}版を戻すか直すかは、server.log（引き継ぎの行）を見て決める`;
  d.log(text);
  d.tellSecretary(text);
  return "stay";
}

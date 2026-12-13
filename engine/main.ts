#!/usr/bin/env bun
/**
 * hisho：エージェントワークスペースのエンジン。入口はここ 1 つ（bun main.ts。入口 install/hisho.cjs がこれを動かす）。
 *   hisho init [dir]    ワークスペースを作る（lib/boot/init.ts）
 *   hisho start | stop | restart | status | run    サーバー（lib/boot/service.ts）
 *   hisho send <宛先> [本文…]    外の道具・スクリプトから、エージェントに依頼を送る（lib/boot/send-cmd.ts。data/send/ に置くだけで、届けるのはサーバーの見回り）
 *   hisho audit [机]    開いているチケット・TODO の点検（tools/review/audit.ts）
 *   hisho archive <login|image|health|supervise restart|supervise stop>   チャットの保存庫（lib/archive。設定のある PC だけ。ワークスペースは要らない）
 *   hisho mcp-bridge     Antigravity（agy）と Codex（codex）が stdio で起こす橋（lib/mcp/bridge.ts。agy の mcp_config.json と codex の起動引数から来る。人が使わない）
 *   hisho update [--to <版>|--source <tar.gz>]  Release から入れ直す（入口 install/hisho.cjs が受ける。ここには来ない）
 *   hisho uninstall     止める・登録を外す（lib/boot/uninstall.ts）。版の写しの削除と案内は入口（install/uninstall.cjs）。ワークスペース・データは消さない
 * ワークスペースの場所：--workspace <dir> → 環境変数 HISHO_WORKSPACE → hisho init が覚えた場所
 */
import { isWorkspace, resolveWorkspace } from "./lib/boot/home.ts";

const argv = Bun.argv.slice(2);
const [cmd = ""] = argv;
const SERVER_CMDS = ["start", "stop", "restart", "status", "run", "supervise"];
const WS_CMDS = [...SERVER_CMDS, "send"]; // ワークスペースが要るもの（send はサーバーを起こさず、待ち行列に置くだけ）
const USAGE = "使い方: hisho init [dir] | start | stop | restart | status | run | send <宛先> [本文…] | audit | archive <名前> | mcp-bridge | update [--to <版>|--source <tar.gz>] | uninstall";

if (cmd === "init") {
  const { initCommand } = await import("./lib/boot/init.ts");
  await initCommand(argv.slice(1));
} else if (cmd === "mcp-bridge" || cmd === "antigravity-mcp") {
  // agy・codex が起こす橋。ワークスペースも要らない（控えの場所は環境変数で受け取る）。stdin が閉じるまで戻らない。
  // antigravity-mcp は前の版が mcp_config.json に書いた名前：利用者の設定は hisho の手の外にあり、antigravity の会話を起こすまで書き換わらない
  const { runMcpBridge } = await import("./lib/mcp/bridge.ts");
  await runMcpBridge();
} else if (cmd === "audit") {
  await import("./tools/review/audit.ts"); // 机の場所はそちらで決める（ワークスペースが無くても、机を直接渡せば動く）
} else if (cmd === "archive") {
  const { archiveMain } = await import("./lib/archive/lib/dispatch.ts");
  process.exit(await archiveMain(argv.slice(1)));
} else if (cmd === "uninstall") {
  const { runUninstallStep } = await import("./lib/boot/uninstall-run.ts");
  process.exit(runUninstallStep(argv.slice(1)));
} else if (WS_CMDS.includes(cmd)) {
  const ws = resolveWorkspace(argv);
  if (!ws || !isWorkspace(ws)) {
    console.error(`ワークスペースが見つからない${ws ? `（${ws} は init されていない）` : ""}。先に hisho init <フォルダ> で作る（自分では作らない）`);
    process.exit(2);
  }
  process.env.HISHO_WORKSPACE = ws; // 子のプロセス（エージェントが動かす hisho も）に引き継ぐ
  if (cmd === "send") {
    const { sendCommand } = await import("./lib/boot/send-cmd.ts");
    process.exit(await sendCommand(argv.slice(1)));
  }
  const { runCommand } = await import("./lib/boot/service.ts");
  await runCommand(cmd);
} else {
  console.error(USAGE);
  process.exit(cmd ? 1 : 0);
}

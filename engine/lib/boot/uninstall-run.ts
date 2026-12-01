// hisho uninstall の本物の依存をつないで動かす（試験は uninstall.ts を差し替えで動かす。ここは薄いつなぎ）。
//   main.ts uninstall --list   残すものの一覧を JSON（[{label, path}]）で出す。何も変えない
//   main.ts uninstall          止める・登録を外す。外せないものがあれば非 0
import { autostartOff } from "../os/autostart.ts";
import { chatArchiveHome } from "../os/app-home.ts";
import { existsSync } from "node:fs";
import { isWorkspace, resolveWorkspace } from "./home.ts";
import { selfCommand } from "./self-cmd.ts";
import { leftoverList, uninstallEngine, type Exec } from "./uninstall.ts";

const exec: Exec = (cmd) => {
  const r = Bun.spawnSync(cmd, { stdout: "pipe", stderr: "pipe", windowsHide: true });
  return { code: r.exitCode ?? -1, text: r.stdout.toString() + r.stderr.toString() };
};

// 自動起動の解除は、消せないと die（process.exit）で終わる。ここでは、あとの手順を続けたいので、投げる形に替える
function autostartOffThrowing(ws: string): string {
  const real = process.exit;
  (process as { exit: unknown }).exit = (code?: number) => {
    throw new Error(`自動起動を外せなかった（終了コード ${code}。理由は上の出力）`);
  };
  try {
    return autostartOff(ws);
  } finally {
    (process as { exit: unknown }).exit = real;
  }
}

// inject：試験が差し込む（環境変数・形の判定・エンジンの手順）。省くと本物
export type Inject = { env?: NodeJS.ProcessEnv; isWorkspace?: (p: string) => boolean; engine?: typeof uninstallEngine };

export function runUninstallStep(argv: string[], inject: Inject = {}): number {
  const env = inject.env ?? process.env;
  const found = resolveWorkspace(argv, env); // --workspace → HISHO_WORKSPACE → 覚えている場所
  if (argv.includes("--list")) {
    console.log(JSON.stringify(leftoverList(found, env)));
    return 0;
  }
  const steps = (inject.engine ?? uninstallEngine)({
    ws: found, // 形が崩れていても、自動起動の登録は外す
    wsReady: !!found && (inject.isWorkspace ?? isWorkspace)(found),
    platform: process.platform,
    exec,
    selfCmd: selfCommand,
    archiveHomeExists: () => existsSync(chatArchiveHome()),
    autostartOff: autostartOffThrowing,
    log: console.log,
  });
  const failed = steps.filter((s) => !s.ok);
  if (failed.length) console.error(`外せなかったもの：${failed.map((s) => s.name).join("・")}`);
  return failed.length ? 1 : 0;
}

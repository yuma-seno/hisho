// 自動起動の OS ごとの実装（win32.ts・darwin.ts・linux.ts）が共有するもの。登録・解除・確認の口（OS ごとに 1 つ）と、命令を走らせる関数
import { createHash } from "node:crypto";
import { basename } from "node:path";
// hisho 自身を動かす命令を作る関数（boot/self-cmd.ts の selfCommand。OS の層は boot を読まないので、呼ぶ側が渡す）
export type SelfCmd = (...rest: string[]) => string[];
export type Autostart = {
  on(ws: string, cmd: SelfCmd): string; // 登録して、登録したものの名前（タスク名・ファイル）を返す
  off(ws: string): string; // 解除して、解除したものの名前を返す（登録がなければ ""）
  status(ws: string): string; // 登録されているものの名前（なければ ""）
};

export const run = (cmd: string[], env?: Record<string, string>) => {
  const r = Bun.spawnSync(cmd, { stdout: "pipe", stderr: "pipe", env: env ? { ...process.env, ...env } : undefined, windowsHide: true });
  return { code: r.exitCode ?? -1, text: (r.stdout.toString() + r.stderr.toString()).trim() };
};

// 登録する場所の差し替え（HISHO_AUTOSTART_DIR：試験用）。立てているときは、OS の登録（launchctl・systemctl・タスク スケジューラの本物のフォルダ）に触らない
export const testDir = () => process.env.HISHO_AUTOSTART_DIR;

// 命令を走らせる関数（run）と登録するフォルダ（dir）は、試験が差し替えられる（OS ごとの makeXxx に渡す）。
// 試験は偽の run を渡し、本物の launchctl・systemctl・タスク スケジューラを呼ばないことを、呼ばれた命令の記録で確かめる
export type Run = typeof run;
export type Deps = { run?: Run; dir?: string };

// ワークスペースごとの名前（登録名など。同じ PC に複数あっても重ならない）
export const wsId = (ws: string) => `hisho-${createHash("sha256").update(process.platform === "linux" ? ws : ws.toLowerCase()).digest("hex").slice(0, 8)}`;
// basename は OS の区切り（Windows では `\`、それ以外では `/`）しか区切らない。Windows の向けの値（タスクの説明など）をどの OS でも同じにするため、両方を区切る
export const wsLabel = (ws: string) => `hisho（${basename(ws.replace(/\\/g, "/"))}）`;

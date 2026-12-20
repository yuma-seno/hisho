// アプリごとの置き場所（Windows は %LOCALAPPDATA%、ほかは $XDG_DATA_HOME か ~/.local/share）。何も import しない（node の標準だけ）。
import { homedir } from "node:os";
import { join, resolve } from "node:path";

export function appHome(name: string, env: Record<string, string | undefined> = process.env, platform: string = process.platform) {
  if (platform === "win32") return join(env.LOCALAPPDATA || join(homedir(), "AppData", "Local"), name);
  return join(env.XDG_DATA_HOME || join(homedir(), ".local", "share"), name);
}

// 時計の家：環境変数 CLOCK_HOME → hisho の家（appHome("hisho")）の下の clock
export const clockHome = (env: Record<string, string | undefined> = process.env) => (env.CLOCK_HOME ? resolve(env.CLOCK_HOME) : join(appHome("hisho", env), "clock"));

// チャットの保存庫の家：環境変数 CHAT_ARCHIVE_HOME → hisho の家の下の chat-archive（保存庫の lib/archive/lib/paths.ts の dataDirOf と同じ解き方。互いに import しない。試験で突き合わせる）
export const chatArchiveHome = (env: Record<string, string | undefined> = process.env, platform: string = process.platform) => env.CHAT_ARCHIVE_HOME || join(appHome("hisho", env, platform), "chat-archive");

// 利用枠を会話なしで聞く一時接続の作業場所
export const quotaHome = (env: Record<string, string | undefined> = process.env) => join(appHome("hisho", env), "quota");

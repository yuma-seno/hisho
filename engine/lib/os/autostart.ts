/**
 * ログオンしたときに、ワークスペースのサーバーを起こす（自動起動。hisho init が登録する）。サーバーはその人の Claude Code のログインで動くので、PC の起動時ではなくログオン時
 * - Windows：タスク スケジューラに、自分がログオンしたときのタスク（autostart/win32.ts）
 * - Mac：~/Library/LaunchAgents に LaunchAgent（autostart/darwin.ts。試していない）
 * - Linux：ユーザー単位の systemd（autostart/linux.ts。試していない）
 * どれも「hisho start --workspace <ワークスペース>」を動かす（実体は「bun main.ts …」）
 * 動いていれば start は「既に動いている」で何もしない（一時停止中・落ちて止まっているときは再開する）
 * このファイルは、OS ごとの実装を選ぶだけ（口は autostart/shared.ts の Autostart）
 */
import { darwin } from "./autostart/darwin.ts";
import { linux } from "./autostart/linux.ts";
import type { Autostart, SelfCmd } from "./autostart/shared.ts";
import { win32 } from "./autostart/win32.ts";

export const autostartFor = (platform: string = process.platform): Autostart => (platform === "win32" ? win32 : platform === "darwin" ? darwin : linux);

export const autostartOn = (ws: string, cmd: SelfCmd) => autostartFor().on(ws, cmd);
export const autostartOff = (ws: string) => autostartFor().off(ws);

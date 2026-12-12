// 置き場所（設計 1 章）。ワークスペースとエンジンは別の場所にある。
// ワークスペースの場所は main.ts が決め、環境変数 HISHO_WORKSPACE に入れてからこれを読み込む（子のプロセスにも引き継がれる）
import { join, resolve } from "node:path";

if (!process.env.HISHO_WORKSPACE) throw new Error("ワークスペースの場所が決まっていない（--workspace・HISHO_WORKSPACE・hisho init が覚えた場所のどれか）");

export const ROOT = resolve(process.env.HISHO_WORKSPACE); // <ワークスペース>。全員の会話の作業フォルダ
export const DATA = join(ROOT, "data"); // エンジンの記録（作り直しても消さない）
export const SERVER_PID = join(DATA, "server.pid");
export const SERVER_READY = join(DATA, "server.ready"); // サーバーが起動の最後（待ち受け・共通の決まりの書き込み・会話の立て直しのあと）に、自分の PID を書く。見守り役・引き継ぎ元が「使える状態」の印にする
export const SUPERVISOR_PID = join(DATA, "supervisor.pid");
export const LOG = join(DATA, "server.log");
export const STOP_REQ = join(DATA, "stop.request"); // 止めてほしい（サーバーが見つけたら、控えを書いてから止まる）
export const RESTART_REQ = join(DATA, "restart.request"); // 起こし直してほしい（同じく止まり、見守り役が起こし直す）
export const PAUSE_REQ = join(DATA, "pause.request"); // 一時停止してほしい（同じく止まり、見守り役は消されるまで起こさない）。中身が crashed なら、落ち続けて見守り役が起こすのをやめた印
export const AGENTS_PAUSED = join(DATA, "agents.paused"); // 全エージェント停止中（Web 画面から。中身は止めた時刻）。サーバーは止めず、届けを待ちに置く。あれば起動時も止まったまま
export const SECRETARY_NOTICE = join(DATA, "secretary-notice.txt"); // 見守り役（サーバーの外）から秘書への知らせ。サーバーが見つけて秘書に知らせ、消す
export const SEND_DIR = join(DATA, "send"); // 外の道具・スクリプトから来た依頼の待ち行列（app/send-queue.ts）。1 通 1 ファイル、名前順が届ける順
export const ALERTS_FILE = join(DATA, "alerts.json"); // 上げている [異常] の控え（サーバーが書き、hisho status が読む）
export const INBOX_FILE = join(DATA, "inbox.json"); // 保存庫の新着を、ここまで秘書へ届けたという位置（サーバーの見回り app/inbox.ts が書く）
export const ARCHIVE_STATUS_FILE = join(DATA, "archive-status.json"); // 保存庫の見回り（新着の子・受信機の親）の今の様子（サーバーが書き、hisho status が読む）

export const SECRETARY = "secretary";
export const DEFAULT_RUNTIME = "claude-code"; // 定義が runtime を書いていないときの実行体（秘書の既定。実行体の名前は adapters の id）
export const AGENTS_DIR = join(ROOT, "agents");
export const NAME_RE = /^[a-z][a-z0-9-]*$/; // エージェント名（_ で始まるフォルダは読まない）

// エージェントのフォルダ（秘書だけはワークスペースの直下）。rel はワークスペースからの相対（会話・画面に出す形）
export const agentDir = (name: string) => (name === SECRETARY ? join(ROOT, SECRETARY) : join(AGENTS_DIR, name));
export const agentRel = (name: string) => (name === SECRETARY ? SECRETARY : `agents/${name}`);


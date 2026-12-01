import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { os } from "./os/index.ts";

// 保存庫の家（設定・DB・記録・鍵。部品は置かない：部品はワークスペースの receivers/adapters/。lib/parts-dirs.ts）。環境変数 CHAT_ARCHIVE_HOME → %LOCALAPPDATA%\hisho\chat-archive（hisho の家の下）。
// ワークスペースの外に置く。プラグインのデータの外なので、プラグインを外しても消えない
export const dataDirOf = (env: Record<string, string | undefined>) => env.CHAT_ARCHIVE_HOME || join(os.dataRoot(), "hisho", "chat-archive");
export const DATA_DIR = dataDirOf(process.env);
export const CORE_LINK = join(DATA_DIR, ".core"); // 今の版の archive の根（<版>/engine/lib/archive）へのジャンクション（サーバーの見回り（boot/archive-patrol.ts）が lib/core-link.ts で張る）。親と子を .core 越しに起こす・版のずれを見るために使う（部品が使うのは、ワークスペースの receivers/.core）
export const PROFILE_DIR = join(DATA_DIR, "edge-profile");
export const DB_PATH = join(DATA_DIR, "archive.db");
export const STATUS_PATH = join(DATA_DIR, "status.json"); // 収集役の状態（時刻・件数・開いている異常）
export const EVENTS_PATH = join(DATA_DIR, "events.jsonl"); // 異常の記録（1 行 1 件。本文・名前は書かない）
export const CURSOR_PATH = join(DATA_DIR, "alert-cursor.json"); // 秘書に送り終えた events の位置
export const WATCH_PATH = join(DATA_DIR, "alert-watch.json"); // 待ち受け（notify）の生存の印
export const RECONCILE_PATH = join(DATA_DIR, "reconcile.json"); // 最後の突き合わせの結果（件数と ID だけ）
export const IMAGE_DIR = join(DATA_DIR, "images"); // 取り置いた画像（3 日で消す）
export const IMAGE_REQ_DIR = join(DATA_DIR, "image-req"); // image.ts から収集役への頼みと返事（10 分で消す）
export const LOG_PATH = join(DATA_DIR, "collector.log");
export const COLLECTOR_LOCK = join(DATA_DIR, "collector.pid");
export const SUPERVISOR_LOCK = join(DATA_DIR, "supervise.pid");
export const SUPERVISOR_VER = join(DATA_DIR, "supervise.ver"); // 親が動いている版の目印（親の根の本物のパス。サーバーの見回りが、今の版の親かを見る）
// 常駐の入口の名前。親が子を起こす・止めるときの印と、サーバーが親を起こす入口（試験が、置き場所・印が食い違わないか見る）
export const COLLECTOR_SCRIPT = "daemon/collector.ts"; // 親が子として起こす収集役（プラグインの根から）
export const COLLECTOR_MARK = "collector.ts"; // 収集役の錠の印（コマンドラインに含む文字。daemon/collector.ts に当たる）
export const SUPERVISOR_MARK = "supervise.ts"; // 親の錠の印（同じくdaemon/supervise.ts に当たる）
export const SUPERVISOR_SCRIPT = "daemon/supervise.ts"; // サーバーが家の .core 越しに起こす親（プラグインの根から）
export const EDGE_LOCK = join(DATA_DIR, "edge.lock"); // 専用プロファイルの Edge は同時に 1 つだけ
export const EDGE_PID = join(DATA_DIR, "edge.pid");
export const WS_HOLD_PATH = join(DATA_DIR, "ws-hold"); // WebSocket がすり抜けたとき、Edge を開くのを止めている印（lib/ws-hold.ts。あるかないかだけで判断する。解くのは ws-leak.ts release だけ）

export type SourceKey = string; // 設定（settings.json）の sources のキー。利用者が決める短い英数字（例：own・cust）。読む先（取り込み口）の key になる

// 設定の形（芯が読むところだけ）。sources の中身は、adapter（必ず書く）が決める
export type Settings = {
  userName: string; // 知らせに出す、ユーザー本人の呼び名（例：山田）
  nameRe: string; // 本文にあれば「すぐ」知らせる名前の正規表現（例：山田|やまだ|yamada）
  urgentChats?: { source: string; place: string }[]; // 新着を種類に関わらず「すぐ」知らせる場所（読む先の key と場所の ID。それを読む取り込み口が使う。形の点検もそちら）
  [extra: string]: unknown; // 取り込み口が自分の項目（例：常駐の子を動かすかの印）を足してよい
  edgePath?: string; // msedge.exe の場所（なければ Program Files (x86)・Program Files の順に探す）
  sources: Record<string, { label: string; adapter: string; [k: string]: unknown }>;
};
export const SETTINGS_PATH = process.env.CHAT_ARCHIVE_SETTINGS || join(DATA_DIR, "settings.json"); // 環境変数は試験用（置き場所を替えても、設定は別の場所から読める）
export function loadSettings(): Settings {
  let raw: string;
  try {
    raw = readFileSync(SETTINGS_PATH, "utf8");
  } catch {
    throw new Error(`設定がない：${SETTINGS_PATH}。settings.example.json を写して、読む先とユーザー名を書く`);
  }
  const s = JSON.parse(raw) as Settings;
  if (!s.userName || !s.nameRe || !s.sources || !Object.keys(s.sources).length) throw new Error(`設定が足りない：${SETTINGS_PATH} には userName・nameRe・sources が要る`);
  return s;
}

// Edge の場所：settings.json の edgePath があればそれ、なければ既定の 2 か所を順に探す。見つからなければ止まる（Edge を起こす時に呼ぶ）
const EDGE_DEFAULTS = os.edgeCandidates();
export function resolveEdgeExe(edgePath: string | undefined, exists: (p: string) => boolean = existsSync): string {
  if (edgePath) {
    if (exists(edgePath)) return edgePath;
    throw new Error(`Edge が見つからない：settings.json の edgePath（${edgePath}）にファイルがない。msedge.exe の場所に直す`);
  }
  const found = EDGE_DEFAULTS.find((p) => exists(p));
  if (found) return found;
  throw new Error(`Edge が見つからない：${EDGE_DEFAULTS.join(" と ")} のどちらにもない。msedge.exe の場所を settings.json の edgePath に書く`);
}
export const edgeExe = (edgePath: string | undefined): string => resolveEdgeExe(edgePath);

export const POKE_DIR = join(DATA_DIR, "poke"); // 取り込み口の「今読んで」の合図の置き場（取り込み口の常駐の子が書き、収集役が読んで消す）

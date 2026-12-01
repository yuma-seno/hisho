// 取り込み口（adapters/<名前>/。プラグインの中のものも、ワークスペースの receivers/adapters/<名前>/ の部品も）が核を呼ぶ入口。
// 部品が import してよいのは、ここ（ワークスペースの部品は ../../.core/adapters/api.ts）と、見本の README が「入口から呼ぶ」と名指すファイル（WebSocket の見本の入口）の 2 つだけ。ここに出ていないものは核の中身で、版ごとに動かしてよい（部品からは呼ばない）。
// 足す・消すときは test/structure.test.ts の一覧と、ワークスペースの部品を合わせる
export { ReadError } from "../lib/source.ts";
export type {
  Adapter, AdapterChild, Clock, Deps, ImageGet, ImageRef, Item, ItemStore, LoginOpts, LoginResult, NewsItem, ReadErrorKind, Source, SourceAlerts, SourceStatus,
} from "../lib/source.ts";
export type { Settings } from "../lib/paths.ts";
export { COLLECTOR_LOCK, DATA_DIR, DB_PATH, POKE_DIR, RECONCILE_PATH, SETTINGS_PATH, loadSettings, resolveEdgeExe } from "../lib/paths.ts";
export { Db, execEach } from "../lib/db.ts";
export { acquire, holder, isOurs, release } from "../lib/lock.ts";
export { appendEvent, readStatus, writeJson } from "../lib/state.ts";
export { noAlerts, realClock } from "../lib/sources.ts";
export { authReason, httpReason, MAX_BYTES, readCapped, REASON } from "../lib/image.ts";
export { isWorkday, isWorkHours } from "../lib/workday.ts";
export { loadAdapters } from "./registry.ts";
// ブラウザ（専用プロファイルの Edge）を使う取り込み口だけが使うもの
export type { BrowserAdapter, BrowserDeps, EdgeBrowser } from "../shared/browser/contract.ts";
export { socketHostsOf } from "../shared/browser/contract.ts";
export { chromium, EdgeHeld, heldNow, leakDetail, makeEdge, maskPath, newPage, openBrowser, writeAllowed } from "../shared/browser/browser.ts";
export { RELEASE_HOWTO } from "../shared/browser/ws-hold.ts";

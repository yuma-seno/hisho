// ブラウザ（専用プロファイルの Edge）を使う取り込み口のための約束。核（lib/source.ts）はブラウザを知らない。
// 使う取り込み口は、create の deps を BrowserDeps で受け、socketHosts を BrowserAdapter で宣言する。収集役・login・backfill のようにブラウザを開く道だけが、edge を渡す
import type { Page } from "playwright-core";
import type { HoldPort } from "../../lib/collect.ts";
import type { Adapter, Deps, Source } from "../../lib/source.ts";
import type { PageHook, Session } from "./browser.ts";
import { denyPatterns } from "./ws-guard.ts";
import { heldNow, RELEASE_HOWTO } from "./ws-hold.ts";

// 専用プロファイルの Edge（同時に 1 つ。書き込みは GET・HEAD・OPTIONS と、どれかの取り込み口の allowWrite が通したものだけ）
export interface EdgeBrowser {
  open(opts: { headless: boolean; lockWaitMs?: number; signal?: AbortSignal; allowSockets?: string[]; onPage?: PageHook }): Promise<Session>; // signal が立てば待ちをやめて投げる。allowSockets：この回だけ WebSocket を通すホスト（WebSocket を読む取り込み口だけが渡す。browser.ts の openBrowser）。onPage：ページが開いた直後（移動の前）に呼ぶ口（browser.ts の openBrowser）
  newPage(s: Session): Promise<Page>;
}
// ブラウザを使う取り込み口が受ける deps。読み取りだけの道具（知らせ・検索・生存確認）は edge を渡さない（開く道がない）
export type BrowserDeps = Deps & { edge: EdgeBrowser };
export type BrowserAdapter = Omit<Adapter, "create"> & {
  create(key: string, cfg: unknown, deps: BrowserDeps): Source;
  socketHosts?: string[]; // この取り込み口の Edge が開く常時接続（WebSocket）の宛先（例：*.push.example.com）。ブラウザを開く道は WebSocket を使わないので、名前解決を断つ（browser.ts の denyHosts）。プロキシ経由では効かない
};

// ブラウザを開く道（収集役・backfill・login）が名前解決を断つ WebSocket の宛先。取り込み口が持つもの（socketHosts）を 1 か所にまとめる
export const socketHostsOf = (adapters: Pick<BrowserAdapter, "socketHosts">[]): string[] => [...new Set(adapters.flatMap((a) => a.socketHosts ?? []))];
// 空・「*」だけの宛先は、全部を止める規則になるので、部品ごと読み込まない（読み込むとき registry が呼ぶ）。投げる
export const checkBrowserAdapter = (a: Adapter): void => { denyPatterns((a as Partial<BrowserAdapter>).socketHosts ?? []); };

// WebSocket のすり抜けで Edge を開くのを止めている印（ws-hold.ts の heldNow）を、収集役の hold（lib/collect.ts の HoldPort）にする。
// 止めるのは Edge を開くことだけで、取り込み口の読み取りは続く。opened：開いたままの ws_leak の文（status.open に残っているもの）
export function wsHoldPort(opened: () => string | undefined): HoldPort {
  return {
    kind: "ws_leak",
    opened,
    check() {
      const h = heldNow();
      if (!h) return null;
      return `WebSocket が止められずに作られた（${new Date(h.since).toISOString()}・${h.detail}）。専用プロファイルの Edge を開くのを止めた（取り込み口の読み取りは続く。トークンが切れた読む先は取り直せず失敗する）${h.persisted ? "" : "（印のファイルは書けず、この収集役の中だけで止めている。起こし直すと再開する）"}。${RELEASE_HOWTO}`;
    },
  };
}

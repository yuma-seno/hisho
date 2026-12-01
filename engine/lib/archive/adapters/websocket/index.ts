// WebSocket を横から読む取り込み口の見本。設定（settings.json の sources）に adapter を書いた読む先だけが動く：
//   "chat": { "label": "チャット", "adapter": "websocket", "url": "https://example.com/app" }
// 任意の項目と、サイトに合わせた差し替え方は README.md。
import type { BrowserAdapter, BrowserDeps } from "../api.ts";
import { extract } from "./extract.ts";
import { createWebsocketSource } from "./source.ts";

const websocket: BrowserAdapter = {
  name: "websocket",
  create: (key, cfg, deps: BrowserDeps) => createWebsocketSource(key, cfg, deps, { extract }),
};
export default websocket;

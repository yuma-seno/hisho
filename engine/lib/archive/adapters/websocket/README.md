# WebSocket を横から読む取り込み口（見本）

特定のサービスの部品ではなく、**作り方の見本**。サイトが開いている WebSocket のフレームを、ブラウザの側から横で受け取り、新着として保存庫に入れる。こちらからは何も送らない（送信フレームも見ない）。

見るサイトの利用規約・社内規程は、使う人が確かめる（画面の裏の通信を読むことを禁じるサイトがある）。

## 動き

1 回の読み（既定は 5 分ごと）で、専用の Edge を開き、`url` のページを読み込み、`listenSec`（既定 60 秒）のあいだ、そのページの WebSocket のフレームを受け取り、閉じる。

1. 受け取ったフレームを、設定の条件（`urlIncludes`・`payloadIncludes`）で絞る。
2. 絞ったフレームを `extract`（`extract.ts`）に渡し、投稿（`id`・`text` が要る）を取り出す。
3. 保存庫に入れる（同じ `id` は二重に入らない）。

- 読んでいる間は専用プロファイルの Edge を使うので、同じ Edge を使うほかの部品は、その間待たされる。
- 読んでいない間（次の回までの間）のフレームは取れない。取りこぼしたくないなら、サイトの側に履歴を取る口があるかを先に見る。
- サインインが要るサイトは、`hisho archive login` の仕組み（専用プロファイルに入る）を、自分の部品に足す必要がある（この見本は、サインイン不要のページか、専用プロファイルが入った状態を前提にする）。

## 設定（`settings.json` の `sources`）

```json
"chat": { "label": "チャット", "adapter": "websocket", "url": "https://example.com/app",
          "urlIncludes": "/socket", "payloadIncludes": "\"type\":\"message\"" }
```

| 項目 | 意味 |
|---|---|
| `url`（必須） | 開くページ（http か https） |
| `label` | 知らせに出す名前（既定 `WebSocket`） |
| `intervalSec` | 読む間隔（既定 300、30〜86400） |
| `listenSec` | 1 回に受け取る長さ（既定 60、1〜600。`intervalSec` 以下） |
| `socketHosts` | WebSocket を通すホスト（既定はページのホスト。`*.example.com` のように書ける） |
| `urlIncludes` | WebSocket の宛先にこの文字があるものだけ拾う |
| `payloadIncludes` | フレームの中身にこの文字があるものだけ拾う |
| `place` | 場所の既定（既定はページのホスト名。`extract` が `place` を返せばそちらが先） |

設定に書いた読む先だけが動く。足したら `hisho archive supervise restart`。

## WebSocket の守り

保存庫の核は、専用の Edge で WebSocket が作られると、その場で Edge を落として止める印を書く（`shared/browser/ws-guard.ts`）。この見本は、`socketHosts`（既定はページのホスト）だけを通す（`open` の `allowSockets`）。ページがほかのホストへ WebSocket をつなごうとしたら、偽物に差し替えて止める。それをすり抜けて作られたら、核の決まりどおり失敗になり、印が書かれる（解き方は `engine/lib/archive/README.md` の「異常」）。広告や解析の WebSocket があるサイトでは、`socketHosts` に足さない限り、それらは通らない。

## サイトに合わせる（`extract` の差し替え）

`extract.ts` の既定は、`{ "id", "text", "sender", "name", "at", "room", "url" }` の形（またはその配列・`{ "messages": [...] }`）を拾うだけ。自分のサイトの形に合わせるには、ワークスペースに写して書き換える（同梱のものは書き換えない。更新で戻る）。

置き場所・写し方・設定・起こし直しは、スキル `hisho:receivers` の 3 章。`index.ts` は次の形（核は `../../.core/` から読む）。

```ts
import type { BrowserAdapter } from "../../.core/adapters/api.ts";
import { createWebsocketSource } from "../../.core/adapters/websocket/source.ts";
import { extract } from "./extract.ts";

const adapter: BrowserAdapter = {
  name: "my-chat", // settings.json の adapter に書く名前。"websocket" にすると、同梱の見本を置き換える
  create: (key, cfg, deps) => createWebsocketSource(key, cfg, deps, { extract }),
};
export default adapter;
```

`extract.ts` の `extract(frame)` の約束：`frame` は `{ url, payload, json, atMs }`。投稿でないフレームは `null`、投稿は `{ id, text, sender?, senderName?, atMs?, place?, url? }` の配列を返す。投げると、そのフレームだけ飛ばす（拾ったフレームが全部投げたら、データの形が違う異常になる）。

設定の項目（`url`・`urlIncludes` など）は、そのまま同じものが使える。

## 試験

`test/websocket.test.ts`：設定の形・絞り込み・`extract` の差し替え・ワークスペースの部品の読み込みは関数を直接呼ぶ。本物の Edge と手元の小さな WebSocket サーバーで、フレームが保存庫に入ること、条件に合わないフレームが入らないこと、通していないホストへの接続が止まることを 1 本で確かめる。外のサイトには繋がない。

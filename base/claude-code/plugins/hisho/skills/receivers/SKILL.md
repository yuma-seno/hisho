---
name: receivers
description: 保存庫で新しい読む先（チャット・メール・通知など）から受け取りたいとき、受信の部品を作る・直す前に読む。作るか決める目安・置き場所・見本の写し方・入口と項目・設定・試験・起こし直し・確かめ方・やってはいけないこと。
---
<!-- if:win32 -->

# 受信の部品

保存庫は、読む先ごとの**部品**で新着を受け取る。同梱は GitHub の部品と、作り方の見本（WebSocket）だけ。ほかの読む先は、このワークスペースの `receivers/adapters/<名前>/` に部品を作って足す。

保存庫そのもの（核・家・最初にやること・新着・異常の意味・生存確認）は、エンジンの `engine/lib/archive/README.md`（入れた版では `%LOCALAPPDATA%\hisho\current\engine\lib\archive\README.md`）にある。ここでは部品を作る・直すときのことだけを書く。

## 1. 作る前に決める

部品は、鍵と本文を読める常駐の処理の中で動く。作る前に次の順で確かめ、案としてユーザーに出す（作るかどうかを決めるのはユーザー）。

1. **同梱の部品の設定で足りないか**を先に見る。たとえば GitHub の通知なら、同梱の `github` の `reasons` に理由を足せば入ることがある（その理由の通知は全部入るので、増える量も添えて出す）。
2. 道具のつなぎ（MCP など）で読めるなら、それで足りないかを見る。部品を作る価値があるのは、(a) 毎回の検索の費用を抑えたい、(b) 過去の発言を検索したい、(c) MCP や公式の API で読めない場所を見張りたい、のどれかがあるときだけ。なければ部品は作らない。読む先がまったくないときは、保存庫を入れない。部品を作るまでの間は、秘書が MCP で新着を探し、探し方（道具の名前・前回より後の取り方・そのまま開ける ID の書き方）を秘書の `work/` に覚え書きとして残す（ID の形は、実際に 1 件開いて確かめてから）。
3. 読み方を決める。公式の API がある → それを使う（見本は `github/`）。ない → ブラウザで開いた画面から読む（見本は `websocket/`）。見るサイトの規約・社内規程を先に確かめ、だめなら作らない。
4. **見本の守りに収まるか**を見る。`github/gh.ts` は「GET と許した道だけ」を通す。WebSocket の見本は読むだけ。読みたいものが守りの外にある（POST が要る・GraphQL でしか読めない など）ときは、守りを広げる前にユーザーに上げ、次のどちらかを選んでもらう。
   - 守りに収まる範囲に割り切る（例：通知の一覧の題名とリンクまで）。
   - 守りを広げる。そのときは読むだけであることを保つ形にする（例：GraphQL の query だけを通し、mutation は断る）。広げた理由を、その呼び口のファイルの頭に書き、断るべき入力を断る試験を足す。
5. サインインとトークンの持ち方を決める。トークンは家（`%LOCALAPPDATA%\hisho\chat-archive`）の下にだけ置く（リポジトリ・ワークスペースに置かない）。認証に期限があるなら、切れたときに「サインインが切れた」の異常（`ReadError` の `auth`）で気づける形にし、ユーザーにしてもらう操作（`hisho archive login --source <キー>`）を決める。
6. 見る場所が複数なら、場所ごとに、読む間隔・遡る日数・「平日の昼に長く新着がない」を疑う時間（`quietWorkHours`）を決める。読む頻度は、読む先に負担をかけない間隔にする。
7. 読むだけにする。書き込み（既読をつける・送る）はしない。本文を外のサービスに送らない。壊れたことを黙って取りこぼさない（毎回の自己点検・最後に読めた時刻・独立した確かめ先がなければ「長い新着 0」を疑う）。

## 2. 置き場所

```
<ワークスペース>/receivers/
  .core/                 エンジンへのつなぎ（サーバーが張る。触らない）
  adapters/<名前>/
    index.ts             入口（部品を既定で export する）
    …                    部品の中のほかのファイル・試験
```

- ワークスペースは `hisho init` で覚えた場所。ほかの場所に置いても読まれない。
- `<名前>` は英小文字と `-` で短く付ける。
- **書き始める前に `receivers/.core` があるかを確かめる**。なければ `receivers/` を作って 1 分待つ（サーバーが張る。サーバーが止まっていると張られない）。`.core` がないと、試験も組み立ても import で落ちる。
- git に入れるなら、`.gitignore` に `receivers/.core` の 1 行を足す。

## 3. 見本を写す

見本は、入れた版の `%LOCALAPPDATA%\hisho\current\engine\lib\archive\adapters\` にある（`receivers/.core/adapters/` からも見える）。**見本は写して使い、見本そのものは直さない**（版のフォルダは更新で上書きされ、書き込みも断られる）。

API で読むとき（`github/` を写す）：

1. フォルダの中身（`index.ts`・`source.ts`・`gh.ts`・`fakes.ts`・`source.test.ts`）を、まとめて `receivers/adapters/<名前>/` に写す（`source.ts` は `gh.ts` を使う。`fakes.ts` と `source.test.ts` は試験の手本）。
2. **先に `Adapter.name` を自分の名前に変える**（同梱と同じ名前のまま import が通ると、その時点で同梱を置き換える）。
3. 全部のファイルで、`from "../api.ts"` を `from "../../.core/adapters/api.ts"` に書き換える（見本は核の中にあるので、相対の深さが違う）。
4. 関数の名前・`Item.type` の接頭辞（5 章）を自分の名前に変え、読み方を書き換える。
5. `gh.ts` の守り（GET と許した道だけ）は外さない。許す道を足すときは、1 章の 4 に従う。

ブラウザの画面で読むとき（`websocket/`）：その `README.md` にある、`index.ts` を写す例をそのまま `receivers/adapters/<名前>/index.ts` に写し、取り出し（`extract.ts`）を書き換える。設定の項目と守りも、その README に書いてある。この見本は写さずに、入口から呼んで使う形になっている。

## 4. 核から読んでよいもの

部品が import してよいのは、次の 2 つだけ。

- `../../.core/adapters/api.ts`（型・ReadError・DATA_DIR・ブラウザの道具など）。
- 見本の README が「入口から呼ぶ」と名指すファイル（WebSocket の見本の入口）。

`lib/` やそのほかの核のファイルは import しない（版ごとに中身が変わる）。ただし、**読むのはかまわない**。型と各項目の意味の説明は `receivers/.core/lib/source.ts`（`Source`・`Item`・`Deps`・`ItemStore`）にある。`api.ts` は型を出し直しているだけで、説明は書いていない。

## 5. 入口と項目

```ts
import type { Adapter, Deps } from "../../.core/adapters/api.ts";
import { realRun } from "./client.ts";            // 外への呼び口（通信・コマンド）
import { createMySource } from "./source.ts";

const mine: Adapter = {
  name: "mine",                       // 設定の adapter に書く名前。同梱と同じ名前なら、こちらが勝つ
  create: (key, cfg, deps: Deps) => createMySource(key, cfg, { ...deps, run: realRun }),
};
export default mine;
```

- 外への呼び口（`run` など）は deps で渡す。試験で偽物に差し替えられるようにするため（7 章）。
- `create` が返す `Source` は項目が多い。**見本の `source.ts` の `create…Source` の末尾にある return を写し、項目を 1 つずつ埋める**。必須なのは `key`・`label`・`intervalMs`・`staleMs`・`quietWorkHours`・`clearOnOk`・`readRound`・`newsCondition`・`urgentWhy`・`mentionsMe`・`placeName`・`link`・`ref`・`summary`・`allowWrite`。意味は `.core/lib/source.ts` に書いてある。
- `readRound(signal)`：新着を `store.put`／`putMany` で入れる。失敗したときは `ReadError` を、種類 `auth`・`throttle`・`network`・`shape`・`empty`（設定の誤りは `config`。直し方を添え、URL の `?` 以降や秘密は入れない）を付けて投げる。`create` が投げても、ほかの読む先は止まらない（その読む先だけが設定の誤り（config）の異常になり、直るまで開いたまま）。
- `newsCondition()`：知らせに出す行の SQL の条件（`m.` の列）。**自分の読む先の中だけを考えて書けばよい**。芯が `m.source=?` を付けて括弧で包むので、source の条件は書かない。
- `Item.type`：`<自分の名前>/<種類>` の形にして、ほかの部品と重ねない（`newsCondition` で `m.type LIKE '<名前>/%'` と書けるようにする）。
- 常駐の子（`children`）・手で呼ぶスクリプト（`scripts`）・サインイン（`login`）・自分の表（`schema`・`migrate`）などは任意。子のスクリプトのパスは `join(import.meta.dir, "…")`（同じフォルダのファイル）で組む。部品のフォルダから `..` でたどって、家やほかの場所のパスを組まない（家は `DATA_DIR` を使う）。
- 部品の状態（トークン・控え・spool）は `api.ts` の `DATA_DIR`（家）の下に書く。部品のフォルダには書かない。
- import しただけで何かを始めない（読み込みは、収集役や検索などで何度も起きる）。

## 6. 設定に書く

家の `settings.json`（`%LOCALAPPDATA%\hisho\chat-archive\settings.json`）の `sources` に 1 件足す。書いたものだけが動く。

```json
"mine": { "label": "画面に出す名前", "adapter": "mine" }
```

キーは英数字の短い名前にする。残りの項目は部品が決める。設定は家にあるので、本文やトークンをワークスペースに写さない。

## 7. 部品の試験

- 手本は github 見本の `fakes.ts`（偽物）と `source.test.ts`（それを使う短い試験）。3 章で一緒に写したものを、自分の部品に合わせて書き換える。WebSocket の見本から作るときは、`extract(frame)` を関数として直接呼び、取り出した投稿を確かめれば足りる（`fakes.ts` は要らない）。
- `create…Source` を直接呼び、deps に偽物を渡す。通信もコマンドも起こさず、本物の時間も待たない。
  - `store`：`ItemStore` のうち、部品が使う関数（`putMany`・`getMeta`・`setMeta`・`query` など）を、配列と Map で持つもの。
  - `alerts`：`open`・`close`・`once`・`isOpen` を呼ばれたとおりに記録するもの。
  - `clock`：`now`・`sleep`（`sleep` は待たずに時刻を進める）。`timer` を使う部品は、`.core/lib/source.ts` の `Clock` に合わせて偽物に足す。
  - `run`（外への呼び口）：決めた応答を返す偽物。
  - `status`・`settings`・`progress`・`log` は空のもので足りる。
- 確かめるのは動き。新しい行が入る・同じ行は入らない・失敗が正しい種類の `ReadError` になる・守りの外の道を断る・`newsCondition` が入れた行を拾う、など。
- 流すときは、一時の家（`CHAT_ARCHIVE_HOME` を一時フォルダに向ける）で、試験のファイルのパスを指す。ワークスペースの根でまとめて流さない（ワークスペースのほかの試験まで拾う。`.core` には降りない）。

## 8. 起こし直す

部品は起動のときに 1 回だけ読まれる。足した・直したときは次のとおり。

- `hisho archive supervise restart`（読み直す）。
- 常駐の子を足した・減らしたときは `hisho archive supervise stop`（親ごと止める。サーバーが 1 分以内に起こす）。

## 9. 確かめる

1. `hisho archive login` で、「部品を読み込めなかった」が出ていないか（出たら、理由の文に従って直す）。
2. `hisho archive health` で、その読む先が正常か。
3. 家の `chat-archive\collector.log` の起動の行「部品：」で、ワークスペースの数が足した分だけ増え、読めなかったものが 0 か。
4. 実際に新着を 1 件起こし、知らせが届くか。
5. サーバーの [異常]（新着の子（notify）が続けて失敗した・`receivers/.core` がジャンクションでない など）が出ていないか。

## 10. やってはいけない

- `receivers/.core` の中を直す・消す・写す。フォルダごと消すときは、先に `.core` だけを外す（中まで消してしまう道具がある）。`.core` が普通のフォルダになったら、それを消す（サーバーが張り直す）。
- トークン・本文・DB・設定を `receivers/` に置く。部品に顧客名や社内の名前が入っているのに、ワークスペースを公開の場所に上げる。
- 見本（版のフォルダの `adapters\`）を直す。見本の守りを、ユーザーに上げずに広げる・外す。
- 読む先へ書き込む。読んだ本文を外の道具に送る。
- `api.ts` と見本の入口のほかに、核のファイルを import する。
- ユーザーが決めていない読む先を、頼まれずに足す。
<!-- /if:win32 -->

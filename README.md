# hisho

[![最新版](https://img.shields.io/github/v/release/yuma-seno/hisho?sort=semver&label=%E6%9C%80%E6%96%B0%E7%89%88)](https://github.com/yuma-seno/hisho/releases)
[![ライセンス](https://img.shields.io/github/license/yuma-seno/hisho?label=%E3%83%A9%E3%82%A4%E3%82%BB%E3%83%B3%E3%82%B9)](LICENSE)
[![前提](https://img.shields.io/badge/%E5%89%8D%E6%8F%90-Claude_Code-D97757?logo=anthropic&logoColor=white)](https://claude.com/product/claude-code)
[![実行体](https://img.shields.io/badge/%E5%AE%9F%E8%A1%8C%E4%BD%93-bun-8A5B00?logo=bun&logoColor=white)](https://github.com/oven-sh/bun)
[![OS](https://img.shields.io/badge/OS-Windows%E3%83%BBmacOS%E3%83%BBLinux-555555)](#入れる)

秘書 1 人と、秘書が増やすエージェントが、それぞれ 1 本の会話を持って動くワークスペースです。

Claude Code を前提にしたアプリです。会話は Agent SDK から Claude Code を 1 エージェント 1 プロセスで動かすので、hisho は Claude Code を同梱せず、この PC の `claude`（PATH にあるもの）を使います。

## 画面

この PC の中だけで開く、仕事場の画面です。中央が秘書とのチャットで、左の列に TODO・エージェント・使用量・業務中の札が出ます。下の画像は、見本のワークスペース（経費精算・採用・契約更新）で写したものです。

<p align="center">
  <img src="docs/images/screen-chat.png" alt="秘書とのチャット" width="760">
</p>

<p align="center">
  <img src="docs/images/screen-todo.png" alt="TODO の一覧" width="49%">
  <img src="docs/images/screen-agents.png" alt="エージェントの一覧" width="49%">
</p>

## 入れる

先に Claude Code を入れ、`claude` を 1 回動かしてログインしておきます。

```
npm i -g @anthropic-ai/claude-code
```

次に hisho を入れます。Windows 10 / 11・Mac・Linux で動きます（確認済みは Windows。Linux は入れて動くところまで容器で、Mac は未確認です。保存庫も Mac・Linux 向けの実装がありましたが、実機では未確認です）。

Windows（PowerShell）：

```
irm https://github.com/yuma-seno/hisho/releases/latest/download/install.ps1 | iex
```

Mac・Linux：

```
curl -fsSL https://github.com/yuma-seno/hisho/releases/latest/download/install.sh | sh
```

hisho の導入には node・npm・git は要りません（入れ役が bun を取ります）。ただし上の Claude Code を npm で入れるには node が要ります。実行ファイル（exe）はありません。ネットワークで bun と依存を取るので、数分かかります。

新しい端末で：

```
hisho init <ワークスペースにするフォルダ>
hisho start
```

`hisho status` が「動いている」を返したら、ブラウザで http://127.0.0.1:8790/ を開きます。Claude Code でこのワークスペースを一度「信頼」しておいてください（しないと `.claude` の許可が効きません）。

画面は、この PC の中だけで使う前提です。画面を通じて PC のファイルが読めるため、外に公開するのはセキュリティのリスクが非常に大きいです。

入れるときの注意：

- `irm | iex` を禁じる会社では、Release から `install.ps1` を落とし、中を見てから `powershell -ExecutionPolicy Bypass -File install.ps1` で動かします。
- 入口は `~/.local/bin/hisho` です。Windows は PATH に足します。Mac・Linux は、PATH に無いときに足す 1 行が出るので、自分のシェルの設定に書いてください。
- プロキシの下では、Windows の入れ役は OS のプロキシ設定を使います。Mac・Linux の入れ役と、bun が依存を取るところ・`hisho update` は、環境変数 `HTTPS_PROXY` を設定してから動かします。
- ディスクは、版の写し 1 つが約 175MB（bun を含む）で、動いている版と 1 つ前の 2 つまで残すので合計 350MB ほどです（動いている古い版があると、そのぶん一時的に増えます）。
- Claude Code・Agent SDK は、Anthropic の規約（https://code.claude.com/docs/en/legal-and-compliance）に従って、各自の責任で使います。

## 入ると何が入るか

`hisho init` が、ワークスペースにひな形を置きます（まだ無いものだけ。今あるファイルは上書きしません）。あわせて、ログオン時の自動起動を登録し（要らなければ `--no-autostart`）、自動メモリの置き場所を決めます（ポートは `--port`）。秘書に使う実行体（Claude Code・Antigravity・Codex）は、この PC で使えるものが 1 つだけなら聞かずにそれ、複数ならその場で聞いて、`secretary\agent.md` の `runtime:` に書きます（`--runtime <実行体>` で指定、`--no-ask` で聞かない）。すでにある `secretary\agent.md` は触りません。

```
<ワークスペース>\
├─ CLAUDE.md      Claude Code の入口。書き足しはここ
├─ .hisho\        共通の決まり（起動のたびに書き直される）
├─ .claude\       全員共通の設定とスキル
├─ .mcp.json      全員共通の MCP（任意）
├─ secretary\     秘書（agent.md・settings.json・desk\・work\）
├─ agents\        秘書が増やしたエージェント（1 フォルダ 1 人）
├─ memory\        自動メモリ
├─ receivers\     保存庫の受信の部品（自分で足す）
└─ data\          エンジンの記録（設定・ログ・控え）
```

`secretary\desk\` に、チャット・TODO・作業が入ります。ワークスペースの場所は、`--workspace <dir>` → 環境変数 `HISHO_WORKSPACE` → `hisho init` が覚えた場所、の順で決まります。エンジンの記録は `<ワークスペース>/data/` にあります。

エンジンの本体はワークスペースに入らず、外の家（`%LOCALAPPDATA%\hisho`。Mac・Linux は `~/.local/share/hisho`）に版として入ります。家には、版の写し（`versions\`）・リマインドの表（`clock\`）・保存庫（`chat-archive\`）も置きます。

更新で入れ替わるのは版と `.hisho\` だけです。書き足し（`CLAUDE.md`・`secretary\agent.md`）と記録（`secretary\desk\`・`memory\`）はあなたのもので、更新でも外しても消しません。

## できること

- 秘書と話す。画面のチャットがあなたとの接点で、返事・報告・相談はそこに来ます。秘書は TODO（あなたのボール）と作業（秘書の手元）を常に最新に保ち、TODO の変化は画面の一覧で確かめられます。
- 仕事を配る。秘書は自分では手を動かさず、仕事のエージェントか使い捨てのサブエージェントに渡します。エージェントは `agents\<名前>\` に 1 人 1 フォルダで、それぞれ 1 本の会話を持ちます。足りなければ秘書が自分で立てます。
- いろいろなアプリを見張らせる。チャットの保存庫が、読む先（チャット・メール・予定表・GitHub の通知など）の新着をあなたの PC の DB に貯め、サーバーが 1 分ごとに見て秘書に知らせます。あなたの名前が出た新着・あなたが送った新着・指定した場所・レビュー依頼はすぐ、ほかは平日の昼 15 分ごと・夜と休み 60 分ごとにまとめて届きます。読むだけで、送信・リアクション・既読は付けません。
- 読む先を足す。同梱は GitHub（`gh` の通知）と WebSocket の見本だけです。Teams・Slack などは `receivers\adapters\<名前>\index.ts` に部品を置いて足します。貯めた本文は外のサービスに送らず、検索（`archive_search`）も PC の中で済みます。
- GitHub の Issue・PR を見張らせる。道具 `github-watch` の `gh-watch` が、あなたのコメント・承認・マージを裏で待ち、変化を拾ってエージェントに返します。「やったら知らせて」と頼まなくて済みます。
- 資料の案を画像で見比べる。道具 `render` の `render` が、この PC の HTML を指定した幅で撮って PNG にします。資料の案を並べて選んでもらうとき、ブラウザで開いた絵をそのまま使えます。
- 思い出させる。リマインド（`remind_*`）と休みの日（`offday_*`）は、サーバーが 1 分ごとに見て会話へ届けます。「30 分後に」「平日 9 時に」のような待つ・間隔の合図も、ここで受けます。
- 通知を止める。業務外の間は、画面の札か秘書の `work_set` でチャットの通知を止めます（書き込みは止めません。`urgent` は通ります）。
- 決まりを書き換える。共通の決まり（`.hisho\`）は更新で入れ替わり、書き足し（`CLAUDE.md`・`secretary\agent.md`）は残ります。道具は `agent.md` の `tools:` でエージェントごとに選びます。仕事の束は `pj:`（PJ ラベル）でそろえられ、エージェントの一覧がその札ごとにまとまります（付け替えは会話の画面から）。
- 組み込みのスキルに任せる。導入の聞き取り（onboarding）、予定の調整（scheduling）、秘書の見直し（checkups）、エージェントを立てる・しまう（agents）、人と場の知識（knowledge）、資料づくり（deck-making）、受信の部品（receivers）、人に送る文を書く（writing）、レビューと試験（review-and-test）、メール・チャット・文字起こしを読む（sources）の 10 つです。

## 考え方

- 秘書の目的は、あなたの仕事を減らすこと。渡す情報は具体的に、読む負担がいちばん小さい形にします。だから秘書は手を動かさず、配る・決める・聞くだけをします。
- 元の言葉を落とさない。依頼が要約や言い換えで消えるのを、注意ではなく仕組みで防ぎます（人に頼むときは、元の言葉と元の場所が必須です）。
- 0 から決めさせない。できるところまで進めておすすめを付け、あなたには判断と承認だけを残します。
- 本体は触れず、版で入れ替わる。写したもの・設定はあなたのものです。保存庫は読むだけで、貯めた本文を外に送りません。

## 詳しく

- コマンド、更新と戻し、データの置き場所、外す、カスタマイズ、道具の選び方、Microsoft 365：[docs/usage.md](docs/usage.md)
- 設計：[docs/design.md](docs/design.md)
- 保存庫の最初にやること・異常の手順・リスク：[engine/lib/archive/README.md](engine/lib/archive/README.md)
- 作り手（版の上げ方・deploy・試験）：[docs/development.md](docs/development.md)

## ライセンス

MIT ライセンスです。[LICENSE](LICENSE) を見てください。

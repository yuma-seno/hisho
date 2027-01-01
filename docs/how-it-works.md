# 仕組み

hisho が何をどう動かしているかの概説です。使う人が知っておくとよいところだけを書きます。細部は、作り手向けの [dev/design.md](dev/design.md) にあります。

## 1. 全体像

```mermaid
flowchart TB
  YOU(["あなた"]) <--> UI["画面（チャット・仕事）"]
  UI <--> SEC["秘書"]
  SEC --> AG1["エージェント A<br/>（1 人 1 会話）"]
  SEC --> AG2["エージェント B<br/>（1 人 1 会話）"]
  ARC[("保存庫<br/>読む先：GitHub・チャット・メール")] -->|新着を知らせる| SEC
  CLK["時計（リマインド）"] -->|時刻に会話へ届ける| SEC
  SEC --- RT["実行体<br/>Claude Code / Codex / Antigravity"]
  AG1 --- RT
  AG2 --- RT
```

*図の説明：あなたが画面で秘書と話し、秘書がエージェントを増やす。保存庫と時計が秘書へ知らせ、各会話は実行体を選ぶ。*

文章で書くと、あなたは画面で秘書と話し、秘書が必要に応じてエージェントを増やします。エージェントはそれぞれ 1 本の会話を持ちます。保存庫が読む先（GitHub・チャット・メール）の新着を秘書に知らせ、時計が時刻にリマインドを会話へ届けます。各会話は、Claude Code・Codex・Antigravity のどれで動かすかを選びます（[runtimes.md](runtimes.md)）。

## 2. 1 エージェント 1 会話・手すき・起こし直し

- 秘書と、秘書が作るエージェントは、それぞれ 1 本の会話を持ちます。どれもサーバー（エンジン）が動かします。エージェントは `agents/<名前>/` の 1 フォルダが 1 人です。
- 会話は前の続きを覚えています。手すきが続くと会話は休止しますが、話しかけられれば起きて続きから動きます。
- 会話の中身は実行体が自分の場所に控えます（Claude Code の場合は `~/.claude/projects/` の下）。エンジンが持つのは続きをつなぐ ID で、エージェントのフォルダの `session.json` にあります。
- サーバーを起こし直すと（`hisho restart`・更新）、作業の途中だった会話には「続きをやる」が届きます。裏で張っていた待ち受け（時計・見張りなど）は消えるので、各エージェントが張り直します。
- 実行体はエージェントごとに選べます。秘書は Claude Code、別のエージェントは Codex、のように混ぜられます。

## 3. 机（チャット・仕事の図）と「元の言葉を落とさない」

秘書の机は `agents/secretary/desk/` にあります。2 つでできています。

- **チャット**：あなたと秘書の 1 本の会話です。返事・報告・相談はここに来ます。
- **仕事の図**：仕事を 1 本の木にしたものです。上の節は案件（プロジェクト）で、葉は「決める」「確かめる」「手を動かす」「教える」「AI が進める」「待つ」のどれかです。秘書だけが書き、あなたが開いて確かめます。

秘書は仕事を人（エージェント）に頼むとき、あなたの元の言葉と元の場所を必ず付けます。要約や言い換えを重ねるうちに依頼が読み違えられるのを、注意でなく仕組みで防ぐためです。

## 4. 版で入れ替わるもの／あなたのもの

```mermaid
flowchart LR
  subgraph WS["ワークスペース（hisho init で作るフォルダ）"]
    direction TB
    SEC["agents/secretary/<br/>秘書の定義と机 desk/"]
    AG["agents/<br/>エージェントごとのフォルダ"]
    MEM["memory/"]
    RCV["receivers/<br/>受信の部品"]
    DATA["data/<br/>エンジンの記録（config.json・server.log など）"]
    HID[".hisho/<br/>共通の決まり（起動のたびに書き直す）"]
    CLM["CLAUDE.md<br/>Claude Code のときだけ"]
  end
  subgraph HOME["家（ワークスペースの外。更新でも消えない）"]
    direction TB
    VER["versions/ と current<br/>hisho の版の写し"]
    CLK["clock/<br/>リマインドと休みの日"]
    ARC["chat-archive/<br/>チャットの保存庫"]
    CFG["config.json<br/>ワークスペースの場所"]
  end
  classDef mine fill:#fff3d6,stroke:#b7791f,color:#1b1b1f;
  classDef swapped fill:#e6e8ee,stroke:#5b6475,color:#1b1b1f;
  class SEC,AG,MEM,RCV,CLM mine;
  class HID,VER,DATA swapped;
```

*図の説明：ワークスペースと「家」の 2 つのフォルダの中身。あなたのものと、更新で入れ替わるものを色で分けている。*

色は、黄色があなたのもの（書き足し・`agents/secretary/desk/`・`shared/memory/` など。更新で消えない）、灰色が更新で入れ替わる・エンジンが書く側（版・`.hisho/`・`data/`）です。

文章で書くと、ワークスペースには `agents/`（秘書を含む）・`shared/`・`receivers/`・`data/`・`.hisho/` があり、`CLAUDE.md` は秘書が Claude Code のときだけ置かれます。ワークスペースの外の「家」に、版の写し（`versions/`・`current`）、`clock/`、`chat-archive/`、`config.json` があります。家の場所は Windows が `%LOCALAPPDATA%\hisho`、それ以外は `$XDG_DATA_HOME/hisho` か `~/.local/share/hisho` です。図では `/` で書いています。

エンジンの本体はワークスペースに入らず、家に版として入ります。更新で入れ替わるのは版と `.hisho/` だけです。書き足し（`agents/secretary/agent.md`、Claude Code なら `CLAUDE.md` も）と記録（`agents/secretary/desk/`・`shared/memory/`）は、更新でも外しても消えません。何を直せるかは [customize.md](customize.md) にあります。

## 5. 更新の切り替え

`hisho update` は版の写しを家に作り、`current` を向け直します。動いているエンジンはそれに気づき、全員の会話が手すきになったところで起こし直して新しい版に移ります（手すきにならなくても、気づいてから最長 30 分です）。新しい版が起きなかったときは、古い版のまま動き続け、秘書に知らせます。手順と戻し方は [usage.md](usage.md) の 6 章です。

## 6. 考え方

- 秘書の目的は、あなたの仕事を減らすことです。渡す情報は具体的に、読む負担がいちばん小さい形にします。だから秘書は手を動かさず、配る・決める・聞くだけをします。
- 元の言葉を落としません。依頼が要約や言い換えで消えるのを、注意ではなく仕組みで防ぎます。
- 0 から決めさせません。できるところまで進めておすすめを付け、あなたには判断と承認だけを残します。
- 本体は触れず、版で入れ替わります。書き足したもの・設定はあなたのものです。保存庫は読むだけで、貯めた本文を外に送りません。

## 7. もっと詳しく

設計の全体（置き場所・会話・設定・プロセス・机・画面・自動起動）は [dev/design.md](dev/design.md) にあります。

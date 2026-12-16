# D2 ワークスペースの構成

置く先：`docs/how-it-works.md`（`docs/install.md` の `hisho init` の節から参照）。

```mermaid
flowchart LR
  subgraph WS["ワークスペース（hisho init で作るフォルダ）"]
    direction TB
    SEC["secretary/<br/>秘書の定義と作業机 desk/"]
    AG["agents/<br/>エージェントごとのフォルダ"]
    MEM["memory/<br/>自動メモリ"]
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

色：黄色はあなたのもの（書き足し・`secretary/desk/`・`memory/` など。更新で消えない）、灰色は更新で入れ替わる・エンジンが書く側（版・`.hisho/`・`data/`）。

文章版：ワークスペースには `secretary/`・`agents/`・`memory/`・`receivers/`・`data/`・`.hisho/` があり、`CLAUDE.md` は秘書が Claude Code のときだけ置かれます。ワークスペースの外の「家」に、版の写し（`versions/`・`current`）、`clock/`、`chat-archive/`、`config.json` があります。

alt：ワークスペースと「家」の 2 つのフォルダの中身。あなたのものと、更新で入れ替わるものを色で分けている。

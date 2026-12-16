# D1 導入の流れ

置く先：`README.md`（3 ステップの直下）、`docs/install.md`。

```mermaid
flowchart LR
  A["① 実行体を 1 つ入れてログイン<br/>Claude Code / Codex / Antigravity"] --> B["② 入れ役を動かす<br/>install.ps1 / install.sh"]
  B --> C["③ hisho init &lt;フォルダ&gt;"]
  C --> D["hisho start"]
  D --> E["ブラウザで<br/>127.0.0.1:8790"]
  D -.->|うまく動いたか確かめる| S["hisho status"]
```

文章版：実行体（Claude Code・Codex・Antigravity のどれか 1 つ）を入れてログインし、入れ役を動かして、`hisho init <フォルダ>`、`hisho start` の順に進むと、ブラウザの `127.0.0.1:8790` で開きます。動いているかは `hisho status` で確かめられます。

alt：hisho を入れて開くまでの流れ。実行体を 1 つ入れ、入れ役を動かし、`hisho init`、`hisho start` を経てブラウザで開く。

# --- 準備（1 回だけ） -------------------------------------------------
WS=~/hisho                      # hisho init に渡したワークスペース。違えば自分のに
# チェックアウトから動かしていて hisho が PATH に無いときだけ、先に:
# hisho() { bun /path/to/hisho/engine/main.ts "$@"; }

# 1) Antigravity のエージェントを選ぶ（runtime が antigravity のもの）
AGENT=$(grep -l '^runtime: *antigravity' "$WS"/secretary/agent.md "$WS"/agents/*/agent.md 2>/dev/null | head -1 | xargs -n1 dirname | xargs -n1 basename); echo "AGENT=$AGENT"

# 2) サーバーを起こす（動いていれば「既に動いている」と出るだけ）
hisho start --workspace "$WS"

# 3) 子にコマンドを 1 つ実行させる依頼を送る
hisho send --workspace "$WS" "$AGENT" 'サブエージェントを 1 つ使い、その子に `git status` を実行させて、出力をそのまま答えてください。そのあと、あなた自身でも `git status` を実行してください。'

# 4) 子が答え終わってから、断られた道具を拾う（依頼は data/send/ の待ち行列に置かれ、サーバーが順に届ける）
grep -n -i 'denied' "$WS"/data/server.log | tail -20

# 5) hisho が書いた事前設定（許可と trust）が入っているか
grep -n 'mcp(hisho-bridge/\*)\|trustedWorkspaces' ~/.gemini/antigravity-cli/settings.json

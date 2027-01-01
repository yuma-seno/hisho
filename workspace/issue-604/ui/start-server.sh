#!/bin/sh
# サンプルの仕事の画面を 127.0.0.1:8791 で起こす（リポジトリには書かない）。既に動いていれば何もしない
# 秘書の claude は PATH に無いようにして（bin/ は bun と node だけ）、エージェントを起動させない
cd /tmp/atomaton-workspace/ui || exit 1
node build-sample.mjs >/dev/null && node check-sample.mjs | head -2
mkdir -p home xdg
env -i HOME=/tmp/atomaton-workspace/ui/home PATH=/tmp/atomaton-workspace/ui/bin XDG_DATA_HOME=/tmp/atomaton-workspace/ui/xdg \
  /usr/bin/setsid /usr/bin/nohup /tmp/atomaton-workspace/ui/bin/bun /home/runner/work/hisho/hisho/engine/main.ts run \
  --workspace /tmp/atomaton-workspace/ui/ws --port 8791 > /tmp/atomaton-workspace/ui/server.out 2>&1 < /dev/null &

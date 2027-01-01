#!/usr/bin/env bash
# 見た目確認用サーバーの起動・停止・確認。使い方: server.sh start|stop|restart|status
# ログ: /tmp/atomaton-workspace/mock/server.log ・ PID: /tmp/atomaton-workspace/mock/server.pid
set -u
DIR=/tmp/atomaton-workspace/mock
PID=$DIR/server.pid
LOG=$DIR/server.log
PORT=${PORT:-8765}
export PATH="$HOME/.bun/bin:$PATH"

running() { [ -f "$PID" ] && kill -0 "$(cat "$PID")" 2>/dev/null; }

case "${1:-status}" in
  start)
    if running; then echo "already running (pid $(cat "$PID")) http://127.0.0.1:$PORT/"; exit 0; fi
    (cd "$DIR" && bun make-sample.ts >/dev/null) || { echo "make-sample failed"; exit 1; }
    cd "$DIR" && PORT=$PORT nohup bun server.ts >"$LOG" 2>&1 < /dev/null &
    echo $! > "$PID"
    sleep 1
    if running; then echo "started pid $(cat "$PID"): http://127.0.0.1:$PORT/ (log: $LOG)"; else echo "failed to start; see $LOG"; cat "$LOG"; exit 1; fi
    ;;
  stop)
    if running; then kill "$(cat "$PID")" && rm -f "$PID" && echo "stopped"; else rm -f "$PID"; echo "not running"; fi
    ;;
  restart)
    "$0" stop >/dev/null; "$0" start
    ;;
  status)
    if running; then echo "running pid $(cat "$PID"): http://127.0.0.1:$PORT/"; else echo "not running"; exit 1; fi
    ;;
  *) echo "usage: $0 start|stop|restart|status"; exit 2 ;;
esac

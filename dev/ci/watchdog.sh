#!/usr/bin/env bash
# bash dev/ci/watchdog.sh <秒> <コマンド> [引数…]
# 時間内に終われば、コマンドの出力と終了コードをそのまま返す。過ぎたら、残っているプロセスと待ちの状態を
# 出してから SIGKILL し、124 を返す。CI の test が止まったときの手がかりを残すためのもの（#550）。Linux だけ。
set -u
limit=$1
shift

# 起こしたプロセスの印。親が先に終わった子は、親子の関係ではたどれないので、環境変数で見分ける。
# 名前を起動ごとに変える：見張りの中の試験が別の見張りを起こすので、同じ名前だと印が上書きされる。
mark=HISHO_WATCHDOG_$$_$RANDOM
main=$$

# $main の子孫と印のあるプロセスの pid。$1 とその子孫（見張り自身の道具）は除く
targets() {
  local marked
  marked=$(grep -zlx "$mark=1" /proc/[0-9]*/environ 2>/dev/null | cut -d/ -f3 | tr '\n' ' ')
  ps -e -o pid=,ppid= | awk -v main="$main" -v skip="$1" -v marked="$marked" '
    { parent[$1] = $2 }
    END {
      n = split(marked, m, " ")
      for (i = 1; i <= n; i++) ours[m[i]] = 1
      for (pid in parent) {
        under = 0
        for (p = pid; p in parent; p = parent[p]) {
          if (p == skip) break
          if (p == main) under = 1
        }
        if (p != skip && pid != main && (under || pid in ours)) print pid
      }
    }'
}

expire() {
  local self=$BASHPID seen list alive
  seen=$(targets "$self")
  list=$(echo $seen | tr ' ' ,)
  echo "watchdog: ${limit} 秒で終わらないので打ち切ります。残っているプロセス："
  ps -o pid,ppid,pgid,sid,stat,wchan:32,pcpu,time,etime,args -p "$list"
  # スレッドは 2 回出す。TIME が増えていれば、待っているのではなく CPU を使い続けている
  for round in 1 2; do
    echo "watchdog: スレッドの状態（${round} 回目）："
    ps -L -o pid,tid,stat,wchan:32,pcpu,time,comm -p "$list"
    sleep 2
  done
  # 止めている間に増えた子も拾う。回収待ち（Z）は止まっている
  for _ in {1..50}; do
    alive=$(ps -o pid=,stat= -p "$(echo $seen | tr ' ' ,)" | awk '$2 !~ /^Z/ { print $1 }')
    [ -z "$alive" ] && return
    kill -KILL $alive 2>/dev/null
    sleep 0.1
    seen="$seen $(targets "$self")"
  done
  echo "watchdog: 止まらないプロセスがあります：" $alive
}

# コマンドは前に置き、時計を後ろに置く。後ろに回したコマンドは SIGINT を無視するようになり、試験の条件が変わる
(
  trap 'kill "$nap" 2>/dev/null; exit 0' TERM
  sleep "$limit" &
  nap=$!
  wait "$nap"
  trap '' TERM
  expire >&2
  exit 124
) &
timer=$!

env "$mark=1" "$@"
code=$?
kill "$timer" 2>/dev/null
wait "$timer"
[ $? -eq 124 ] && exit 124
exit "$code"

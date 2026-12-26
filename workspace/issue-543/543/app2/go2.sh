export HOME=/tmp/fdes/home TMPDIR=/tmp/fdes/tmp
cd /home/runner/work/hisho/hisho
[ -d /tmp/fdes/ws ] || bun engine/main.ts init /tmp/fdes/ws --no-autostart --runtime claude-code --no-ask --port 8791 >/dev/null 2>&1
timeout 100 bun engine/main.ts run --workspace /tmp/fdes/ws > /tmp/fdes/run.log 2>&1 &
S=$!
sleep 4
timeout 90 node /tmp/fdes/shot2.cjs
kill $S; wait $S 2>/dev/null

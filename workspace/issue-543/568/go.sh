export HOME=/tmp/fdes/home TMPDIR=/tmp/fdes/tmp
cd /home/runner/work/hisho/hisho
timeout 250 bun engine/main.ts run --workspace /tmp/fdes/ws > /tmp/fdes/run.log 2>&1 &
S=$!
sleep 4
cp /tmp/atomaton-workspace/568/shot.cjs /tmp/fdes/shot.cjs
timeout 220 node /tmp/fdes/shot.cjs "$1"
kill $S; wait $S 2>/dev/null

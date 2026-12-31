set -e
rm -rf /tmp/shot570; mkdir -p /tmp/shot570
export XDG_DATA_HOME=/tmp/shot570/home CLOCK_HOME=/tmp/shot570/clock CLAUDE_CONFIG_DIR=/tmp/shot570/claude HISHO_WORKSPACE=/tmp/shot570/ws
cd /home/runner/work/hisho/hisho/engine
bun main.ts init /tmp/shot570/ws >/dev/null 2>&1 || true
python3 -I /tmp/atomaton-workspace/570/seed.py
timeout 90 bun /tmp/atomaton-workspace/570/shot.ts

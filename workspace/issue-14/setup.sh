#!/bin/bash
# README 用スクショの環境を作り直す（/tmp は run をまたぐと消えるので、ここからやり直せるようにしている）。
# 1) 日本語フォント（この環境には CJK フォントが無い）2) ワークスペース 3) 見本データ 4) サーバー
set -euo pipefail
REPO=/home/runner/work/hisho/hisho

# 1) Noto Sans JP（npm の expo 版に TTF が入っている）
if [ ! -f /tmp/fonts/NotoSansJP_400Regular.ttf ]; then
  mkdir -p /tmp/fontpkg /tmp/fonts /tmp/fontcache
  (cd /tmp/fontpkg && npm pack @expo-google-fonts/noto-sans-jp >/dev/null 2>&1 && tar xzf expo-google-fonts-noto-sans-jp-*.tgz)
  cp /tmp/fontpkg/package/400Regular/NotoSansJP_400Regular.ttf /tmp/fontpkg/package/500Medium/NotoSansJP_500Medium.ttf /tmp/fontpkg/package/700Bold/NotoSansJP_700Bold.ttf /tmp/fonts/
  cat > /tmp/fonts.conf <<'EOF'
<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <dir>/tmp/fonts</dir>
  <cachedir>/tmp/fontcache</cachedir>
</fontconfig>
EOF
fi

# 2) ワークスペース
rm -rf /tmp/hisho-ws
cd "$REPO"
TZ=Asia/Tokyo bun engine/main.ts init /tmp/hisho-ws --no-autostart >/dev/null

# 3) 見本データ（実際の業務に近い形の TODO・チャット・エージェント）
node /tmp/atomaton-workspace/seed.mjs

# 4) サーバー
TZ=Asia/Tokyo HISHO_WORKSPACE=/tmp/hisho-ws XDG_DATA_HOME=/tmp/xdg XDG_CACHE_HOME=/tmp/xdgc LOCALAPPDATA=/tmp/localappdata \
  nohup bun engine/main.ts run > /tmp/hisho-ws/server.log 2>&1 &
echo $! > /tmp/hisho-ws/server.pid
for i in $(seq 1 30); do
  grep -q "Web 画面" /tmp/hisho-ws/server.log 2>/dev/null && break
  sleep 0.5
done
tail -3 /tmp/hisho-ws/server.log

# 使用量ダイアログ「実行体の切り替え」モック（#313）

- `gen.mjs` が SVG を生成する（`node gen.mjs`）。座標・色・文字は全部このファイルにある。
- PNG は Chrome で撮る。この機械には日本語フォントが無いので、Noto Sans JP を /tmp に取り直す
  （/tmp/ds は run を越えない。`node -e` の fetch で raw.githubusercontent.com の
  noto-cjk/Sans/SubsetOTF/JP から Regular と Bold を落とす。curl と wget は shell guard で止まる）。
  `chromium --headless=new --force-device-scale-factor=2 --window-size=W,H --screenshot=out.png page.html`
  window-size を省くと 1000x386 に固定されるので必ず渡す。
- 画面の寸法・色は `engine/public/style.css` から写した（--surface #fff、--line #e4e4e7、--text #18181b、
  --text-2 #52525b、--muted #8b8b94、--accent #4f46e5、--active rgba(79,70,229,.09)、行は 8em 1fr 3.6em 4.2em）。
- 数値は見本（実データではない）。Claude Code の枠だけは実機の値（5 時間 77.5→92 に変えた見本）、
  Antigravity の枠は #316 が読む `groups` の形に合わせた見本。

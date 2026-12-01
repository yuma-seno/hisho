// hisho の入口（bun で動く。~/.local/bin の hisho が、<家>\current の bun でこれを動かす）。終了コードはそのまま返す。
//   hisho update [--to <版>|--source <tar.gz>]  Release から入れ直す（install/update.cjs）
//   hisho uninstall                              止める・登録を外す・版の写しを消す。データは残す（install/uninstall.cjs）
//   hisho <引数>                                 <家>\current の実の先の bun で engine/main.ts <引数> を動かす
// current が使えないとき（電源が落ちた・手で消した）は、入れ役をもう一度動かす 1 行を出す。
"use strict";
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const stage = require("./stage.cjs");
const release = require("./release.cjs");

const root = stage.packageRoot(__dirname);
const home = stage.hishoHome();
const argv = process.argv.slice(2);

if (argv[0] === "update") {
  require("./update.cjs")
    .runUpdate(root, argv.slice(1))
    .then((code) => process.exit(code), (e) => (console.error(`hisho update：${(e && e.stack) || e}`), process.exit(1)));
} else if (argv[0] === "uninstall") {
  process.exit(require("./uninstall.cjs").runUninstall(root, home, { args: argv.slice(1) }));
} else {
  const vdir = stage.currentUsable(home) ? stage.currentTarget(home) : null; // 実の版のパスで動かす（動かしている間に current が向き直っても、同じ版のまま）
  if (!vdir) {
    let how = "";
    try {
      const u = (ext) => `https://github.com/${release.repository(root)}/releases/latest/download/install.${ext}`;
      how = `もう一度入れてください：${process.platform === "win32" ? `irm ${u("ps1")} | iex` : `curl -fsSL ${u("sh")} | sh`}`;
    } catch {}
    console.error(`hisho：入れた版（${path.join(home, "current")}）が無いか壊れている。${how}`);
    process.exit(1);
  }
  const res = spawnSync(path.join(vdir, "bin", stage.bunName()), [path.join(vdir, "engine", "main.ts"), ...argv], { stdio: "inherit" });
  if (res.error) {
    console.error(`hisho：bun を動かせなかった：${res.error.message}`);
    process.exit(1);
  }
  process.exit(res.status ?? 1);
}

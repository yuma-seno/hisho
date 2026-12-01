// uninstall-links.cjs の中身（bun から直接呼ぶか、`bun uninstall-links.cjs <一時フォルダ>` で動かす）。
// 外のカナリア（消えてはいけないユーザーデータの代わり）を指す junction（Windows 以外は symlink）を、versions\<版>・versions 自体・版の中の node_modules に置いて deleteCopies を呼び、カナリアが残るかを返す
"use strict";
const fs = require("node:fs");
const path = require("node:path");

const link = (target, p) => fs.symlinkSync(target, p, process.platform === "win32" ? "junction" : "dir");

function canary(dir) {
  fs.mkdirSync(path.join(dir, "sub"), { recursive: true });
  fs.writeFileSync(path.join(dir, "keep.txt"), "k");
  fs.writeFileSync(path.join(dir, "sub", "keep2.txt"), "k2");
  fs.writeFileSync(path.join(dir, ".complete"), "{}");
  fs.mkdirSync(path.join(dir, ".inuse"));
}
const intact = (dir) => ["keep.txt", path.join("sub", "keep2.txt"), ".complete"].every((f) => fs.existsSync(path.join(dir, f)));
const gone = (p) => {
  try {
    fs.lstatSync(p);
    return false;
  } catch {
    return true;
  }
};

// un：install/uninstall.cjs。base：空の一時フォルダ。戻り値：{ name: boolean }（全部 true なら守れている）
function run(un, base) {
  const res = {};
  // 1. versions\<版> が junction（先はカナリア）／実の版の中の node_modules が junction（先はカナリア）／実の版は消える
  {
    const home = path.join(base, "h1");
    const c1 = path.join(base, "c1");
    const c2 = path.join(base, "c2");
    canary(c1);
    canary(c2);
    fs.mkdirSync(path.join(home, "versions", "1.1.0", "engine"), { recursive: true });
    fs.writeFileSync(path.join(home, "versions", "1.1.0", ".complete"), "{}");
    fs.writeFileSync(path.join(home, "versions", "1.1.0", "engine", "main.ts"), "x");
    link(c2, path.join(home, "versions", "1.1.0", "node_modules"));
    link(c1, path.join(home, "versions", "1.0.0"));
    const r = un.deleteCopies(home, { alive: () => false, binDir: path.join(base, "nobin") });
    res.versionLinkFailedNone = r.failed.length === 0;
    res.versionLinkRemoved = gone(path.join(home, "versions", "1.0.0"));
    res.versionLinkTargetIntact = intact(c1);
    res.nestedLinkTargetIntact = intact(c2);
    res.realVersionRemoved = gone(path.join(home, "versions", "1.1.0"));
    res.versionsDirRemoved = gone(path.join(home, "versions"));
  }
  // 2. versions 自体が junction（先はカナリア。先の中に版の名前のフォルダがある）
  {
    const home = path.join(base, "h2");
    const c3 = path.join(base, "c3");
    canary(c3);
    fs.mkdirSync(path.join(c3, "9.9.9"));
    fs.writeFileSync(path.join(c3, "9.9.9", "data.txt"), "d");
    fs.mkdirSync(home, { recursive: true });
    link(c3, path.join(home, "versions"));
    const r = un.deleteCopies(home, { alive: () => false, binDir: path.join(base, "nobin") });
    res.versionsLinkFailedNone = r.failed.length === 0;
    res.versionsLinkRemoved = gone(path.join(home, "versions"));
    res.versionsLinkTargetIntact = intact(c3) && fs.existsSync(path.join(c3, "9.9.9", "data.txt"));
  }
  // 3. current が junction（先はカナリア）
  {
    const home = path.join(base, "h3");
    const c4 = path.join(base, "c4");
    canary(c4);
    fs.mkdirSync(home, { recursive: true });
    link(c4, path.join(home, "current"));
    un.deleteCopies(home, { alive: () => false, binDir: path.join(base, "nobin") });
    res.currentLinkRemoved = gone(path.join(home, "current"));
    res.currentLinkTargetIntact = intact(c4);
  }
  return res;
}

module.exports = { run };

if (require.main === module) {
  const out = run(require("../../install/uninstall.cjs"), process.argv[2]);
  console.log(JSON.stringify(out));
  process.exit(Object.values(out).every(Boolean) ? 0 : 1);
}

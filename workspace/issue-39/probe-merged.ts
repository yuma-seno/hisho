// マージ後のコードで、hisho 自身の startSystray が補助プロセスをどこから起こすかを測る（リポジトリの外に置く）
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { startSystray } from "/home/runner/work/hisho/hisho/engine/lib/os/tray/systray.ts";

const dir = "/tmp/probe-icons";
mkdirSync(dir, { recursive: true });
const icons: Record<string, { ico: string; png: string }> = {};
for (const b of ["restarting", "running", "paused", "crashed"]) {
  writeFileSync(`${dir}/${b}.png`, "png");
  writeFileSync(`${dir}/${b}.ico`, "ico");
  icons[b] = { ico: `${dir}/${b}.ico`, png: `${dir}/${b}.png` };
}

const home = process.env.HOME ?? "";
const cache = `${home}/.cache/node-systray`;
const hisho = (await Bun.file("/home/runner/work/hisho/hisho/package.json").json()).version as string;
console.log("HOME:", home, "/ hisho の版:", hisho);
console.log("起こす前の複製先:", existsSync(cache) ? readdirSync(cache) : "なし");

startSystray(icons, () => {}, "png")
  .then((b) => {
    console.log("起きた。pid:", b.pid?.());
    return b.stop();
  })
  .catch((e) => console.log("起こせなかった（画面のない環境なので想定内）:", String(e)));

await Bun.sleep(1500);
const versions = existsSync(cache) ? readdirSync(cache) : [];
console.log("起こしたあとの複製先:", versions.length ? versions : "なし");
for (const v of versions) console.log(`  ${cache}/${v}`, readdirSync(`${cache}/${v}`));
console.log("複製先に hisho の版名が入るか:", versions.some((v) => v.includes(hisho)));
process.exit(0);

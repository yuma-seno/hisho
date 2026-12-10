// hisho 自身を動かす命令（bun main.ts）。自動起動の登録とサーバーの起こし直しで使う（1 か所）
import { realpathSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import pkg from "../../../package.json" with { type: "json" };
import { appHome } from "../os/app-home.ts";
// 版の写しを作る・切り替える部品（node でも読める。install/stage.cjs）
import * as stage from "../../../install/stage.cjs";

const MAIN = resolve(import.meta.dir, "..", "..", "main.ts");
// 自分が動いている版のフォルダの根（<家>\versions\<版>。リポジトリから動かしているときはリポジトリの根）
export const SELF_ROOT = resolve(import.meta.dir, "..", "..", "..");

// 自分の版のパスで動かす命令（サーバーの子の起こし方。版が変わるまで自分の版に固定）。
// bun は実のパス：自動起動から起きた見守り役の execPath は current（junction・symlink）越しのことがあり、そのまま使うと、
// current が新しい版へ向き直ったあとに「新しい版の bun と古いコード」の組でサーバーを起こしてしまう。実の先を引けなければ、そのまま使う
export const selfCommandFor = (execPath: string, ...rest: string[]): string[] => {
  let bun = execPath;
  try {
    bun = realpathSync(execPath);
  } catch {}
  return [bun, MAIN, ...rest];
};
export const selfCommand = (...rest: string[]) => selfCommandFor(process.execPath, ...rest);

// 版で変わらないパス（<家>\current\bin\bun(.exe) <家>\current\engine\main.ts …）で動かす命令。自動起動の登録に使う（更新で current が向き直ると、次のログオンから新しい版で起きる）。
// 版の写しの外（リポジトリから動かすとき）は selfCommand に戻す
export function currentCommandFor(home: string, selfRoot: string, platform: string = process.platform) {
  return (...rest: string[]): string[] => {
    if (!stage.isVersionCopy(home, selfRoot)) return selfCommand(...rest);
    const cur = join(home, "current");
    return [join(cur, "bin", stage.bunName(platform)), join(cur, "engine", "main.ts"), ...rest];
  };
}
export const currentCommand = (...rest: string[]) => currentCommandFor(appHome("hisho"), SELF_ROOT)(...rest);

// 画面に載せる版の名前（sessions の ver）：動いている版の写しのフォルダ名（<家>\versions\<名前>）。
// 通常の更新なら 0.4.0、版の番号を変えずに中身だけ入れ直した改修版なら 0.4.0-abcd1234 になる。
// 画面はこの名前が変わったときだけ読み込み直す（public/js/version.js）ので、番号が同じでも中身が変われば読み直しが掛かる。
// 版の写しの外（リポジトリから動かしているとき）は package.json の version
export const selfVersion = (home: string = appHome("hisho"), selfRoot: string = SELF_ROOT): string =>
  stage.isVersionCopy(home, selfRoot) ? basename(realpathSync(selfRoot)) : pkg.version;

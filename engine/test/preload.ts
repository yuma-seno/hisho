// 全部の試験の前置き（engine/bunfig.toml・リポジトリ直下の bunfig.toml の [test] preload。各試験の先頭からも import する）。
// 試験が本物のワークスペース・Claude Code の会話の置き場所・時計の家に触れないよう、HISHO_WORKSPACE・CLAUDE_CONFIG_DIR・CLOCK_HOME・LOCALAPPDATA・XDG_DATA_HOME を、試験ごとの一時フォルダへ無条件に向ける
// （エージェントの会話の中は HISHO_WORKSPACE が本物を指している。頼みのファイル（pause.request など）を本物の data/ に置いて、動いているエンジンを止めかねない）。
// 向けたあとで、一時フォルダの中でなければ止める。何度 import しても、同じ一時フォルダのまま（終わるときに消す）
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";

if (!process.env.HISHO_TEST_SANDBOX) {
  const root = mkdtempSync(join(tmpdir(), "aw-test-"));
  process.env.HISHO_TEST_SANDBOX = root;
  process.env.HISHO_WORKSPACE = join(root, "ws");
  process.env.CLAUDE_CONFIG_DIR = join(root, "claude");
  process.env.CLOCK_HOME = join(root, "clock");
  // hisho の家（%LOCALAPPDATA%\hisho・$XDG_DATA_HOME/hisho）も一時フォルダへ。道具の家（chat-archive の edge-profile など）が、環境変数の上書きを忘れても本物に落ちない
  process.env.LOCALAPPDATA = join(root, "local");
  process.env.XDG_DATA_HOME = join(root, "local");
  process.on("exit", () => rmSync(root, { recursive: true, force: true }));
}

const inTmp = (p: string | undefined) => !!p && (resolve(p).toLowerCase() + sep).startsWith(resolve(tmpdir()).toLowerCase() + sep);
for (const k of ["HISHO_TEST_SANDBOX", "HISHO_WORKSPACE", "CLAUDE_CONFIG_DIR", "CLOCK_HOME", "LOCALAPPDATA", "XDG_DATA_HOME"])
  if (!inTmp(process.env[k])) throw new Error(`試験の置き場所が一時フォルダでない（${k}=${process.env[k]}）。本物のワークスペースに触れるので止めた`);

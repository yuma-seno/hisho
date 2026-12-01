// 試験では、本物の置き場所（%LOCALAPPDATA%\chat-archive）に触らないよう、一時フォルダに替え、試験用の設定（読む先 gh）を置く
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assertTestDirs } from "./dir-guard.ts";

const dir = mkdtempSync(join(tmpdir(), "chat-archive-test-"));
process.env.CHAT_ARCHIVE_HOME = dir; // 家（部品は置かない）
delete process.env.CHAT_ARCHIVE_SETTINGS; // 外から本物の設定の場所を渡されても使わない（試験の設定は dir の中）
process.env.CLOCK_HOME = join(dir, "clock"); // 時計の家（休みの日の読み先）も本物に触らない
// hisho の家そのものも一時フォルダへ（CHAT_ARCHIVE_HOME を外した読み方・子プロセスでも、本物の edge-profile に落ちない）。リポジトリ直下から動かしても同じ
process.env.LOCALAPPDATA = join(dir, "local");
process.env.XDG_DATA_HOME = join(dir, "local");
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
writeFileSync(
  join(dir, "settings.json"),
  JSON.stringify({
    userName: "山田",
    nameRe: "山田|やまだ|yamada",
    sources: {
      gh: { label: "GitHub", adapter: "github" },
    },
  }),
);

const { DATA_DIR, SETTINGS_PATH } = await import("../../lib/archive/lib/paths.ts");
assertTestDirs([DATA_DIR, SETTINGS_PATH, process.env.LOCALAPPDATA!, process.env.XDG_DATA_HOME!], tmpdir());
if (DATA_DIR !== dir) throw new Error(`試験の置き場所が preload の一時フォルダと違う（${DATA_DIR}）`);

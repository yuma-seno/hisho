import "./preload.ts";
// uninstall が引く保存庫の家（os/app-home）が、保存庫自身（dataDirOf）と同じ場所を指すこと。
// uninstall.test.ts に置くと、保存庫の paths.ts を preload より先に読んで、同じプロセスの保存庫の試験を壊すので、ここに置く
import { describe, expect, test } from "bun:test";
import { appHome, chatArchiveHome, clockHome } from "../../lib/os/app-home.ts";
import { dataDirOf } from "../../lib/archive/lib/paths.ts";

describe("保存庫の家の解き方", () => {
  test("保存庫の家の解き方が、保存庫自身（dataDirOf）と同じ（環境変数あり・なし）", () => {
    if (process.platform === "win32") {
      const env = { LOCALAPPDATA: process.env.LOCALAPPDATA, CHAT_ARCHIVE_HOME: undefined };
      expect(chatArchiveHome(env)).toBe(dataDirOf(env)); // dataDirOf は os.dataRoot（プロセスの LOCALAPPDATA）から解く
    }
    const set = { LOCALAPPDATA: "C:\\L", CHAT_ARCHIVE_HOME: "D:\\a" };
    expect(chatArchiveHome(set)).toBe(dataDirOf(set));
    expect(clockHome({ LOCALAPPDATA: "C:\\L", XDG_DATA_HOME: "C:\\L" }).startsWith(appHome("hisho", { LOCALAPPDATA: "C:\\L", XDG_DATA_HOME: "C:\\L" }))).toBe(true);
  });
});

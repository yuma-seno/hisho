// アプリごとの置き場所（lib/os/app-home.ts）：OS で決まる親フォルダと、環境変数の上書き
import { expect, test } from "bun:test";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { appHome, clockHome } from "../lib/os/app-home.ts";

test("Windows は LOCALAPPDATA（無ければ ~/AppData/Local）の下", () => {
  expect(appHome("x", { LOCALAPPDATA: "C:\L" }, "win32")).toBe(join("C:\L", "x"));
  expect(appHome("x", {}, "win32")).toBe(join(homedir(), "AppData", "Local", "x"));
});

test("Windows 以外は XDG_DATA_HOME（無ければ ~/.local/share）の下。LOCALAPPDATA は見ない", () => {
  expect(appHome("x", { XDG_DATA_HOME: "/d", LOCALAPPDATA: "/ignored" }, "linux")).toBe(join("/d", "x"));
  expect(appHome("x", {}, "darwin")).toBe(join(homedir(), ".local", "share", "x"));
});

test("時計の家：CLOCK_HOME があればそれ、なければ hisho の家の下の clock", () => {
  expect(clockHome({ CLOCK_HOME: "/x/c" })).toBe(resolve("/x/c"));
  expect(clockHome({})).toBe(join(appHome("hisho", {}), "clock"));
});

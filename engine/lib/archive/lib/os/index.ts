// いまの OS の実装（lib/os/platform.ts の約束）。Mac・Linux の実装ができたら、ここで選ぶ
import type { Platform } from "./platform.ts";
import { win32 } from "./win32.ts";

export type { Platform } from "./platform.ts";
export const os: Platform = win32;

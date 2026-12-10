// いまの OS の実装（lib/os/platform.ts の約束）。実装は win32.ts と posix.ts
import type { Platform } from "./platform.ts";
import { win32 } from "./win32.ts";
import { posix } from "./posix.ts";

export type { Platform } from "./platform.ts";
export const os: Platform = process.platform === "win32" ? win32 : posix;

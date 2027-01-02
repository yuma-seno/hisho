import { readFileSync, rmSync, statSync, mkdtempSync } from "node:fs";
import { createHash } from "node:crypto";
const { fetchFfmpeg, FFMPEG_BUILDS } = await import(process.cwd() + "/install/ffmpeg.ts");
const home = mkdtempSync("/tmp/z639-");
const f = await fetchFfmpeg(home, FFMPEG_BUILDS["darwin-arm64"], "darwin", async () => readFileSync("/tmp/mac639.zip"));
console.log(statSync(f).size, readFileSync(f).subarray(0, 4).toString("hex"));
rmSync(home, { recursive: true });

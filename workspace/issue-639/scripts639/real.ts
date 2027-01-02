// 実物の取得と実物の音声で video make --narrate。PATH の ffmpeg は見せない
import { mkdtempSync, statSync, readdirSync } from "node:fs";
const { main } = await import(process.cwd() + "/tools/render/src/video.ts");
const dir = mkdtempSync("/tmp/real639-");
const machine = { home: dir + "/home", which: (n: string) => (/ffmpeg|edge|^py/.test(n) ? null : Bun.which(n)) };
const run = async (...a: string[]) => console.log("exit", await main(a, machine));
await run("doctor");
await run("init", dir + "/page.html");
await run("make", dir + "/page.html", dir + "/out.mp4", "--narrate");
await run("doctor");
console.log(readdirSync(machine.home + "/ffmpeg", { recursive: true }));
const f = machine.home + "/ffmpeg/6.1.1/ffmpeg";
console.log(Bun.spawnSync([f, "-hide_banner", "-i", dir + "/out.mp4"]).stderr.toString());
console.log(Bun.spawnSync([f, "-hide_banner", "-i", dir + "/out.mp4", "-af", "volumedetect", "-vn", "-f", "null", "-"]).stderr.toString().split("\n").filter((l) => /volume/.test(l)).join("\n"));

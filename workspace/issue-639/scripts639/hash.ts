import { createHash } from "node:crypto";
const E = "https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/ffmpeg-";
for (const u of [E+"win32-x64.gz", E+"darwin-x64.gz", E+"linux-x64.gz", E+"linux-arm64.gz", "https://ffmpeg.martin-riedl.de/download/macos/arm64/1795207104_9.1/ffmpeg.zip"]) {
  const b = Buffer.from(await (await fetch(u)).arrayBuffer());
  console.log(createHash("sha256").update(b).digest("hex"), b.length, u.split("/").slice(-1)[0]);
  if (u.endsWith(".zip")) await Bun.write(process.argv[2] + "/mac.zip", b);
}

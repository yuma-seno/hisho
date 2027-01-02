// Downloads ARTIFACTS ONLY (data). Never executed.
import { createHash } from "crypto";
import { writeFileSync, mkdirSync } from "fs";
const dir = "/tmp/atomaton-workspace/ffdl";
mkdirSync(dir, { recursive: true });
const targets: [string, string][] = [
  ["eugeneware-linux-x64.gz", "https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/ffmpeg-linux-x64.gz"],
  ["eugeneware-darwin-arm64.gz", "https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/ffmpeg-darwin-arm64.gz"],
  ["jvs-amd64.tar.xz", "https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz"],
  ["jvs-amd64.md5", "https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz.md5"],
  ["mr-linux-amd64.zip", "https://ffmpeg.martin-riedl.de/download/linux/amd64/1797087799_N-129895-g2e35c08f41/ffmpeg.zip"],
  ["mr-linux-amd64.zip.sha256", "https://ffmpeg.martin-riedl.de/download/linux/amd64/1797087799_N-129895-g2e35c08f41/ffmpeg.zip.sha256"],
  ["btbn-winarm64-gpl-shared.zip", "https://github.com/BtbN/FFmpeg-Builds/releases/download/autobuild-2027-01-01-12-40/ffmpeg-N-131247-g98908e3a4e-winarm64-gpl-shared.zip"],
  ["btbn-linux64-lgpl.tar.xz", "https://github.com/BtbN/FFmpeg-Builds/releases/download/autobuild-2027-01-01-12-40/ffmpeg-N-131247-g98908e3a4e-linux64-lgpl.tar.xz"],
];
for (const [name, url] of targets) {
  try {
    const head = await fetch(url, { method: "HEAD", redirect: "follow" });
    const r = await fetch(url, { redirect: "follow" });
    if (!r.ok) { console.log(name, "HTTP", r.status); continue; }
    const buf = Buffer.from(await r.arrayBuffer());
    writeFileSync(`${dir}/${name}`, buf);
    console.log(name, "status", r.status, "bytes", buf.length, "sha256", createHash("sha256").update(buf).digest("hex"), "headLen", head.headers.get("content-length"), "final", r.url);
  } catch (e) { console.log(name, "ERR", String(e)); }
}
// evermeet full JSON (external libs list)
const ev: any = await (await fetch("https://evermeet.cx/ffmpeg/info/ffmpeg/release")).json();
console.log("evermeet keys", Object.keys(ev).join(","), "ext", ev.libraries.external.map((x: any) => x.name).join(","));

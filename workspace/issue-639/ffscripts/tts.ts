// Downloads npm tarballs (data only) and greps them. Nothing is executed.
import { mkdirSync, writeFileSync, readdirSync, readFileSync } from "fs";
import { execFileSync } from "child_process";
const base = "/tmp/atomaton-workspace/ffpkgs";
mkdirSync(base, { recursive: true });
const pkgs: [string, string][] = [
  ["ffmpeg-static", "https://registry.npmjs.org/ffmpeg-static/-/ffmpeg-static-5.3.0.tgz"],
  ["edge-tts-universal", "https://registry.npmjs.org/edge-tts-universal/-/edge-tts-universal-1.4.0.tgz"],
  ["msedge-tts", "https://registry.npmjs.org/msedge-tts/-/msedge-tts-2.1.1.tgz"],
  ["@andresaya-edge-tts", "https://registry.npmjs.org/@andresaya/edge-tts/-/edge-tts-1.9.2.tgz"],
  ["node-edge-tts", "https://registry.npmjs.org/node-edge-tts/-/node-edge-tts-1.2.12.tgz"],
];
for (const [name, url] of pkgs) {
  const dir = `${base}/${name}`;
  mkdirSync(dir, { recursive: true });
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  const f = `${dir}.tgz`;
  writeFileSync(f, buf);
  const lines = execFileSync("tar", ["-xzf", f, "-C", dir], { encoding: "utf8" });
  console.log(name, "tgz bytes", buf.length);
}
// grep for Sec-MS-GEC and install-time scripts
const grep = (pat: string, d: string) => {
  try { return execFileSync("grep", ["-rEl", pat, d], { encoding: "utf8" }).trim().split("\n").map((x) => x.replace(base + "/", "")); }
  catch { return []; }
};
for (const [name] of pkgs) {
  const dir = `${base}/${name}/package`;
  console.log(name, "GEC files:", grep("Sec-MS-GEC|SEC_MS_GEC|Sec_MS_GEC", dir).join(" "));
  try {
    const pj = JSON.parse(readFileSync(`${dir}/package.json`, "utf8"));
    console.log(name, "pkg.type", pj.type, "main", pj.main, "module", pj.module, "bin", JSON.stringify(pj.bin ?? null).slice(0, 80), "exports?", !!pj.exports, "scripts", JSON.stringify(pj.scripts ?? {}).slice(0, 160));
  } catch (e) { console.log(name, "no pkg json", String(e)); }
}
// ffmpeg-static install.js download source
console.log("ffmpeg-static install.js github refs:", execFileSync("grep", ["-n", "-E", "github|releases|download|sha|checksum", `${base}/ffmpeg-static/package/install.js`], { encoding: "utf8" }).slice(0, 1200));

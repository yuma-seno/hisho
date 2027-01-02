const out: any = {};
async function text(u: string) {
  try { const r = await fetch(u, { redirect: "follow" }); return { status: r.status, ct: r.headers.get("content-type"), t: await r.text() }; }
  catch (e) { return { status: 0, t: "ERR " + String(e) }; }
}
// npm metadata for platform packages
for (const n of ["@ffmpeg-binary/linux-x64", "@ffmpeg-binary/linux-arm64", "@ffmpeg-binary/win32-x64", "@ffmpeg-binary/win32-arm64", "@ffmpeg-binary/darwin-x64", "@ffmpeg-binary/darwin-arm64", "@ffmpeg-binary/linux-musl-x64", "@seankit/ffmpeg", "@seankit/ffmpeg-linux-x64", "@seankit/ffmpeg-win32-x64", "@seankit/ffmpeg-darwin-arm64", "@seankit/ffmpeg-linux-arm64", "ffmpeg-static-electron"]) {
  const r = await fetch("https://registry.npmjs.org/" + n.replace("/", "%2f"));
  if (!r.ok) { out[n] = r.status; continue; }
  const j: any = await r.json();
  const lv = j["dist-tags"]?.latest; const v = j.versions?.[lv];
  out[n] = { latest: lv, pub: j.time?.[lv], license: v?.license, unpacked: v?.dist?.unpackedSize, integrity: v?.dist?.integrity?.slice(0, 20), os: v?.os, cpu: v?.cpu, scripts: v?.scripts ? Object.keys(v.scripts) : undefined, desc: (j.description || "").slice(0, 100), n: Object.keys(j.versions).length };
}
// direct download pages
const ev = await text("https://evermeet.cx/ffmpeg/info/ffmpeg/release");
out.evermeet = ev.t.slice(0, 2500);
const evs = await text("https://evermeet.cx/ffmpeg/info/ffprobe/release");
out.evermeet_probe_ver = evs.t.slice(0, 80);
const jvs = await text("https://johnvansickle.com/ffmpeg/");
out.jvs_index = jvs.t.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 1800);
const jvr = await text("https://johnvansickle.com/ffmpeg/release-readme.txt");
out.jvs_readme = jvr.t.slice(0, 700).replace(/\s+/g, " ");
const jvrl = jvr.t.match(/.*(license|LICENSE|GPL|LGPL|configur|--enable-[a-z0-9-]+)[^\n]*/gi)?.slice(0, 12);
out.jvs_readme_lic = jvrl;
const mr = await text("https://ffmpeg.martin-riedl.de/");
out.mr_index = mr.t.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 2000);
out.mr_links = [...mr.t.matchAll(/href=["']([^"']+)["']/g)].map((m) => m[1]).slice(0, 60);
const drm = await text("https://raw.githubusercontent.com/rany2/edge-tts/master/src/edge_tts/drm.py");
out.drm = drm.t;
const cons = await text("https://raw.githubusercontent.com/rany2/edge-tts/master/src/edge_tts/constants.py");
out.constants = cons.t.slice(0, 1200);
console.log(JSON.stringify(out, null, 1));

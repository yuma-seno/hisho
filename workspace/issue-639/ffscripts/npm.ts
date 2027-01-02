const names = [
  "ffmpeg-static",
  "@ffmpeg-installer/ffmpeg",
  "@ffmpeg-installer/win32-x64",
  "@ffmpeg-installer/win32-ia32",
  "@ffmpeg-installer/darwin-x64",
  "@ffmpeg-installer/darwin-arm64",
  "@ffmpeg-installer/linux-x64",
  "@ffmpeg-installer/linux-arm64",
  "@ffmpeg-installer/linux-arm",
  "@ffmpeg-binary/ffmpeg",
  "ffbinaries",
  "edge-tts-universal",
  "msedge-tts",
  "@andresaya/edge-tts",
  "node-edge-tts",
];
const out: any[] = [];
for (const n of names) {
  try {
    const r = await fetch("https://registry.npmjs.org/" + n.replace("/", "%2f"));
    if (!r.ok) { out.push({ n, status: r.status }); continue; }
    const j: any = await r.json();
    const lv = j["dist-tags"]?.latest;
    const v = j.versions?.[lv];
    const times = j.time || {};
    out.push({
      n,
      latest: lv,
      latestPublished: times[lv],
      modified: times.modified,
      nVersions: Object.keys(j.versions || {}).length,
      firstVersions: Object.keys(j.versions || {}).slice(0, 3),
      license: v?.license ?? j.license,
      deps: v?.dependencies,
      scripts: v?.scripts,
      unpacked: v?.dist?.unpackedSize,
      tarball: v?.dist?.tarball,
      integrity: v?.dist?.integrity,
      os: v?.os, cpu: v?.cpu,
      engines: v?.engines,
      description: (j.description || "").slice(0, 120),
      repo: v?.repository?.url,
    });
  } catch (e) { out.push({ n, err: String(e) }); }
}
const s = await fetch("https://registry.npmjs.org/-/v1/search?text=ffmpeg%20static%20platform&size=25");
const sj: any = await s.json();
out.push({ search: sj.objects.map((o: any) => `${o.package.name}@${o.package.version} ${o.package.date?.slice(0,10)}`) });
const s2 = await fetch("https://registry.npmjs.org/-/v1/search?text=ffmpeg-binary&size=15");
const sj2: any = await s2.json();
out.push({ search2: sj2.objects.map((o: any) => `${o.package.name}@${o.package.version}`) });
console.log(JSON.stringify(out, null, 1));

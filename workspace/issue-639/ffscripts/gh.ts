const H = { "User-Agent": "research-script", Accept: "application/vnd.github+json" };
async function get(url: string, opts: any = {}) {
  try {
    const r = await fetch(url, { headers: H, redirect: "follow", ...opts });
    const ct = r.headers.get("content-type") || "";
    const body = ct.includes("json") ? await r.json() : (await r.text()).slice(0, 600);
    return { url, status: r.status, ct: ct.slice(0, 40), body, len: r.headers.get("content-length") };
  } catch (e) { return { url, err: String(e) }; }
}
const out: any = {};
const summarize = (rels: any[]) => rels.slice(0, 3).map((r: any) => ({
  tag: r.tag_name, name: r.name, pub: r.published_at, prerelease: r.prerelease,
  assets: (r.assets || []).map((a: any) => `${a.name} ${a.size} ${a.digest ?? "nodigest"}`),
}));
const ff = await get("https://api.github.com/repos/eugeneware/ffmpeg-static/releases?per_page=3");
out.eugeneware = Array.isArray(ff.body) ? summarize(ff.body) : ff;
const btb = await get("https://api.github.com/repos/BtbN/FFmpeg-Builds/releases?per_page=3");
out.btbn = Array.isArray(btb.body) ? summarize(btb.body).map((x: any) => ({ ...x, assets: x.assets.slice(0, 40) })) : btb;
const gyan = await get("https://api.github.com/repos/GyanD/codexffmpeg/releases/latest");
out.gyan = gyan.body?.tag_name ? summarize([gyan.body]) : gyan;
const rany = await get("https://api.github.com/repos/rany2/edge-tts/releases/latest");
out.rany_release = rany.body?.tag_name ? { tag: rany.body.tag_name, pub: rany.body.published_at, body: (rany.body.body || "").slice(0, 300) } : rany;
const rt = await get("https://api.github.com/repos/rany2/edge-tts");
out.rany_repo = rt.body?.license ? { license: rt.body.license?.spdx_id, pushed: rt.body.pushed_at, stars: rt.body.stargazers_count, def: rt.body.default_branch } : rt;
const rtags = await get("https://api.github.com/repos/rany2/edge-tts/tags?per_page=3");
out.rany_tags = Array.isArray(rtags.body) ? rtags.body.map((t: any) => t.name) : rtags;
const drm = await get("https://api.github.com/repos/rany2/edge-tts/contents/src/edge_tts/drm.py");
out.rany_drm_meta = drm.body?.path ? { path: drm.body.path, size: drm.body.size } : drm;
const tr = await get("https://raw.githubusercontent.com/rany2/edge-tts/master/src/edge_tts/drm.py");
out.rany_drm_src = typeof tr.body === "string" ? tr.body : tr;
console.log(JSON.stringify(out, null, 1));

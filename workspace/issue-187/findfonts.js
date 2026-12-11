const urls = [
  "https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-jp@5/files/noto-sans-jp-japanese-400-normal.woff2",
  "https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-jp@5/files/noto-sans-jp-japanese-700-normal.woff2",
  "https://raw.githubusercontent.com/notofonts/noto-cjk/main/Sans/SubsetOTF/JP/NotoSansJP-Regular.otf",
];
for (const u of urls) { const r = await fetch(u); console.log(r.status, r.headers.get("content-length"), u); }
const api = await fetch("https://api.github.com/repos/notofonts/noto-cjk/contents/Sans/SubsetOTF/JP");
if (api.ok) { const j = await api.json(); console.log(j.slice(0,6).map(x=>x.name).join(" ")); } else console.log("api", api.status);

const urls = ["https://claude.com/claude-code", "https://github.com/oven-sh/bun"];
for (const u of urls) {
  try {
    const r = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0" }, redirect: "follow" });
    console.log(r.status, r.url);
  } catch (e) {
    console.log("ERR", u, e.message);
  }
}

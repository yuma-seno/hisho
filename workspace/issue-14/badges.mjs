const urls = [
  "https://img.shields.io/github/v/release/yuma-seno/hisho?sort=semver&label=%E6%9C%80%E6%96%B0%E7%89%88",
  "https://img.shields.io/github/license/yuma-seno/hisho?label=%E3%83%A9%E3%82%A4%E3%82%BB%E3%83%B3%E3%82%B9",
  "https://img.shields.io/badge/%E5%BF%85%E9%A0%88-Claude_Code-D97757?logo=anthropic&logoColor=white",
  "https://img.shields.io/badge/%E5%AE%9F%E8%A1%8C%E4%BD%93-bun-8A5B00?logo=bun&logoColor=white",
  "https://img.shields.io/badge/OS-Windows%E3%83%BBmacOS%E3%83%BBLinux-555555",
];
for (const u of urls) {
  try {
    const r = await fetch(u, { headers: { "User-Agent": "curl/8" } });
    const t = await r.text();
    const head = t.slice(0, 300).replace(/\s+/g, " ");
    console.log(`${r.status} ${u}`);
    console.log(`   ${head}`);
    console.log();
  } catch (e) {
    console.log(`ERR ${u} :: ${e.message}`);
  }
}

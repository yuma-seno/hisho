// 下見のページ用の日本語の字（この環境には入っていない）。/tmp/fonts は run を越えないので、撮る前に取り直す。
for (const [name, w] of [["NotoSansJP-Regular.woff2", 400], ["NotoSansJP-Bold.woff2", 700]]) {
  const r = await fetch(`https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-jp@5/files/noto-sans-jp-japanese-${w}-normal.woff2`);
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  await Bun.write(`/tmp/fonts/${name}`, new Uint8Array(await r.arrayBuffer()));
  console.log("wrote", name);
}

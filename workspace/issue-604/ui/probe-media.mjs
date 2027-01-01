// 画像の配信を確かめる（読むだけ）
const u = "http://127.0.0.1:8791/api/media/dcc27d9c07b72f26629625a534ab65ee544cf8812eb9a17b3c40fb6456352b75.png";
const r = await fetch(u, { headers: { "sec-fetch-site": "same-origin" } });
const b = new Uint8Array(await r.arrayBuffer());
console.log(r.status, r.headers.get("content-type"), b.length, Buffer.from(b.slice(0, 8)).toString("hex"));

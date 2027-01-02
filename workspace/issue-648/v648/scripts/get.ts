const dir = process.argv[2];
const sha = (b: Buffer) => new Bun.CryptoHasher("sha256").update(b).digest("hex");
for (const p of ["win-x64","win-ia32","win-arm64","linux-x64","linux-arm64","darwin-x64","darwin-arm64","node"]) {
  const u = p === "node" ? "https://registry.npmjs.org/sherpa-onnx-node/-/sherpa-onnx-node-2.0.4.tgz" : `https://registry.npmjs.org/sherpa-onnx-${p}/-/sherpa-onnx-${p}-2.0.4.tgz`;
  const r = await fetch(u);
  if (!r.ok) { console.log(p, r.status); continue; }
  const b = Buffer.from(await r.arrayBuffer());
  await Bun.write(`${dir}/${p}.tgz`, b);
  console.log(p, b.length, sha(b));
}
const api = "https://huggingface.co/api/models/csukuangfj2/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/tree/cca5a0e6c96e1d2c720986bf7e75fcc81dee3ae4?recursive=true";
for (const f of await (await fetch(api)).json()) console.log(f.type, f.path, f.size, f.lfs?.oid ?? "-");

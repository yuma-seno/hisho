const dir = process.argv[2];
const base = "https://huggingface.co/csukuangfj2/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/resolve/cca5a0e6c96e1d2c720986bf7e75fcc81dee3ae4/";
for (const f of ["duration_predictor.int8.onnx","text_encoder.int8.onnx","vector_estimator.int8.onnx","vocoder.int8.onnx","tts.json","unicode_indexer.bin","voice.bin","LICENSE"]) {
  const b = Buffer.from(await (await fetch(base + f)).arrayBuffer());
  await Bun.write(`${dir}/${f}`, b);
  console.log(f, b.length, new Bun.CryptoHasher("sha256").update(b).digest("hex"));
}

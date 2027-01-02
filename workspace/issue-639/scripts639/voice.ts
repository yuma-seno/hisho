const { EdgeTTS } = await import(process.cwd() + "/node_modules/node-edge-tts/dist/edge-tts.js");
const { statSync } = await import("node:fs");
for (const lang of ["fil-P", "fil-PH"]) {
  const f = `${process.argv[2]}/${lang}.mp3`;
  try {
    await new EdgeTTS({ voice: "fil-PH-BlessicaNeural", lang, outputFormat: "audio-24khz-48kbitrate-mono-mp3", timeout: 30000 }).ttsPromise("Kumusta ka, mabuti naman ako.", f);
    console.log(lang, statSync(f).size);
  } catch (e) { console.log(lang, "error", String(e)); }
}

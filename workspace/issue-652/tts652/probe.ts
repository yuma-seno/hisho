const R="/home/runner/work/hisho/hisho";
const { fetchTts, TTS_SOURCES } = await import(R+"/install/tts.ts");
const { fetchBuffer } = await import(R+"/install/ffmpeg.ts");
const { loadSpeech } = await import(R+"/tools/render/src/video-speech.ts");
const paths = await fetchTts("/tmp/atomaton-workspace/tts652/home", TTS_SOURCES, "linux", "x64", fetchBuffer);
const speak = loadSpeech(paths);
for (const t of ['エンターキーを押すと、画面は変わります。','ブラウザは、まず一枚の要求を送ります。','同じ要求なら、二回目はキャッシュが答えます。','はい。']) {
  const {samples:s, sampleRate:r} = speak(t,0,"ja");
  for (const th of [0.002,0.005,0.01,0.02]) {
    const a=s.findIndex(v=>Math.abs(v)>th), b=s.findLastIndex(v=>Math.abs(v)>th);
    console.log(t.slice(0,6), th, "len",(s.length/r).toFixed(2),"head",(a/r).toFixed(3),"tail",((s.length-b)/r).toFixed(3));
  }
}

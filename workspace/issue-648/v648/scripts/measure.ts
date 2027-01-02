// bun measure.ts <home> : 取得して、行ごとの秒数を測る
const repo = "/home/runner/work/hisho/hisho";
const { fetchTts, TTS_SOURCES } = await import(`${repo}/install/tts.ts`);
const { loadSpeech } = await import(`${repo}/tools/render/src/video-speech.ts`);
const { fetchBuffer } = await import(`${repo}/install/ffmpeg.ts`);
const t0 = performance.now();
const paths = await fetchTts(process.argv[2], TTS_SOURCES, process.platform, process.arch, fetchBuffer);
console.log("fetch s", ((performance.now() - t0) / 1000).toFixed(1), paths);
const speak = loadSpeech(paths);
const lines: [string, "ja" | "en"][] = [
  ["はい。", "ja"],
  ["設定を保存します。", "ja"],
  ["このボタンを押すと、画面が切り替わります。", "ja"],
  ["重要なのは、社外秘の情報を外部のサーバーへ送らないことです。", "ja"],
  ["これまでは、古いファイルがそのまま残り、次の起動で同じ失敗をくり返していました。そこで、起動の前に中身を確かめます。", "ja"],
  ["きょうはよいてんきなのでさんぽにでかけてみることにしましょう。", "ja"],
  ["コンピューターのアップデートとインストールのスケジュールをチェックします。", "ja"],
  ["変更前、変更後、確認点、影響範囲、対応方針、実行結果。", "ja"],
  ["更新", "ja"],
  ["2027年1月2日に、3件の修正を25分で反映します。", "ja"],
  ["1234567890", "ja"],
  ["売上は1,234万円で、12.5%増えました。", "ja"],
  ["プルリクエストを確認して、マージします。", "ja"],
  ["Pull Request", "ja"],
  ["Save.", "en"],
  ["Press the button to open the settings page.", "en"],
  ["The old file stayed on disk, so the next start failed in the same way every time.", "en"],
];
const { spoken } = await import(`${repo}/tools/render/src/video-speech.ts`);
for (const sid of [0, 3, 5, 9]) for (const [text, lang] of lines) {
  const t = performance.now();
  const a = speak(spoken(text), sid, lang);
  const d = a.samples.length / a.sampleRate;
  const win = (i: number) => { let m = 0; for (let k = i; k < i + 441; k++) m = Math.max(m, Math.abs(a.samples[k])); return m; };
  let head = 0, tail = a.samples.length - 441; while (head < tail && win(head) < 0.01) head += 441; while (tail > head && win(tail) < 0.01) tail -= 441;
  console.log(sid, d.toFixed(2), "lead", (head / a.sampleRate).toFixed(2), "trail", (d - tail / a.sampleRate).toFixed(2), "gen", ((performance.now() - t) / 1000).toFixed(2), text);
}

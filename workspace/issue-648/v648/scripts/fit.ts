const repo = "/home/runner/work/hisho/hisho";
const { ttsPaths, TTS_SOURCES } = await import(`${repo}/install/tts.ts`);
const { loadSpeech, spoken } = await import(`${repo}/tools/render/src/video-speech.ts`);
const { CJK } = await import(`${repo}/tools/render/src/video-page.ts`);
const speak = loadSpeech(ttsPaths("/tmp/hisho-tts/home", TTS_SOURCES));
const ja = `はい。|更新|設定を保存します。|このボタンを押すと、画面が切り替わります。|重要なのは、社外秘の情報を外部のサーバーへ送らないことです。|これまでは、古いファイルがそのまま残り、次の起動で同じ失敗をくり返していました。そこで、起動の前に中身を確かめます。|きょうはよいてんきなのでさんぽにでかけてみることにしましょう。|コンピューターのアップデートとインストールのスケジュールをチェックします。|変更前、変更後、確認点、影響範囲、対応方針、実行結果。|2027年1月2日に、3件の修正を25分で反映します。|1234567890|売上は1,234万円で、12.5%増えました。|プルリクエストを確認して、マージします。|何を決めるための動画か、最初に伝えます。|直す前は、同じ通知が二回届いていました。|原因は、再接続のたびに登録が増えていたことです。|登録の前に、古いものを外すようにしました。|確認するのは、通知が一回だけ届くことです。|おすすめは一つ目の案です。変更が小さく、戻しやすいためです。|二つ目の案は、速くなりますが、設定の移行が必要です。|次の版から有効になります。|詳細は、説明の文書を見てください。|全国の営業拠点における業務効率化施策の進捗状況を報告します。|どちらを選びますか。|承認後、自動的に公開されます。|APIの応答が404なら、URLを見直します。|3回失敗すると、10分間停止します。|版は0.14.6です。`.split("|");
const en = `Save.|Press the button to open the settings page.|The old file stayed on disk, so the next start failed in the same way every time.|Which option do you prefer?|We added a check before startup, and the error is gone.|Please review the configuration, restart the server, and confirm the result.|This takes effect in the next release.|Notifications arrived twice.|The first option is recommended because it is small and easy to revert.`.split("|");
const rows: any[] = [];
for (const [list, lang] of [[ja, "ja"], [en, "en"]] as const) for (const t of list) {
  const a = speak(spoken(t), 0, lang);
  const s = spoken(t);
  rows.push({ t, d: a.samples.length / a.sampleRate, c: s.match(CJK)?.length ?? 0, n: s.match(/[0-9]/g)?.length ?? 0, l: (s.replace(CJK, " ").match(/[A-Za-z]/g) ?? []).length, p: (s.match(/[、。,.](?=\s*[^\s、。,.])/g) ?? []).filter(() => true).length - (s.match(/[0-9]\.(?=[0-9])/g)?.length ?? 0) });
}
const keys = ["one", "c", "n", "l", "p"];
const X = rows.map((r) => [1, r.c, r.n, r.l, r.p]);
const A = keys.map((_, i) => keys.map((_, j) => X.reduce((s, x) => s + x[i] * x[j], 0)));
const b = keys.map((_, i) => X.reduce((s, x, k) => s + x[i] * rows[k].d, 0));
for (let i = 0; i < 5; i++) for (let k = i + 1; k < 5; k++) { const f = A[k][i] / A[i][i]; for (let j = i; j < 5; j++) A[k][j] -= f * A[i][j]; b[k] -= f * b[i]; }
const w = Array(5).fill(0);
for (let i = 4; i >= 0; i--) w[i] = (b[i] - w.reduce((s, v, j) => (j > i ? s + A[i][j] * v : s), 0)) / A[i][i];
console.log("w", keys.map((k, i) => `${k}=${w[i].toFixed(3)}`).join(" "), "1/c", (1 / w[1]).toFixed(2), "1/n", (1 / w[2]).toFixed(2), "1/l", (1 / w[3]).toFixed(2));
const model = (r: any) => 1.2 + r.c / 6 + r.n / 4 + r.l / 13 + 0.3 * r.p;
for (const r of rows) console.log((model(r) - r.d).toFixed(2), r.d.toFixed(2), r.c, r.n, r.l, r.p, r.t.slice(0, 30));

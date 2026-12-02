// README 用の見本データ（机・エージェント）を /tmp/hisho-ws に置く。
// 画面そのものは本物（hisho のエンジンが描く）。ここが作るのは、実際の業務に近い形の見本。
import { writeFileSync, mkdirSync } from "node:fs";

const WS = "/tmp/hisho-ws";
const desk = `${WS}/secretary/desk`;
mkdirSync(desk, { recursive: true });

const todos = [
  {
    id: "t31",
    turn: "you",
    title: "11 月分の経費精算を締める",
    priority: 90,
    due: "2026-12-03",
    body: "締めは 12/4 15:00。未提出は 10/28 のタクシー代（田中さん）と交際費 2 件。",
    createdAt: "2026-12-01T17:06:00+09:00",
    updatedAt: "2026-12-02T09:05:00+09:00",
  },
  {
    id: "t32",
    turn: "you",
    title: "来期の採用計画を承認する",
    priority: 75,
    due: "2026-12-04",
    body: "エンジニア 2 名・営業 1 名の案。人数の根拠は作業 s13 にまとめている。",
    createdAt: "2026-12-01T17:06:00+09:00",
    updatedAt: "2026-12-02T11:35:00+09:00",
  },
  {
    id: "t33",
    turn: "you",
    title: "A 社との契約更新の条件を決める",
    priority: 60,
    due: "2026-12-08",
    body: "単価 +3%・1 年で進める（12/2 の打ち合わせで合意）。法務の確認は済み。",
    createdAt: "2026-12-01T17:06:00+09:00",
    updatedAt: "2026-12-02T09:05:00+09:00",
  },
  {
    id: "t34",
    turn: "you",
    title: "来週の定例（12/9）の議題を出す",
    priority: 40,
    due: "2026-12-07",
    body: "候補：採用計画・A 社契約・Q3 の振り返り。",
    createdAt: "2026-12-01T18:40:00+09:00",
    updatedAt: "2026-12-01T18:40:00+09:00",
  },
  {
    id: "t35",
    turn: "waiting",
    title: "タクシー代の領収書（田中さん）",
    priority: 70,
    due: "2026-12-03",
    body: "10/28 分。12/1 にチャットで依頼済み。返事待ち。",
    createdAt: "2026-12-01T18:40:00+09:00",
    updatedAt: "2026-12-02T09:05:00+09:00",
  },
  {
    id: "t36",
    turn: "waiting",
    title: "面接候補 3 名の日程の返信",
    priority: 50,
    due: "2026-12-04",
    body: "12/8・12/9 の候補で打診中。2 名から返信あり。",
    createdAt: "2026-12-01T18:40:00+09:00",
    updatedAt: "2026-12-02T11:35:00+09:00",
  },
  {
    id: "t37",
    turn: "working",
    title: "週次レポートの下書き",
    priority: 80,
    due: "2026-12-04",
    body: "金曜 10:00 まで。今週のトピック 3 つに絞っている。",
    createdAt: "2026-12-01T18:40:00+09:00",
    updatedAt: "2026-12-02T15:19:00+09:00",
  },
  {
    id: "t38",
    turn: "working",
    title: "Q3 の振り返りの材料集め",
    priority: 55,
    due: "2026-12-09",
    body: "受注・工数・離職の 3 つ。数字は経理のエージェントから受け取る。",
    createdAt: "2026-12-01T18:40:00+09:00",
    updatedAt: "2026-12-01T18:40:00+09:00",
  },
  {
    id: "t30",
    turn: "you",
    title: "四半期報告の数字を確認する",
    priority: 85,
    createdAt: "2026-11-30T10:00:00+09:00",
    updatedAt: "2026-12-01T18:30:00+09:00",
    doneAt: "2026-12-01T18:30:00+09:00",
    doneBy: "user",
  },
];

const works = [
  {
    id: "s11",
    title: "週次レポートの下書き",
    memo: "先週分の数字は集めた。今週のトピックを 3 つに絞っている段階。",
    memoAt: "2026-12-02T15:19:00+09:00",
    todo: "t37",
    priority: 80,
    due: "2026-12-04",
    createdAt: "2026-12-01T18:41:00+09:00",
    updatedAt: "2026-12-02T15:19:00+09:00",
  },
  {
    id: "s12",
    title: "A 社 契約更新の比較表",
    memo: "法務の回答（12/1）を反映。単価 +3%・1 年で注記して、打ち合わせ用に 1 枚にまとめた。",
    memoAt: "2026-12-02T09:05:00+09:00",
    todo: "t33",
    priority: 60,
    due: "2026-12-08",
    createdAt: "2026-12-01T17:07:00+09:00",
    updatedAt: "2026-12-02T09:05:00+09:00",
  },
  {
    id: "s13",
    title: "採用計画の人数の根拠",
    memo: "受注見込みから逆算。エンジニア 2 名は説明できる。営業 1 名の根拠がまだ弱い。",
    memoAt: "2026-12-02T11:36:00+09:00",
    todo: "t32",
    priority: 50,
    due: "2026-12-04",
    createdAt: "2026-12-01T17:08:00+09:00",
    updatedAt: "2026-12-02T11:36:00+09:00",
  },
];

writeFileSync(
  `${desk}/todo.json`,
  JSON.stringify(
    {
      version: 2,
      seq: 40,
      workSeq: 13,
      next: { text: "明日 9:00 の定例前に、採用計画の営業 1 名の根拠を見る", at: "2026-12-03T08:50:00+09:00" },
      items: todos,
      works,
    },
    null,
    1,
  ),
);

const msg = (id, ts, by, text, todos = [], extra = {}) => ({ k: "msg", id, ts, by, text, todos, ...extra });
const chat = [
  msg("m1", "2026-12-01T17:05:00+09:00", "user", "おつかれ。明日の朝いちで A 社の契約更新を相談したい。法務の回答は来てる？"),
  msg("m2", "2026-12-01T17:06:00+09:00", "secretary", "届いています。単価 +3% か、2 年契約で据え置きの 2 案です。比較表を明日 9 時までに置きます。", ["t33"]),
  msg("m3", "2026-12-01T18:40:00+09:00", "secretary", "今日のぶんを締めました。TODO は 5 件、うち期限が今週なのは経費精算（12/4 締め）と採用計画（12/5）です。", ["t31", "t32"]),
  msg("m4", "2026-12-02T08:56:00+09:00", "secretary", "おはようございます。A 社の比較表を置きました。+3% は先方の予算に収まりますが、2 年にすると来期の値上げ交渉ができません。9 時半の打ち合わせ前に、どちらで進めるか決められますか。", ["t33"]),
  msg("m5", "2026-12-02T09:04:00+09:00", "user", "おはよう。単価 +3% で 1 年、様子を見たい。比較表にその線で注記して。", ["t33"]),
  msg("m6", "2026-12-02T09:05:00+09:00", "secretary", "1 年・+3% で注記しました。田中さんには 10/28 のタクシー代の領収書を依頼済みで、返事待ちです。", ["t33", "t35"]),
  msg("m7", "2026-12-02T11:32:00+09:00", "user", "採用計画、エンジニア 2 名の根拠だけ先に見せて。", ["t32"]),
  msg("m8", "2026-12-02T11:35:00+09:00", "secretary", "エンジニア 2 名は、来期の受注見込み 3 件 × 月 1.2 案件から逆算して説明できます。営業 1 名の根拠はまだ弱いので、今日中に詰めます。", ["t32"]),
  msg("m9", "2026-12-02T15:18:00+09:00", "user", "15:30 から外出。急ぎの連絡だけ通知して。"),
  msg("m10", "2026-12-02T15:19:00+09:00", "secretary", "承知しました。急ぎだけ通知します。週次レポートの下書きは明日 10 時までに置きます。", ["t37"]),
];
writeFileSync(`${desk}/chat.jsonl`, chat.map((m) => JSON.stringify(m)).join("\n") + "\n");
writeFileSync(`${desk}/chat-read.json`, JSON.stringify({ version: 1, id: "m10" }));

const agents = [
  {
    name: "keiri",
    label: "経理",
    purpose: "請求書・経費の下書きと確認",
    body: "請求書と経費の下書きを作り、金額の根拠を 1 枚にまとめる。\n送る前に、必ず元の領収書・検収と突き合わせる。",
    lastTs: "2026-12-02T14:20:00+09:00",
    last: { kind: "assistant", text: "11 月分の請求書 4 社をまとめました。B 社だけ検収待ちです。" },
  },
  {
    name: "saiyo",
    label: "採用",
    purpose: "採用計画と面接日程の調整",
    body: "採用計画の人数の根拠を数字で持ち、面接の日程を候補者と調整する。\n候補者には、選考の段階と次の連絡の時期を必ず伝える。",
    lastTs: "2026-12-02T11:40:00+09:00",
    last: { kind: "assistant", text: "候補者 3 名のうち 2 名から返信。12/8 の午後と 12/9 の午前で調整中です。" },
  },
  {
    name: "shirabe",
    label: "調査",
    purpose: "市場・競合の調査と材料集め",
    body: "打ち合わせの前に、相手と競合の直近の動きを拾って 1 枚にする。\n数字は出どころと日付を添える。",
    lastTs: "2026-12-02T10:05:00+09:00",
    last: { kind: "peer-in", from: "秘書", text: "A 社の契約更新の前に、直近の発表と競合 2 社の動きを見ておいて。" },
  },
  {
    name: "kiroku",
    label: "議事録",
    purpose: "定例の議事録と宿題の整理",
    body: "会議の録音から議事録を作り、決まったこと・宿題・持ち帰りを分ける。\n宿題は、誰のボールかをはっきり書く。",
    lastTs: "2026-12-01T19:05:00+09:00",
    last: { kind: "assistant", text: "12/1 の定例、宿題 5 件を分けました（うち 2 件はあなたの番）。" },
  },
];

for (const a of agents) {
  const dir = `${WS}/agents/${a.name}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    `${dir}/agent.md`,
    `---\nlabel: ${a.label}\npurpose: ${a.purpose}\nmodel: sonnet\neffort: high\ntools: []\n---\n\n${a.body}\n`,
  );
  writeFileSync(`${dir}/session.json`, JSON.stringify({ version: 1, id: `seed-${a.name}`, lastTs: a.lastTs, last: a.last }, null, 1));
}
console.log("seeded");

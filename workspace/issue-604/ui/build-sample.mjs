// サンプルの机を作る（リポジトリには書かない）。使い方: node build-sample.mjs
// 出力: /tmp/atomaton-workspace/ui/ws（ワークスペース）。秘書の定義は置くが、エージェントは起こさない
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const UI = "/tmp/atomaton-workspace/ui";
const WS = join(UI, "ws");
const DESK = join(WS, "agents", "secretary", "desk");
const AT = "2026-12-28T01:00:00.000Z";

rmSync(WS, { recursive: true, force: true });
mkdirSync(join(WS, "agents", "secretary"), { recursive: true });
mkdirSync(join(WS, "data"), { recursive: true });
mkdirSync(join(DESK, "media"), { recursive: true });

// --- 小さな PNG（480x240・棒グラフ風）を Node だけで作る ---
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
const W = 480, H = 240;
const raw = Buffer.alloc((W * 3 + 1) * H);
const bars = [
  { x: 60, h: 150, c: [46, 125, 50] }, // 25日
  { x: 200, h: 60, c: [198, 40, 40] }, // 末日
  { x: 340, h: 110, c: [21, 101, 192] }, // 15日
];
for (let y = 0; y < H; y++) {
  raw[y * (W * 3 + 1)] = 0;
  for (let x = 0; x < W; x++) {
    let px = [250, 250, 248];
    if (y > H - 30) px = [120, 120, 120]; // 底線
    for (const b of bars) if (x >= b.x && x < b.x + 90 && y >= H - 30 - b.h && y < H - 30) px = b.c;
    const o = y * (W * 3 + 1) + 1 + x * 3;
    raw[o] = px[0];
    raw[o + 1] = px[1];
    raw[o + 2] = px[2];
  }
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // 深さ
ihdr[9] = 2; // 色の種類：RGB
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw)),
  chunk("IEND", Buffer.alloc(0)),
]);
const sha = createHash("sha256").update(png).digest("hex");
const mediaName = `${sha}.png`;
writeFileSync(join(DESK, "media", mediaName), png);
writeFileSync(join(UI, "sample-notice-chart.png"), png); // 元の画像（参考）

// --- 秘書の定義（エージェントは起こさない。置くだけ） ---
writeFileSync(
  join(WS, "agents", "secretary", "agent.md"),
  "---\nruntime: claude-code\n---\n# 秘書（スクリーンショット用のサンプル）\n\nこのワークスペースは画面の確認用。エージェントは起動しない。\n",
);
writeFileSync(join(WS, "data", "config.json"), JSON.stringify({ port: 8791, allowHosts: [] }, null, 2) + "\n");

// --- 机（todo.json・version 4）。ノードは仕事の図の形 ---
const card = {
  background: "申請の締め日は月末。月末に締めると、出張の精算が毎回翌月払いになっている。",
  problem: "締め日を決めないと、経理は精算の通知文を出せない。今のままでは先月分も 2 週間遅れている。",
  ask: "経費精算の締め日を、何日にするか決めてほしい。",
  options: [
    { value: "a", label: "毎月25日締め", outcome: "今月分の申請から使える", good: "締め後の修正が減る", risk: "周知できるのは 2 週間だけ" },
    { value: "b", label: "毎月末締め（今のまま）", outcome: "変更はない", good: "周知の手間がない", risk: "締め後の申請は翌月払いのまま" },
    {
      value: "c",
      label: "毎月15日締め",
      outcome: "来月分の申請から使える",
      good: "経理の処理が早く終わる",
      risk: "申請できる期間が短くなる",
      text: { label: "別の締め日（日付を書く）", required: false },
    },
  ],
  recommend: { value: "a", why: "今月分から使え、周知は 2 週間あれば足りる" },
  meanwhile: "締め日ごとに、先月の申請がどう動くかを試算しておく",
  unknown: ["経理の月次処理に何日かかっているか", "給与の支払日との前後関係"],
  fields: [
    {
      key: "notify",
      type: "checks",
      label: "周知の方法（複数選べます）",
      options: [
        { value: "mail", label: "全社メール" },
        { value: "chat", label: "チャット" },
        { value: "asa", label: "朝会で話す" },
      ],
    },
  ],
  materials: [
    {
      type: "table",
      title: "案ごとの比べ",
      cols: [
        ["a", "25日締め"],
        ["b", "末日締め"],
        ["c", "15日締め"],
      ],
      rows: [
        ["締め後の遅れ", ["ok", "少ない"], ["ng", "毎月続く"], ["ok", "少ない"]],
        ["周知の期間", ["mid", "2週間"], ["ok", "十分"], ["ng", "1週間"]],
        ["申請の期間", ["ok", "約3週間"], ["ok", "約4週間"], ["ng", "約2週間"]],
      ],
    },
    {
      type: "timeline",
      title: "移すときの流れ",
      from: "2027-01-04",
      to: "2027-02-05",
      plans: {
        a: [
          ["周知", "2027-01-04", "2027-01-17"],
          ["適用の準備", "2027-01-18", "2027-01-24"],
        ],
        b: [["周知", "2027-01-04", "2027-01-05"]],
        c: [
          ["周知", "2027-01-04", "2027-01-20", "warn"],
          ["適用の準備", "2027-01-21", "2027-01-31"],
        ],
      },
      mark: ["2027-01-25", "経理の締め日（仮）"],
    },
    { type: "images", title: "通知文のイメージ", shows: "mockup", items: [[`/api/media/${mediaName}`, "締め日ごとの申請の山（イメージ）"]] },
    {
      type: "quote",
      title: "経理からの返事",
      text: "締め日は25日にしてほしい。月末だと、出張の精算が毎回遅れる。",
      from: "経理 田中",
      full: "締め日は25日にしてほしい。月末だと、出張の精算が毎回遅れる。ただ、周知の期間が2週間しか取れないなら、今月分からは難しいかもしれない。来月分からでも構わない。",
    },
    { type: "link", title: "元のメール", url: "https://example.com/mail/1" },
  ],
};

const nodes = [
  {
    id: "n1",
    title: "経費精算の締め日を見直す",
    after: [],
    note: "締め日を月末から動かすかを決める",
    quote: "締め日が遅くて、出張の精算がいつも翌月になってしまう。何日にするか決めたい。",
    link: "https://example.com/mail/1",
    askRev: 1,
    createdAt: AT,
    updatedAt: AT,
  },
  {
    id: "n2",
    title: "締め後の遅れを集計する",
    in: "n1",
    after: [],
    kind: "ai",
    who: "秘書",
    priority: 60,
    note: "先月の申請 142 件を集計中",
    askRev: 1,
    createdAt: AT,
    updatedAt: AT,
  },
  {
    id: "n3",
    title: "締め日を何日にするか決める",
    in: "n1",
    after: [],
    kind: "decide",
    priority: 80,
    due: "2027-01-08",
    note: "3 案から 1 つ選ぶ",
    memo: "経理の田中さんと電話（12/30）。25日案は周知の期間が短いと心配していた。1 月の第 2 週に最終案を出す約束。",
    memoAt: "2026-12-30T03:00:00.000Z",
    card,
    askRev: 1,
    createdAt: AT,
    updatedAt: AT,
  },
  {
    id: "n4",
    title: "経理規程の締め日の記載を確かめる",
    in: "n1",
    after: [],
    kind: "check",
    priority: 50,
    note: "規程 第3章 第2条",
    askRev: 1,
    createdAt: AT,
    updatedAt: AT,
  },
  {
    id: "n5",
    title: "社内通知の文面を出す",
    in: "n1",
    after: ["n3"],
    kind: "hand",
    priority: 40,
    note: "締め日が決まってから",
    askRev: 1,
    createdAt: AT,
    updatedAt: AT,
  },
];

writeFileSync(join(DESK, "todo.json"), JSON.stringify({ version: 4, seq: 100, workSeq: 100, nodes }, null, 1));
console.log("wrote", join(DESK, "todo.json"), "media", mediaName);

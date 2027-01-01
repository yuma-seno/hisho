const AT = new Date().toISOString();
const n = (id: string, o: object) => ({ id, title: id, after: [], priority: 50, askRev: 1, createdAt: AT, updatedAt: AT, ...o });
const card = {
  background: "先週から経費の申請が止まっている。今の締め日は部署ごとにばらばらで、経理が毎月まとめ直している。",
  problem: "締め日を決めないと、全員への通知が出せない。",
  ask: "経費の締め日を何日にするか",
  options: [
    { value: "a", label: "毎月25日", outcome: "今月分から適用する", good: "早く始められる", risk: "周知の期間が短い" },
    { value: "b", label: "月末", outcome: "来月分から適用する", good: "周知の時間が取れる", risk: "経理の作業が月初に重なる" },
  ],
  recommend: { value: "a", why: "今月の支払いに間に合い、経理の負担も月の中ごろに寄せられる。" },
  meanwhile: "通知文の下書きを作っておく。",
  unknown: [],
};
await Bun.write("/tmp/ws585/agents/secretary/desk/todo.json", JSON.stringify({ version: 4, seq: 100, workSeq: 100, nodes: [
  n("t1", { title: "経費精算のルールを新しくする" }),
  n("n1", { title: "締め日を決める", in: "t1", kind: "decide", card, priority: 70 }),
  n("n2", { title: "通知文を下書きする", in: "t1", kind: "ai" }),
  n("n3", { title: "全員に通知を出す", in: "t1", kind: "hand", after: ["n1", "n2"] }),
  n("t2", { title: "来期の研修の準備" }),
  n("n4", { title: "会場を予約する", in: "t2", kind: "hand", note: "候補は2か所" }),
] }, null, 1));

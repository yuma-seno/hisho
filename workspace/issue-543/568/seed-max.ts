// 確認用のワークスペースに、秘書の道具（node_edit）と机で実データを入れる。 bun seed.ts
process.env.HISHO_WORKSPACE = "/tmp/fdes/ws";
const E = "/home/runner/work/hisho/hisho/engine";
const { writeFileSync, readFileSync } = await import("node:fs");
const { desk } = await import(`${E}/lib/app/desk-instance.ts`);
const { toolsFor } = await import(`${E}/lib/core/tools.ts`);
const ws = "/tmp/fdes/ws";
const ctx = { self: { agent: "secretary", label: "secretary" }, relay: () => {}, has: () => true, names: () => ["secretary", "dev"], labelOf: (a: string) => a, desk, workspace: ws, archive: { available: () => false }, takeUnseenChat: () => [], work: () => ({ on: true, since: new Date().toISOString() }), notifier: { notify: async () => ({ sent: 0, failed: 0 }) }, changed: () => {}, log: () => {} } as any;
const tool = toolsFor(ctx, true).find((t: any) => t.name === "node_edit")!;
const edit = async (ops: unknown[], summary = "仕事の図を更新") => console.log(await (tool as any).handle({ ops, summary, detail: "確認用のデータ" }));
const F = "agents/secretary/work/figs";
const card = (name: string, c: unknown) => (writeFileSync(`${ws}/${name}.json`, JSON.stringify(c)), `${name}.json`);
const plan = card("plan", {
  background: "A社の経費申請が先週から止まっていて締め日も決まらない。A社の経費申請が先週から止まっていて締め日も決まらない。A社の経費申請が先週から止まっていて締め日も決まらない。A社の経費申請が先週から止まっていて締め日も決まらない。A社の経費申請が",
  problem: "締め日を今週中に決めないと今月分の精算が来月へずれる。締め日を今週中に決めないと今月分の精算が来月へずれる。締め日を今週中に決めないと今月分の精算が来月へずれる。締め日を今週中に決めないと今月分の精算が来月へずれる。締め日を今週中に決めない",
  ask: "経費の締め日を何日にするかと通知をいつ出すか、経費の締め日を何日にするかと通知をいつ出すか、経費の締め日を何日にするかと通知をいつ出すか、経費の締め日を何日にす",
  options: [
    { value: "a", label: "毎月25日にする", outcome: "今月分から適用して通知も出す。今月分から適用して通知も出す。今月分から適用して通知も出す。今月分から適用して通知も出す。", good: "今月の精算に間に合う。今月の精算に間に合う。今月の精算に間に合う。今月の精算に間に合う。今月の精算に間に合う。今月の精算", risk: "周知の期間が3日しかない" },
    { value: "b", label: "末日にする", outcome: "来月分から適用する", good: "周知の期間が取れる", risk: "今月分は来月払いになる" },
    { value: "c", label: "別の日にする", outcome: "指定の日で適用する", good: "先方の都合に合わせられる", risk: "経理の締めとずれる", text: { label: "何日か", required: true } },
  ],
  recommend: { value: "a", why: "今月の精算に間に合い、経理の締めとも合う" },
  meanwhile: "社内向けの通知文の下書きを作る",
  unknown: ["先方の締めが変わる予定があるか"],
  fields: [
    { key: "mail", type: "checks", label: "通知する先", required: true, options: [{ value: "all", label: "全社" }, { value: "acc", label: "経理だけ" }, { value: "etc", label: "そのほか", text: { label: "宛先", required: true } }] },
  ],
  materials: [
    { type: "table", title: "案の比較", cols: [["day", "締め日"], ["pay", "支払い"]], rows: [["今月分の精算", ["ok", "間に合う"], ["ok", "今月末"]], ["周知の期間", ["ng", "3日"], ["mid", "来月末"]]] },
    { type: "images", title: "今の画面", shows: "actual", items: [[`${F}/order.png`, "申請の画面"], [`${F}/error.png`, "エラー"]] },
    { type: "video", title: "手順の動画", shows: "mockup", src: `${F}/manual.webm`, poster: `${F}/manual-poster.png`, caption: "申請の手順" },
    { type: "quote", title: "元の言葉", text: "経費の締め日は早めに決めたい", from: "経理の担当" },
    { type: "link", title: "社内規程", url: "https://example.com/rules/expense" },
    { type: "html", title: "補足", html: '<p>流れ</p><ul><li>申請</li><li>承認</li></ul><script>alert(1)</script><p><a href="agents/secretary/work/figs/report.png">報告の図</a></p>' },
  ],
});
const Q = { quote: "経費の件を進めて", link: "https://example.com/mail/1" };
await edit([
  { op: "add", ref: "@a", title: "A社 経費精算の切り替え", ...Q },
  { op: "add", ref: "@b", title: "B社保守", ...Q },
  { op: "add", ref: "@u", title: "B社の原因調査", in: "@b", kind: "ai", who: "dev", priority: 70 },
  { op: "add", ref: "@d", title: "締め日を決める", in: "@a", kind: "decide", priority: 80, cardPath: plan, due: "2027-01-05", memo: "経理には口頭で確認中。詳しくは m1 を参照。" },
  { op: "add", ref: "@n", title: "通知文を出す", in: "@a", kind: "hand", priority: 60, after: ["@d"] },
  { op: "add", ref: "@c", title: "通知文の下書きを確かめる", in: "@a", kind: "check", priority: 55, note: "下書きは担当が作った" },
  { op: "add", ref: "@t", title: "新しい申請の手順を教える", in: "@a", kind: "teach", priority: 40 },
  { op: "add", ref: "@w", title: "先方の返事を待つ", in: "@a", kind: "wait", priority: 50 },
  { op: "add", ref: "@ai", title: "過去の申請を集計する", in: "@a", kind: "ai", who: "dev", priority: 45 },
  { op: "add", ref: "@p", title: "支払い方法を決める", in: "@a", kind: "decide", priority: 30 },
  { op: "add", ref: "@x", title: "請求書の様式を直す", in: "@a", kind: "hand", priority: 30, after: ["@u"] },
  { op: "add", ref: "@z", title: "古い控えを捨てる", in: "@a", kind: "hand", priority: 10 },
  { op: "add", ref: "@o", title: "去年の棚卸し", ...Q },
  { op: "add", ref: "@o1", title: "棚卸しの表を提出する", in: "@o", kind: "hand", priority: 20 },
]);
const id = (t: string) => desk.snapshot().nodes.find((x: any) => x.title === t)!.id;
desk.chatPost("user", { text: "締め日の件、経理にも聞いておいて", todos: [id("締め日を決める")] });
desk.chatPost("secretary", { text: "聞いておきます。25日案で進める前提で下書きを作ります。", todos: [id("締め日を決める")] });
await edit([{ op: "done", id: id("通知文の下書きを確かめる") }], "下書きを確かめた");
await edit([{ op: "drop", id: id("古い控えを捨てる") }], "不要になった");
await edit([{ op: "done", id: id("棚卸しの表を提出する") }], "提出した");
// 7 日より前に済んだことにする（snapshot に入らない一番上のノードを作る）
const old = desk.snapshot().nodes.find((x: any) => x.title === "棚卸しの表を提出する")!.id;
const p = `${ws}/agents/secretary/desk/todo.json`;
const j = JSON.parse(readFileSync(p, "utf8"));
for (const x of j.nodes) if (x.id === old) x.doneAt = "2026-11-01T01:00:00.000Z";
writeFileSync(p, JSON.stringify(j));
process.exit(0);

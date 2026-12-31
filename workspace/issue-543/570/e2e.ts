// #570 の通し確認。使い方: bash /tmp/atomaton-workspace/570/run.sh
// 本物のサーバー・道具の MCP 端点・画面（Chrome）を使い、LLM だけを engine/test/fake-query.ts の偽物にする
import { createDecipheriv, createECDH, createHmac, generateKeyPairSync, randomBytes } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const REPO = "/home/runner/work/hisho/hisho";
const E = `${REPO}/engine`;
const WS = "/tmp/e2e570/ws";
const DESK = `${WS}/agents/secretary/desk`;
const PORT = 8797;
const OUT = "/tmp/atomaton-workspace/570";
const json = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const say = (...a: unknown[]) => process.stdout.write(`\n=== ${a.join(" ")}\n`);
const show = (s: unknown) => process.stdout.write(`${s}\n`);
const until = async (what: string, f: () => unknown, ms = 15000) => {
  for (const t = Date.now(); Date.now() - t < ms; await Bun.sleep(100)) if (await f()) return;
  throw new Error(`時間切れ: ${what}`);
};

// ---- プッシュの受け口（本物の中継の代わり。中身は端末の鍵で復号する） ----
const ua = createECDH("prime256v1");
const uaPub = ua.generateKeys();
const auth = randomBytes(16);
const hmac = (k: Buffer, d: Buffer) => createHmac("sha256", k).update(d).digest();
const hkdf = (salt: Buffer, ikm: Buffer, info: Buffer, n: number) => hmac(hmac(salt, ikm), Buffer.concat([info, Buffer.from([1])])).subarray(0, n);
function decrypt(b: Buffer) {
  const salt = b.subarray(0, 16), idlen = b[20], as = b.subarray(21, 21 + idlen), ct = b.subarray(21 + idlen);
  const ikm = hkdf(auth, ua.computeSecret(as), Buffer.concat([Buffer.from("WebPush: info\0"), uaPub, as]), 32);
  const d = createDecipheriv("aes-128-gcm", hkdf(salt, ikm, Buffer.from("Content-Encoding: aes128gcm\0"), 16), hkdf(salt, ikm, Buffer.from("Content-Encoding: nonce\0"), 12));
  d.setAuthTag(ct.subarray(-16));
  const p = Buffer.concat([d.update(ct.subarray(0, -16)), d.final()]);
  return JSON.parse(p.subarray(0, p.lastIndexOf(2)).toString("utf8"));
}
const pushes: any[] = [];
const receiver = Bun.serve({ port: 0, hostname: "127.0.0.1", async fetch(r) { pushes.push(decrypt(Buffer.from(await r.arrayBuffer()))); return new Response(null, { status: 201 }); } });
const vapid = generateKeyPairSync("ec", { namedCurve: "P-256" });
const vj = vapid.publicKey.export({ format: "jwk" }) as any;
writeFileSync(`${WS}/data/push.json`, JSON.stringify({
  vapid: { publicKey: Buffer.concat([Buffer.from([4]), Buffer.from(vj.x, "base64url"), Buffer.from(vj.y, "base64url")]).toString("base64url"), privateJwk: vapid.privateKey.export({ format: "jwk" }) },
  subs: [{ endpoint: `http://127.0.0.1:${receiver.port}/p`, keys: { p256dh: uaPub.toString("base64url"), auth: auth.toString("base64url") } }],
}));
let seenPush = 0;
const newPushes = async () => { await Bun.sleep(600); const n = pushes.slice(seenPush); seenPush = pushes.length; return n.map((p) => JSON.stringify(p)).join("\n") || "（通知なし）"; };

// ---- サーバー。実行体の登録（wire.ts）のあとで claude-code を偽物に差し替えてから起こす ----
process.argv.push("run", "--workspace", WS, "--port", String(PORT), "--supervised");
await import(`${E}/lib/boot/wire.ts`);
const S = await import(`${E}/lib/app/session.ts`);
const { claudeDefReader } = await import(`${E}/lib/adapters/claude-code/definition.ts`);
const { createMcpEndpoint } = await import(`${E}/lib/mcp/endpoint.ts`);
const F = await import(`${E}/test/fake-query.ts`);
const real = S.driverOf("claude-code")!;
const profile: any = {
  id: "claude-code", label: real.label, capabilities: real.capabilities, preflight: () => ({ ok: true }),
  modelLabel: (m: string) => m, effortLabel: (e: string) => e, checkDef: () => null,
  launch: () => ({ newSessionParams: {} }),
};
const mcp = createMcpEndpoint();
S.registerDriver(F.fakeAcpDriver(profile, { homes: () => [], mcp } as any), claudeDefReader);
const { runServer } = await import(`${E}/lib/boot/server.ts`);
runServer(PORT, 75);

// ---- LLM の代わり：会話が受け取った文を控え、ターンを終える。道具は MCP 端点を SDK の客で呼ぶ ----
const inbox: Record<string, string[]> = {};
const taken = new Set<string>();
setInterval(() => {
  for (const q of F.made) for (const m of q.received) {
    if (taken.has(m.uuid)) continue;
    taken.add(m.uuid);
    (inbox[q.agent] ??= []).push(m.message.content);
    setTimeout(() => q.emit({ type: "result", is_error: false, user_message_uuid: m.uuid }), 50);
  }
}, 50);
const heard = async (agent: string, re: RegExp) => { await until(`${agent} に ${re} が届く`, () => inbox[agent]?.some((t) => re.test(t))); return inbox[agent].find((t) => re.test(t))!; };
const { Client } = await import(`${REPO}/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js`);
const { StreamableHTTPClientTransport } = await import(`${REPO}/node_modules/@modelcontextprotocol/sdk/dist/esm/client/streamableHttp.js`);
async function tool(agent: string, name: string, args: Record<string, unknown>) {
  const q = F.made.findLast((x: any) => x.agent === agent)!;
  const srv = q.mcpHandle!.server;
  const c = new Client({ name: "e2e", version: "1" });
  await c.connect(new StreamableHTTPClientTransport(new URL(srv.url), { requestInit: { headers: Object.fromEntries(srv.headers.map((h: any) => [h.name, h.value])) } }));
  const r: any = await c.callTool({ name, arguments: args });
  await c.close();
  show(`--- ${agent}: ${name}${r.isError ? "（エラー）" : ""}\n${r.content.map((x: any) => x.text).join("\n")}`);
  if (r.isError) throw new Error(`${name} が失敗`);
  return r.content[0].text as string;
}

// ---- 1. 移行 ----
say("1. 移行");
await until("secretary に届く", () => inbox.secretary?.length, 15000).catch(() => {});
show(`--- 秘書に届いた文\n${(inbox.secretary ?? []).join("\n----\n")}`);
show(`--- 会話の待ち: ${JSON.stringify([...S.sessions.values()].map((s: any) => ({ a: s.agent, w: s.waiting?.length, i: s.inflight?.length, phase: s.phase })))}`);
const notice = await heard("secretary", /version 4/);
show(notice);
const t = json(`${DESK}/todo.json`);
show(`version=${t.version} nodes=${t.nodes.map((n: any) => `${n.id}:${n.kind ?? "箱"}:${n.title}`).join(" / ")}`);
show(`控え=${readdirSync(DESK).filter((f) => f.includes("bak")).join()} done-v3=${existsSync(`${DESK}/done-v3.json`)}`);
show(await newPushes());

// ---- 2. 整理 ----
say("2. 整理（秘書の道具）");
await tool("secretary", "node_list", {});
const loose = t.nodes.find((n: any) => n.title === "未整理");
const proj = t.nodes.find((n: any) => n.title === "経費精算");
writeFileSync(`${WS}/card1.json`, JSON.stringify({
  background: "経費の締め方を決めていなかった", problem: "月末の締めが毎回ずれる", ask: "締め日を毎月何日にするか",
  options: [
    { value: "d20", label: "20日", outcome: "翌月5日に振込", good: "確認の時間がある", risk: "当月末の分が翌月になる" },
    { value: "d25", label: "25日", outcome: "翌月10日に振込", good: "漏れが少ない", risk: "振込が遅い" },
  ],
  recommend: { value: "d20", why: "確認の時間が取れる" }, unknown: [], meanwhile: "案内文を下書きする",
}));
await tool("secretary", "node_edit", {
  ops: [
    { op: "set", id: "t3", in: proj.id },
    { op: "set", id: "t2", kind: "wait" },
    { op: "add", ref: "@d", title: "締め日を決める", in: proj.id, kind: "decide", priority: 90, quote: "締め日どうする？", cardPath: "card1.json" },
    { op: "add", ref: "@n", title: "締め日を全員に知らせる", in: proj.id, after: ["@d"], kind: "hand", priority: 80, quote: "決まったら知らせて" },
    { op: "drop", id: loose.id },
  ],
  summary: "移行後の整理", detail: "通し確認",
});
show(await newPushes());

// ---- 3. 担当の報告 ----
say("3. 担当の report");
await tool("secretary", "send", { to: "helper", message: "締め日の案内文の下書きを作って" });
await heard("helper", /下書き/);
await tool("helper", "report", { kind: "done", evidence: [{ type: "output", value: "案内文の下書き 3 行" }], assumptions: [], node: "t1" });
show(await heard("secretary", /報告（done/));

// ---- 4. 画面で回答 ----
say("4. 画面で回答");
const { chromium } = await import(`${REPO}/node_modules/playwright-core/index.mjs`);
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors: string[] = [];
page.on("pageerror", (e: Error) => errors.push(e.message));
page.on("console", (m: any) => m.type() === "error" && errors.push(m.text()));
const node = () => json(`${DESK}/todo.json`).nodes;
const d = node().find((n: any) => n.title === "締め日を決める");
await page.goto(`http://127.0.0.1:${PORT}/#/yours`);
await page.locator(`.fl-q[data-sel="${d.id}"]`).click();
await page.getByRole("button", { name: "この内容で進める" }).waitFor();
await page.screenshot({ path: `${OUT}/1-yours.png` });
await page.locator(".fl-side label", { hasText: "20日" }).first().click();
await page.getByRole("button", { name: "この内容で進める" }).click();
show(await heard("secretary", /回答：/));
await page.waitForTimeout(800);
await page.screenshot({ path: `${OUT}/2-answered.png` });
show(await newPushes());
await tool("secretary", "node_read", { id: d.id });

// ---- 5. 次の番 ----
say("5. 次の番");
await tool("secretary", "node_edit", { ops: [{ op: "done", id: d.id, note: "20日に決定" }], summary: "回答を受けた", detail: "20日" });
show(await newPushes());
const n = node().find((x: any) => x.title === "締め日を全員に知らせる");
await page.locator(`.fl-q[data-sel="${n.id}"]`).waitFor();
await page.locator(`.fl-q[data-sel="${n.id}"]`).click();
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT}/3-next.png` });
await page.locator('.fl-tab[data-tab="flow"]').click();
await page.waitForTimeout(800);
await page.screenshot({ path: `${OUT}/4-flow.png` });
for (const h of ["/#/flow/n4", "/#/todo/t1", "/#/tasks/s1"]) {
  const p2 = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  p2.on("pageerror", (e: Error) => errors.push(e.message));
  await p2.goto(`http://127.0.0.1:${PORT}${h}`);
  await p2.locator(".fl-side h2").waitFor();
  await p2.waitForTimeout(500);
  show(`${h} → ${new URL(p2.url()).hash}「${await p2.locator(".fl-side h2").innerText()}」`);
  if (h.includes("todo")) await p2.screenshot({ path: `${OUT}/5-old-link.png` });
  await p2.close();
}
show(`画面のエラー: ${errors.join(" | ") || "なし"}`);
await browser.close();
say("完了");
process.exit(0);

// #570 の通し確認。使い方: bash /tmp/atomaton-workspace/570/run.sh
// 本物のサーバー・道具の MCP 端点・画面（Chrome）を使い、LLM だけを engine/test/fake-query.ts の偽物にする
import { createDecipheriv, createECDH, createHmac, generateKeyPairSync, randomBytes } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const REPO = "/home/runner/work/hisho/hisho";
const E = `${REPO}/engine`;
const WS = "/tmp/shot570/ws";
const DESK = `${WS}/agents/secretary/desk`;
const PORT = 8798;
const OUT = "/tmp/atomaton-workspace/570";
const json = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const say = (...a: unknown[]) => process.stdout.write(`\n=== ${a.join(" ")}\n`);
const show = (s: unknown) => process.stdout.write(`${s}\n`);
const until = async (what: string, f: () => unknown, ms = 15000) => {
  for (const t = Date.now(); Date.now() - t < ms; await Bun.sleep(100)) if (await f()) return;
  throw new Error(`時間切れ: ${what}`);
};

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

await until("秘書に届く", () => inbox.secretary?.length);
await Bun.sleep(6000);
const { chromium } = await import(`${REPO}/node_modules/playwright-core/index.mjs`);
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, timezoneId: "Asia/Tokyo", locale: "ja-JP" });
const errors: string[] = [];
page.on("pageerror", (e: Error) => errors.push(e.message));
for (const [hash, name] of [["#/chat", "screen-chat"], ["#/flow", "screen-work"], ["#/agents", "screen-agents"]]) {
  await page.goto(`http://127.0.0.1:${PORT}/${hash}`);
  await page.waitForTimeout(1500);
  if (name === "screen-work") {
    const x = page.locator('.fl-side [data-act="close"]');
    if (await x.isVisible()) await x.click();
    for (let i = 0; i < 2; i++) await page.locator('.fl-zoom [data-act="out"]').click();
    await page.evaluate(() => { for (const e of document.querySelectorAll("*")) if (e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight) e.scrollTo(0, 0); });
    await page.waitForTimeout(500);
  }
  await page.screenshot({ path: `${REPO}/docs/images/${name}.png` });
}
show(`errors: ${errors.join(" | ") || "なし"}`);
await browser.close();
process.exit(0);

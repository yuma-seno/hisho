// プッシュ通知の送り主の連絡先（VAPID の JWT の sub。RFC 8292）。中身は端末の鍵で暗号化したまま、
// 送り先へ出るヘッダーの JWT だけを読む。送り先は fetch の偽物で受け、本物の中継には触れない（一時フォルダの中だけで動かす）
import "./preload.ts";
import { afterAll, expect, test } from "bun:test";
import { createECDH, randomBytes } from "node:crypto";
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { DATA } from "../lib/app/paths.ts";
import { addSub, pushAll, removeSub } from "../lib/web/push.ts";

// 端末の登録は試験用の data/push.json に書かれて残る。無かったときは消し、ほかの試験（push-status）に持ち越さない
const file = join(DATA, "push.json");
const had = existsSync(file);
afterAll(() => {
  if (!had) rmSync(file, { force: true });
});

test("送り主の連絡先（VAPID の sub）は hisho の頁で、旧名のアドレスではない", async () => {
  const endpoint = "https://push.example.invalid/vapid";
  const ecdh = createECDH("prime256v1");
  expect(addSub({ endpoint, keys: { p256dh: ecdh.generateKeys().toString("base64url"), auth: randomBytes(16).toString("base64url") } })).toBe(true);
  const realFetch = globalThis.fetch;
  const sent: { url: string; auth: string }[] = [];
  globalThis.fetch = (async (url: any, init?: any) => {
    sent.push({ url: String(url), auth: String(init?.headers?.Authorization ?? "") });
    return new Response(null, { status: 201 });
  }) as typeof fetch;
  try {
    expect((await pushAll({ title: "題", body: "中身" })).failed).toBe(0);
  } finally {
    globalThis.fetch = realFetch;
    removeSub(endpoint);
  }
  const mine = sent.find((s) => s.url === endpoint);
  expect(mine).toBeDefined();
  const jwt = mine!.auth.match(/^vapid t=([^,]+), k=/)![1];
  const claim = JSON.parse(Buffer.from(jwt.split(".")[1], "base64url").toString("utf8"));
  expect(claim.sub).toBe("https://github.com/yuma-seno/hisho");
  expect(claim.aud).toBe("https://push.example.invalid"); // 宛先は送り先の origin（中継ごとに変わる）
});

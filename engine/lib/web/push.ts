// プッシュ通知（Web Push）。ライブラリは使わず、node:crypto で書く。
// - 暗号化は RFC 8291（aes128gcm）、送り主の証明は RFC 8292（VAPID・ES256 の JWT）。
// - 鍵と、通知を受ける端末の登録は data/push.json に置く（配布しない）。
// - 中身は端末の鍵で暗号化して送るので、プッシュの中継（Google・Apple・Microsoft）は読めない。ロック画面には出る。
import { createCipheriv, createECDH, createHmac, createPrivateKey, generateKeyPairSync, randomBytes, sign } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DATA } from "../app/paths.ts";

export type PushSub = { endpoint: string; keys: { p256dh: string; auth: string }; addedAt?: string; ua?: string };
type Store = { vapid: { publicKey: string; privateJwk: any }; subs: PushSub[] };

const FILE = join(DATA, "push.json");
const SUBJECT = "https://github.com/yuma-seno/hisho"; // VAPID の連絡先（RFC 8292 が求める連絡先。本人のアドレスは外に出さないので、hisho の頁にする）

const b64u = (b: Buffer | Uint8Array) => Buffer.from(b).toString("base64url");
const unb64u = (s: string) => Buffer.from(s, "base64url");

let store: Store | null = null;
function load(): Store {
  if (store) return store;
  if (existsSync(FILE)) store = JSON.parse(readFileSync(FILE, "utf8"));
  else {
    const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
    const jwk = publicKey.export({ format: "jwk" }) as any;
    store = { vapid: { publicKey: b64u(Buffer.concat([Buffer.from([4]), unb64u(jwk.x), unb64u(jwk.y)])), privateJwk: privateKey.export({ format: "jwk" }) }, subs: [] };
    persist();
  }
  return store!;
}
function persist() {
  mkdirSync(dirname(FILE), { recursive: true });
  writeFileSync(FILE + ".tmp", JSON.stringify(store));
  renameSync(FILE + ".tmp", FILE);
}

export const publicKey = () => load().vapid.publicKey;
export const subCount = () => load().subs.length;
// hisho status 用：push.json を読むだけで端末の台数を数える（ファイルが無くても鍵を作らない・書かない。読めない・形が違えば 0）。鍵・送り先は出さない
export function pushStatusLine(file: string = FILE): string {
  let n = 0;
  try {
    const j = JSON.parse(readFileSync(file, "utf8"));
    if (Array.isArray(j?.subs)) n = j.subs.length;
  } catch {}
  return `通知を受ける端末：${n} 台`;
}

export function addSub(sub: PushSub, ua = "") {
  if (!sub?.endpoint || !/^https:\/\//.test(sub.endpoint) || !sub.keys?.p256dh || !sub.keys?.auth) return false;
  const st = load();
  st.subs = st.subs.filter((s) => s.endpoint !== sub.endpoint);
  st.subs.push({ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth }, addedAt: new Date().toISOString(), ua: ua.slice(0, 120) });
  persist();
  return true;
}
export function removeSub(endpoint: string) {
  const st = load();
  const n = st.subs.length;
  st.subs = st.subs.filter((s) => s.endpoint !== endpoint);
  if (st.subs.length !== n) persist();
}

const hmac = (key: Buffer, data: Buffer) => createHmac("sha256", key).update(data).digest();

// RFC 8291：端末の公開鍵（p256dh）と auth で、中身を 1 レコードの aes128gcm にする
export function encrypt(payload: Buffer, sub: PushSub, salt = randomBytes(16)) {
  const ecdh = createECDH("prime256v1"); // 送るたびに使い捨ての鍵
  const asPublic = ecdh.generateKeys();
  const uaPublic = unb64u(sub.keys.p256dh);
  const authSecret = unb64u(sub.keys.auth);
  const shared = ecdh.computeSecret(uaPublic);
  const ikm = hmac(hmac(authSecret, shared), Buffer.concat([Buffer.from("WebPush: info\0"), uaPublic, asPublic, Buffer.from([1])]));
  const prk = hmac(salt, ikm);
  const cek = hmac(prk, Buffer.concat([Buffer.from("Content-Encoding: aes128gcm\0"), Buffer.from([1])])).subarray(0, 16);
  const nonce = hmac(prk, Buffer.concat([Buffer.from("Content-Encoding: nonce\0"), Buffer.from([1])])).subarray(0, 12);
  const c = createCipheriv("aes-128-gcm", cek, nonce);
  const body = Buffer.concat([c.update(Buffer.concat([payload, Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const rs = Buffer.alloc(4);
  rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([asPublic.length]), asPublic, body]);
}

// RFC 8292：送り先（プッシュの中継）の origin 宛ての JWT
function vapidAuth(endpoint: string) {
  const st = load();
  const head = b64u(Buffer.from(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(Buffer.from(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT })));
  const key = createPrivateKey({ key: st.vapid.privateJwk, format: "jwk" });
  const sig = sign("sha256", Buffer.from(`${head}.${body}`), { key, dsaEncoding: "ieee-p1363" });
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${st.vapid.publicKey}`;
}

// 登録されている全端末に送る。もう使われていない端末（404・410）は登録から外す。結果を 1 行で返す
export async function pushAll(msg: { title: string; body: string; url?: string; tag?: string }, urgency: "normal" | "high" = "normal") {
  const st = load();
  if (!st.subs.length) return { sent: 0, failed: 0, note: "通知を受ける端末がない（画面の「通知をオン」で登録する）" };
  const payload = Buffer.from(JSON.stringify({ title: msg.title.slice(0, 80), body: msg.body.slice(0, 300), url: msg.url ?? "/", tag: msg.tag ?? "" }));
  let sent = 0;
  let failed = 0;
  const errors: string[] = [];
  for (const sub of [...st.subs]) {
    try {
      const r = await fetch(sub.endpoint, {
        method: "POST",
        headers: { "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "86400", Urgency: urgency, Authorization: vapidAuth(sub.endpoint) },
        body: encrypt(payload, sub),
        signal: AbortSignal.timeout(15_000),
      });
      if (r.status === 404 || r.status === 410) removeSub(sub.endpoint), failed++, errors.push(`期限切れの端末を外した（${r.status}）`);
      else if (r.status >= 200 && r.status < 300) sent++;
      else failed++, errors.push(`${r.status} ${(await r.text().catch(() => "")).slice(0, 120)}`);
    } catch (e) {
      failed++;
      errors.push(String(e).slice(0, 120));
    }
  }
  return { sent, failed, note: errors.join(" / ") };
}

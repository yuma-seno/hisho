// 画面でファイルを開くときの解き方と断り（lib/core/fileview.ts）と、画面のパスの畳み方（public/js/path.js）の試験。リリースの exe には入らない
// 流し方：bun test engine/test/fileview.test.ts（engine/ の lib・public を直接読む）
// サーバーは立てない。ROOT・realpath・stat・readFile・moved は差し替えた偽物で、関数を直接呼ぶ（数秒で終わる）。
// 最後の「実物の fs」の節だけは、Windows で、一時フォルダに本物のジャンクションを張り、web/viewdeps.ts の viewDeps の式（realpath・stat・readFile）をそのまま使って通す
// 変異テスト用：T_BAIL=1 なら最初の失敗で止める。Windows のパスで書いてある（試験は Windows で流す）
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import { readFile as fsReadFile, realpath as fsRealpath, stat as fsStat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const sys = resolve(join(import.meta.dir, ".."));
const V: typeof import("../lib/core/fileview.ts") = await import(join(sys, "lib", "core", "fileview.ts"));
const P: typeof import("../public/js/path.js") = await import(join(sys, "public", "js", "path.js"));

let bad = 0, n = 0;
const check = (label: string, ok: boolean, info: unknown = "") => {
  n++;
  if (!ok) bad++;
  console.log(ok ? "ok" : "NG", label, ok ? "" : JSON.stringify(info));
  if (!ok && process.env.T_BAIL) process.exit(1);
};

const ROOT = "C:\\ws";
const HOME = "C:\\Users\\u";
const enc = (s: string) => new TextEncoder().encode(s);

// 偽の PC。files：実体のパス → 中身。link：（小文字にした）開くパス → 実体のパス（ジャンクション・シンボリックリンク）。呼んだ回数を数える
function fake(files: Record<string, string | Uint8Array>, o: { link?: Record<string, string>; sizes?: Record<string, number>; moved?: V.Deps["moved"]; realpathOverride?: (p: string) => string | Error } = {}) {
  const calls = { realpath: 0, stat: 0, readFile: 0, moved: 0 };
  const canon = new Map(Object.keys(files).map((k) => [k.toLowerCase(), k]));
  const real = (p: string) => {
    const c = canon.get((o.link?.[p.toLowerCase()] ?? p).toLowerCase());
    if (c === undefined) throw new Error("ENOENT");
    return c;
  };
  const d: V.Deps = {
    root: ROOT,
    realpath: async (p) => {
      calls.realpath++;
      const r = o.realpathOverride?.(p);
      if (r instanceof Error) throw r;
      if (typeof r === "string") return r;
      return real(p);
    },
    stat: async (p) => {
      calls.stat++;
      const c = files[p];
      if (c === undefined) throw new Error("ENOENT");
      const size = o.sizes?.[p] ?? (typeof c === "string" ? enc(c).length : c.length);
      return { isFile: () => true, size, mtimeMs: 1234.5 };
    },
    readFile: async (p) => {
      calls.readFile++;
      const c = files[p];
      if (c === undefined) throw new Error("ENOENT");
      return typeof c === "string" ? enc(c) : c;
    },
    ...(o.moved ? { moved: (f: V.Located) => (calls.moved++, o.moved!(f)) } : {}),
  };
  return { d, calls };
}
const untouched = (c: { realpath: number; stat: number; readFile: number }) => c.realpath === 0 && c.stat === 0 && c.readFile === 0;
const okText = (r: any) => !("err" in r);
const NET = "ネットワーク上のファイルは画面では開けない", BAD = "このパスは画面では開けない";

// ---------------- 開ける：中・外 ----------------
{
  const f = fake({ "C:\\ws\\agents\\a\\work\\x.md": "中", "C:\\ws\\secretary\\agent.md": "秘書", [`${HOME}\\Documents\\n.md`]: "外", "C:\\ws\\..foo\\x.md": "点点", "C:\\ws\\a.txt": "ア" });
  const t = async (label: string, raw: string, rel: string, text: string) => {
    const r: any = await V.viewFile(raw, f.d);
    check(label, okText(r) && r.rel === rel && r.text === text, r);
  };
  await t("中の相対", "agents\\a\\work\\x.md", "agents/a/work/x.md", "中");
  await t("中の相対（/ 区切り）", "agents/a/work/x.md", "agents/a/work/x.md", "中");
  await t("中の絶対", "C:\\ws\\secretary\\agent.md", "secretary/agent.md", "秘書");
  await t("中の絶対（大文字小文字違い）", "c:\\WS\\Secretary\\Agent.md", "Secretary/Agent.md", "秘書");
  await t("外の絶対", `${HOME}\\Documents\\n.md`, "C:/Users/u/Documents/n.md", "外");
  await t("外の絶対（/ 区切り）", "C:/Users/u/Documents/n.md", "C:/Users/u/Documents/n.md", "外");
  await t("「..」で外へ出ても開ける", "..\\Users\\u\\Documents\\n.md", "C:/Users/u/Documents/n.md", "外");
  await t("「..」で出て戻る", "..\\ws\\a.txt", "a.txt", "ア");
  await t("前後の引用符を外す", `"C:\\ws\\a.txt"`, "a.txt", "ア");
  await t("file:/// を外す", "file:///C:/Users/u/Documents/n.md", "C:/Users/u/Documents/n.md", "外");
  await t("{root} を ROOT にする", "{root}\\a.txt", "a.txt", "ア");
  await t("引用符を外したあとの前後の空白も削る", `" C:\\ws\\a.txt  "`, "a.txt", "ア");
  await t("引用符の外の空白も削る", ` '  a.txt '  `, "a.txt", "ア");
  await t("「..foo」という名前のフォルダは中", "..foo\\x.md", "..foo/x.md", "点点");
  const absIn: any = await V.viewFile("a.txt", f.d);
  const absOut: any = await V.viewFile(`${HOME}\\Documents\\n.md`, f.d);
  check("文字のファイルは実体の絶対パス（abs）も返す（画面の「パスをコピー」「アプリで開く」が使う）", absIn.abs === "C:\\ws\\a.txt" && absOut.abs === `${HOME}\\Documents\\n.md`, [absIn, absOut]);
  const r: any = await V.viewFile("nothing.md", f.d);
  check("ないものは見つからない", r.why === "not-found" && /nothing\.md/.test(r.err), r);
  const l = V.locate("C:\\claude-workspace-archive\\x", "C:\\claude-workspace") as any;
  check("中か外かは relative で決める（claude-workspace-archive は外）", l.inside === false && l.rel === "C:/claude-workspace-archive/x", l);
  const lu = V.locate("x.md", "\\\\h\\s\\ws") as any;
  check("解いた結果が UNC になるもの（ROOT が UNC）も断る", lu.why === "bad-path", lu);
  const l2 = V.locate("C:\\claude-workspace\\x", "C:\\claude-workspace") as any;
  check("同じ名前の中は中", l2.inside === true && l2.rel === "x", l2);
  const l3 = V.locate("D:\\x\\a.md", "C:\\ws") as any;
  check("別のドライブは外（relative が絶対パスを返す）", l3.inside === false && l3.rel === "D:/x/a.md", l3);
}

// ---------------- fs に触る前に断る ----------------
{
  const f = fake({ "C:\\ws\\a.txt": "ア" });
  const raws = [
    ["UNC（\\\\h\\s）", "\\\\h\\s\\x.md"],
    ["UNC（//h/s）", "//h/s/x.md"],
    ["UNC（/\\h\\s）", "/\\h\\s\\x.md"],
    ["UNC（\\/h/s）", "\\/h/s/x.md"],
    ["デバイス（\\\\?\\C:\\）", "\\\\?\\C:\\ws\\a.txt"],
    ["デバイス（\\\\.\\pipe\\x）", "\\\\.\\pipe\\x"],
    ["デバイス（//?/C:/）", "//?/C:/ws/a.txt"],
    ["引用符・file:/// の後ろの UNC", `"file:///\\\\h\\s\\x.md"`],
    ["ドライブからの相対（C:foo）", "C:foo\\x.md"],
    ["ドライブからの相対（D:）", "D:x"],
    ["ADS（x.pem::$DATA）", "C:\\ws\\x.pem::$DATA"],
    ["ADS（.env::$DATA）", "C:\\ws\\.env::$DATA"],
    ["ADS（相対 a.txt:s）", "a.txt:stream"],
    ["ADS（相対 x.pem::$DATA）", "x.pem::$DATA"],
    ["ADS（外 C:\\Users\\u\\a.txt:s）", "C:\\Users\\u\\a.txt:s"],
    ["NUL（相対）", "a\0b.txt"],
    ["NUL（絶対）", "C:\\ws\\a.txt\0"],
    ["NUL（引用符の中）", `"a.txt\0.png"`],
    ["空", "  "],
  ];
  for (const [label, raw] of raws) {
    const r: any = await V.viewFile(raw, f.d);
    check(`断る：${label}。realpath・stat・readFile を呼ばない`, r.why === "bad-path" && untouched(f.calls), { r, calls: f.calls });
    if (label === "空") continue;
    const im: any = await V.viewImage(raw + ".png", f.d);
    check(`断る（画像）：${label}`, im === null && untouched(f.calls), { im, calls: f.calls });
  }
}

{
  const f = fake({});
  const msg = async (raw: string) => ((await V.viewFile(raw, f.d)) as any).err;
  check("UNC の断りの返事は「ネットワーク上」", (await msg("\\\\h\\s\\x.md")) === NET && (await msg("//h/s/x.md")) === NET, await msg("//h/s/x.md"));
  check("デバイスのパスの断りの返事は今までの断り", (await msg("\\\\?\\C:\\ws\\a.txt")) === BAD && (await msg("\\\\.\\pipe\\x")) === BAD && (await msg("C:foo")) === BAD);
  check("解いた結果が UNC（ROOT が UNC）の返事は「ネットワーク上」", (V.locate("x.md", "\\\\h\\s\\ws") as any).err === NET);
}

// ---------------- Windows 以外の仮想の場所（/proc・/sys・/dev） ----------------
{
  for (const p of ["/proc/self/environ", "/sys/kernel/x", "/dev/zero", "/DEV/zero", "/proc"]) check(`仮想の場所：${p}`, V.isSystemPath(p) === true);
  for (const p of ["/home/u/proc/x", "/home/u/dev/x", "/devices/x", "/process/x", "/sysinfo", "C:\\dev\\x", "C:/proc/x", "/home/u/a.txt"]) check(`仮想の場所でない：${p}`, V.isSystemPath(p) === false);
  if (process.platform !== "win32") {
    const f = fake({});
    const r: any = await V.viewFile("/proc/self/environ", f.d);
    check("（Windows 以外）/proc は fs に触る前に断る", r.why === "bad-path" && untouched(f.calls), r);
  }
  const f2 = fake({ "C:\\ws\\a.txt": "ア" }, { realpathOverride: () => "/proc/self/environ" });
  const r2: any = await V.viewFile("a.txt", f2.d);
  check("実体が /proc なら断る", r2.why === "bad-path" && f2.calls.readFile === 0, { r2, calls: f2.calls });
}

// ---------------- realpath ----------------
{
  const f = fake({ "C:\\ws\\a.txt": "ア" }, { realpathOverride: () => new Error("EACCES") });
  const r: any = await V.viewFile("a.txt", f.d);
  check("realpath が失敗したら読まない（見つからない）", r.why === "not-found" && f.calls.stat === 0 && f.calls.readFile === 0, { r, calls: f.calls });
  const f2 = fake({ "C:\\ws\\a.txt": "ア" }, { realpathOverride: () => "\\\\srv\\share\\a.txt" });
  const r2: any = await V.viewFile("a.txt", f2.d);
  check("realpath の結果が UNC なら断る（割り当てたネットワークドライブ）。返事は「ネットワーク上」", r2.why === "bad-path" && r2.err === NET && f2.calls.stat === 0 && f2.calls.readFile === 0, { r2, calls: f2.calls });
  const f3 = fake({ "C:\\ws\\a.txt": "ア" }, { realpathOverride: () => "\\\\?\\C:\\ws\\a.txt" });
  const r3: any = await V.viewFile("a.txt", f3.d);
  check("realpath の結果がデバイスのパスなら断る（返事は今までの断り）", r3.why === "bad-path" && r3.err === BAD && f3.calls.readFile === 0, r3);
  const f4 = fake({ "C:\\ws\\a.txt": "ア" }, { realpathOverride: () => "\\\\srv\\share\\a.png" });
  check("画像も、realpath の結果が UNC なら断る", (await V.viewImage("a.png", f4.d)) === null && f4.calls.stat === 0, f4.calls);
  const f5 = fake({ "C:\\ws\\a.png": "x" }, { realpathOverride: () => new Error("EPERM") });
  check("画像も、realpath が失敗したら読まない", (await V.viewImage("a.png", f5.d)) === null && f5.calls.stat === 0, f5.calls);
}

// ---------------- 外の rel は、解いただけのパスでなく実体のパス ----------------
{
  const real = `${HOME}\\Documents\\Real\\N.md`;
  const f = fake({ [real]: "実体" }, { realpathOverride: () => real });
  const r: any = await V.viewFile(`${HOME}\\documents\\real\\n.MD`, f.d);
  check("外の rel は realpath が返した綴り", okText(r) && r.rel === "C:/Users/u/Documents/Real/N.md" && r.text === "実体", r);
  const r2: any = await V.viewFile(`..\\Users\\u\\Docs\\short~1.md`, f.d);
  check("外の rel は、解いただけの綴り（8.3 名・大文字小文字）でなく実体のパス", okText(r2) && r2.rel === "C:/Users/u/Documents/Real/N.md", r2);
  const g = fake({ "C:\\ws\\NOTES\\A.md": "中" },{ realpathOverride: () => "C:\\ws\\NOTES\\A.md" });
  const r3: any = await V.viewFile("notes\\a.md", g.d);
  check("中の rel は今までどおり解いたパスの相対", okText(r3) && r3.rel === "notes/a.md", r3);
}

// ---------------- 実体のパスが秘密 ----------------
{
  // ジャンクション：ワークスペースの中の link が、秘密のフォルダを指す
  const f = fake({ [`${HOME}\\.ssh\\id_ed25519`]: "SECRET", [`${HOME}\\.aws\\credentials`]: "SECRET" }, { link: { "c:\\ws\\link\\id_ed25519": `${HOME}\\.ssh\\id_ed25519`, "c:\\ws\\x\\credentials": `${HOME}\\.aws\\credentials` } });
  const r: any = await V.viewFile("link\\id_ed25519", f.d);
  check("実体のパスが秘密なら断る（ジャンクション越し）。読まない", r.why === "secret" && f.calls.readFile === 0 && !JSON.stringify(r).includes("SECRET"), r);
  const r2: any = await V.viewFile("x\\credentials", f.d);
  check("実体のパスが秘密なら断る（フォルダ名が .aws）", r2.why === "secret" && f.calls.readFile === 0, r2);
  const f2 = fake({ [`${HOME}\\.ssh\\a.png`]: "SECRET" }, { link: { "c:\\ws\\l\\a.png": `${HOME}\\.ssh\\a.png` } });
  check("画像も、実体のパスが秘密なら断る", (await V.viewImage("l\\a.png", f2.d)) === null && f2.calls.stat === 0, f2.calls);
  // 解いただけのパスが秘密（realpath の結果が無害でも断る）
  const f3 = fake({ [`${HOME}\\.ssh\\x`]: "S" });
  const r3: any = await V.viewFile(`${HOME}\\.ssh\\x`, f3.d);
  check("解いただけのパスが秘密なら、realpath の前に断る", r3.why === "secret" && f3.calls.realpath === 0 && f3.calls.readFile === 0, { r3, calls: f3.calls });
  const f4 = fake({ "C:\\ws\\safe.txt": "OK" }, { realpathOverride: () => "C:\\ws\\safe.txt" });
  const r4: any = await V.viewFile(`${HOME}\\.SSH\\ID_RSA`, f4.d);
  check("秘密のパスは、実体が無害でも断る（大文字小文字違い）", r4.why === "secret" && f4.calls.readFile === 0, r4);
  const r5: any = await V.viewFile(`${HOME}\\Documents\\x.pem.old`, f4.d);
  check("拡張子の写し（x.pem.old）を断る", r5.why === "secret", r5);
}

// ---------------- moved() の後のパスで判定する ----------------
{
  // しまった先のパス（moved の結果）が秘密なら、読み替える前のパスが無害でも断る（realpath の結果も無害にして、moved の後の判定だけを試す）
  const f = fake({ "C:\\ws\\notes\\safe.txt": "OK" }, { moved: (x) => (x.rel === "notes/ok.txt" ? { abs: "C:\\ws\\notes\\.env", rel: "notes/.env" } : x), realpathOverride: () => "C:\\ws\\notes\\safe.txt" });
  const r: any = await V.viewFile("notes\\ok.txt", f.d);
  check("moved の後のパスが秘密なら断る", f.calls.moved === 1 && r.why === "secret" && f.calls.readFile === 0, { r, calls: f.calls });
  const g = fake({ "C:\\ws\\agents\\_retired\\gone\\work\\h.md": "引き継ぎ" }, { moved: (x) => (x.rel === "agents/gone/work/h.md" ? { abs: "C:\\ws\\agents\\_retired\\gone\\work\\h.md", rel: "agents/_retired/gone/work/h.md" } : x) });
  const r2: any = await V.viewFile("agents/gone/work/h.md", g.d);
  check("moved で読み替えた先を開き、rel も読み替える", okText(r2) && r2.rel === "agents/_retired/gone/work/h.md" && r2.text === "引き継ぎ", r2);
  const h = fake({ [`${HOME}\\Documents\\agents\\gone\\h.md`]: "外" }, { moved: (x) => x });
  const r3: any = await V.viewFile(`${HOME}\\Documents\\agents\\gone\\h.md`, h.d);
  check("moved は外のパスには使わない", okText(r3) && h.calls.moved === 0, { r3, calls: h.calls });
}

// ---------------- 大きさ・NUL ----------------
{
  const big = "C:\\ws\\big.txt", edge = "C:\\ws\\edge.txt", bin = "C:\\ws\\b.bin", grown = "C:\\ws\\grown.txt";
  const f = fake({ [big]: "x", [edge]: "y", [bin]: new Uint8Array([65, 0, 66]), [grown]: new Uint8Array(V.MAX_TEXT + 1).fill(65) }, { sizes: { [big]: V.MAX_TEXT + 1, [edge]: V.MAX_TEXT, [grown]: 10 } });
  const r: any = await V.viewFile("big.txt", f.d);
  check("2MB を超えたら断る（読まない）", r.why === "too-big" && f.calls.readFile === 0, { r, calls: f.calls });
  check("ちょうど 2MB は読む", okText(await V.viewFile("edge.txt", f.d)));
  const r2: any = await V.viewFile("b.bin", f.d);
  check("NUL を含むと断る", r2.why === "binary", r2);
  const r3: any = await V.viewFile("grown.txt", f.d);
  check("読んだ中身が 2MB を超えていたら断る（stat の後で伸びたもの）", r3.why === "too-big", r3.why);
  const im = fake({ "C:\\ws\\a.png": "x", "C:\\ws\\huge.png": "x" }, { sizes: { "C:\\ws\\huge.png": V.MAX_IMAGE + 1 } });
  check("画像は 10MB まで", (await V.viewImage("huge.png", im.d)) === null && (await V.viewImage("a.png", im.d)) !== null);
}

// ---------------- 画像 ----------------
{
  const f = fake({ "C:\\ws\\a.PNG": "x", [`${HOME}\\Pictures\\p.jpg`]: "xx", "C:\\ws\\notes.md": "t" });
  const a: any = await V.viewImage("a.png", f.d);
  check("中の画像：種類・版・中", a && a.type === "image/png" && a.etag === `"1234-1"` && a.inside === true && a.abs === "C:\\ws\\a.PNG", a);
  const b: any = await V.viewImage(`${HOME}\\Pictures\\p.jpg`, f.d);
  check("外の画像：jpeg・外", b && b.type === "image/jpeg" && b.inside === false, b);
  check("画像でない拡張子は null（fs に触らない）", (await V.viewImage("notes.md", fake({}).d)) === null);
  const g = fake({ "C:\\ws\\x.png": "x" });
  check("ADS の画像（x.png::$DATA）は拡張子で弾く・読まない", (await V.viewImage("x.png::$DATA", g.d)) === null && untouched(g.calls), g.calls);
  // 中か外かは実体のパスで決める（ジャンクションで外を指す中のパスは外）
  const out = `${HOME}\\Pictures\\o.png`;
  const j = fake({ [out]: "x", "C:\\ws\\i.png": "x" }, { link: { "c:\\ws\\l\\o.png": out } });
  const viaLink: any = await V.viewImage("l\\o.png", j.d);
  check("ジャンクションで外を指す中のパスは、外の画像として扱う", viaLink && viaLink.inside === false && viaLink.abs === out, viaLink);
  const plain: any = await V.viewImage("i.png", j.d);
  check("ふつうの中の画像は中", plain && plain.inside === true, plain);
  const k = fake({ "D:\\real-ws": "", "D:\\real-ws\\a.png": "x" }, { link: { "c:\\ws": "D:\\real-ws", "c:\\ws\\a.png": "D:\\real-ws\\a.png" } });
  const rootLink: any = await V.viewImage("a.png", k.d);
  check("ワークスペース自体がジャンクションでも、その中の画像は中（実体の根と比べる）", rootLink && rootLink.inside === true, rootLink);
  const k2 = fake({ "D:\\real-ws": "", "D:\\real-ws\\a.png": "x", "D:\\other\\b.png": "x" }, { link: { "c:\\ws": "D:\\real-ws", "c:\\ws\\a.png": "D:\\real-ws\\a.png", "c:\\ws\\b.png": "D:\\other\\b.png" } });
  const rootLinkOut: any = await V.viewImage("b.png", k2.d);
  check("ワークスペース自体がジャンクションのとき、その外を指すものは外", rootLinkOut && rootLinkOut.inside === false, rootLinkOut);
  // ヘッダー
  const base = { "X-Base": "1" };
  const hIn = V.imageHeaders({ abs: "C:\\ws\\a b.PNG", type: "image/png", etag: '"1-2"', inside: true }, base);
  const hOut = V.imageHeaders({ abs: `${HOME}\\Pictures\\p.jpg`, type: "image/png", etag: '"1-2"', inside: false }, base);
  check("中の画像のヘッダー：private, no-cache・ETag・共通のヘッダー", hIn["Cache-Control"] === "private, no-cache" && hIn.ETag === '"1-2"' && hIn["Content-Type"] === "image/png" && hIn["X-Base"] === "1", hIn);
  check("外の画像のヘッダー：no-store（ETag・共通のヘッダーは同じ）", hOut["Cache-Control"] === "no-store" && hOut.ETag === '"1-2"' && hOut["X-Base"] === "1", hOut);
  check("画像のヘッダーは実体の絶対パス（X-Abs）も返す（画面は img で読むので、ヘッダーでしか渡せない）", hIn["X-Abs"] === encodeURIComponent("C:\\ws\\a b.PNG") && hOut["X-Abs"] === encodeURIComponent(`${HOME}\\Pictures\\p.jpg`), [hIn, hOut]);
}

// ---------------- 秘密の一覧 ----------------
{
  const U = "C:\\Users\\u";
  const secret = [
    `${U}\\.ssh\\x`, `${U}\\.SSH\\ID_RSA`, `C:\\Users\\other\\.ssh\\x`, `${U}\\.gnupg\\x`, `${U}\\AppData\\Roaming\\gnupg\\x`, `${U}\\.aws\\credentials`, `${U}\\.azure\\x`, `${U}\\.azd\\x`, `${U}\\.kube\\config`, `${U}\\.docker\\config.json`,
    `${U}\\.fx\\x`, `${U}\\.terraform.d\\credentials.tfrc.json`, `${U}\\AppData\\Roaming\\gcloud\\x`, `${U}\\AppData\\Roaming\\GitHub CLI\\hosts.yml`, `${U}\\AppData\\Local\\DevTunnels\\x`,
    `${U}\\AppData\\Roaming\\Microsoft\\Credentials\\abc`, `${U}\\AppData\\Roaming\\Microsoft\\Protect\\x`, `${U}\\AppData\\Local\\Microsoft\\Credentials\\x`, `${U}\\AppData\\Local\\Microsoft\\Vault\\x`, `${U}\\AppData\\Roaming\\Microsoft\\UserSecrets\\x`,
    `${U}\\AppData\\Local\\Microsoft\\TokenBroker\\x`, `${U}\\AppData\\Local\\.IdentityService\\x`, `${U}\\AppData\\Local\\Microsoft\\IdentityCache\\x`, `${U}\\AppData\\Local\\Microsoft\\OneAuth\\x`,
    `${U}\\AppData\\Local\\Microsoft\\Edge\\User Data\\Default\\Cookies`, `${U}\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Login Data`, `${U}\\AppData\\Roaming\\Mozilla\\Firefox\\Profiles\\x.default\\logins.json`,
    `${U}\\AppData\\Roaming\\DBeaverData\\x`, `${U}\\AppData\\Roaming\\StorageExplorer\\x`, `${U}\\AppData\\Roaming\\MySQL\\x`, `${U}\\AppData\\Roaming\\Microsoft\\Windows\\PowerShell\\PSReadLine\\x.txt`,
    `${U}\\AppData\\Local\\chat-archive\\token`, `${U}\\AppData\\Local\\hisho\\chat-archive\\token`, `${U}\\AppData\\Local\\hisho\\chat-archive\\images\\a.png`, `C:\\x\\profile\\Default\\Network\\Cookies`, `C:\\x\\profile\\Local State`, `C:\\x\\profile\\Default\\Login Data For Account`, `C:\\x\\profile\\Default\\Web Data`,
    `${U}\\.claude\\ide\\1.lock`, `${U}\\.claude\\session-env\\x`, `${U}\\.claude\\shell-snapshots\\x`, `${U}\\.claude\\file-history\\x`, `C:\\ws\\data\\push.json`, `${U}\\.claude\\history.jsonl`,
    `${U}\\AppData\\Local\\Packages\\Microsoft.AAD.BrokerPlugin_cw5n1h2txyewy\\x`, `${U}\\AppData\\Local\\Packages\\MSTeams_8wekyb3d8bbwe\\x`,
    `${U}\\.credentials.json`, `${U}\\.claude.json`, `${U}\\.claude.json.tmp.1.a`, `${U}\\.git-credentials`, `${U}\\.netrc`, `${U}\\_netrc`, `${U}\\.npmrc`, `${U}\\.yarnrc.yml`, `${U}\\.pypirc`, `${U}\\.pgpass`, `${U}\\.envrc`,
    `C:\\ws\\.env`, `C:\\ws\\.env.local`, `C:\\ws\\.ENV.Production`, `C:\\ws\\a.env`, `C:\\ws\\prod.env`, `${U}\\id_rsa`, `${U}\\id_rsa.pub`, `${U}\\id_dsa`, `${U}\\id_ecdsa`, `${U}\\id_ed25519`,
    `C:\\ws\\x.pem`, `C:\\ws\\x.pem.old`, `C:\\ws\\x.old.pem`, `C:\\ws\\k.KEY`, `C:\\ws\\a.pfx`, `C:\\ws\\a.p12`, `C:\\ws\\a.p8`, `C:\\ws\\a.ppk`, `C:\\ws\\a.jks`, `C:\\ws\\a.keystore`, `C:\\ws\\a.kdbx`, `C:\\ws\\a.ovpn`, `C:\\ws\\prod.tfvars`, `C:\\ws\\.pem`,
    `C:\\ws\\local.settings.json`, `C:\\ws\\client_secret_123.apps.json`, `C:\\ws\\mcp.json`, `C:\\ws\\.mcp.json`, `C:\\ws\\terraform.tfstate`, `C:\\ws\\terraform.tfstate.backup`,
    `${U}\\.python_history`, `${U}\\AppData\\Roaming\\x\\ConsoleHost_history.txt`, `C:\\ws\\token.cache`, `C:\\ws\\msal.token.cache2`,
    `C:\\ws\\x.pem.`, `C:\\ws\\x.pem `, `${U}\\.ssh.\\x`, "C:/Users/u/.ssh/x", `${U}\\.ssh`,
    `${U}\\.codex\\auth.json`, `${U}\\.codex\\history.jsonl`, `${U}\\.codex\\sessions\\2026\\01\\rollout-x.jsonl`, `${U}\\.gemini\\oauth_creds.json`, `${U}\\.gemini`, `${U}\\.gemini\\antigravity-cli\\settings.json`, `${U}\\AppData\\Local\\github-copilot\\hosts.json`, `${U}\\AppData\\Roaming\\FileZilla\\recentservers.xml`,
    `${U}\\.cargo\\credentials`, `${U}\\.cargo\\credentials.toml`, `${U}\\AppData\\Roaming\\NuGet\\NuGet.Config`, `${U}\\.m2\\settings.xml`, `${U}\\.vault-token`, `${U}\\.config\\git\\credentials`, `${U}\\.config\\rclone\\rclone.conf`, `${U}\\rclone.conf`,
    `C:\\ws\\.env.example.local`, `C:\\ws\\.env.examples`, `C:\\ws\\.ENV.production`, `C:\\ws\\k.pem.bak`, `C:\\ws\\k.key.old`, `C:\\ws\\k.pfx.orig`, `C:\\ws\\k.p12.backup`, `C:\\ws\\k.kdbx.tmp`, `C:\\ws\\k.ppk.copy`, `C:\\ws\\k.KEY.Old`, `C:\\ws\\.pem.old`,
    `${U}\\.python_history`, `${U}\\.node_repl_history`, `${U}\\AppData\\Roaming\\Microsoft\\Windows\\PowerShell\\PSReadLine\\ConsoleHost_history.txt`, `${U}\\x\\CONSOLEHOST_HISTORY.TXT`, `${U}\\.docker\\config.json`, `${U}\\AppData\\Roaming\\Microsoft\\Windows\\PowerShell\\PSReadLine\\x`,
  ];
  for (const p of secret) check(`秘密：${p}`, V.isSecretPath(p) === true);
  const fine = [
    `${U}\\my.ssh.notes`, `${U}\\Documents\\.envelope.md`, `${U}\\Documents\\ssh\\x.md`, `${U}\\.sshx\\y`, `${U}\\Documents\\keys.md`, `${U}\\Documents\\key.md`, `C:\\ws\\history.jsonl`, `${U}\\.claude\\history.json`,
    `C:\\ws\\secretary\\agent.md`, `C:\\ws\\agents\\a\\work\\notes.md`, `C:\\ws\\data\\work.json`, `C:\\ws\\data\\push.js`, `${U}\\Documents\\user data notes.md`, `${U}\\Documents\\Users\\x.md`,
    `${U}\\AppData\\Local\\Packages\\Other.App_1\\x`, `${U}\\AppData\\Local\\Packages\\x`, `C:\\ws\\envfile.txt`, `C:\\ws\\environment.md`, `C:\\ws\\idea.md`, `C:\\ws\\x.md2`,
    `${U}\\Documents\\credentials.md`, `${U}\\Documents\\mcp-notes.md`, `${U}\\.claude\\settings.json`, `${U}\\.claude\\projects\\x.jsonl`, `${U}\\.config\\x`, `C:\\ws\\.envelope`, `C:\\ws\\a.pemx`, `C:\\ws\\tokens.md`, `C:\\ws\\a.txt`,
    `C:\\ws\\.env.example`, `C:\\ws\\.env.sample`, `C:\\ws\\.env.template`, `C:\\ws\\app\\.ENV.Example`, `C:\\ws\\notes_history.md`, `C:\\ws\\my_history.txt`, `C:\\ws\\chat_history.json`, `${U}\\.docker\\contexts\\x.json`, `${U}\\.docker`, `${U}\\Documents\\PSReadLine\\x.md`, `${U}\\Documents\\PowerShell\\PSReadLine\\x.md`,
    `C:\\ws\\pem`, `C:\\ws\\key`, `C:\\ws\\a.b.bak`, `C:\\ws\\notes.key.md`,`C:\\ws\\notes.pem.md`, `C:\\ws\\key.old`, `C:\\ws\\x.old.md`, `C:\\ws\\x.pem.bak.old`, `C:\\ws\\x.tmp`, `C:\\ws\\pem.bak`, `${U}\\.codex\\config.toml`, `${U}\\.cargo\\config.toml`, `${U}\\.config\\git\\config`, `${U}\\AppData\\Roaming\\NuGet\\other.config`, `${U}\\.m2\\repository\\x.xml`, `${U}\\Documents\\vault-token.md`, `${U}\\Documents\\rclone.md`,
    // hisho がエージェントの家に置く会話の写しは、Claude Code のもの（.claude\\projects）と同じく画面で開ける
    `C:\\ws\\secretary\\codex\\0192.jsonl`, `C:\\ws\\agents\\a\\antigravity\\0192.jsonl`,
  ];
  for (const p of fine) check(`秘密でない：${p}`, V.isSecretPath(p) === false);
}

// ---------------- 画面のパス（public/js/path.js） ----------------
{
  const j = (b: string, p: string, want: string) => { const r = P.joinPath(b, p); check(`joinPath(${JSON.stringify(b)}, ${JSON.stringify(p)}) = ${want}`, r === want, r); };
  j("C:/a/", "../../x.md", "C:/x.md");
  j("C:/a/b/", "c.md", "C:/a/b/c.md");
  j("C:/a/b/", "../c.md", "C:/a/c.md");
  j("C:/a/", "../../../../x.md", "C:/x.md");
  j("C:/", "../x.md", "C:/x.md");
  j("C:/a", ".", "C:/a");
  j("C:/a/", "..", "C:/");
  j("c:\\a\\", "..\\..\\x.md", "c:/x.md");
  j("C:/a/", "/agents/x.md", "agents/x.md");
  j("agents/a/", "../b/x.md", "agents/b/x.md");
  j("agents/a/", "./x.md", "agents/a/x.md");
  j("agents/a/", "../../../x.md", "../x.md");
  j("", "../x.md", "../x.md");
  j("", "a/b.md", "a/b.md");
  j("agents/a/", "/secretary/x.md", "secretary/x.md");
  j("agents/a/", "../../../../x.md", "../../x.md");
  // Windows 以外の外の rel（/ で始まる起点）は、その / を根として残す
  j("/home/u/a/", "../x.md", "/home/u/x.md");
  j("/home/u/a/", "b/c.md", "/home/u/a/b/c.md");
  j("/home/u/", "../../../../x.md", "/x.md");
  j("/home", "..", "/");
  j("/", "x.md", "/x.md");
  j("/home/u/a/", "/agents/x.md", "agents/x.md");
  j("/home/u/a/", "./x.md", "/home/u/a/x.md");
  // 「\」は先に「/」にそろえてから解く
  j("agents\\a\\", "..\\b\\x.md", "agents/b/x.md");
  j("agents/a/", "\\x.md", "x.md");
  j("/home\\u\\", "..\\x.md", "/home/x.md");
  check("copyForm：C:/… は \\ 区切りに戻す", P.copyForm("C:/Users/u/a.md") === "C:\\Users\\u\\a.md", P.copyForm("C:/Users/u/a.md"));
  check("copyForm：中のパスはそのまま", P.copyForm("agents/a/x.md") === "agents/a/x.md");
}

// ---------------- 実物の fs（Windows のときだけ） ----------------
// 一時フォルダに「.ssh」という名のフォルダとダミーのファイルを作り、本物のジャンクション（mklink /J）越しのパスを、web/viewdeps.ts の viewDeps の式（本物の realpath・stat・readFile）で viewFile に通す。
// 偽物の realpath では見えない「本当に実体へ解けるか」を確かめる（web/viewdeps.ts の viewDeps の realpath を何もしない関数にすると、ここが落ちる）
if (process.platform !== "win32") {
  console.log("skip 実物の fs の節（Windows のときだけ）");
} else {
  const tmp = realpathSync(mkdtempSync(join(tmpdir(), "fv-real-")));
  const outer = realpathSync(mkdtempSync(join(tmpdir(), "fv-outer-")));
  const junctions: string[] = [];
  const mklinkJ = (link: string, target: string) => (execFileSync("cmd.exe", ["/d", "/c", "mklink", "/J", link, target], { stdio: "pipe" }), junctions.push(link));
  try {
    mkdirSync(join(tmp, ".ssh"));
    writeFileSync(join(tmp, ".ssh", "note.txt"), "DUMMY-SECRET");
    writeFileSync(join(tmp, ".ssh", "k.png"), "DUMMY-SECRET");
    mkdirSync(join(tmp, "ok"));
    writeFileSync(join(tmp, "ok", "a.txt"), "公開");
    mkdirSync(join(tmp, "pic"));
    writeFileSync(join(tmp, "pic", "p.png"), "png");
    writeFileSync(join(outer, "o.png"), "png");
    mklinkJ(join(tmp, "link"), join(tmp, ".ssh"));
    mklinkJ(join(tmp, "outlink"), outer);

    const webSrc = readFileSync(join(sys, "lib", "web", "http.ts"), "utf8");
    const depsSrc = readFileSync(join(sys, "lib", "web", "viewdeps.ts"), "utf8");
    const m = depsSrc.match(/^export const viewDeps: Deps = (\{.*\});$/m);
    check("web/viewdeps.ts に viewDeps の式が 1 行である", !!m);
    check("web/http.ts は画像のヘッダーを imageHeaders で決める（外の画像は no-store。web/http.ts は立てられないので、書き方で確かめる）", webSrc.includes("imageHeaders(img, SECURITY_HEADERS)") && !webSrc.includes("private, no-cache"));
    if (m) {
      const real = new Function("ROOT", "realpath", "stat", "readFile", "moved", `return ${m[1]};`)(tmp, fsRealpath, fsStat, fsReadFile, (f: V.Located) => f) as V.Deps;
      const leaked = (r: any) => JSON.stringify(r).includes("DUMMY-SECRET");
      const ok: any = await V.viewFile("ok\\a.txt", real);
      check("実物：ふつうのファイルは読める", okText(ok) && ok.text === "公開" && ok.rel === "ok/a.txt", ok);
      const direct: any = await V.viewFile(".ssh\\note.txt", real);
      check("実物：.ssh の中は断る", direct.why === "secret" && !leaked(direct), direct);
      const trailing: any = await V.viewFile(".ssh.\\note.txt", real);
      check("実物：.ssh. （末尾の点）でも断る", trailing.why === "secret" && !leaked(trailing), trailing);
      const via: any = await V.viewFile("link\\note.txt", real);
      check("実物：ジャンクション越し（link → .ssh）でも断る。中身は出ない", via.why === "secret" && !leaked(via), via);
      const viaAbs: any = await V.viewFile(join(tmp, "link", "note.txt"), real);
      check("実物：ジャンクション越し（絶対パス）でも断る", viaAbs.why === "secret" && !leaked(viaAbs), viaAbs);
      const viaImg = await V.viewImage("link\\k.png", real);
      check("実物：ジャンクション越しの画像（実体は .ssh の中）も開けない", viaImg === null);
      // 8.3 名（取れる環境だけ）
      let short = "";
      try {
        short = execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", "(New-Object -ComObject Scripting.FileSystemObject).GetFolder($env:FV_P).ShortPath"], { encoding: "utf8", env: { ...process.env, FV_P: join(tmp, ".ssh") } }).trim();
      } catch {}
      if (short && !/\.ssh$/i.test(short)) {
        const s83: any = await V.viewFile(join(short, "note.txt"), real);
        check(`実物：8.3 名（${short}）でも断る`, s83.why === "secret" && !leaked(s83), s83);
      } else console.log("skip 8.3 名（この環境では取れない）");
      // 画像：中か外かは実体で決める
      const pIn: any = await V.viewImage("pic\\p.png", real);
      check("実物：中の画像は中（private, no-cache）", pIn?.inside === true && V.imageHeaders(pIn, {})["Cache-Control"] === "private, no-cache", pIn);
      const pOut: any = await V.viewImage("outlink\\o.png", real);
      check("実物：ジャンクションで外を指す中のパスの画像は外（no-store）。実体は外のフォルダ", pOut?.inside === false && V.imageHeaders(pOut, {})["Cache-Control"] === "no-store" && pOut.abs.toLowerCase() === join(outer, "o.png").toLowerCase(), pOut);
      const tx: any = await V.viewFile("outlink\\o.png", real);
      check("実物：外を指すジャンクション越しの文字のファイルも読める（中のパスなので rel は中のまま）", okText(tx) && tx.rel === "outlink/o.png", tx);
      const ext: any = await V.viewFile(join(outer, "..", outer.split("\\").at(-1)!, "o.png"), real);
      check("実物：外の絶対パス（..を含む綴り）は、rel が実体のパス", okText(ext) && ext.rel === join(outer, "o.png").replace(/\\/g, "/"), ext);
    }
  } finally {
    for (const j of junctions) try { rmdirSync(j); } catch {} // ジャンクションは中を辿らず外す
    rmSync(tmp, { recursive: true, force: true });
    rmSync(outer, { recursive: true, force: true });
  }
}

console.log(bad ? `NG ${bad} 件 / ${n}` : `全部 ok（${n} 件）`);
// 全部の試験を 1 回で流す（bun test test/）とき、ここで終わらせない。落ちたものがあれば例外で知らせる
if (bad) throw new Error(`fileview：NG ${bad} 件`);

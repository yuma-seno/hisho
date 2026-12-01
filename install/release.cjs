// 版の比べ方と、リポジトリ・Release の資産の URL（node の標準だけ。setup.ts・hisho update・エンジンの確かめが同じものを使う）。
// 版の正本は package.json の version（数字.数字.数字）。版のフォルダの名前は、同じ版で中身が違うとき <版>-<16 進 8 字> になる。
const nodeFs = require("node:fs");
const nodePath = require("node:path");
const { isBadVersion } = require("./stage.cjs");

const PLAIN = /^(\d+)\.(\d+)\.(\d+)$/;
const NAMED = /^(\d+)\.(\d+)\.(\d+)(?:-[0-9a-f]{8})?$/; // 版の名前：<版> か <版>-<hash 8 文字>

// dir の package.json の版。数字.数字.数字 でなければ投げる（版はフォルダ名になるため）
function engineVersion(dir, fs = nodeFs) {
  const file = nodePath.join(dir, "package.json");
  let v;
  try {
    v = JSON.parse(fs.readFileSync(file, "utf8"))?.version;
  } catch (e) {
    throw new Error(`package.json を読めない（${file}）：${e.message}`);
  }
  if (typeof v !== "string" || !PLAIN.test(v)) throw new Error(`package.json の version が 数字.数字.数字 でない（${file}：${JSON.stringify(v)}）`);
  return v;
}

// 数字ごとに比べる（0.1.9 < 0.1.10）。ハッシュは比べない（0.1.17 と 0.1.17-xxxxxxxx は等しい）。形が違えば投げる。a が小さければ -1・同じなら 0・大きければ 1
function compareVersion(a, b) {
  const parts = (v) => {
    const m = typeof v === "string" ? NAMED.exec(v) : null;
    if (!m) throw new Error(`版の形が違う：${JSON.stringify(v)}`);
    return m.slice(1, 4).map(BigInt);
  };
  const x = parts(a);
  const y = parts(b);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  return 0;
}

// version が今の版より新しく、悪い版（引き継ぎに失敗して控えた名前。ハッシュ付きでも当たる）でもないか
function isNewer(version, current, bad = []) {
  return compareVersion(version, current) > 0 && !isBadVersion(version, bad);
}

// dir の package.json の repository から「持ち主/名前」を返す（GitHub のものだけ。それ以外は投げる）
function repository(dir, fs = nodeFs) {
  const file = nodePath.join(dir, "package.json");
  let r;
  try {
    r = JSON.parse(fs.readFileSync(file, "utf8"))?.repository;
  } catch (e) {
    throw new Error(`package.json を読めない（${file}）：${e.message}`);
  }
  const url = typeof r === "string" ? r : r?.url;
  const m = typeof url === "string" ? /^(?:(?:git\+)?https:\/\/github\.com\/|git@github\.com:|github:)?([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/.exec(url) : null;
  if (!m) throw new Error(`package.json の repository が GitHub のものでない（${file}：${JSON.stringify(url)}）`);
  return `${m[1]}/${m[2]}`;
}

// Release の資産の URL。版が無ければ最新（releases/latest/download）、あればその版（releases/download/v<版>）
function assetUrl(repo, asset, version) {
  if (version !== undefined && !PLAIN.test(version)) throw new Error(`版の形が違う：${JSON.stringify(version)}`);
  return `https://github.com/${repo}/releases/${version === undefined ? "latest/download" : `download/v${version}`}/${asset}`;
}

// 公開された Release のうち、今の版より新しく悪い版でないものを、新しい順に返す：[{ version, body }]（body が無ければ ""）。
// 下書き・プレリリース・v数字.数字.数字 でないタグは除く。Release が 1 つも無い・リポジトリが無い（404）は []。
// 回数の制限の 403・429・そのほかの応答・繋がらない・応答の形が違うときは投げる（呼ぶ側が「失敗」として扱う）。fetch は差し替えられる（試験は GitHub に繋がない）。
const RELEASE_TAG = /^v(\d+\.\d+\.\d+)$/;
async function newerReleases(current, bad, { repo, fetch = globalThis.fetch, timeoutMs = 20_000 } = {}) {
  let res;
  try {
    res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100`, {
      headers: { accept: "application/vnd.github+json", "user-agent": "hisho" },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    throw new Error(`繋がらない：${e?.message ?? e}`);
  }
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`GitHub が ${res.status} を返した`);
  let list;
  try {
    list = await res.json();
  } catch (e) {
    throw new Error(`GitHub の応答を読めない：${e?.message ?? e}`);
  }
  if (!Array.isArray(list)) throw new Error("GitHub の応答の形が違う（配列でない）");
  const out = [];
  for (const r of list) {
    const m = r && !r.draft && !r.prerelease && typeof r.tag_name === "string" ? RELEASE_TAG.exec(r.tag_name) : null;
    if (m && isNewer(m[1], current, bad)) out.push({ version: m[1], body: typeof r.body === "string" ? r.body : "" });
  }
  return out.sort((a, b) => compareVersion(b.version, a.version));
}

module.exports = { engineVersion, compareVersion, isNewer, repository, assetUrl, newerReleases };

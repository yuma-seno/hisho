#!/usr/bin/env bun
// サインインが済んでいるか（トークンが取れるか）を確かめる。専用プロファイルの Edge を開くのは、サインインが要る取り込み口（Adapter.login）。
//   hisho archive login                 画面つきで開く（ユーザーにサインインしてもらうとき）。全部の読む先で取れたら閉じる
//   hisho archive login --headless      画面なしで確かめるだけ（サインインが残っているか）
//   --source <読む先のキー>   1 つだけ。 --wait <秒>  1 つの読む先あたり待つ長さ（既定：画面つき 600・画面なし 60）
//   --explore                    取れたあと、取り込み口が対応していれば、応答の形（項目名と型だけ。中身は出さない）を出す
// 画面の中身（どこを開き、何を取るか）は取り込み口ごとにある。出すのは、取れたか・期限・止めた書き込みの種類だけ。トークンの値と本文は出さない。
// 終了コード：0 全部取れた／1 取れないものがある
import { basename } from "node:path";
import { loadAdapters } from "../adapters/registry.ts";
import { loadSettings } from "../lib/paths.ts";

const argv = Bun.argv.slice(2);
const flag = (n: string) => argv.includes(n);
const opt = (n: string) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
const headless = flag("--headless");
const only = opt("--source");
const waitSec = Number(opt("--wait") ?? (headless ? 60 : 600));
const settings = loadSettings();
const { adapters: ADAPTERS, errors: LOAD_ERRORS } = await loadAdapters();

let ok = true;
let ran = 0;
// 読み込めなかった部品は、握りつぶさず、部品名と理由を出す。設定の読む先がその部品を指していれば、サインインを確かめられないので失敗にする
for (const e of LOAD_ERRORS) console.log(`部品を読み込めなかった：${basename(e.dir)}（${e.error}）`);
const loaded = new Set(ADAPTERS.map((a) => a.name));
for (const [k, c] of Object.entries(settings.sources)) {
  if ((only && k !== only) || loaded.has(c.adapter)) continue;
  console.log(`読む先 ${k} の部品（${c.adapter}）が読み込めていないので、サインインを確かめられない`);
  ok = false;
}
for (const a of ADAPTERS) {
  if (!a.login) continue;
  const keys = Object.entries(settings.sources).filter(([k, c]) => c.adapter === a.name && (!only || k === only)).map(([k]) => k);
  if (!keys.length) continue;
  ran++;
  const r = await a.login({ keys, settings, headless, waitSec, explore: flag("--explore") });
  for (const l of r.lines) console.log(l);
  if (!r.ok) ok = false;
}
if (!ran) console.log("サインインが要る読む先がない（設定の sources に、サインインを確かめる取り込み口の読む先がない）。GitHub は gh auth login で入る");
process.exit(ok ? 0 : 1);

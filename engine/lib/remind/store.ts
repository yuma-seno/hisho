// リマインドの表（reminders.json）の読み書き：中身の検査・一時ファイル → 置き換え。書くのはサーバーだけ（ロックは無い）。
// 表は %LOCALAPPDATA%\hisho\clock\reminders.json（CLOCK_HOME があればそこ）。利用者が手で直してもよい。決まりのある欄は厳しく読む：
//   一番上の欄は next・items（と、任意の version）。各項目は id（r＋0 で始まらない数字。重ならない）・at（日本時間の「YYYY-MM-DD HH:MM」）・text（空でない文）・createdAt（ISO）と、
//   任意の to（宛先のエージェント名。無ければ secretary）・firedAt（ISO。くり返しには付かない）・every（規則。決まった書き方と同じ文字）・lastFiredAt（ISO。くり返しだけ）・
//   skipQuiet（true だけ。あるときは「新着も期限もない回は届けない」＝変化がなければ飛ばす。無ければ書かない）。
//   next は ID の最大より大きい整数。これらが 1 つでも外れていたら、表全体を読めないものとして扱う（何も鳴らさず、何も書かない）。先頭の BOM は外して読む。ファイルが無いのは空。
//   形の番号 version：無い＝1（今のコードが読み書きできる最大）。これより新しい番号（整数でないものも）は、新しい版が書いたものなので、何も鳴らさず・何も書かず・書き換えない（一覧は読める）。
//   今は表に version を書き足さない（0.1.11 以前は知らない欄が 1 つで表全体を断るため）。上に無い知らない欄（一番上・各項目）は、断らずに読み、書き直しても残す
// くり返しは at が次の回。鳴ったら ID はそのままで lastFiredAt を控える（firedAt は付けない）。鳴ってから 7 日たった 1 回きりのものは、書くときに掃除する。ID は使い回さない
import { mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { clockHome } from "../os/app-home.ts";
import { classify } from "../core/form.ts";
import { parseAt, parseRule, ruleText } from "./rule.ts";

export const SECRETARY = "secretary";
export const AGENT_NAME = /^[a-z][a-z0-9-]*$/; // エージェント名（app/paths.ts の NAME_RE と同じ）
export type Reminder = { id: string; at: string; text: string; createdAt: string; to?: string; firedAt?: string; every?: string; lastFiredAt?: string; skipQuiet?: boolean };
export const REMIND_VERSION = 1; // reminders.json の形の番号（今のコードが読み書きできる最大。無い＝1）
// version と extra（一番上の知らない欄）は、ファイルにあったときだけ持つ（書き直しても、そのまま残す）。各項目の知らない欄も、項目の中に残す
export type Reminders = { next: number; items: Reminder[]; version?: number; extra?: Record<string, unknown> };
export const destOf = (r: Pick<Reminder, "to">) => r.to ?? SECRETARY;

export const remindFile = () => join(clockHome(), "reminders.json");
export const SAVE_RETRY_MS = 2000; // 置き換えが失敗したときのやり直し（合わせて）
export const KEEP_MS = 7 * 24 * 3_600_000; // 鳴ったものを残す日数

export const sleepSync = (ms: number) => void Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
// 読み直し・置き換えの短い待ちに使う時計（試験では差し替えて、本当には待たない）
export type Clock = { now: () => number; sleepSync: (ms: number) => void };
export const realClock: Clock = { now: () => Date.now(), sleepSync };
export const why = (e: any): string => String(e?.message ?? e);

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const isIso = (v: unknown): v is string => typeof v === "string" && ISO.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString() === v; // 往復して同じ文字になるものだけ
const TOP_KEYS = ["next", "items", "version"];
const ITEM_KEYS = ["id", "at", "text", "createdAt", "to", "firedAt", "every", "lastFiredAt", "skipQuiet"];
// 中身を確かめる。外れたものは全件（ID・欄・値）を理由にして返す（1 件でもあれば、全体を読めないものとして扱う）
function validate(o: unknown): { data: Reminders } | { errors: string[] } {
  if (o === null || typeof o !== "object" || Array.isArray(o)) return { errors: ["中身が { … } の形ではない"] };
  const top = o as Record<string, unknown>;
  const errors: string[] = [];
  const show = (v: unknown) => JSON.stringify(v) ?? String(v);
  const extra = Object.fromEntries(Object.entries(top).filter(([k]) => !TOP_KEYS.includes(k))); // fromEntries で作る（"__proto__" の欄も、ふつうの欄として残る）
  if (top.version !== undefined && (top.version === null || classify(top.version, REMIND_VERSION) !== "ok")) errors.push(`version：1 以上の整数ではない（${show(top.version)}）`);
  const items: Reminder[] = [];
  if (!Array.isArray(top.items)) errors.push(`items：配列ではない（${show(top.items)}）`);
  else {
    const seen = new Set<string>();
    top.items.forEach((r: any, i: number) => {
      const name = typeof r?.id === "string" ? r.id : `items[${i}]`;
      const bad = (field: string, msg: string) => errors.push(`${name}.${field}：${msg}`);
      if (r === null || typeof r !== "object" || Array.isArray(r)) return errors.push(`${name}：項目が { … } の形ではない`);
      if (typeof r.id !== "string" || !/^r[1-9]\d*$/.test(r.id)) bad("id", `r と 0 で始まらない数字ではない（${show(r.id)}）`);
      else if (seen.has(r.id)) bad("id", "ほかの項目と重なっている");
      else seen.add(r.id);
      if (parseAt(r.at) === null) bad("at", `日本時間の「YYYY-MM-DD HH:MM」ではない（${show(r.at)}）`);
      if (typeof r.text !== "string" || !r.text.trim()) bad("text", `空でない文ではない（${show(r.text)}）`);
      if (r.to !== undefined && !(typeof r.to === "string" && AGENT_NAME.test(r.to))) bad("to", `エージェント名（小文字・数字・-）ではない（${show(r.to)}）`);
      if (!isIso(r.createdAt)) bad("createdAt", `ISO の日時（2026-11-17T00:00:00.000Z の形）ではない（${show(r.createdAt)}）`);
      if (r.firedAt !== undefined && !isIso(r.firedAt)) bad("firedAt", `ISO の日時ではない（${show(r.firedAt)}）`);
      if (r.lastFiredAt !== undefined && !isIso(r.lastFiredAt)) bad("lastFiredAt", `ISO の日時ではない（${show(r.lastFiredAt)}）`);
      if (r.skipQuiet !== undefined && r.skipQuiet !== true) bad("skipQuiet", `あるときは true だけ（false は書かない）（${show(r.skipQuiet)}）`);
      if (r.every !== undefined) {
        const rule = parseRule(r.every);
        if (typeof rule === "string") bad("every", `規則として読めない（${show(r.every)}）`);
        else if (ruleText(rule) !== r.every) bad("every", `決まった書き方（${ruleText(rule)}）ではない（${show(r.every)}）`);
        if (r.firedAt !== undefined) bad("firedAt", "くり返しには付けられない（every と一緒に持てない）");
      } else if (r.lastFiredAt !== undefined) bad("lastFiredAt", "くり返し（every）の項目にだけ付けられる");
      items.push(r as Reminder);
    });
  }
  const top0 = (Array.isArray(top.items) ? top.items : []).reduce((n: number, r: any) => (typeof r?.id === "string" && /^r[1-9]\d*$/.test(r.id) ? Math.max(n, Number(r.id.slice(1))) : n), 0);
  if (!Number.isInteger(top.next) || (top.next as number) <= top0) errors.push(`next：ID の最大（r${top0}）より大きい整数ではない（${show(top.next)}）`);
  if (errors.length) return { errors };
  const unknownOf = (r: Reminder) => Object.fromEntries(Object.entries(r).filter(([k]) => !ITEM_KEYS.includes(k))); // 知らない欄は、そのまま残す
  const keep = (r: Reminder): Reminder => ({ id: r.id, at: r.at, text: r.text, createdAt: r.createdAt, ...(r.to !== undefined ? { to: r.to } : {}), ...(r.firedAt !== undefined ? { firedAt: r.firedAt } : {}), ...(r.every !== undefined ? { every: r.every } : {}), ...(r.lastFiredAt !== undefined ? { lastFiredAt: r.lastFiredAt } : {}), ...(r.skipQuiet !== undefined ? { skipQuiet: r.skipQuiet } : {}), ...unknownOf(r) });
  return { data: { ...(top.version !== undefined ? { version: top.version as number } : {}), ...(Object.keys(extra).length ? { extra } : {}), next: top.next as number, items: items.map(keep) } };
}

// newer：新しい版が書いた表（version が今より大きい・整数でない）。error に理由を入れ、書く側は断る。readable は、中身が今の読み方でも読めたときの表（一覧用。無ければ読めない）
// newer には、書いてあった version（JSON の文字）を入れる
export type Loaded = { data: Reminders; error?: string; transient?: boolean; newer?: string; readable?: Reminders };
// 読む。ファイルが無ければ空。あるのに JSON として読めない・形が外れているときは、空にして error に理由を入れる（書き戻すと中身が消えるので、書く側は断る）。
// ファイルが開けない（ほかが置き換えている最中など）のは、数回やり直してもだめなら transient（一時的）にして error に理由を入れる
export function loadChecked(file: string, read: (file: string) => string = (f) => readFileSync(f, "utf8"), clock: Clock = realClock): Loaded {
  const empty: Reminders = { next: 1, items: [] };
  let text: string | null = null;
  for (let i = 0; ; i++) {
    try {
      text = read(file);
      break;
    } catch (e: any) {
      if (e?.code === "ENOENT") break;
      if (i >= 2) return { data: empty, error: why(e), transient: true };
      clock.sleepSync(50); // 置き換えの最中の読み違いなど、一時的なもの
    }
  }
  if (text === null) return { data: empty };
  let o: unknown;
  try {
    o = JSON.parse(text.replace(/^﻿/, ""));
  } catch (e) {
    return { data: empty, error: why(e) };
  }
  if (o !== null && typeof o === "object" && !Array.isArray(o) && classify((o as { version?: unknown }).version, REMIND_VERSION) === "newer") {
    const ver = JSON.stringify((o as { version?: unknown }).version);
    const v = validate({ ...(o as object), version: undefined });
    return { data: empty, newer: ver, ...("data" in v ? { readable: v.data } : {}), error: `新しい版の形（version ${ver}）。この版は version ${REMIND_VERSION} までしか読めないので、何も鳴らさず・何も書かない（エンジンを新しい版へ上げるまで）` };
  }
  const v = validate(o);
  return "errors" in v ? { data: empty, error: v.errors.join("；") } : { data: v.data };
}

// 書く（鳴ってから 7 日たったものは捨てる）。一時ファイルに書いて置き換える。置き換えは SAVE_RETRY_MS まで やり直す（Windows では、ほかのプロセスが読んでいる最中の置き換えが失敗する）。だめなら一時ファイルを消して投げる
export function save(data: Reminders, file: string, now = Date.now(), clock: Clock = realClock): Reminders {
  const out: Reminders = { ...data, items: data.items.filter((r) => !r.firedAt || now - Date.parse(r.firedAt) <= KEEP_MS) };
  const body = { ...(data.version !== undefined ? { version: data.version } : {}), ...(data.extra ?? {}), next: out.next, items: out.items }; // 一番上の知らない欄は、そのまま書き戻す
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  try {
    writeFileSync(tmp, JSON.stringify(body, null, 2) + "\n");
    const t0 = clock.now();
    for (;;) {
      try {
        renameSync(tmp, file);
        break;
      } catch (e) {
        if (clock.now() - t0 >= SAVE_RETRY_MS) throw e;
        clock.sleepSync(100);
      }
    }
  } catch (e) {
    try {
      unlinkSync(tmp);
    } catch {}
    throw e;
  }
  return out;
}

// 足す。ID を含む 1 件を返す。to は秘書宛てなら付けない（宛先の無いものは秘書宛て）。skipQuiet は、あるときだけ true で付ける（1 回きりに付けられないことは ops.ts が断る）
export function add(data: Reminders, at: string, text: string, now = Date.now(), every?: string, to?: string, skipQuiet?: boolean): { data: Reminders; item: Reminder } {
  const item: Reminder = { id: `r${data.next}`, at, text, createdAt: new Date(now).toISOString(), ...(to && to !== SECRETARY ? { to } : {}), ...(every ? { every } : {}), ...(skipQuiet ? { skipQuiet: true } : {}) };
  return { data: { ...data, next: data.next + 1, items: [...data.items, item] }, item };
}

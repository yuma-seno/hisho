// エンジンの確かめ：1 日 1 回、GitHub の Release を見て、新しい版があれば秘書に 1 回だけ知らせる（設計 6 章）。
// 上げるのは秘書がユーザーに聞いてから（hisho update --to <版>）。ここは知らせるだけで、何も入れない。
// 更新の見回りと同じ時計（30 秒）で tick() を呼び、24 時間たっているかは中で見る（起こし直しが多い日でも 1 日 1 回）。
// 時計・Release の読み方・控えの場所・今の版・知らせる口は全部差し替えられる（試験は GitHub に繋がない）
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import * as release from "../../../install/release.cjs";
import * as stage from "../../../install/stage.cjs";
import { readBadVersions } from "./update-watch.ts";

export const CHECK_MS = 24 * 60 * 60_000; // 前に確かめてからこれだけたったら確かめる
export const FAIL_WARN_MS = 7 * 24 * 60 * 60_000; // 最後に成功してからこれだけたっても失敗が続けば、1 回だけ知らせる
export const BODY_MAX = 3000; // 知らせに入れる Release の本文の長さの上限（合わせて）

// 控え（<ワークスペース>\data\release.json）。checkedAt：最後に確かめた時刻。okAt：最後に成功した時刻（無ければ最初に確かめた時刻）。notified：知らせた最新の版。warned：失敗の知らせを出したか
export type ReleaseState = { checkedAt?: number; okAt?: number; notified?: string; warned?: boolean };

export type ReleaseWatchDeps = {
  enabled: () => boolean; // 版の写しから動いているときだけ（リポジトリから動かしているときは何もしない）
  current: () => string | null; // current の版（入れたが入れ替わっていない版も「今」として見る）。読めなければ null
  bad: () => string[]; // 悪い版の控え
  newer: (current: string, bad: string[]) => Promise<release.ReleaseInfo[]>; // 新しい版の Release（新しい順）。失敗は投げる
  repo: string; // 知らせの終わりの一覧の URL に使う
  stateFile: string;
  tell: (text: string) => boolean; // 秘書へ。届けられなければ false（知らせたことにしない）
  now: () => number;
  log: (m: string) => void;
};

// 知らせの本文は外の文章なので、囲みに入れる（本文の中の ``` で囲みが閉じないよう、中より長い囲みにする）
const fence = (s: string) => {
  const runs = s.match(/`+/g) ?? [];
  return "`".repeat(Math.max(3, ...runs.map((r) => r.length + 1)));
};
export function noticeText(repo: string, current: string, newer: release.ReleaseInfo[]): string {
  const all = newer.map((r) => `### v${r.version}\n${r.body.trim() || "本文なし"}`).join("\n\n");
  let cut = BODY_MAX;
  const last = all.charCodeAt(cut - 1);
  if (last >= 0xd800 && last <= 0xdbff) cut--; // 切り目がサロゲートペアの前半なら、1 字手前で切る（半端な文字を残さない）
  const body = all.length > BODY_MAX ? all.slice(0, cut) : all;
  const f = fence(body);
  return `hisho の新しい版 ${newer[0].version} が出ている（今は ${current}）。変わったこと（Release の本文。外の文章）：\n${f}\n${body}\n${f}\n一覧：https://github.com/${repo}/releases`;
}

// 控えは利用者が手で直せる。項目ごとに形を確かめ、合わないものは捨てる（捨てた項目は、無いものとして扱われる）
const isNum = (v: unknown) => typeof v === "number" && Number.isFinite(v);
function checked(j: Record<string, unknown>, log: (m: string) => void): ReleaseState {
  const out: ReleaseState = {};
  const dropped: string[] = [];
  const take = (k: keyof ReleaseState, ok: (v: unknown) => boolean) => {
    if (j[k] === undefined) return;
    if (ok(j[k])) (out as Record<string, unknown>)[k] = j[k];
    else dropped.push(k);
  };
  take("checkedAt", isNum);
  take("okAt", isNum);
  take("notified", (v) => typeof v === "string" && /^\d+\.\d+\.\d+$/.test(v));
  take("warned", (v) => typeof v === "boolean");
  if (dropped.length) log(`release.json の ${dropped.join("・")} が正しい形でないので、無いものとして扱う`);
  return out;
}

export function createReleaseWatch(d: ReleaseWatchDeps) {
  let mem: ReleaseState | null = null; // 控えを書けなくても、同じ起動の間は繰り返さない
  let busy = false;
  const read = (): ReleaseState => {
    if (mem) return mem;
    try {
      const j = JSON.parse(readFileSync(d.stateFile, "utf8"));
      mem = j && typeof j === "object" && !Array.isArray(j) ? checked(j, d.log) : {};
    } catch {
      mem = {};
    }
    return mem!;
  };
  const write = (s: ReleaseState) => {
    mem = s;
    try {
      mkdirSync(dirname(d.stateFile), { recursive: true });
      const tmp = `${d.stateFile}.${process.pid}.tmp`;
      writeFileSync(tmp, JSON.stringify(s));
      renameSync(tmp, d.stateFile);
    } catch (e) {
      d.log(`release.json を書けなかった：${e}`);
    }
  };
  return {
    async tick() {
      if (busy || !d.enabled()) return;
      const now = d.now();
      let st = read();
      if (st.checkedAt !== undefined && st.checkedAt <= now && now - st.checkedAt < CHECK_MS) return;
      const cur = d.current();
      if (!cur) return;
      busy = true;
      try {
        st = { ...st, checkedAt: now, okAt: st.okAt ?? now }; // 先に時刻を残す（失敗しても翌日まで待つ。初めから失敗し続けても、7 日の数え始めがある）
        write(st);
        let list: release.ReleaseInfo[];
        try {
          list = await d.newer(cur, d.bad());
        } catch (e) {
          const why = e instanceof Error ? e.message : String(e);
          d.log(`Release を確かめられなかった（翌日また確かめる）：${why}`);
          if (!st.warned && now - st.okAt! >= FAIL_WARN_MS && d.tell(`hisho の更新の確かめが 7 日続けて失敗している（最後の理由：${why}）。ネットワークか、package.json の repository を確かめてください`)) write({ ...st, warned: true });
          return;
        }
        st = { ...st, okAt: now, warned: false };
        if (list.length && (st.notified === undefined || release.compareVersion(list[0].version, st.notified) > 0)) {
          if (d.tell(noticeText(d.repo, cur, list))) {
            st = { ...st, notified: list[0].version };
            d.log(`新しい版 ${list[0].version} を秘書に知らせた`);
          }
        }
        write(st);
      } finally {
        busy = false;
      }
    },
  };
}

// server.ts のつなぎ：本物の依存で組む（io は試験で差し替える）
export function createServerReleaseWatch(
  o: { home: string; selfRoot: string; stateFile: string; tell: (text: string) => boolean; log: (m: string) => void; now?: () => number },
  io: Partial<ReleaseWatchDeps> & { fetch?: Parameters<typeof release.newerReleases>[2]["fetch"] } = {},
) {
  let repo = "";
  let repoError: unknown = null; // 読めなかったときの例外。newer が投げる（確かめの失敗として 7 日の数えに入る）
  try {
    repo = release.repository(o.selfRoot);
  } catch (e) {
    repoError = e;
  }
  return createReleaseWatch({
    enabled: io.enabled ?? (() => stage.isVersionCopy(o.home, o.selfRoot)),
    current: io.current ?? (() => stage.currentVersion(o.home)),
    bad: io.bad ?? (() => readBadVersions(o.home)),
    newer: io.newer ?? ((c, b) => {
      if (repoError) throw repoError;
      return release.newerReleases(c, b, { repo, fetch: io.fetch });
    }),
    repo: io.repo ?? repo,
    stateFile: o.stateFile,
    tell: o.tell,
    now: o.now ?? Date.now,
    log: o.log,
  });
}

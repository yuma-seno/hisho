// 試験の手本：部品の試験で使う偽物。createGithubSource を直接呼び、通信（gh）も時間も使わずに動きを確かめる（source.test.ts が使う）。
// 自分の部品に写すときは、使う口（store の関数・run の形）を自分の部品に合わせて書き換える。import は ../api.ts（写したあとは ../../.core/adapters/api.ts）と同じフォルダのものだけ。
import type { Item, SourceAlerts, SourceStatus } from "../api.ts";
import type { Run, RunResult } from "./gh.ts";
import type { GithubDeps, GithubStore } from "./source.ts";

// 入れ物（ItemStore のうち部品が使う関数だけ）。putMany は芯と同じ約束：版が新しいときだけ入れ、入れた数・同じだった数を返す
export class FakeItemStore implements GithubStore {
  rows = new Map<string, Item>(); // `source|場所|id` → 行
  meta = new Map<string, string>();
  putCalls = 0;
  putMany(source: string, place: string, items: Item[], _now: number) {
    this.putCalls++;
    const n = { new: 0, updated: 0, same: 0 };
    for (const it of items) {
      const k = `${source}|${place}|${it.id}`;
      const cur = this.rows.get(k);
      if (cur && cur.version >= it.version) { n.same++; continue; }
      this.rows.set(k, it);
      cur ? n.updated++ : n.new++;
    }
    return n;
  }
  getMeta(source: string, key: string) { return this.meta.get(`${source}|${key}`) ?? null; }
  setMeta(source: string, key: string, value: string) { this.meta.set(`${source}|${key}`, value); }
  query(): unknown[] { return []; }
  texts() { return [...this.rows.values()].map((r) => r.text); }
}

// 異常の出し入れを、呼ばれたとおりに記録する
export class FakeAlerts implements SourceAlerts {
  opened = new Map<string, string>();
  onces: { kind: string; msg: string }[] = [];
  open(kind: string, msg: string) { if (!this.opened.has(kind)) this.opened.set(kind, msg); }
  close(kind: string) { this.opened.delete(kind); }
  once(kind: string, msg: string) { this.onces.push({ kind, msg }); }
  isOpen(kind: string) { return this.opened.has(kind); }
}

// 時計。sleep は待たずに時刻を進める
export class FakeClock {
  slept: number[] = [];
  constructor(public t = Date.UTC(2026, 10, 16, 3, 0, 0)) {}
  now = () => this.t;
  async sleep(ms: number) { this.slept.push(ms); this.t += ms; }
}

export const emptyStatus = (): SourceStatus => ({ last_ok: 0, last_try: 0, last_error: null, login_required: false, messages: 0, last_arrival: 0 });

// 決めた応答を返す gh。道（先頭の「/」なし、query の前まで）ごとに応答を決める。決めていない道は 404。呼ばれた道を控える
export function cannedGh(routes: Record<string, unknown>) {
  const calls: string[] = [];
  const run: Run = async (args) => {
    const path = args[4]!;
    calls.push(path);
    const body = routes[path.split("?")[0]!];
    const status = body === undefined ? 404 : 200;
    const out: RunResult = {
      code: status < 300 ? 0 : 1,
      stdout: `HTTP/2.0 ${status} X\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(body ?? { message: "Not Found" })}`,
      stderr: status < 300 ? "" : `gh: Not Found (HTTP ${status})\n`,
    };
    return out;
  };
  return { run, calls };
}

// 部品に渡す道具一式（status・progress・log は空のもの）
export function fakeGithubDeps(run: Run) {
  const store = new FakeItemStore();
  const clock = new FakeClock();
  const deps: GithubDeps = { store, alerts: new FakeAlerts(), status: emptyStatus(), clock, run, progress: () => {}, log: () => {} };
  return { store, clock, deps };
}

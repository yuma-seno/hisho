// 偽の取り込み口。決めた項目を入れる・決めた ReadError を投げる・返らない（signal に応じる／応じない）。実在の取り込み口のコードは読まない
import { FakeClock } from "./fake-clock.ts";
import type { Deps, FakeSource, Item, ItemStore, ReadError, SourceAlerts, SourceStatus } from "../../lib/archive/lib/source.ts";

const SEP = "\u0000";

// 試験用の入れ物（ItemStore の最小の偽物。入れた行・メタを持つ。取り込み口の試験が共有する）
export class FakeStore {
  rows = new Map<string, Item & { place: string }>();
  meta = new Map<string, string>();
  puts = 0;
  putMany(source: string, place: string, items: Item[], _now?: number) {
    for (const it of items) { this.puts++; this.rows.set(`${source}|${place}|${it.id}`, { ...it, place }); }
    return { new: items.length, updated: 0, same: 0 };
  }
  getMeta(source: string, key: string) { return this.meta.get(`${source}|${key}`) ?? null; }
  setMeta(source: string, key: string, value: string) { this.meta.set(`${source}|${key}`, value); }
  in(place: string) { return [...this.rows.values()].filter((r) => r.place === place); }
}

// メモリだけの入れ物（芯の ItemStore と同じ約束：版が新しいときだけ更新）
export class MemStore implements ItemStore {
  rows = new Map<string, { item: Item; fetchedAt: number }>();
  meta = new Map<string, string>();
  private k = (s: string, p: string, id: string) => [s, p, id].join(SEP);
  put(source: string, place: string, item: Item, now: number) {
    const cur = this.rows.get(this.k(source, place, item.id));
    if (cur && cur.item.version >= item.version) return "same" as const;
    this.rows.set(this.k(source, place, item.id), { item, fetchedAt: now });
    return cur ? ("updated" as const) : ("new" as const);
  }
  putMany(source: string, place: string, items: Item[], now: number) {
    const n = { new: 0, updated: 0, same: 0 };
    for (const it of items) n[this.put(source, place, it, now)]++;
    return n;
  }
  has(source: string, place: string, id: string) { return this.rows.has(this.k(source, place, id)); }
  getMeta(source: string, key: string) { return this.meta.get(source + SEP + key) ?? null; }
  setMeta(source: string, key: string, value: string) { this.meta.set(source + SEP + key, value); }
  counts(source: string) {
    const mine = [...this.rows.entries()].filter(([k]) => k.startsWith(source + SEP)).map(([, v]) => v.item).filter((i) => !i.synthetic);
    return { messages: mine.length, lastArrival: Math.max(0, ...mine.map((i) => i.arrivalMs ?? 0)) };
  }
  query(): unknown[] { return []; }
}

export class MemAlerts implements SourceAlerts {
  openKinds = new Map<string, string>();
  onces: { kind: string; msg: string }[] = [];
  open(kind: string, msg: string) { if (!this.openKinds.has(kind)) this.openKinds.set(kind, msg); }
  close(kind: string) { this.openKinds.delete(kind); }
  once(kind: string, msg: string) { this.onces.push({ kind, msg }); }
  isOpen(kind: string) { return this.openKinds.has(kind); }
}

export function newStatus(): SourceStatus {
  return { last_ok: 0, last_try: 0, last_error: null, login_required: false, messages: 0, last_arrival: 0 };
}

// 偽の取り込み口が使う道具一式（Edge と設定は使わない）
export function fakeDeps(over: Partial<Deps> = {}): Deps & { store: MemStore; alerts: MemAlerts; clock: FakeClock } {
  return {
    store: new MemStore(), alerts: new MemAlerts(), clock: new FakeClock(), status: newStatus(),
    settings: { userName: "試験", nameRe: "試験", sources: {} },
    progress: () => {}, log: () => {}, ...over,
  } as Deps & { store: MemStore; alerts: MemAlerts; clock: FakeClock };
}

export function item(id: string, version = 1, text = `本文 ${id}`, arrivalMs: number | null = Date.UTC(2026, 10, 16, 3, 0, 0) + Number(id.replace(/\D/g, "") || 0)): Item {
  return { id, version, type: "Text", sender: "u1", senderName: "相手", composeMs: arrivalMs, arrivalMs, editedMs: null, deleted: false, text, raw: { id } };
}

export class FakeSourceImpl implements FakeSource {
  key: string;
  label: string;
  intervalMs = 300_000;
  staleMs = 1_500_000;
  quietWorkHours: number | null = null;
  clearOnOk = ["shape", "empty"];
  rounds = 0;
  private feeds: { place: string; items: Item[] }[] = [];
  private fail: ReadError | null = null;
  private hang: { respond: boolean } | null = null;
  constructor(private deps: Deps, key = "fake") {
    this.key = key;
    this.label = `偽物 ${key}`;
  }
  feed(place: string, items: Item[]) { this.feeds.push({ place, items }); }
  failNext(e: ReadError) { this.fail = e; }
  hangNext(respond: boolean) { this.hang = { respond }; }
  async readRound(signal: AbortSignal): Promise<void> {
    this.rounds++;
    if (this.hang) {
      const { respond } = this.hang;
      this.hang = null;
      if (!respond) return new Promise<void>(() => {}); // 返らない（打ち切りに応じない）
      if (signal.aborted) return;
      return new Promise<void>((res) => signal.addEventListener("abort", () => res(), { once: true }));
    }
    if (this.fail) {
      const e = this.fail;
      this.fail = null;
      throw e;
    }
    for (const f of this.feeds.splice(0)) {
      this.deps.store.putMany(this.key, f.place, f.items, this.deps.clock.now());
      this.deps.progress();
    }
  }
  newsCondition() { return { sql: "m.type = ?", params: ["Text"] }; }
  urgentWhy(it: { place: string }) { return it.place === "urgent" ? "指定" : null; }
  mentionsMe(_raw: string | null, _me: string | null) { return false; }
  placeName(place: string) { return `場所 ${place}`; }
  link(place: string, id: string) { return `https://fake.example/${encodeURIComponent(place)}/${id}`; }
  ref(place: string, id: string) { return `${place}・${id}`; }
  summary(st: SourceStatus) { return `発言 ${st.messages} 件`; }
  allowWrite() { return false; }
}
export const makeFake = (deps: Deps, key?: string): FakeSource => new FakeSourceImpl(deps, key);

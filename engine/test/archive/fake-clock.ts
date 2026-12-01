// 偽の時計。now は sleep で進み、sleep は進めるだけで即座に戻る（試験で本物の時間を待たない）。
// timer（見張り用）は、advance で時間が進んだときだけ満ちる（sleep では満ちない）
import type { Clock } from "../../lib/archive/lib/source.ts";

export const T0 = Date.UTC(2026, 10, 17, 3, 0, 0);
export const MIN = 60_000;

export class FakeClock implements Clock {
  slept: number[] = []; // sleep に渡された長さ（待ちの回数と長さを確かめる）
  private timers: { at: number; fire(): void }[] = [];
  constructor(public t = Date.UTC(2026, 10, 16, 3, 0, 0)) {}
  now = () => this.t;
  advance(ms: number) {
    this.t += ms;
    this.fireDue();
  }
  async sleep(ms: number, signal?: AbortSignal): Promise<void> {
    if (signal?.aborted) return;
    this.slept.push(ms);
    this.t += ms;
  }
  timer(ms: number, cancel?: AbortSignal): Promise<boolean> {
    if (cancel?.aborted) return Promise.resolve(false);
    return new Promise<boolean>((resolve) => {
      const entry = { at: this.t + ms, fire: () => { cancel?.removeEventListener("abort", stop); resolve(true); } };
      const stop = () => { this.timers = this.timers.filter((x) => x !== entry); resolve(false); };
      cancel?.addEventListener("abort", stop, { once: true });
      this.timers.push(entry);
    });
  }
  private fireDue() {
    const due = this.timers.filter((x) => x.at <= this.t);
    this.timers = this.timers.filter((x) => x.at > this.t);
    for (const x of due) x.fire();
  }
}

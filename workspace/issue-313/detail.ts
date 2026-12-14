import { spendDetail, spendByRuntime } from "/home/runner/work/hisho/hisho/engine/lib/app/spend.ts";
import { weightNoteOf } from "/home/runner/work/hisho/hisho/engine/lib/web/caps.ts";
const d = spendDetail();
const noteText = weightNoteOf(d.rows.flatMap((r) => r.runtimes), () => undefined);
console.log(JSON.stringify({ rows: d.rows, weightNote: noteText, days: d.days, hoursTail: d.hours.slice(-2), since: d.since, slotsSince: d.slotsSince, limits: d.limits, byRuntime: spendByRuntime() }, null, 1));

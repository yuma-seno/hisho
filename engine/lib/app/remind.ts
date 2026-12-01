// リマインド・休みの日の実物（表の場所は clockHome()）。道具（core/tools.ts）と見回り（boot/server.ts）が使う
import type { RemindPort } from "../core/ports.ts";
import { offdayAdd, offdayList, offdayRm, remindAdd, remindList, remindRm, type RemindEnv } from "../remind/ops.ts";
import { offdaysFile } from "../remind/offdays.ts";
import { remindFile } from "../remind/store.ts";

// 呼ぶたびに今の場所で組む（試験が CLOCK_HOME を差し替えられる）
export const remindEnv = (): RemindEnv => ({ file: remindFile(), offFile: offdaysFile(), now: () => Date.now() });

export const remindPort: RemindPort = {
  add: (a) => remindAdd(remindEnv(), a),
  list: (a) => remindList(remindEnv(), a),
  rm: (id, to) => remindRm(remindEnv(), id, to),
  offdayList: () => offdayList(remindEnv()),
  offdayAdd: (date, why) => offdayAdd(remindEnv(), date, why),
  offdayRm: (date) => offdayRm(remindEnv(), date),
};

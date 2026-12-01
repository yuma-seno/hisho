// [異常]・[直った] の本物の口（app/alerts.ts に、秘書への知らせ・画面の通知・控えの場所をつなぐ）
import { SECRETARY, ALERTS_FILE } from "../app/paths.ts";
import { createAlerts } from "../app/alerts.ts";
import { notify } from "../app/session.ts";
import { work } from "../app/work.ts";
import { log } from "../core/util.ts";
import { pushNotifier } from "../web/push-notifier.ts";

const notifier = pushNotifier();
export const alerts = createAlerts({
  file: ALERTS_FILE,
  notify: (body) => notify(SECRETARY, body),
  push: (n) => void notifier.notify({ ...n, target: { kind: "agent", name: SECRETARY } }).catch(() => {}),
  now: Date.now,
  working: () => work().on, // 業務中・業務外（ユーザーの札・秘書の work_set。秘書の机の通知を止めるのと同じ）
  log,
});

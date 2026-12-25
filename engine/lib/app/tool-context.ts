// 道具（core/tools.ts）に渡す口の実物を、この会話について組む
import { agents, labelOf } from "./agents.ts";
import { desk } from "./desk-instance.ts";
import { TOOL_NAMES, toolInstructions, toolsFor } from "../core/tools.ts";
import type { ToolContext, ToolDef } from "../core/ports.ts";
import { changed } from "../web/hub.ts";
import { SECRETARY, ROOT } from "./paths.ts";
import { archivePort } from "./archive-search.ts";
import { remindPort } from "./remind.ts";
import { askPermission, relay, sessions, type Sess } from "./session.ts";
import { watchPortFor } from "./watch.ts";
import { log } from "../core/util.ts";
import { pushNotifier } from "../web/push-notifier.ts";
import { setWork, work, workTime } from "./work.ts";
import { runtimeReport } from "./runtime-status.ts";

export { TOOL_NAMES, toolInstructions };
const notifier = pushNotifier(); // 机の通知を並べて送る。会話ごとに作らない

export function toolContextFor(self: Sess): ToolContext {
  return {
    self: { agent: self.agent, label: self.label },
    relay: (to, body) => relay(self.label, self.agent, to, body),
    has: (a) => agents.has(a),
    names: () => [...agents.keys()],
    labelOf,
    listAgents: () =>
      [...agents.values()].map((d) => {
        const s = sessions.get(d.name);
        return { name: d.name, label: d.label, purpose: d.purpose, pj: d.pj, phase: s?.phase ?? "closed", busy: !!s?.busy, runtime: d.runtime };
      }),
    desk,
    workspace: ROOT,
    remind: remindPort,
    watch: watchPortFor(self, askPermission),
    archive: archivePort,
    takeUnseenChat: () => self.takeUnseenChat(),
    notifier,
    work,
    setWork,
    workTime,
    runtimeReport,
    changed,
    log,
  };
}

export const toolDefsFor = (self: Sess): ToolDef[] => toolsFor(toolContextFor(self), self.agent === SECRETARY);

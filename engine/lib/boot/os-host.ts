// OS のプロセスの扱い（os/proc.ts）に、このワークスペースの印の範囲を結びつける（置き場所を知っているのは boot だけ）
import type { ProcessHost } from "../core/ports.ts";
import { cmdlineOf, killScope, killTree, ProcGroup, TAG_ENV, tagOf, WIN } from "../os/proc.ts";
import { DATA, ROOT } from "../app/paths.ts";
import { sha } from "../core/util.ts";

// このワークスペースのこのサーバーの印の範囲（同じ PC のほかのものを止めないように）
export const SCOPE = sha(`${ROOT}\0${DATA}`);

// このワークスペースの会話のプロセスを全部止める（見守り役・起動時の片付け。Windows ではジョブが止めるので何もしない）
export const killWorkspace = (kill: (scope: string) => unknown = killScope) => kill(SCOPE);

export const processHost: ProcessHost = {
  detached: !WIN,
  tagEnv: (agent) => ({ [TAG_ENV]: tagOf(SCOPE, agent) }),
  group: (agent) => new ProcGroup(SCOPE, agent),
  killTree,
  cmdlineOf,
};

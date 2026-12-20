// 保存庫の見回り（サーバーが持つ）：新着の子（app/inbox.ts）と受信機の親（app/receiver.ts）。設定（保存庫の settings.json）がある PC でだけ動く。
// 始めるのは、サーバーが起動の最後（SERVER_READY を書いたあと）に呼ぶとき。更新の待ちの間（current が新しい版へ向き直ってから、古いサーバーが手すきになって止まるまで）は、
// 古いサーバーも見回る。比べる先は .core の解いた先（coreTarget）なので、新しい版の親を古いとは数えない。止めるのは shutdown。
// 新着の子はサーバーのジョブに入る（サーバーと一緒に止まる。位置は inbox.json にあるので続きから）。受信機の親は切り離して起こす（spawnFree）。
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { notify, type DeliverOpts } from "../app/session.ts";
import { archiveRecipients } from "../app/agents.ts";
import { paused } from "../app/pause.ts";
import { ARCHIVE_STATUS_FILE, INBOX_FILE } from "../app/paths.ts";
import { writeArchiveStatus } from "../app/archive-status.ts";
import { createInbox, type ChildRun, type InboxDeps } from "../app/inbox.ts";
import { createPatrol } from "../app/patrol.ts";
import { createPartsPatrol } from "../app/parts-patrol.ts";
import { createReceiver, type ReceiverDeps } from "../app/receiver.ts";
import { childScript, coreTarget, ensureCoreLink, PLUGIN_ROOT } from "../archive/lib/core-link.ts";
import { currentLinks } from "../archive/lib/hisho-home.ts";
import { holder, isOurs } from "../archive/lib/lock.ts";
import { partsCoreLink, partsWorkspace } from "../archive/lib/parts-dirs.ts";
import { DATA_DIR, SETTINGS_PATH, SUPERVISOR_LOCK, SUPERVISOR_MARK, SUPERVISOR_SCRIPT, SUPERVISOR_VER } from "../archive/lib/paths.ts";
import { setAcked } from "../archive/lib/state.ts";
import { log } from "../core/util.ts";
import { killTree, spawnFree } from "../os/proc.ts";
import { processHost } from "./os-host.ts";
import { alerts } from "./alerts-instance.ts";
import { currentCommand } from "./self-cmd.ts";

const same = (a: string, b: string) => resolve(a).toLowerCase() === resolve(b).toLowerCase();

// 本物の口（試験は差し替える）：秘書への知らせ・子の起こし方・切り離して起こす・[異常] の口
export type ArchiveIo = {
  notify(to: string, text: string, o?: DeliverOpts): unknown;
  spawn(cmd: string[], o: { cwd: string; env: Record<string, string> }): { pid: number; stdout: ReadableStream<Uint8Array>; stderr: ReadableStream<Uint8Array>; exited: Promise<number> };
  spawnFree: typeof spawnFree;
  alerts: InboxDeps["alerts"];
  paused?: () => boolean; // 全エージェント停止中（Web 画面から）
  recipients?: () => string[]; // 新着の受け取り手（archive: notify のエージェント）
};
export const realArchiveIo: ArchiveIo = {
  notify,
  spawn: (cmd, o) => Bun.spawn(cmd, { cwd: o.cwd, env: o.env, stdout: "pipe", stderr: "pipe", windowsHide: true }),
  spawnFree,
  alerts,
  paused,
  recipients: archiveRecipients,
};

// 新着の子と配送の組み立て。守る点（試験で確かめる）：子は --wait で起こす・配送は決着（onSettled）まで待つ・volatile で出す・events の位置は setAcked に写す
export function inboxDeps(io: ArchiveIo): InboxDeps {
  return {
    enabled: () => existsSync(SETTINGS_PATH),
    file: INBOX_FILE,
    spawn: (args): ChildRun => {
      const p = io.spawn([process.execPath, join(PLUGIN_ROOT, "bin", "notify.ts"), "--wait", ...args], {
        cwd: DATA_DIR,
        env: { ...process.env, ...processHost.tagEnv("archive-notify") } as Record<string, string>, // Mac・Linux：サーバーが落ちて残っても、次の起動の片付けで止まる
      });
      const text = (s: ReadableStream<Uint8Array>) => new Response(s).text();
      return { pid: p.pid, done: Promise.all([text(p.stdout), text(p.stderr), p.exited]).then(([stdout, stderr, code]) => ({ code, stdout, stderr })), kill: () => killTree(p.pid) };
    },
    deliver: async (text) => {
      const to = io.recipients?.() ?? [];
      if (!to.length) return false; // 受け取り手がいない間は位置を進めない（設定を入れたあとに届く。alert で気づける）
      const ok = await Promise.all(to.map((n) => new Promise<boolean>((done) => io.notify(n, text, { volatile: true, onSettled: done }))));
      return ok.every(Boolean);
    },
    ackEvents: setAcked,
    alerts: io.alerts,
    paused: io.paused,
    now: Date.now,
    log,
  };
}

// 受信機の親の組み立て。守る点：親は切り離して起こす（spawnFree）
export function receiverDeps(io: ArchiveIo): ReceiverDeps {
  return {
    enabled: () => existsSync(SETTINGS_PATH),
    holder: () => holder(SUPERVISOR_LOCK),
    isParent: (pid) => isOurs(pid, SUPERVISOR_MARK),
    parentVersion: () => {
      try {
        return readFileSync(SUPERVISOR_VER, "utf8").trim() || null;
      } catch {
        return null;
      }
    },
    myVersion: coreTarget, // 親がこれから起きる根（.core の先）。更新の待ちの間も、新しい版の親を古いと数えない
    sameVersion: same,
    parts: createPartsPatrol({ workspace: () => partsWorkspace(), linkPath: partsCoreLink, ensure: ensureCoreLink, links: () => currentLinks(), alerts: io.alerts, log }).tick,
    link: () => void ensureCoreLink({ create: true }),
    start: () => io.spawnFree(currentCommand()[0], [childScript(SUPERVISOR_SCRIPT)], { cwd: DATA_DIR }),
    alerts: io.alerts,
    log,
  };
}

// 本物の見回りを始める（設定がなくても始め、各見回りが毎回「設定があるか」を見る。あとから設定を置いた PC でも動く）
export function startArchivePatrol(io: ArchiveIo = realArchiveIo): { stop(): void } {
  const inbox = createInbox(inboxDeps(io));
  const receiver = createReceiver(receiverDeps(io));
  const patrol = createPatrol({
    inbox,
    receiver,
    every: (ms, fn) => {
      const t = setInterval(fn, ms);
      return () => clearInterval(t);
    },
    write: () => writeArchiveStatus(ARCHIVE_STATUS_FILE, { at: Date.now(), inbox: inbox.status(), receiver: receiver.status() }),
  });
  patrol.start();
  return patrol;
}

// 裏で待つコマンド（道具 watch_add。#514）の実物。
// 会話のプロセスとは別のプロセスグループ（Windows は別のジョブ）と別の印（watch:<agent>:<id>）で動かす。
// そのため、ターンの中断・手すきの終了・定義変更の起こし直しでは止まらず、起動時の片付け（killScope）ではまとめて止まる。
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { delimiter, join } from "node:path";
import type { Sess } from "../core/delivery.ts";
import { serverNote } from "../core/envelope.ts";
import type { PermissionAnswer, PermissionRequest, ProcessHost, WatchPort } from "../core/ports.ts";
import { WATCH_DEFAULT_SECONDS, WATCH_MAX_SECONDS } from "../core/tools.ts";
import { agents } from "./agents.ts";
import { autoApprove } from "./config.ts";
import { DEFAULT_RUNTIME, ROOT, SECRETARY } from "./paths.ts";
import { toolKitsFor } from "./tool-kits.ts";

const OUT_MAX = 64 << 10; // 貯めておく出力の上限（超えたら末尾を残す）
const TAIL_MAX = 4000; // 終わりの知らせに載せる出力の末尾
const CMD_MAX = 500;
const PERM_TEXT_LIMIT = 100_000; // 許可カードに載せる文字数の上限（ほかの実行体の許可カードと同じ）

// boot/wire.ts が OS の口（印の範囲つき）を差し込む。app は boot を読まない
let watchHost: ProcessHost | null = null;
export const setWatchHost = (host: ProcessHost) => void (watchHost = host);

const hostOrThrow = (): ProcessHost => {
  if (!watchHost) throw new Error("待ち受けのプロセス実行口が設定されていない");
  return watchHost;
};

// 出力の末尾を TAIL_MAX 字以内に切り、先頭から捨てた字数と一緒に返す（サロゲートの片割れから始めない）
function formatTail(buf: string, dropped: number): string {
  const out = buf.replace(/\r\n/g, "\n").trimEnd();
  if (!out) return "出力はない。";
  let tail = out.slice(-TAIL_MAX);
  if ((tail.charCodeAt(0) & 0xfc00) === 0xdc00) tail = tail.slice(1);
  const omitted = dropped + out.length - tail.length;
  return `出力の末尾${omitted ? `（先頭の ${omitted} 字を略）` : ""}:\n${tail}`;
}

function commandEnv(agent: string, tagEnv: Record<string, string>): Record<string, string | undefined> {
  const def = agents.get(agent);
  const runtime = def?.runtime ?? DEFAULT_RUNTIME;
  const bins = toolKitsFor(runtime, agent === SECRETARY, def?.tools ?? []).map((k) => join(k.root, "bin"));
  const env: Record<string, string | undefined> = { ...process.env, ...tagEnv };
  if (bins.length) {
    const key = Object.keys(env).find((k) => k.toLowerCase() === "path") ?? "PATH";
    env[key] = [...bins, env[key] ?? ""].filter(Boolean).join(delimiter);
  }
  return env;
}

export type AskPermission = (s: Sess, req: PermissionRequest) => Promise<PermissionAnswer>;

export function watchPortFor(self: Sess, askPermission: AskPermission): WatchPort {
  return {
    async add({ command, description, timeoutSeconds }, signal) {
      const limitSec = Math.min(timeoutSeconds ?? WATCH_DEFAULT_SECONDS, WATCH_MAX_SECONDS);
      if (!autoApprove()) {
        if (signal?.aborted) throw new Error("取り消されたので、待ち受けを始めなかった");
        const ctrl = new AbortController();
        const abort = () => ctrl.abort();
        const offStop = self.onStop(abort);
        signal?.addEventListener("abort", abort, { once: true });
        let ans: PermissionAnswer;
        try {
          const rest = JSON.stringify({ description, timeout_seconds: limitSec }, null, 1);
          const full = `${command}\n\n${rest}`;
          ans = await askPermission(self, {
            kind: "tool",
            tool: "watch_add",
            input: { command, description, timeout_seconds: limitSec },
            description,
            signal: ctrl.signal,
            extra: {
              title: "watch_add",
              text: full.slice(0, PERM_TEXT_LIMIT),
              descByAgent: true,
              truncated: Math.max(0, full.length - PERM_TEXT_LIMIT),
              lines: full.split("\n").length,
              chars: full.length,
            },
          });
        } finally {
          offStop();
          signal?.removeEventListener("abort", abort);
        }
        if (ans.decision !== "allow" || ctrl.signal.aborted) {
          throw new Error(ans.message ? `許可されなかった: ${ans.message}` : "許可されなかったので、待ち受けを始めなかった");
        }
      }

      const os = hostOrThrow();
      const id = `w-${Date.now()}-${randomBytes(3).toString("hex")}`;
      const tagKey = `watch:${self.agent}:${id}`;
      const group = os.group(tagKey);
      const env = commandEnv(self.agent, os.tagEnv(tagKey));

      let buf = "";
      let dropped = 0;
      let settled = false;
      const append = (chunk: Buffer | string) => {
        const s = typeof chunk === "string" ? chunk : chunk.toString("utf8");
        const next = buf + s;
        if (next.length > OUT_MAX) {
          dropped += next.length - OUT_MAX;
          buf = next.slice(-OUT_MAX);
        } else {
          buf = next;
        }
      };

      const child = spawn(command, {
        shell: true,
        cwd: ROOT,
        env: env as NodeJS.ProcessEnv,
        stdio: ["ignore", "pipe", "pipe"],
        detached: os.detached,
        windowsHide: true,
      });
      if (child.pid) group.add(child.pid);
      child.stdout?.on("data", append);
      child.stderr?.on("data", append);

      const cmdShown = command.length > CMD_MAX ? `${command.slice(0, CMD_MAX)}…` : command;
      const finish = (head: string) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        self.setWatchTask(id, null);
        // 終了理由を問わず呼ぶ（Windows のジョブハンドルを閉じ、孫プロセスも回収する）
        group.kill();
        self.deliver(serverNote(`${head}\n説明: ${description}\nコマンド: ${cmdShown}\n${formatTail(buf, dropped)}`), { kind: "notice" });
      };

      const timer = setTimeout(() => {
        finish(`待ち受けが時間切れで止まった（上限: ${limitSec} 秒）。結果を読んで、要るなら張り直す。`);
      }, limitSec * 1000);
      (timer as { unref?: () => void }).unref?.();

      const stop = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        group.kill();
      };

      self.setWatchTask(id, {
        task: {
          id,
          title: description,
          kind: "shell",
          foreground: false,
          countsForIdle: false,
          label: "待ち受け",
          startedAt: Date.now(),
        },
        stop,
      });

      child.once("error", (err) => {
        finish(`待ち受けを始められなかった（${String(err.message ?? err)}）。`);
      });
      child.once("close", (code, signal) => {
        const why = signal ? `終了コード: ${code ?? "なし"} / シグナル: ${signal}` : `終了コード: ${code ?? "なし"}`;
        finish(`待ち受けが終わった（${why}）。結果を読んで、続きを進める。`);
      });

      return `待ち受けを張った: ${description}（ID: ${id}、上限: ${limitSec} 秒）。終わるか時間切れになると 1 回届く。`;
    },
  };
}

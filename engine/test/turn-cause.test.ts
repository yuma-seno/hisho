// ACP のターンエラー読み取り（lib/acp/quota.ts）と、[異常]・[直った] へのつなぎ（app/turn-alert.ts）の試験。
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseAcpTurnError } from "../lib/acp/quota.ts";
import { createAlerts, readAlerts } from "../lib/app/alerts.ts";
import { authKey, limitKey, turnCauseHandler } from "../lib/app/turn-alert.ts";

const NOW = new Date(2030, 0, 15, 8, 0, 0).getTime();

describe("ACP エラー解釈（parseAcpTurnError）", () => {
  test("上限（-32003 / rate_limit）は limit の原因に訳し、resetsAt を引き継ぐ", () => {
    const resetsAt = NOW / 1000 + 600;
    const r = parseAcpTurnError({ code: -32003, message: "Quota exceeded", data: { errorKind: "rate_limit", rateLimit: { rateLimitType: "five_hour", resetsAt } } }, "Claude Code", NOW);
    expect(r.interrupted).toBe(false);
    expect(r.cause).toMatchObject({ kind: "limit", scope: "five_hour", resetsAt });
    expect(r.cause!.text).toContain("Claude Code");
  });

  test("認証エラーは auth の原因に訳す", () => {
    const r = parseAcpTurnError({ message: "Not logged in · Please run /login" }, "Codex", NOW);
    expect(r.cause).toMatchObject({ kind: "auth" });
    expect(r.cause!.text).toContain("Codex");
  });

  test("キャンセル（-32800 / aborted）は中断として扱う", () => {
    expect(parseAcpTurnError({ code: -32800, message: "Request cancelled" }, "Antigravity", NOW)).toEqual({
      interrupted: true,
      message: "Request cancelled",
    });
  });
});

describe("turnCauseHandler（app/turn-alert.ts）", () => {
  const dir = mkdtempSync(join(tmpdir(), "aw-tc-"));
  test("limit の失敗でアラートが上がり、成功ターンの clears で下がる", () => {
    let now = NOW;
    const alertsFile = join(dir, "alerts.json");
    const alerts = createAlerts({ file: alertsFile, notify() {}, push() {}, now: () => now, log() {} });
    const handler = turnCauseHandler({ ...alerts, now: () => now });
    handler("claude-code", {
      t: "turnEnd",
      ok: false,
      cause: { kind: "limit", scope: "five_hour", resetsAt: NOW / 1000 + 300, text: "上限です" },
    });
    expect(readAlerts(alertsFile).some((a) => a.key === limitKey("claude-code", "five_hour"))).toBe(true);
    handler("claude-code", {
      t: "turnEnd",
      ok: true,
      clears: ["five_hour"],
      backText: { limit: "上限が解けた", auth: "ログインできた" },
    });
    expect(readAlerts(alertsFile).some((a) => a.key === limitKey("claude-code", "five_hour"))).toBe(false);

    handler("codex", { t: "turnEnd", ok: false, cause: { kind: "auth", text: "ログイン切れ" } });
    expect(readAlerts(alertsFile).some((a) => a.key === authKey("codex"))).toBe(true);
    handler("codex", { t: "turnEnd", ok: true, backText: { limit: "L", auth: "直った" } });
    expect(readAlerts(alertsFile).some((a) => a.key === authKey("codex"))).toBe(false);
  });
});

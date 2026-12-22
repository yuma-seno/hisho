// hisho audit を引数なしで動かすと、ワークスペースの今の机（agents/secretary/desk/）を読む（tools/review/audit.ts の既定の場所）。
// 机の場所は deskDirOf を使わず、agents/secretary/desk と直接書く。定義が古い場所にずれたら、ここが落ちるようにするため。
// 子プロセスで動かす（audit.ts は読み込んだ時点で動くため）。一時のワークスペースだけに触る。
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const MAIN = join(import.meta.dir, "..", "main.ts");
const root = mkdtempSync(join(tmpdir(), "aw-audit-default-desk-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const TITLE = "期限切れの点検用 TODO";

// agents/secretary/desk/todo.json に、期限の過ぎた TODO を 1 件置いたワークスペース
function workspaceWithDesk(name: string) {
  const ws = join(root, name);
  const desk = join(ws, "agents", "secretary", "desk");
  mkdirSync(desk, { recursive: true });
  const todo = {
    version: 3,
    items: [{ id: "t1", title: TITLE, due: "2020-01-01", updatedAt: "2026-01-01T00:00:00.000Z" }],
    works: [],
  };
  writeFileSync(join(desk, "todo.json"), JSON.stringify(todo));
  return ws;
}

// 机の引数を付けずに hisho audit を動かす。env は親の環境を引き継ぎ、ワークスペースは呼び方に応じて渡す
function audit(extraArgs: string[], env: Record<string, string | undefined>) {
  const e: Record<string, string> = {};
  for (const [k, v] of Object.entries({ ...process.env, ...env })) if (v !== undefined) e[k] = v;
  const r = Bun.spawnSync([process.execPath, MAIN, "audit", ...extraArgs], {
    env: e,
    stdout: "pipe",
    stderr: "pipe",
    windowsHide: true,
  });
  return { code: r.exitCode, out: r.stdout.toString(), err: r.stderr.toString() };
}

describe("hisho audit の既定の机", () => {
  test("--workspace を渡し、机の引数を付けないと、agents/secretary/desk の TODO を点検する（終了コード 0）", () => {
    const ws = workspaceWithDesk("ws-flag");
    const r = audit(["--workspace", ws], { HISHO_WORKSPACE: undefined });
    expect(r.err).not.toContain("ENOENT");
    expect(r.code).toBe(0);
    expect(r.out).toContain(TITLE);
  });

  test("HISHO_WORKSPACE だけを渡し、机の引数も --workspace も付けなくても、同じ机を点検する（終了コード 0）", () => {
    const ws = workspaceWithDesk("ws-env");
    const r = audit([], { HISHO_WORKSPACE: ws });
    expect(r.err).not.toContain("ENOENT");
    expect(r.code).toBe(0);
    expect(r.out).toContain(TITLE);
  });
});

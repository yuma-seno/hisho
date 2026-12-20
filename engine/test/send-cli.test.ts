// hisho send（main.ts の send の枝と boot/send-cmd.ts）：一時ワークスペースで、待ち行列に置く・断る・標準入力から読む。
// ワークスペースを渡した子プロセスで動かす（paths.ts は HISHO_WORKSPACE を読むため、このプロセスの試験用ワークスペースは使わない）
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const MAIN = join(import.meta.dir, "..", "main.ts");
const root = mkdtempSync(join(tmpdir(), "aw-send-cli-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let n = 0;

// 秘書と alice のいるワークスペース
function workspace(bob = false) {
  const ws = join(root, `w${++n}`);
  mkdirSync(join(ws, "agents", "secretary"), { recursive: true });
  writeFileSync(join(ws, "agents", "secretary", "agent.md"), "---\nlabel: 秘書\n---\n");
  mkdirSync(join(ws, "agents", "alice"), { recursive: true });
  writeFileSync(join(ws, "agents", "alice", "agent.md"), "---\nlabel: アリス\n---\n");
  if (bob) {
    mkdirSync(join(ws, "agents", "bob"), { recursive: true });
    writeFileSync(join(ws, "agents", "bob", "agent.md"), "---\nlabel: ボブ\n---\n");
  }
  return ws;
}

function run(args: string[], stdin?: string) {
  const env = { ...process.env };
  delete env.HISHO_WORKSPACE; // ワークスペースは引数で渡す（覚えた場所を読ませない）
  const r = Bun.spawnSync([process.execPath, MAIN, ...args], {
    env,
    stdin: stdin === undefined ? "ignore" : new TextEncoder().encode(stdin),
    stdout: "pipe",
    stderr: "pipe",
    windowsHide: true,
  });
  return { code: r.exitCode, out: r.stdout.toString(), err: r.stderr.toString() };
}

const queued = (ws: string) => {
  try {
    return readdirSync(join(ws, "data", "send")).filter((f) => f.endsWith(".json"));
  } catch {
    return [];
  }
};

describe("hisho send", () => {
  test("宛先と本文を渡すと、待ち行列に 1 通置いて、届けはサーバーの見回りに任せると告げる（終了コード 0）", () => {
    const ws = workspace();
    const r = run(["send", "alice", "こんにちは", "--workspace", ws]);
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    expect(r.out).toContain("送った: alice");
    expect(r.out).toContain("次の起動");
    const files = queued(ws);
    expect(files).toHaveLength(1);
    const m = JSON.parse(readFileSync(join(ws, "data", "send", files[0]), "utf8"));
    expect([m.to, m.body]).toEqual(["alice", "こんにちは"]);
  });

  test("本文の引数がないとき・- のときは、標準入力全体を本文にする（パイプで渡せる）", () => {
    const ws = workspace();
    expect(run(["send", "alice", "--workspace", ws], "パイプの本文").code).toBe(0);
    expect(run(["send", "alice", "-", "--workspace", ws], "こちらの本文\n").code).toBe(0);
    const bodies = queued(ws)
      .sort()
      .map((f) => JSON.parse(readFileSync(join(ws, "data", "send", f), "utf8")).body);
    expect(new Set(bodies)).toEqual(new Set(["パイプの本文", "こちらの本文"]));
  });

  test("知らない宛先・空白だけの本文・パスの混じった宛先は、断って終了コード 1（待ち行列には置かない）", () => {
    const ws = workspace();
    const unknown = run(["send", "carol", "本文", "--workspace", ws]);
    expect(unknown.code).toBe(1);
    expect(unknown.err).toContain("エージェントがない: carol（いるもの: secretary, alice）");
    const blank = run(["send", "alice", "   ", "--workspace", ws]);
    expect(blank.code).toBe(1);
    expect(blank.err).toContain("本文が空");
    const path = run(["send", "../alice", "本文", "--workspace", ws]);
    expect(path.code).toBe(1);
    expect(path.err).toContain("エージェントがない: ../alice");
    expect(queued(ws)).toEqual([]);
  });

  test("定義の無いフォルダ（agent.md がない）は宛先にしない", () => {
    const ws = workspace();
    mkdirSync(join(ws, "agents", "empty"), { recursive: true });
    const r = run(["send", "empty", "本文", "--workspace", ws]);
    expect(r.code).toBe(1);
    expect(r.err).toContain("いるもの: secretary, alice");
    expect(queued(ws)).toEqual([]);
  });

  test("ワークスペースが無ければ、既存のコマンドと同じ文で終了コード 2", () => {
    const r = run(["send", "alice", "本文"]);
    expect(r.code).toBe(2);
    expect(r.err).toContain("ワークスペースが見つからない");
    expect(r.err).toContain("hisho init");
  });
});

describe("--workspace の書き方", () => {
  test("--workspace=<dir> でも、宛先と本文に混ざらない", () => {
    const ws = workspace();
    const r = run(["send", "alice", "本文", `--workspace=${ws}`]);
    expect(r.code).toBe(0);
    const files = queued(ws);
    expect(JSON.parse(readFileSync(join(ws, "data", "send", files[0]), "utf8")).body).toBe("本文");
    expect(existsSync(join(ws, "data", "send"))).toBe(true);
  });
});

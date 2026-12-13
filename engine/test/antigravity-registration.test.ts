// 中継の登録（registration.ts）の読み書き。agy の設定は利用者のものなので、読めないときは触らない。
// 実機（#229）で踏んだ 2 つを再現する：PowerShell 5.1 の `Set-Content -Encoding UTF8` が書いた BOM 付きの
// mcp_config.json を読めずに登録が飛ばされたこと、agy の片付けで 0 バイトになった mcp_config.json を
// 壊れていると扱って登録が飛ばされたこと
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mcpConfigIn, registerTools, settingsIn } from "../lib/adapters/antigravity/registration.ts";

const root = mkdtempSync(join(tmpdir(), "aw-antigravity-reg-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

let seq = 0;
const fresh = () => {
  const home = join(root, `home-${++seq}`);
  mkdirSync(join(home, ".gemini", "config"), { recursive: true });
  mkdirSync(join(home, ".gemini", "antigravity-cli"), { recursive: true });
  return home;
};

const bridge = { command: "/hisho/current/bin/bun", args: ["/hisho/current/engine/lib/adapters/antigravity/bridge.ts"] };

describe("中継の登録", () => {
  test("BOM 付きの設定でも読み、利用者の項目を残して登録し、BOM 無しで書き戻す", () => {
    const home = fresh();
    const mcpPath = mcpConfigIn(home);
    writeFileSync(mcpPath, `\uFEFF${JSON.stringify({ mcpServers: { mine: { command: "x", args: ["y"] } } }, null, 2)}\n`);
    writeFileSync(settingsIn(home), `\uFEFF${JSON.stringify({ allowNonWorkspaceAccess: true, permissions: { allow: ["read_file(*)"] } })}\n`);
    const logs: string[] = [];
    registerTools(home, bridge, (s) => logs.push(s));
    expect(logs).toEqual([]);

    const text = readFileSync(mcpPath, "utf8");
    expect(text.startsWith("\uFEFF")).toBe(false);
    const cfg = JSON.parse(text);
    expect(cfg.mcpServers.mine).toEqual({ command: "x", args: ["y"] });
    expect(cfg.mcpServers.workspace).toEqual(bridge);

    const st = JSON.parse(readFileSync(settingsIn(home), "utf8"));
    expect(st.allowNonWorkspaceAccess).toBe(true);
    expect(st.permissions.allow).toEqual(["read_file(*)", "mcp(workspace/*)"]);
  });

  test("空白だけ（0 バイトを含む）の設定は、項目が無いのと同じに扱って登録する", () => {
    for (const body of ["", "\n  \n"]) {
      const home = fresh();
      const mcpPath = mcpConfigIn(home);
      writeFileSync(mcpPath, body); // agy の片付けで空になることがある（実機で踏んだ）
      const logs: string[] = [];
      registerTools(home, bridge, (s) => logs.push(s));
      expect(logs).toEqual([]); // 空は壊れではないので、log に残さない
      expect(JSON.parse(readFileSync(mcpPath, "utf8")).mcpServers.workspace).toEqual(bridge);
    }
  });

  test("会話の道具を eager で登録する（agy の既定は lazy で、道具の一覧に並ばない）。前の会話の名前は残さない", () => {
    const home = fresh();
    const mcpPath = mcpConfigIn(home);
    const eager = (names: string[]) => ({ ...bridge, tools: names });
    registerTools(home, eager(["send", "list_agents"]), () => {});
    expect(JSON.parse(readFileSync(mcpPath, "utf8")).mcpServers.workspace.tools).toEqual({
      send: { eager: true },
      list_agents: { eager: true },
    });
    // 次の会話の道具が減ったら、前の会話の名前は残さない（居ない道具を一覧に出さない）
    registerTools(home, eager(["send"]), () => {});
    expect(JSON.parse(readFileSync(mcpPath, "utf8")).mcpServers.workspace.tools).toEqual({ send: { eager: true } });
    // 道具を渡さない会話では tools を書かない
    registerTools(home, bridge, () => {});
    expect(JSON.parse(readFileSync(mcpPath, "utf8")).mcpServers.workspace.tools).toBeUndefined();
  });

  test("口の場所は登録の env に書く（agy は登録の env を子に注入する。親の env を写すかは未確認）", () => {
    const home = fresh();
    const mcpPath = mcpConfigIn(home);
    registerTools(home, { ...bridge, env: { HISHO_AGY_MCP: "/tmp/中継の口.json" } }, () => {});
    expect(JSON.parse(readFileSync(mcpPath, "utf8")).mcpServers.workspace.env).toEqual({ HISHO_AGY_MCP: "/tmp/中継の口.json" });
  });

  test("JSON として読めない設定は書き換えず、先頭の本文を添えて理由を残す", () => {
    const home = fresh();
    const mcpPath = mcpConfigIn(home);
    const broken = `\uFEFF{ "mcpServers": `;
    writeFileSync(mcpPath, broken);
    const logs: string[] = [];
    registerTools(home, bridge, (s) => logs.push(s));

    expect(readFileSync(mcpPath, "utf8")).toBe(broken); // 触っていない（BOM もそのまま）
    expect(logs.length).toBe(1);
    expect(logs[0]).toContain("JSON として読めない");
    expect(logs[0]).toContain(`先頭: ${JSON.stringify(broken.replace(/^\uFEFF/, "").slice(0, 30))}`);
  });
});

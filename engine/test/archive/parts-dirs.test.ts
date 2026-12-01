import "./preload.ts";
// 部品を読む場所の計画（lib/parts-dirs.ts）：ワークスペースは hisho の家の記録だけで決める・.core の様子で読む場所が変わる
import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addCoreHint, CORE_MISSING_HINT, partsAdaptersDir, partsCoreLink, partsWorkspace, planAdapterDirs } from "../../lib/archive/lib/parts-dirs.ts";
import { readHomeConfig } from "../../lib/boot/home.ts";

// 疑似の hisho の家（config.json に text をそのまま書く）
function homeWith(text: string | null) {
  const local = mkdtempSync(join(tmpdir(), "parts-dirs-"));
  if (text !== null) { mkdirSync(join(local, "hisho"), { recursive: true }); writeFileSync(join(local, "hisho", "config.json"), text); }
  return { LOCALAPPDATA: local, XDG_DATA_HOME: local } as Record<string, string>;
}

describe("partsWorkspace：hisho init が覚えた場所だけ", () => {
  test("記録の workspace を返す。--workspace 相当の環境変数 HISHO_WORKSPACE があっても、記録が勝つ。記録がなければ環境変数は見ない", () => {
    const env = homeWith(JSON.stringify({ workspace: "C:\ws\記録" }));
    expect(partsWorkspace({ ...env, HISHO_WORKSPACE: "C:\ws\環境変数" })).toBe("C:\ws\記録");
    expect(partsWorkspace({ ...homeWith(null), HISHO_WORKSPACE: "C:\ws\環境変数" })).toBeUndefined();
  });
  test("boot/home.ts の readHomeConfig と同じ読み方（BOM つき・壊れた JSON・配列・空・文字列でない値）", () => {
    const cases = [
      JSON.stringify({ workspace: "C:\ws\a" }),
      "\uFEFF" + JSON.stringify({ workspace: "C:\ws\bom" }),
      "{壊れた", "[]", "null", JSON.stringify({ workspace: "" }), JSON.stringify({ workspace: 3 }), JSON.stringify({ other: 1 }), null,
    ];
    for (const text of cases) {
      const env = homeWith(text);
      const boot = readHomeConfig(env as never).workspace;
      expect(partsWorkspace(env), String(text)).toBe(typeof boot === "string" && boot ? boot : undefined);
    }
  });
});

describe("planAdapterDirs：同梱 → ワークスペース", () => {
  const ws = "C:\ws";
  const st = (link: boolean) => () => ({ isSymbolicLink: () => link });
  test("記録がなければ同梱だけ", () => {
    const p = planAdapterDirs({ bundled: "B", workspace: undefined, lstat: () => null });
    expect(p.dirs).toEqual(["B"]);
    expect(p.errors).toEqual([]);
  });
  test(".core がまだなくても、.core がジャンクションでも、同梱のあとにワークスペースの receivers/adapters/ を読む", () => {
    expect(planAdapterDirs({ bundled: "B", workspace: ws, lstat: () => null }).dirs).toEqual(["B", partsAdaptersDir(ws)]);
    const p = planAdapterDirs({ bundled: "B", workspace: ws, lstat: st(true) });
    expect(p.dirs).toEqual(["B", partsAdaptersDir(ws)]);
    expect(p.core).toBe(partsCoreLink(ws));
  });
  test(".core が普通のフォルダなら、ワークスペースの部品は読まず（古い核の写しで版が混ざらない）、理由と消し方を errors に返す", () => {
    const p = planAdapterDirs({ bundled: "B", workspace: ws, lstat: st(false) });
    expect(p.dirs).toEqual(["B"]);
    expect(p.errors.length).toBe(1);
    expect(p.errors[0]!.dir).toBe(partsCoreLink(ws));
    expect(p.errors[0]!.error).toContain("消せば");
  });
});

describe("addCoreHint：.core がまだないときの案内", () => {
  const errs = [{ dir: "d1", error: "Cannot find module '../../.core/adapters/api.ts'" }, { dir: "d2", error: "壊れている" }];
  test(".core がなければ、.core に触れる理由だけに案内を足す。あれば足さない・.core の記録がなければ足さない", () => {
    const out = addCoreHint(errs, "C:\ws\receivers\.core", () => null);
    expect(out[0]!.error).toContain(CORE_MISSING_HINT);
    expect(out[1]!.error).toBe("壊れている");
    expect(addCoreHint(errs, "C:\ws\receivers\.core", () => ({ isSymbolicLink: () => true }))).toEqual(errs);
    expect(addCoreHint(errs, null, () => null)).toEqual(errs);
    expect(CORE_MISSING_HINT).toContain("supervise stop");
  });
});

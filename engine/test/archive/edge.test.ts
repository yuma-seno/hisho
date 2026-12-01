import "./preload.ts";
// Edge の場所の決め方（settings.json の edgePath → 既定の 2 か所 → 見つからなければ止まる）。存在の確認は差し替えて、本物のファイルは見ない
import { describe, expect, test } from "bun:test";
import { resolveEdgeExe } from "../../lib/archive/lib/paths.ts";

const X86 = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const X64 = "C:/Program Files/Microsoft/Edge/Application/msedge.exe";
const has = (...ps: string[]) => (p: string) => ps.includes(p);

describe("Edge の場所", () => {
  test("edgePath があればそれを使う（既定の場所にもあっても）", () => {
    expect(resolveEdgeExe("D:/edge/msedge.exe", has("D:/edge/msedge.exe", X86))).toBe("D:/edge/msedge.exe");
  });
  test("edgePath のファイルがなければ、既定に逃げず edgePath を直すよう伝えて止まる", () => {
    expect(() => resolveEdgeExe("D:/edge/msedge.exe", has(X86))).toThrow(/edgePath（D:\/edge\/msedge.exe）/);
  });
  test("edgePath がなければ (x86) を先に探す", () => {
    expect(resolveEdgeExe(undefined, has(X86, X64))).toBe(X86);
  });
  test("(x86) になければ Program Files を使う", () => {
    expect(resolveEdgeExe(undefined, has(X64))).toBe(X64);
  });
  test("どちらにもなければ、edgePath に書くよう伝えて止まる", () => {
    expect(() => resolveEdgeExe(undefined, has())).toThrow(/settings\.json の edgePath に書く/);
  });
});

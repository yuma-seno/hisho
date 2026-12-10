import "./preload.ts";
// Edge の場所の決め方（settings.json の edgePath → 既定の場所を順に → 見つからなければ止まる）。存在の確認は差し替えて、本物のファイルは見ない
// （候補は OS ごとに違うので、os.edgeCandidates() を使って試す。Windows は msedge.exe の 2 か所、Mac・Linux は posix.ts の並び）
import { describe, expect, test } from "bun:test";
import { resolveEdgeExe } from "../../lib/archive/lib/paths.ts";
import { os } from "../../lib/archive/lib/os/index.ts";

const CANDS = os.edgeCandidates();
const has = (...ps: string[]) => (p: string) => ps.includes(p);

describe("Edge の場所", () => {
  test("edgePath があればそれを使う（既定の場所にもあっても）", () => {
    const exe = "D:/edge/msedge.exe";
    expect(resolveEdgeExe(exe, has(exe, CANDS[0]))).toBe(exe);
  });
  test("edgePath のファイルがなければ、既定に逃げず edgePath を直すよう伝えて止まる", () => {
    expect(() => resolveEdgeExe("D:/edge/msedge.exe", has(CANDS[0]))).toThrow(/edgePath（D:\/edge\/msedge.exe）/);
  });
  test("edgePath がなければ、候補の順に探す", () => {
    expect(resolveEdgeExe(undefined, has(...CANDS))).toBe(CANDS[0]);
  });
  test("先の候補になければ、次の候補を使う", () => {
    expect(resolveEdgeExe(undefined, has(CANDS[1]))).toBe(CANDS[1]);
  });
  test("どこにもなければ、edgePath に書くよう伝えて止まる", () => {
    expect(() => resolveEdgeExe(undefined, has())).toThrow(/settings\.json の edgePath に書く/);
  });
});

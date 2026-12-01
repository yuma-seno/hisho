// hisho archive の入口（lib/archive/lib/dispatch.ts）。main.ts は引数を 1 つだけ渡して呼ぶので、既定の引数のまま動くこと（test/archive は流さないので、ここに置く）
import { describe, expect, test } from "bun:test";
import { archiveMain } from "../lib/archive/lib/dispatch.ts";
import { resolveScript } from "../lib/archive/lib/resolve-script.ts";
import { RELEASE_HOWTO } from "../lib/archive/shared/browser/ws-hold.ts";

describe("hisho archive の入口", () => {
  test("既定の引数のまま呼べる（supervise に restart・stop がなければ 2 で戻り、子は起こさない）", async () => {
    const err: string[] = [];
    const code = await archiveMain(["supervise"], { log: () => {}, err: (s) => err.push(s) });
    expect(code).toBe(2);
    expect(err.join("\n")).toContain("restart か stop");
  });
  test("名前なしは 2、--help は 0（既定の io のまま）", async () => {
    const lines: string[] = [];
    const orig = console.log;
    console.log = (s: string) => void lines.push(String(s));
    try {
      expect(await archiveMain(["--help"])).toBe(0);
      expect(await archiveMain([])).toBe(2);
    } finally {
      console.log = orig;
    }
    expect(lines[0]).toContain("ws-leak");
  });
  test("ws-leak の解き方の案内に書いたコマンドは、実際に呼べる名前になっている", async () => {
    const m = RELEASE_HOWTO.match(/hisho archive (\S+) release/);
    expect(m).not.toBeNull();
    const r = await resolveScript(m![1], { adapters: async () => [] });
    expect("script" in r && r.script.endsWith("ws-leak.ts")).toBe(true);
  });
});

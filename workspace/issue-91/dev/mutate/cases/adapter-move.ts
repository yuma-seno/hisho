// 受信の部品をワークスペースへ移した動き（読む場所・.core の見回り・見本の試験の手本）の変異試験。守る動きを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/adapter-move.ts
// archive の試験は preload の都合で 1 ファイルずつ流す（README のとおり）
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${w}`, f] });
const PD = "engine/lib/archive/lib/parts-dirs.ts";
const RG = "engine/lib/archive/adapters/registry.ts";
const PP = "engine/lib/app/parts-patrol.ts";
const RC = "engine/lib/app/receiver.ts";
const CL = "engine/lib/archive/lib/core-link.ts";
const GS = "engine/lib/archive/adapters/github/source.ts";
const GH = "engine/lib/archive/adapters/github/gh.ts";
const m = (file: string, label: string, from: string, to: string) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "install", "package.json", "bunfig.toml"],
  tests: (w: string) => [
    "engine/test/archive/parts-dirs.test.ts",
    "engine/test/archive/registry.test.ts",
    "engine/test/receiver.test.ts",
    "engine/test/parts-patrol.test.ts",
    "engine/test/wiring.test.ts",
    "engine/lib/archive/adapters/github/source.test.ts",
  ].map((f) => T(w, f)),
  killMs: 90000,
  mutations: [
    // 1 ワークスペースは hisho init の記録だけで決める
    m(PD, "partsWorkspace：環境変数 HISHO_WORKSPACE も見る", '  try {\n    const raw = readFileSync(join(stage.hishoHome(env), "config.json"), "utf8");', '  if (env.HISHO_WORKSPACE) return env.HISHO_WORKSPACE;\n  try {\n    const raw = readFileSync(join(stage.hishoHome(env), "config.json"), "utf8");'),
    // 2 同梱 → ワークスペースの順（あとが勝つ）
    m(PD, "planAdapterDirs：順を逆にする（同梱が勝つ）", "dirs: [bundled, partsAdaptersDir(workspace)]", "dirs: [partsAdaptersDir(workspace), bundled]"),
    // 3 古い家の adapters は読まない
    m(RG, "loadAdapters：古い家の adapters も読む", "  return loadAdaptersFromPlan(plan);\n}\n\n// 読み取りだけ", '  return loadAdaptersFromPlan({ ...plan, dirs: [...plan.dirs, join((await import("../../../../install/stage.cjs")).hishoHome(env), "chat-archive", "adapters")] });\n}\n\n// 読み取りだけ'),
    // 4 .core が普通のフォルダなら読まない
    m(PD, "planAdapterDirs：.core が普通のフォルダでもワークスペースを読む", "if (st && !st.isSymbolicLink())\n    return", "if (false)\n    return"),
    // 5 親が今の版でも、見回りを毎回呼ぶ
    m(RC, "receiver：親が今の版なら .core の見回りをしない", "      d.parts();\n      const pid = d.holder();", "      const pid = d.holder();\n      if (!(pid > 0 && d.isParent(pid) !== false && d.parentVersion() !== null && d.sameVersion(d.parentVersion()!, d.myVersion()))) d.parts();"),
    // 6 .core の先は今の版の固定のパス
    m(CL, "ensureCoreLink：先に固定のパスを使わず実の根を使う", "opts.target ?? links?.coreTarget ?? realRoot()", "opts.target ?? realRoot()"),
    // 7 見回りは投げず、異常を上げ、直れば下げる
    m(PP, "見回り：失敗で投げる", "      } catch (e) {\n        try {", "      } catch (e) {\n        throw e;\n        try {"),
    m(PP, "見回り：普通のフォルダでも異常を上げない", "if (e instanceof NotLinkError) d.alerts.raise(", "if (e instanceof NotLinkError) void ("),
    m(PP, "見回り：直っても異常を下げない", "d.alerts.resolve(PARTS_ALERT,", "void (PARTS_ALERT,"),
    // 8 見本の試験が守る動き
    m(GS, "github 見本：前に見た時刻の確かめをやめる（同じ行を読み直す）", "if (last && b.t <= last) return;", ""),
    m(GH, "github 見本：守りの外の道を通す", "|| !isAllowedPath(args[4]) ||", "||"),
    m(GH, "github 見本：GET 以外を通す", 'args[2] !== "GET" ||', "false ||"),
  ],
};

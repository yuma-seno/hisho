// hrv1（uninstall・stage の current 差し替え）の変異試験。守る動きを 1 か所ずつ壊す。
//   bun dev/mutate/mutate.ts dev/mutate/cases/hrv1.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根（t225 で保存庫がエンジンへ入ったので、道具のフォルダはもう無い）
  copy: ["engine", "install", "package.json", "bunfig.toml"],
  tests: (w: string) => [
    T(w, "uninstall.test.ts"),
    T(w, "stage.test.ts"),
    T(w, "update-cmd.test.ts"),
  ],
  killMs: 120000,
  mutations: [
    // 1 リンクの先を消さない
    { file: "install/uninstall.cjs", label: "1：removeEntry が lstat でなく stat（リンクを辿って先を消す）", from: "st = fs.lstatSync(p);\n  } catch {\n    return false;", to: "st = fs.statSync(p);\n  } catch {\n    return false;" },
    { file: "install/uninstall.cjs", label: "1：versions 自体がリンクでも一覧を読んで消す", from: "if (isLink(fs, vdir)) {", to: "if (false) {" },
    { file: "install/uninstall.cjs", label: "1：versions\\<版> がリンクでも普通に消す（.complete を先の中で消す）", from: "      if (isLink(fs, p)) {", to: "      if (false) {" },
    // 8 空の versions を残さない・何も無いときに消したと言わない
    { file: "install/uninstall.cjs", label: "8：versions が空なら消さない", from: "if (!failed.some((f) => f.path.startsWith(vdir))) attempt(vdir, () => removeEntry(fs, vdir));", to: "if (vers.length && !failed.some((f) => f.path.startsWith(vdir))) attempt(vdir, () => removeEntry(fs, vdir));" },
    { file: "install/uninstall.cjs", label: "8：在るかを見ず、何でも消したことにする", from: "if (fn()) removed.push(p);", to: "fn(), removed.push(p);" },
    // 2 形が崩れても登録を外す・--workspace を渡す
    { file: "engine/lib/boot/uninstall-run.ts", label: "2：形が崩れたら ws ごと null（登録を外さない）", from: "ws: found, //", to: "ws: found && isWorkspace(found) ? found : null, //" },
    { file: "engine/lib/boot/uninstall-run.ts", label: "2：--workspace を読まない", from: "resolveWorkspace(argv, env)", to: "resolveWorkspace([], env)" },
    { file: "install/uninstall.cjs", label: "2：エンジンに引数を渡さない（本体）", from: 'run(bun, [main, "uninstall", ...args], {', to: 'run(bun, [main, "uninstall"], {' },
    { file: "install/uninstall.cjs", label: "2：エンジンに引数を渡さない（一覧）", from: '[main, "uninstall", "--list", ...args]', to: '[main, "uninstall", "--list"]' },
    { file: "install/hisho.cjs", label: "2：hisho.cjs が argv を落とす", from: "{ args: argv.slice(1) }", to: "{}" },
    { file: "engine/lib/boot/uninstall.ts", label: "2：形が崩れていてもサーバー停止を呼ぶ", from: "if (d.ws && d.wsReady) step(", to: "if (d.ws) step(" },
    { file: "engine/lib/boot/uninstall.ts", label: "2：形が崩れたら自動起動も外さない", from: 'if (d.ws) step("ログオン時の自動起動を外す"', to: 'if (d.ws && d.wsReady) step("ログオン時の自動起動を外す"' },
    // 3 外す順（サーバー停止 → 保存庫の親・収集役の停止 → 自動起動を外す）
    {
      file: "engine/lib/boot/uninstall.ts",
      label: "3：自動起動を外すのを、保存庫の親・収集役を止める前にする",
      from: [
        'if (d.platform === "win32" && d.archiveHomeExists()) step("チャットの保存庫の親・収集役を止める", () => exec(d.selfCmd("archive", "supervise", "stop")));\n\n  if (d.ws) step("ログオン時の自動起動を外す", () => d.autostartOff(d.ws!) || "登録は無かった");',
      ],
      to: [
        'if (d.ws) step("ログオン時の自動起動を外す", () => d.autostartOff(d.ws!) || "登録は無かった");\n\n  if (d.platform === "win32" && d.archiveHomeExists()) step("チャットの保存庫の親・収集役を止める", () => exec(d.selfCmd("archive", "supervise", "stop")));',
      ],
    },
    // 5 current が無いままにならない
    { file: "install/stage.cjs", label: "5：退けた current を置く前に消す（旧の動き）", from: "              retired.push(o);", to: "              retired.push(o);\n              rmQuiet(fs, o);" },
    { file: "install/stage.cjs", label: "5：置けなくても退けた current を戻さない", from: "renameRetry(c, retired[retired.length - 1], cur); //", to: "void 0; //" },
    { file: "install/stage.cjs", label: "5：失敗したときに戻せなくても退けたものを消す", from: "            retired.pop(); // 戻せない", to: "            // 戻せない" },
  ],
};

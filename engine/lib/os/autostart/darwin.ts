// Mac：~/Library/LaunchAgents に LaunchAgent（試していない）
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { type Autostart, type Deps, run as realRun, testDir, wsId } from "./shared.ts";

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const label = (ws: string) => `com.${wsId(ws)}`;

// plist の中身（start は動かす命令。path・home は動かすときの環境）
export function plist(o: { label: string; start: string[]; ws: string; log: string; path: string; home: string }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${xml(o.label)}</string>
  <key>ProgramArguments</key><array>${o.start.map((a) => `<string>${xml(a)}</string>`).join("")}</array>
  <key>WorkingDirectory</key><string>${xml(o.ws)}</string>
  <key>RunAtLoad</key><true/>
  <key>AbandonProcessGroup</key><true/>
  <key>EnvironmentVariables</key><dict><key>PATH</key><string>${xml(o.path)}</string><key>HOME</key><string>${xml(o.home)}</string></dict>
  <key>StandardOutPath</key><string>${xml(o.log)}</string>
  <key>StandardErrorPath</key><string>${xml(o.log)}</string>
</dict>
</plist>
`;
}

// uid：launchctl の gui/<uid>（試験で差し替える。Windows には process.getuid が無い）
export function makeDarwin(d: Deps & { uid?: () => number } = {}): Autostart {
  const run = d.run ?? realRun;
  const uid = d.uid ?? (() => process.getuid!());
  const entryPath = (ws: string) => join(d.dir ?? testDir() ?? join(homedir(), "Library", "LaunchAgents"), `${label(ws)}.plist`);
  return {
    on(ws, cmd) {
      const file = entryPath(ws);
      mkdirSync(join(file, ".."), { recursive: true });
      writeFileSync(file, plist({ label: label(ws), start: cmd("start", "--workspace", ws), ws, log: join(ws, "data", "autostart.log"), path: process.env.PATH ?? "", home: homedir() }));
      if (!testDir()) run(["launchctl", "bootstrap", `gui/${uid()}`, file]); // 既に載っていれば失敗するが、ファイルは書けている
      return file;
    },
    off(ws) {
      const file = entryPath(ws);
      if (!existsSync(file)) return "";
      if (!testDir()) run(["launchctl", "bootout", `gui/${uid()}/${label(ws)}`]);
      rmSync(file, { force: true });
      return file;
    },
    status(ws) {
      const file = entryPath(ws);
      return existsSync(file) ? file : "";
    },
  };
}
export const darwin = makeDarwin();

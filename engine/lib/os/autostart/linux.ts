// Linux：ユーザー単位の systemd（~/.config/systemd/user。試していない）
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { die } from "../../core/util.ts";
import { type Autostart, type Deps, run as realRun, testDir, wsId, wsLabel } from "./shared.ts";

const q = (s: string) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`; // systemd の値の引用

const unitName = (ws: string) => `${wsId(ws)}.service`;

// ユニットの中身（start・stop は動かす命令）
export function unit(o: { description: string; ws: string; path: string; start: string[]; stop: string[] }) {
  return `[Unit]
Description=${o.description}

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=${q(o.ws)}
Environment=${q(`PATH=${o.path}`)}
ExecStart=${o.start.map(q).join(" ")}
ExecStop=${o.stop.map(q).join(" ")}

[Install]
WantedBy=default.target
`;
}

export function makeLinux(d: Deps = {}): Autostart {
  const run = d.run ?? realRun;
  const entryPath = (ws: string) => join(d.dir ?? testDir() ?? join(process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config"), "systemd", "user"), unitName(ws));
  return {
    on(ws, cmd) {
      const file = entryPath(ws);
      mkdirSync(join(file, ".."), { recursive: true });
      writeFileSync(file, unit({ description: wsLabel(ws), ws, path: process.env.PATH ?? "", start: cmd("start", "--workspace", ws), stop: cmd("stop", "--workspace", ws) }));
      if (!testDir()) {
        run(["systemctl", "--user", "daemon-reload"]);
        const r = run(["systemctl", "--user", "enable", unitName(ws)]);
        if (r.code) die(`systemd に登録できなかった: ${r.text}`);
      }
      return file;
    },
    off(ws) {
      const file = entryPath(ws);
      if (!existsSync(file)) return "";
      if (!testDir()) run(["systemctl", "--user", "disable", unitName(ws)]);
      rmSync(file, { force: true });
      if (!testDir()) run(["systemctl", "--user", "daemon-reload"]);
      return file;
    },
    status(ws) {
      const file = entryPath(ws);
      return existsSync(file) ? file : "";
    },
  };
}
export const linux = makeLinux();

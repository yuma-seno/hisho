// タスクトレイのアイコン（Windows・Mac・Linux。npm の systray2）。見守り役が起こし、見守り役が終わると消える。設計は docs/dev/design.md の「見守り役」。
// - この tray.ts は、頼みを受けて動かす側：メニューの操作（頼みのファイルを置く・消す）・アイコンの書き出し・サーバーからの読み取り・状態の持ち方。
//   メニューの中身は tray-menu.ts（純粋）、systray2 に出す部分は tray-systray.ts（backend）。
// - アイコンの右下の印で、サーバーの状態を見せる（動作中・一時停止・起こし直し中・落ちた。絵は tray-icon.ts が描く）。
// - クリックで標準のメニュー。エージェントの行は 10 秒ごとに読み直す。
// - 一時停止・再開・起こし直す・終了は、コマンドと同じく頼みのファイルを置く・消すだけ（サーバーと見守り役が見つけて動く）。
// - Mac・Linux は試していない。出せない環境では、決まった時間で諦める（サーバーの見守りは続ける）。
import { spawn } from "node:child_process";
import { mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { log } from "../../core/util.ts";
import { openArgs, trayIconFormat } from "../desktop.ts";
import { type Badge, decodePng, encodePng, ICO_SIZES, render, toIco } from "./icon.ts";
import { type Agent, BADGE, byLastActive, menuOf, PHASE_LABEL, type Phase, stopped } from "./menu.ts";
import { type Backend, type IconFiles, startSystray, withTimeout } from "./systray.ts";

function openWith(target: string, text = false) {
  const [cmd, args] = openArgs(target, text);
  const p = spawn(cmd, args, { detached: true, stdio: "ignore", windowsHide: !text });
  p.on("error", (e) => log(`開けなかった（${cmd}）：${e}`));
  p.unref();
}
// 置き場所（paths.ts を読まず、呼ぶ側が渡す。試験は一時フォルダを渡す）。data はアイコンの置き場の親、pause・restart・stop は頼みのファイル
// publicFile は画面のファイルの読み出し（boot/assets.ts。os は boot を読まないので、呼ぶ側が渡す）
export type Places = { root: string; data: string; log: string; pause: string; restart: string; stop: string; publicFile: (rel: string) => Blob | null };
const rm = (f: string) => {
  try {
    unlinkSync(f);
  } catch {}
};

// メニューの操作。phase は押したときの状態（止まっているときの「起こし直す」は再開と同じ）
export function act(id: string, phase: Phase, url: string, p: Places, open: (target: string, text?: boolean) => void = openWith) {
  if (id === "open") return open(url);
  if (id === "log") return open(p.log, true);
  if (id === "folder") return open(p.root);
  if (id === "pause") return writeFileSync(p.pause, "");
  if (id === "resume") return rm(p.pause);
  if (id === "restart") return stopped(phase) ? rm(p.pause) : writeFileSync(p.restart, "");
  if (id === "quit") return writeFileSync(p.stop, "");
}

// 状態ごとのアイコンを dir（呼ぶ側が決める。本体は data/tray/）に書く（Windows は .ico、Mac・Linux は PNG）。元の絵は画面のファイル（publicFile。exe のときは埋め込みから）。
// 元の絵を読めない（デコードできない）ときは、印なしの元の絵
export async function writeIcons(dir: string, publicFile: Places["publicFile"]): Promise<IconFiles> {
  mkdirSync(dir, { recursive: true });
  const file = publicFile("icon-192.png");
  if (!file) throw new Error("画面のファイル icon-192.png が無い");
  const png = Buffer.from(await file.arrayBuffer());
  const files = {} as IconFiles;
  let src: ReturnType<typeof decodePng> | null = null;
  try {
    src = decodePng(png);
  } catch (e) {
    log(`トレイのアイコンに印を描けない（印なしで出す）：${e}`);
  }
  for (const b of ["running", "paused", "restarting", "crashed"] as Badge[]) {
    const ico = join(dir, `${b}.ico`), big = join(dir, `${b}.png`);
    writeFileSync(ico, toIco(src ? ICO_SIZES.map((size) => ({ size, png: encodePng(render(src!, size, b)) })) : [{ size: 192, png }]));
    writeFileSync(big, src ? encodePng(render(src, 96, b)) : png);
    files[b] = { ico, png: big };
  }
  return files;
}

// サーバーからエージェントの一覧と状態を読む（読むだけ。画面と同じ API）
export async function fetchAgents(url: string): Promise<Agent[] | null> {
  try {
    const r = await fetch(url + "api/sessions", { signal: AbortSignal.timeout(3000) });
    if (!r.ok) return null;
    const j = (await r.json()) as { agents?: (Agent & { tasks?: { fg?: boolean }[] })[] };
    // 裏の処理の数（会話が待っているサブエージェントは、裏ではないので数えない）
    return byLastActive((j.agents ?? []).map(({ name, label, activity, lastTs, tasks }) => ({ name, label, activity, lastTs, tasks: Array.isArray(tasks) ? tasks.filter((t) => !t?.fg).length : 0 })));
  } catch {
    return null;
  }
}

export type Tray = { set(phase: Phase): void; stop(): Promise<void>; helperPid?(): number | undefined };

// 出せない環境や、部品がないときは何もしない（サーバーの見守りは続ける）
export function startTray(url: string, places: Places, startBackend: typeof startSystray = startSystray): Tray {
  let phase: Phase = "starting", since = Date.now(), agents: Agent[] = [], backend: Backend | null = null, closing = false;
  const run = (id: string) => {
    try {
      act(id, phase, url, places);
    } catch (e) {
      log(`トレイの操作に失敗した：${e}`);
    }
  };
  const show = () => backend?.show(menuOf(phase, since, agents), BADGE[phase], `ワークスペース（${PHASE_LABEL[phase]}）`);
  const refresh = async () => {
    if (phase === "running") agents = (await fetchAgents(url)) ?? agents;
    if (!closing) show();
  };
  // エージェントの一覧と状態・稼働時間を 10 秒ごとに読み直す
  const timer = setInterval(() => void refresh(), 10_000);
  void (async () => {
    let icons: IconFiles;
    try {
      icons = await writeIcons(join(places.data, "tray"), places.publicFile);
      if (closing) return clearInterval(timer); // アイコンを書いている間に止められたら、トレイの補助プロセスを起こさない
    } catch (e) {
      clearInterval(timer);
      log(`トレイのアイコンを作れなかった（トレイは出さない）：${e}`);
      return;
    }
    try {
      backend = await withTimeout(startBackend(icons, run, trayIconFormat()), 10_000, "トレイ");
      if (closing) return void backend.stop();
      void refresh();
    } catch (e) {
      log(`トレイを出せなかった（サーバーはそのまま動く）：${e}`);
    }
  })();
  return {
    set(p) {
      if (p === phase || closing) return;
      if (p === "running") since = Date.now();
      phase = p;
      show();
      if (p === "running") void refresh();
    },
    helperPid: () => backend?.pid?.(),
    async stop() {
      closing = true;
      clearInterval(timer);
      await backend?.stop();
    },
  };
}

// タスクトレイを systray2 に出す部分（backend）。メニューの形は tray-menu.ts の menuOf が決め、ここはそれを systray2 の項目に写すだけ。
// 画面やトレイの部品がない環境では ready が返らないことがあるので、呼ぶ側（tray.ts）が決まった時間で諦める（withTimeout）。
import { readFileSync } from "node:fs";
import { log } from "../../core/util.ts";
import type { Badge } from "./icon.ts";
import { type MenuItem, PINNED } from "./menu.ts";

// 状態ごとのアイコンのファイル（writeIcons が書く）
export type IconFiles = Record<Badge, { ico: string; png: string }>;
// pid：補助プロセスの pid（もう終わっていれば undefined）。stop が間に合わなかったとき、呼ぶ側が止める
export type Backend = { show(menu: MenuItem[], icon: Badge, tip: string): void; stop(): Promise<void>; pid?(): number | undefined };

// 決まった時間で諦める（画面やトレイの部品がないと、systray2 が ready を返さないことがある）
export async function withTimeout<T extends Backend>(p: Promise<T>, ms: number, what: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => (timer = setTimeout(() => reject(new Error(`${what}が ${ms / 1000} 秒で起きない`)), ms)));
  try {
    return await Promise.race([p, late]);
  } catch (e) {
    void p.then((b) => b.stop()).catch(() => {}); // 遅れて起きたら消す
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

// systray2。メニューの形は最初に決め、あとは項目ごとに書き換える（systray2 は、作ったあとに項目を足せない）。
// エージェントの行は、固定の枠（PINNED の数）と残りの枠（AGENT_SLOTS 個）を作っておき、使わない枠は隠す
// （固定と残りの両方がいるときだけ間の区切りを出す。いないときは、その下の区切りも隠す）
export const AGENT_SLOTS = 40;
type SysItem = { title: string; tooltip: string; enabled?: boolean; hidden?: boolean; __id?: number; act?: string };
export async function startSystray(icons: IconFiles, run: (id: string) => void, iconKind: "png" | "ico" = "png"): Promise<Backend> {
  const { default: SysTray } = await import("systray2");
  const iconData = (b: Badge) => readFileSync(icons[b][iconKind]).toString("base64");
  const item = (): SysItem => ({ title: "", tooltip: "", enabled: true });
  const SEP = (): SysItem => ({ title: "<SEPARATOR>", tooltip: "", enabled: true }); // systray2 の区切りの決まり
  // menuOf と同じ並び
  const status = item(), open = item(), logI = item(), folder = item(), pause = item(), restart = item(), quit = item();
  const pinSlots = PINNED.map(() => ({ ...item(), hidden: true }));
  const pinSep = { ...SEP(), hidden: true };
  const slots = Array.from({ length: AGENT_SLOTS }, () => ({ ...item(), hidden: true }));
  const agentSep = { ...SEP(), hidden: true };
  const menu = { icon: iconData("restarting"), title: "", tooltip: "ワークスペース", items: [status, SEP(), ...pinSlots, pinSep, ...slots, agentSep, open, logI, folder, SEP(), pause, restart, quit], isTemplateIcon: false };
  // copyDir：補助プロセスを systray2 の版ごとの決まった場所（~/.cache/node-systray/<systray2 の版>/）に複製してから起こす。
  // 版の入った node_modules から直接起こすと、hisho をアップデートするたびに実行ファイルのパスが変わる。Windows はトレイの
  // 「タスクバーのコーナーに表示」の設定を実行ファイルのパスで覚えるので、パスが変わると別のアプリとして扱われ、設定が消える。
  // 複製先を固定の文字列にしないのは、systray2 を上げたときに古い補助プロセスを使い続けないようにするため（版が変われば場所も変わる）。
  const tray = new SysTray({ menu, debug: false, copyDir: true });
  await tray.ready();
  // 補助プロセスが落ちたあとに書くと、受け手のない EPIPE で見守り役ごと落ちるので受けておく
  type Proc = { pid?: number; exitCode?: number | null; stdin?: { on(e: string, f: (e: unknown) => void): void } };
  const proc = () => (tray as unknown as { _process?: Proc })._process;
  proc()?.stdin?.on("error", (e) => log(`トレイ（systray2）に書けない：${e}`));
  void tray.onClick((a) => {
    const id = (a.item as SysItem).act;
    if (id) run(id);
  });
  tray.onError((e) => log(`トレイのエラー：${e}`));
  const sent = new Map<SysItem, string>();
  let lastIcon = "", lastTip = "";
  const hide = (sep: SysItem, h: boolean) => {
    if (sep.hidden === h) return;
    sep.hidden = h;
    void tray.sendAction({ type: "update-item", item: sep as never });
  };
  const put = (target: SysItem, m: MenuItem | undefined) => {
    target.title = m?.label ?? "";
    target.enabled = !!m && !m.disabled && !!m.id;
    target.act = m?.id;
    target.hidden = !m;
    const key = JSON.stringify([target.title, target.enabled, target.hidden, target.act]);
    if (sent.get(target) === key) return;
    sent.set(target, key);
    void tray.sendAction({ type: "update-item", item: target as never });
  };
  return {
    show(m, badge, tip) {
      const at = m.findIndex((i) => i.id === "open");
      const rows = m.slice(2, at).filter((i) => !i.sep);
      const pin = rows.filter((i) => i.pinned), rest = rows.filter((i) => !i.pinned);
      const [o, lg, fd, , ps, rs, qt] = m.slice(at);
      put(status, m[0]);
      pinSlots.forEach((slot, i) => put(slot, pin[i]));
      hide(pinSep, !(pin.length && rest.length));
      slots.forEach((slot, i) => put(slot, rest[i]));
      hide(agentSep, !rows.length);
      put(open, o);
      put(logI, lg);
      put(folder, fd);
      put(pause, ps);
      put(restart, rs);
      put(quit, qt);
      if (badge !== lastIcon || tip !== lastTip) {
        lastIcon = badge;
        lastTip = tip;
        menu.icon = iconData(badge);
        menu.tooltip = tip;
        void tray.sendAction({ type: "update-menu", menu: menu as never });
      }
    },
    pid() {
      const p = proc();
      return p && p.exitCode == null ? p.pid : undefined;
    },
    async stop() {
      await tray.kill(false).catch(() => {});
    },
  };
}

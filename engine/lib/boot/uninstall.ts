// hisho uninstall のエンジン側（bun。node の入口 install/uninstall.cjs が、版の写しの削除の前に動かす）。
// 止める → init が登録したものを外す、の順。版の写し（<家>\versions・current）は、動いている bun.exe が自分のフォルダを消せないので、このあと node 側が消す。
// ワークスペース・データ（設定・時計の記録・保存庫の DB など）は消さない。残したものの一覧（leftoverList）を、node 側が最後に出す。
// 登録を足すとき（init の自動起動など）は、ここの steps に外す処理を足す（足し忘れると、本体を消したあとにログオンごとに失敗する登録が残る）。
import { existsSync } from "node:fs";
import { join } from "node:path";
import { chatArchiveHome, clockHome } from "../os/app-home.ts";
import { homeConfigFile } from "./home.ts";

export type Exec = (cmd: string[]) => { code: number; text: string };
export type Step = { name: string; ok: boolean; note: string };

export type UninstallDeps = {
  ws: string | null; // 覚えているワークスペースの場所（形が崩れていても入る）。決められなければ null
  wsReady: boolean; // ws が init された形か（秘書の定義がある）。偽だと hisho stop は動かせない（サーバーは止めず、登録だけ外す）
  platform: string;
  exec: Exec;
  selfCmd: (...rest: string[]) => string[]; // hisho 自身（bun main.ts …）
  archiveHomeExists: () => boolean; // 保存庫の家があるか（使っていなければ、親を止めに行かない）
  autostartOff: (ws: string) => string; // 自動起動の解除（解除したものの名前。無ければ ""。消せなければ投げる）
  log: (s: string) => void;
};

// 順番：1 サーバー（と見守り役・トレイ） → 2 保存庫のタスク（先に外す：収集役を起こし直されて .inuse が付くと、消せなくなる） → 3 保存庫の親・収集役 → 4 自動起動（空になった \hisho\ フォルダの片づけも、ここで最後に 1 回）。
// 1 つ失敗しても、あとのものは続ける（外せるものは外す）。戻り値の ok が 1 つでも偽なら、node 側は版の写しを消さず、非 0 で終わる（直して、もう一度動かせる）
export function uninstallEngine(d: UninstallDeps): Step[] {
  const out: Step[] = [];
  const step = (name: string, fn: () => string) => {
    let r: Step;
    try {
      r = { name, ok: true, note: fn() };
    } catch (e: any) {
      r = { name, ok: false, note: String(e?.message ?? e) };
    }
    out.push(r);
    d.log(`${r.ok ? "済" : "失敗"}：${name}${r.note ? `（${r.note.split("\n")[0]}）` : ""}`);
  };
  const exec = (cmd: string[]) => {
    const r = d.exec(cmd);
    if (r.code !== 0) throw new Error(`終了コード ${r.code}：${r.text.trim().split("\n").pop() ?? ""}`);
    return r.text.trim().split("\n").pop() ?? "";
  };

  if (d.ws && d.wsReady) step("サーバー（見守り役・トレイ）を止める", () => exec(d.selfCmd("stop", "--workspace", d.ws!)));
  else if (d.ws) d.log(`飛ばした：覚えているワークスペース（${d.ws}）が init された形ではないので、サーバーは止めない（自動起動の登録は外す）`);
  else d.log("飛ばした：ワークスペースが分からない（hisho init をしていない）ので、サーバーは止めない");

  if (d.platform === "win32" && d.archiveHomeExists()) step("チャットの保存庫の親・収集役を止める", () => exec(d.selfCmd("archive", "supervise", "stop")));

  if (d.ws) step("ログオン時の自動起動を外す", () => d.autostartOff(d.ws!) || "登録は無かった");

  return out;
}

export type Left = { label: string; path: string };
// 消さずに残すもの（あるものだけ。実際のパス）。ワークスペースは init が覚えた場所
export function leftoverList(ws: string | null, env: Record<string, string | undefined> = process.env, exists: (p: string) => boolean = existsSync): Left[] {
  const items: Left[] = [];
  const add = (label: string, path: string | null) => {
    if (path && exists(path)) items.push({ label, path });
  };
  if (ws) {
    add("ワークスペース（秘書とエージェントの定義・作業・記録）", ws);
    add("ワークスペースの data（サーバーのログ・会話の記録）", join(ws, "data"));
  }
  const archive = chatArchiveHome(env);
  add("hisho の設定（覚えているワークスペースの場所 config.json）", homeConfigFile(env));
  add("時計の記録（リマインド・休みの日）", clockHome(env));
  add("チャットの保存庫の家（設定・認証の跡・Edge のプロファイル）", archive);
  add("チャットの保存庫の DB（archive.db）", join(archive, "archive.db"));
  return items;
}

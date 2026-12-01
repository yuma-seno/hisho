// 常駐の子（Adapter.children）を起こすかの確かめ。親（daemon/supervise.ts）が 30 秒ごとに呼ぶ。
// 取り込み口の enabled が投げても、親は落とさない（収集役とほかの子の見張りが止まるため）。その子は「起こさない」とし、直るまで 1 回だけ記録して知らせる
import type { AdapterChild } from "./source.ts";
import type { Settings } from "./paths.ts";
import { scrubReason } from "./sources.ts";

export type ChildEnv = {
  warned: Set<string>; // 知らせ済みの子（id）。enabled が普通に返ったら外す（また投げたら、もう一度知らせる）
  log(s: string): void;
  alert(kind: string, msg: string): void; // 1 回だけ知らせる（events.jsonl の once）
};

export function childEnabled(ch: Pick<AdapterChild, "id" | "label" | "enabled">, settings: Settings | null, env: ChildEnv): boolean {
  try {
    const on = !!ch.enabled(settings);
    env.warned.delete(ch.id);
    return on;
  } catch (e) {
    if (!env.warned.has(ch.id)) {
      env.warned.add(ch.id);
      const why = scrubReason(e);
      env.log(`${ch.label}：enabled が投げたので起こさない（${why}）`);
      env.alert("child_enabled", `${ch.label}：常駐の子を起こすか確かめる処理（Adapter.children の enabled）が失敗したので、起こしていない（${why}）。部品が原因なら、直して hisho archive supervise stop（親ごと起こし直す）。設定が原因なら、直せば 30 秒以内に起きる。収集役とほかの子は動いている`);
    }
    return false;
  }
}

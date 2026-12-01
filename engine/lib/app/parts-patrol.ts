// ワークスペースの受信の部品（<ワークスペース>/receivers/）の .core を張る見回り。受信機の見回り（app/receiver.ts）が、毎分、親の様子に関わらず呼ぶ。
// .core は、部品が ../../.core/adapters/api.ts などで核を呼ぶためのジャンクション（今の版の archive の根を指す。更新で current が向き直ると、そのまま新しい版が見える）。
// 張るのはここだけ（収集役・親・hisho の道具は張らない）。receivers/ がなければ何もしない（部品を使わない人のワークスペースに、フォルダを作らない）。
// 決して投げない（親の見回りを止めない）。.core が普通のフォルダなら、触らずに [異常] を上げる（部品は読まれない）。直れば [直った]
import { NotLinkError, type LinkResult } from "../archive/lib/core-link.ts";
import type { CurrentLinks } from "../archive/lib/hisho-home.ts";

export const PARTS_ALERT = "receiver-parts";

export type PartsPatrolDeps = {
  workspace(): string | undefined; // hisho init の記録（なければ undefined）
  linkPath(workspace: string): string; // <ワークスペース>\receivers\.core
  ensure(o: { link: string; create: false; links?: CurrentLinks | null }): LinkResult; // ensureCoreLink（投げうる）
  links(): CurrentLinks | null; // 版の写しの固定のパス（版の写しでなければ null）
  alerts: { raise(key: string, msg: string): boolean; resolve(key: string, msg?: string): boolean };
  log(s: string): void;
};

export function createPartsPatrol(d: PartsPatrolDeps) {
  return {
    tick(): void {
      try {
        const ws = d.workspace();
        if (!ws) {
          d.alerts.resolve(PARTS_ALERT, "ワークスペースの記録が無くなったので、受信の部品の見回りをやめた");
          return;
        }
        const link = d.linkPath(ws);
        const r = d.ensure({ link, create: false, links: d.links() });
        if (r === "linked" || r === "relinked") d.log(`受信の部品の .core を${r === "linked" ? "張った" : "張り直した"}（${link}）`);
        d.alerts.resolve(PARTS_ALERT, r === "skipped" ? "receivers/ が無くなった" : "受信の部品の .core が張れた（普通のフォルダは無くなった）");
      } catch (e) {
        try {
          const why = String((e as Error)?.message ?? e).slice(0, 200);
          if (e instanceof NotLinkError) d.alerts.raise(PARTS_ALERT, `受信の部品：${why}。ワークスペースの部品は読まれていない（設定がワークスペースの部品を指していれば、収集役と新着の知らせが全部止まる。同梱の github も）。それを消せば、サーバーが 1 分以内に張り直す`);
          else d.alerts.raise(PARTS_ALERT, `受信の部品の .core を張れない：${why}`);
          d.log(`受信の部品の .core を張れない：${why}`);
        } catch {}
      }
    },
  };
}
export type PartsPatrol = ReturnType<typeof createPartsPatrol>;

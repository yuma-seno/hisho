// .core（今の版の道具の根へのジャンクション）を張る・張り直す。家の .core は親と子を起こす・版のずれを見るために、ワークスペースの receivers/.core は部品が ../../.core/adapters/api.ts などで核を呼ぶために使う。
// 張り直す役はサーバーの見回り（boot/archive-patrol.ts・app/parts-patrol.ts）だけ。
// 取り込みの親（supervise.ts）・収集役（collector.ts）は張り直さない（版の違う親子が .core を取り合うため）。
// 親は子を <家>/.core/… のパスで起こし、回るたびに .core の先が自分の版と違わないか見て（coreDrifted）、違えば子を止めて終わる。
// サーバーの見回りが .core 越しに新しい版の親を起こし直す。
import { existsSync, lstatSync, mkdirSync, readlinkSync, realpathSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { currentLinks, type CurrentLinks } from "./hisho-home.ts";
import { os } from "./os/index.ts";
import { CORE_LINK } from "./paths.ts";

export const PLUGIN_ROOT = resolve(import.meta.dir, "..");
const same = (a: string, b: string) => resolve(a).toLowerCase() === resolve(b).toLowerCase();
// このプラグインの根の本物の場所（.core 越しに動いていても、ジャンクションの先）
export const realRoot = (): string => realpathSync(PLUGIN_ROOT);
// 親がこれから起きるときに動く根：.core の解いた先（.core が読めなければ自分の根）。更新の待ちの間（current は新しい版へ向き直ったが、古いサーバーがまだ動いている間）は、
// 自分の根ではなく新しい版の根を返す。受信機の見回りは、親の版の印をこれと比べる（新しい版の親を古いと数えて、偽の [異常] を上げない）
export function coreTarget(opts: { link?: string; root?: string } = {}): string {
  try { return realpathSync(opts.link ?? CORE_LINK); } catch { return realpathSync(opts.root ?? PLUGIN_ROOT); }
}

// .core の先が、いまの自分の根と違う版か。先が読めない（.core がない・切れている・自分の版のフォルダが片づけられた）ときも true（古い版の親が居座らないように。見回りが、読める先を張って新しい親を起こす）
export function coreDrifted(opts: { link?: string; root?: string } = {}): boolean {
  let cur: string;
  try { cur = realpathSync(opts.link ?? CORE_LINK); } catch { return true; }
  let mine: string;
  try { mine = realpathSync(opts.root ?? PLUGIN_ROOT); } catch { return true; }
  return !same(cur, mine);
}

// 子（収集役など）を起こすスクリプトのパス：<家>/.core/<script>。.core が使えないとき（家がない・切れている）だけ、自分の根のもの。
// 版が上がって .core が張り直されたあと、子は新しい版で起きる（親は coreDrifted で終わる）
export function childScript(script: string, opts: { link?: string; root?: string } = {}): string {
  const link = opts.link ?? CORE_LINK;
  try { realpathSync(link); return join(link, script); } catch { return join(opts.root ?? PLUGIN_ROOT, script); }
}

// .core が普通のフォルダ・ファイル（利用者が置いたもの）。触らずに投げる（見回りがこの型で、[異常] の文を分ける）
export class NotLinkError extends Error {}
export type LinkResult = "linked" | "same" | "relinked" | "skipped";
// 版の写しから動いているときの .core は、版で変わらない固定の先（<hisho の家>\current\engine\lib\archive）へのジャンクション。更新で current が向き直ると、.core 越しに新しい版が見える。
// 固定の先は、先の文字列（readlinkSync）で比べる（実の先で比べると、版が上がるたびに「別の版」になって張り直してしまう）。先がまだ無くてもよい
const bare = (p: string) => resolve(p.replace(/^\\\\\?\\/, "")).toLowerCase();
// create：家がまだなければ作ってよいか（見回りは、設定のある PC でだけ呼ぶので true。false なら、家を使っていない人の PC に家を作らない）。
// 戻り値：skipped（家がない・create でない）／same（もう今の版を指している）／linked（新しく張った）／relinked（別の版を指していたのを張り直した）。
// .core が普通のフォルダなら（利用者が置いたもの）触らず投げる
export function ensureCoreLink(opts: { create?: boolean; home?: string; link?: string; target?: string; fixed?: boolean; links?: CurrentLinks | null } = {}): LinkResult {
  const link = opts.link ?? CORE_LINK;
  const home = opts.home ?? dirname(link);
  const links = opts.links !== undefined ? opts.links : opts.target === undefined ? currentLinks() : null; // links：版の写しの固定のパス（試験で差し込む。省略は今の動き方から決める）
  const fixed = opts.fixed ?? !!links;
  const target = opts.target ?? links?.coreTarget ?? realRoot();
  if (!existsSync(home)) {
    if (!opts.create) return "skipped";
    mkdirSync(home, { recursive: true });
  }
  let st;
  try { st = lstatSync(link); } catch { st = null; }
  if (st) {
    if (!st.isSymbolicLink()) throw new NotLinkError(`${link} がジャンクションでない（普通のフォルダ・ファイル）。触らない。要らなければ自分で消す`);
    let cur: string | null = null;
    try { cur = fixed ? readlinkSync(link) : realpathSync(link); } catch {} // 先が消えている（古い版のフォルダが片づけられた）
    if (cur && (fixed ? bare(cur) === bare(target) : same(cur, target))) return "same";
    os.unlinkDir(link); // 外すのはリンクだけ（中身には触れない）
  }
  os.linkDir(link, target);
  return st ? "relinked" : "linked";
}

// 親（supervise.ts）が回るたびに呼ぶ。.core の先が自分の版と違ったら、子を止めて（stop）終わる（exit。親の錠は終わるときに外れる）。戻り値：版がずれていた
// 止めたあと、サーバーの見回りが .core 越しに新しい版の親を起こす
export function exitIfDrifted(o: { drifted?: () => boolean; stop: () => void; log: (s: string) => void; exit: (code: number) => void }): boolean {
  if (!(o.drifted ?? coreDrifted)()) return false;
  o.log("家の .core が別の版を指している。子を止めて終わる（サーバーの見回りが新しい版で起こす）");
  try { o.stop(); } catch (e: any) { o.log(`子を止める途中で失敗：${e?.message ?? e}`); }
  o.exit(0);
  return true;
}

// 版の写し（<hisho の家>\versions\<版>）から動いているときの、版で変わらないパス。リポジトリから動かしているときは null（今までどおり）。
// hisho の家の決め方・写しかの判定は install/stage.cjs（エンジンと同じもの）を使う
import { join, resolve } from "node:path";
import * as stage from "../../../../install/stage.cjs";

export const PLUGIN_ROOT_DIR = resolve(import.meta.dir, "..");
// 自分（親・収集役）が動いている間、版のフォルダに使用中の印を置く（エンジンの片づけが消さないように）。写しの外（リポジトリから動かすとき）は何もしない
export const markCollectorInUse = (home: string = stage.hishoHome(), root: string = PLUGIN_ROOT_DIR) => stage.markInUse(home, resolve(root, "..", "..", ".."));
export type CurrentLinks = { coreTarget: string; bun: string };
// home：hisho の家。root：この道具の根（<版>/engine/lib/archive）
export function currentLinks(home: string = stage.hishoHome(), root: string = PLUGIN_ROOT_DIR, platform: string = process.platform): CurrentLinks | null {
  if (!stage.isVersionCopy(home, resolve(root, "..", "..", ".."))) return null;
  return { coreTarget: join(home, "current", "engine", "lib", "archive"), bun: join(home, "current", "bin", stage.bunName(platform)) };
}

// このワークスペースの設定（<ワークスペース>/data/config.json。エンジンを入れ直しても残る）
//   port        待ち受けのポート（既定 8790。--port で一時的に変えられる）
//   allowHosts  許可するホスト名。既定は空
//   version     形の番号（無い＝1。エンジンは書き足さない）。今のコードより新しい番号は、新しい版が書いたもの：読んでも書き換えない（init も書かない）。configNewer が起動の知らせに使う
import { join } from "node:path";
import { DATA } from "./paths.ts";
import { readJson } from "../core/read-text.ts";
import { CONFIG_VERSION, configIsNewer } from "./config-form.ts";

export const CONFIG_FILE = join(DATA, "config.json");

export type Config = { port: number; allowHosts: string[] };

export function readConfig(file = CONFIG_FILE): Config {
  let raw: any = {};
  try {
    raw = readJson(file);
  } catch {}
  const port = Number.isInteger(raw?.port) && raw.port > 0 && raw.port < 65536 ? raw.port : 8790;
  const allowHosts = Array.isArray(raw?.allowHosts) ? raw.allowHosts.filter((h: unknown) => typeof h === "string" && h.trim()).map((h: string) => h.trim().toLowerCase()) : [];
  return { port, allowHosts };
}

// 新しい版が書いた config.json なら、秘書に知らせる文（そうでなければ null）。port・allowHosts は今までどおり読み、どこにも書き換えない
export function configNewer(file = CONFIG_FILE): string | null {
  let raw: any;
  try {
    raw = readJson(file);
  } catch {
    return null;
  }
  const ver = configIsNewer(raw);
  if (ver === undefined) return null;
  return `data/config.json が新しい版の形（version ${ver}）だった。この版のエンジンは version ${CONFIG_VERSION} までしか読めないので、port と allowHosts だけを読み、config.json は書き換えない（hisho init もポートを書かない）。エンジンを新しい版へ上げるまで、設定の変更は効かないことがある。ユーザーに伝える`;
}


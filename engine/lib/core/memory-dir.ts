// メモリ（<ワークスペース>/memory/）はエンジンの考えで、実行体には LaunchSpec.memoryDir で渡す（置き場所を決めるのは核の側）。
// 「同じ場所か」の比べ方もここ（init・実行体の設定書きが同じものを使う）。node 標準の path だけに頼る
import { join, resolve } from "node:path";

export const memoryDir = (ws: string) => join(resolve(ws), "memory");

// 同じ場所か。大文字小文字を区別しないのは Windows だけ。末尾の区切りは無視する
export const same = (a: string, b: string, platform: string = process.platform) =>
  platform === "win32" ? resolve(a).toLowerCase() === resolve(b).toLowerCase() : resolve(a) === resolve(b);

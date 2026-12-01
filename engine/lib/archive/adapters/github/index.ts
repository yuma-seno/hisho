// GitHub の取り込み口の登録。adapters/registry.ts がこのフォルダ（adapters/github/index.ts）を見つけて読み込む（足す手間は要らない）。
// 設定（settings.json の sources）に adapter を書いた読む先だけが動く：
//   "github": { "label": "GitHub", "adapter": "github" }   （任意：intervalSec・reasons）
import type { Adapter, Deps } from "../api.ts";
import { realRun } from "./gh.ts";
import { createGithubSource } from "./source.ts";

const github: Adapter = {
  name: "github",
  create: (key, cfg, deps: Deps) => createGithubSource(key, cfg, { ...deps, run: realRun }),
};
export default github;

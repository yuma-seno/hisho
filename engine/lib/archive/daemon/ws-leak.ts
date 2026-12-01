#!/usr/bin/env bun
// WebSocket がすり抜けて、Edge を開くのを止めている印の確かめと解除（印は lib/ws-hold.ts。Edge を開く道は、どれも印があれば断られる）。
//   bun daemon/ws-leak.ts            止めているかの確認（読むだけ）
//   bun daemon/ws-leak.ts release    印を消す（収集役は次の回から Edge を開ける。収集役を起こし直す必要はない）
// 解くのは、ユーザーが判断してから（秘書・エージェントは自分では流さない）。出すのは、時刻とホスト名だけ。
import { clearHold, heldNow, RELEASE_HOWTO } from "../shared/browser/ws-hold.ts";

const cmd = Bun.argv[2];
if (cmd === "release") {
  const had = clearHold();
  console.log(had ? "解いた（次の回から Edge を開ける）" : "止めていない");
  process.exit(had ? 0 : 1);
}
if (cmd) { console.log("使い方：bun daemon/ws-leak.ts [release]"); process.exit(2); }
const h = heldNow();
console.log(h ? `${h.since ? new Date(h.since).toLocaleString("ja-JP") : "?"} から Edge を開くのを止めている（${h.detail}）。${RELEASE_HOWTO}` : "止めていない");

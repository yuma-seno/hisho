// 秘書の机の実物（置き場はファイル）。変わったら画面に配る（チャットのメッセージは中身ごと）
import { join } from "node:path";
import { fileDeskStore } from "../adapters/files/desk-store.ts";
import { Desk } from "../core/desk.ts";
import { broadcast, changed } from "../web/hub.ts";
import { agentDir, SECRETARY } from "./paths.ts";
import { log } from "../core/util.ts";

export const desk: Desk = new Desk(
  fileDeskStore(join(agentDir(SECRETARY), "desk"), log),
  (w) => {
    broadcast({ type: "desk", ...desk.snapshot() });
    if (w.chat) {
      const item = desk.getMessage(w.chat);
      if (item) broadcast({ type: "chatItem", item });
    }
    changed();
  },
  log,
);

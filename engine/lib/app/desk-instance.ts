// 秘書の机の実物（置き場はファイル）。変わったら画面に配る（チャットのメッセージは中身ごと）。あなたの番は端末にも通知する
import { fileDeskStore } from "../adapters/files/desk-store.ts";
import { Desk } from "../core/desk.ts";
import { broadcast, changed, notifyTurns } from "../web/hub.ts";
import { ROOT } from "./paths.ts";
import { deskDirOf } from "../core/desk-place.ts";
import { log } from "../core/util.ts";
import { work } from "./work.ts";

export const desk: Desk = new Desk(
  fileDeskStore(deskDirOf(ROOT), log),
  (w) => {
    broadcast({ type: "desk", ...desk.snapshot() });
    if (w.chat) {
      const item = desk.getMessage(w.chat);
      if (item) broadcast({ type: "chatItem", item });
    }
    changed();
    if (w.yours) notifyTurns(work().on, w.yours);
  },
  log,
);

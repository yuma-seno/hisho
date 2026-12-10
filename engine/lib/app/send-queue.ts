// 外（ほかの道具・端末のスクリプト）から来た依頼の待ち行列（data/send/）。置くのは hisho send（boot/send-cmd.ts）、届けるのはサーバーの見回り（boot/server.ts の poll が drain を呼ぶ）。
// - 1 通 1 ファイル（{ id, to, body, at }）。名前（`<ミリ秒>-<乱数>.json`）の順が届ける順。書き込みは一時ファイル + rename（書きかけの JSON を見回りに読ませない）
// - 読んで消してから届ける（SECRETARY_NOTICE と同じ。消す前に届けると、届けている途中で落ちたときに二重になる）。止まっている間に置かれたものは、次の起動の見回りで届く
// - 届けるのは囲み付きの 1 通（from="外"・agent は空）。ユーザー本人の言葉ではないので、画面からの書き込み（user）としては届けない
// - 宛先の定義がないもの・読めないファイルは、秘書に知らせて消す（リマインドの宛先のないものと同じ扱い）
import { randomUUID } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { wrap } from "../core/envelope.ts";
import { SECRETARY, SEND_DIR } from "./paths.ts";

const OUTSIDE = "外"; // 送り主（囲みの from）。agent は空（エージェントの言葉ではない）

export type Queued = { id: string; to: string; body: string; at: string };

export type SendIo = {
  has(name: string): boolean; // 宛先の定義があるか
  deliver(to: string, text: string): void; // 囲み付きの 1 通を届ける
  tell(text: string): void; // 秘書への知らせ（届けられなかった）
};

const rm = (f: string) => {
  try {
    unlinkSync(f);
  } catch {}
};

// 1 通を待ち行列に置く。dir は試験が一時フォルダを渡す
export function append(to: string, body: string, dir = SEND_DIR): Queued {
  const m: Queued = { id: randomUUID(), to, body, at: new Date().toISOString() };
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${Date.now()}-${m.id.slice(0, 8)}.json`);
  writeFileSync(`${file}.tmp`, JSON.stringify(m) + "\n");
  renameSync(`${file}.tmp`, file);
  return m;
}

// 読めたもの（to・body が文字列）だけ返す
function read(file: string): { to: string; body: string } | null {
  try {
    const o = JSON.parse(readFileSync(file, "utf8"));
    return o && typeof o.to === "string" && typeof o.body === "string" ? o : null;
  } catch {
    return null;
  }
}

// 置かれたものを名前順に届ける。届け終わったもの（読めなかったもの）は消す。置き場が無ければ何もしない
export function drain(io: SendIo, dir = SEND_DIR) {
  let names: string[];
  try {
    names = readdirSync(dir).filter((n) => n.endsWith(".json")).sort();
  } catch {
    return; // 置き場が無い＝送られたものは無い
  }
  for (const name of names) {
    const file = join(dir, name);
    const m = read(file);
    rm(file); // 届ける前に消す（途中で落ちても二重に届けない）
    if (!m) {
      if (io.has(SECRETARY)) io.tell(`外からの依頼のファイルを読めないので消した：${name}`);
    } else if (io.has(m.to)) io.deliver(m.to, wrap(OUTSIDE, "", m.body));
    else if (io.has(SECRETARY)) io.tell(`外からの依頼を届けられなかった（宛先のエージェントがいない）：${m.to}\n${m.body}`);
  }
}

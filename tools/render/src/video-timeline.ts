// 受け口だけ（実装は次のコミット）。今の挙動のまま：ページの時間割どおりに置き、詰めない
import type { Meta } from "./video-page.ts";

export type Timeline = {
  starts: number[]; // 各行の声を置く秒
  frames: number[]; // 書き出すコマごとの、ページのコマ番号
};

export function fitTimeline(meta: Meta, _lengths: number[]): Timeline {
  return { starts: meta.narration.map((line) => line.start), frames: Array.from({ length: meta.frames }, (_, i) => i) };
}

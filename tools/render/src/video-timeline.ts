// 声の長さに合わせた時間割。ページは自分の時間割（VIDEO_META）のまま描き、書き出すコマごとに
// 「ページのどのコマを描くか」を決める。ページを直さずに、絵・区切り・字幕がそろって詰まる
import type { Meta } from "./video-page.ts";
import { HEAD, TAIL } from "./video-speech.ts";

// 声と声の間に聞こえる無音の秒（残した余韻を含む）
const PAUSE = { line: 0.4, section: 0.6 }; // section は区切りをまたぐとき
const OPENING = 0.3; // 最初の行を言い始めるまで
const CLOSING = 0.6; // 最後の声の後

export type Timeline = {
  starts: number[]; // 各行の声を置く秒
  frames: number[]; // 書き出すコマごとの、ページのコマ番号
};

// lengths は、無音を削った各行の声の秒
export function fitTimeline(meta: Meta, lengths: number[]): Timeline {
  const { fps } = meta;
  // ページがその秒を迎える最初のコマ。ページは「コマ / fps >= 秒」を誤差なしで比べるので、同じ判定で探す
  const frameAt = (seconds: number) => {
    let frame = Math.floor(seconds * fps);
    while (frame / fps < seconds) frame++;
    return frame;
  };
  const boundaries = meta.segs.slice(1).map((seg) => seg.s * meta.scale);
  // [書き出すコマ, ページのコマ] の対応点。間は等分する
  const anchors: [number, number][] = [[0, 0]];
  const starts: number[] = [];
  let next = 0; // まだ置いていない最初の境目
  let quietFrom = 0; // 直前の声が終わる秒
  let end = 0; // 直前の声のファイルが終わる秒
  // until までの境目を、無音の中に均等に置く
  const placeBoundaries = (until: number, quietTo: number) => {
    const count = boundaries.slice(next).filter((b) => b <= until + 1e-6).length;
    for (let i = 1; i <= count; i++) {
      anchors.push([Math.round((quietFrom + ((quietTo - quietFrom) * i) / (count + 1)) * fps), frameAt(boundaries[next++])]);
    }
    return count;
  };

  meta.narration.forEach((line, i) => {
    const crosses = boundaries[next] <= line.start + 1e-6;
    // コマの境目に置く。ページの字幕はコマの秒で切り替わるので、声と字幕が同じコマで始まる
    const frame = frameAt(i ? end + PAUSE[crosses ? "section" : "line"] - HEAD - TAIL : Math.min(OPENING, line.start));
    const start = frame / fps;
    placeBoundaries(line.start, i ? start + HEAD : start);
    anchors.push([frame, frameAt(line.start)]);
    starts.push(start);
    end = start + lengths[i];
    quietFrom = end - TAIL;
  });

  const total = frameAt(quietFrom + CLOSING);
  placeBoundaries(Infinity, total / fps);
  anchors.push([total, meta.frames]);

  const frames: number[] = [];
  for (let i = 1; i < anchors.length; i++) {
    const [from, pageFrom] = anchors[i - 1];
    const [to, pageTo] = anchors[i];
    for (let n = from; n < to; n++) frames.push(Math.min(meta.frames - 1, pageFrom + Math.floor(((n - from) * (pageTo - pageFrom)) / (to - from))));
  }
  return { starts, frames };
}

// video のナレーションを声にする側。取得済みの sherpa-onnx のアドオン（install/tts.ts）を直接呼ぶ。通信はしない
import { join } from "node:path";
import type { TtsPaths } from "../../../install/tts.ts";

export type Sound = { samples: Float32Array; sampleRate: number };
export type Speak = (text: string, voice: number, lang: "ja" | "en") => Sound;

// 桁区切りのカンマがあると読みが崩れる（「1,234万」）ので、声にする文章からだけ除く
export const spoken = (text: string) => text.replace(/(?<=[0-9０-９])[,，](?=[0-9０-９]{3}(?![0-9０-９]))/g, "");

// 切った後の声の前後に残す秒。末尾は、語尾がぶつ切れに聞こえないための余韻
export const HEAD = 0.03;
export const TAIL = 0.1;
// これ以下の振幅は無音。Supertonic 3 の実測では、前後の無音（0.36〜0.63 秒）の長さは 0.005〜0.02 のどれでもほぼ同じ
const QUIET = 0.01;

// 前後の無音を削った音。全部が無音なら、長さ 0
export function trimmed({ samples, sampleRate }: Sound): Sound {
  const loud = (v: number) => Math.abs(v) > QUIET;
  const first = samples.findIndex(loud);
  if (first < 0) return { samples: samples.subarray(0, 0), sampleRate };
  const from = Math.max(0, first - Math.round(HEAD * sampleRate));
  return { samples: samples.subarray(from, samples.findLastIndex(loud) + 1 + Math.round(TAIL * sampleRate)), sampleRate };
}

// 16bit の mono の wav
export function wav({ samples, sampleRate }: Sound): Buffer {
  const out = Buffer.alloc(44 + samples.length * 2);
  out.write("RIFF", 0);
  out.writeUInt32LE(36 + samples.length * 2, 4);
  out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(sampleRate, 24);
  out.writeUInt32LE(sampleRate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((v, i) => out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  return out;
}

export function loadSpeech({ addon, model }: TtsPaths): Speak {
  const sherpa = require(addon);
  // モデルは、そのフォルダに移って名前だけで渡す。Windows の日本語のユーザー名を含むパスを、
  // ライブラリ（C++）に渡さないため（読み込みは作る時にすべて済む）
  const back = process.cwd();
  process.chdir(model);
  let tts: unknown;
  try {
    tts = sherpa.createOfflineTts({
      model: {
        supertonic: {
          durationPredictor: "duration_predictor.int8.onnx",
          textEncoder: "text_encoder.int8.onnx",
          vectorEstimator: "vector_estimator.int8.onnx",
          vocoder: "vocoder.int8.onnx",
          ttsJson: "tts.json",
          unicodeIndexer: "unicode_indexer.bin",
          voiceStyle: "voice.bin",
        },
        numThreads: 4,
        provider: "cpu",
        debug: 0,
      },
      maxNumSentences: 1,
    });
  } finally {
    process.chdir(back);
  }
  return (text, voice, lang) =>
    sherpa.offlineTtsGenerateWithConfig(tts, { text, enableExternalBuffer: false, generationConfig: { sid: voice, speed: 1, numSteps: 8, extra: { lang } } });
}

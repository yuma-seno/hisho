// video のページをブラウザで描く側。ページが持つもの：<canvas id="stage">、window.renderFrame(n)（コマ番号だけで絵が決まる）、
// window.VIDEO_META。開くときに時間割を確かめ、合わないものは problems に入れる。事実が正しいかは見ない
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const CJK = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uac00-\ud7af]/g;

export type Seg = { s: number; e: number; cap: string };
export type Meta = {
  fps: number;
  width: number;
  height: number;
  scale: number; // 時間割の 1 秒が、実際の何秒か
  duration: number; // 実際の秒
  frames: number;
  narrationLead?: number;
  narration: { start: number; text: string }[]; // 実際の秒
  segs: Seg[]; // 時間割の秒
};
export type Page = {
  meta: Meta;
  problems: string[];
  frames: (order: number[], each: (index: number, jpeg: Uint8Array) => void) => Promise<void>; // order のコマを順に描く。描く途中の例外は投げる
  preview: (dir: string) => Promise<string[]>; // 全部のコマを描き、区切りごとの絵・最後のコマ・一覧（sheet.png）を書く
  close: () => Promise<void>;
};

// 1 行を読み切る（声なら言い切る）のに要る秒。Supertonic 3（声 0）の実測を、短くなりすぎない側に丸めた：
// 前後の無音が約 1.2 秒、漢字かなは毎秒約 6 字、数字は毎秒 4 字、英字は毎秒 13 字、途中の句読点ごとに約 0.3 秒
const needs = (text: string) => {
  const cjk = text.match(CJK)?.length ?? 0;
  const digits = text.match(/[0-9０-９]/g)?.length ?? 0;
  const latin = (text.replace(CJK, " ").match(/[A-Za-z\u00c0-\u024f]/g) ?? []).length;
  const pauses = text.trim().slice(0, -1).match(/[、。]|[,.](?=\s)/g)?.length ?? 0;
  return 1.2 + cjk / 6 + digits / 4 + latin / 13 + 0.3 * pauses;
};

// voiced（声を付ける）なら、行の枠は声の長さに合わせて決め直す（video-timeline.ts）ので、枠に収まるかは見ない
export function timelineProblems(meta: Meta, voiced = false): string[] {
  const out: string[] = [];
  if (!(meta.frames > 0 && meta.fps > 0 && meta.duration > 0 && meta.scale > 0)) return [`VIDEO_META の frames・fps・duration・scale が使えない：${JSON.stringify([meta.frames, meta.fps, meta.duration, meta.scale])}`];
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
  const total = meta.duration / meta.scale;
  const { segs, narration } = meta;
  if (!segs.length) out.push("SEG が空");
  segs.forEach((seg, i) => {
    if (!(seg.e > seg.s)) out.push(`SEG ${i + 1}：終わりが始まりより後でない`);
    const from = i ? segs[i - 1].e : 0;
    if (!near(seg.s, from)) out.push(`SEG ${i + 1}：${from} 秒から始まるはずが ${seg.s} 秒（隙間か重なりがある）`);
    if (i === segs.length - 1 && !near(seg.e, total)) out.push(`最後の SEG は ${total} 秒で終わるはずが ${seg.e} 秒`);
  });
  narration.forEach((line, i) => {
    const started = line.start - (meta.narrationLead ?? 0);
    if (line.start < 0 || !segs.some((s) => started >= s.s * meta.scale - 1e-6 && started < s.e * meta.scale)) out.push(`NARRATION ${i + 1}：どの SEG の中でもない（${line.start} 秒）`);
    if (i && line.start <= narration[i - 1].start) out.push(`NARRATION ${i + 1}：前の行より後に始まらない`);
    const window = (narration[i + 1]?.start ?? meta.duration) - line.start;
    if (!voiced && needs(line.text) > window) out.push(`NARRATION ${i + 1}：約 ${needs(line.text).toFixed(1)} 秒要るのに、${window.toFixed(1)} 秒しかない。短くするか、SEG を長くするか、SCALE を上げる`);
  });
  return out;
}

async function launch(executablePath: string) {
  const { chromium } = await import("playwright-core");
  return chromium.launch({ executablePath, headless: true });
}

// ひな形と同じ書体の並びで「あ」と「漢」を描き、同じ絵（どちらも □）なら日本語の書体が無い
export async function japaneseFont(browserPath: string): Promise<boolean> {
  const browser = await launch(browserPath);
  try {
    const page = await browser.newPage();
    return await page.evaluate(() => {
      const paint = (character: string) => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 64;
        const x = canvas.getContext("2d")!;
        x.font = '48px "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", Meiryo, "IPAGothic", sans-serif';
        x.textBaseline = "middle";
        x.textAlign = "center";
        x.fillText(character, 32, 32);
        return canvas.toDataURL();
      };
      return paint("あ") !== paint("漢");
    });
  } finally {
    await browser.close();
  }
}

// stamp は、書き出すコマの右上に足す表示。ページの描き方（context の状態や種類）に左右されないように、別の canvas に重ねる
export async function openPage(browserPath: string, path: string, stamp?: string): Promise<Page> {
  const browser = await launch(browserPath);
  try {
    const tab = await browser.newPage();
    const errors: string[] = [];
    tab.on("pageerror", (e) => errors.push(e.message));
    tab.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await tab.goto(`${pathToFileURL(resolve(path)).href}?capture=1`, { waitUntil: "load" });
    await tab.evaluate(async () => {
      await document.fonts.ready;
    });
    const meta = (await tab.evaluate(() => {
      const w = window as any;
      return typeof w.renderFrame === "function" && w.VIDEO_META && document.getElementById("stage") ? w.VIDEO_META : null;
    })) as Meta | null;
    if (!meta) throw new Error(`ひな形の形でない（canvas#stage・window.renderFrame・window.VIDEO_META が要る）${errors.length ? `：${errors[0]}` : ""}`);

    // keep が true のコマだけ絵を受け取る。例外もページが console に出した誤りも、そのコマの失敗にする
    const draw = async (index: number, type: "image/jpeg" | "image/png", keep: boolean): Promise<Uint8Array | null> => {
      const data = await tab.evaluate(
        ([n, format, wanted, label]) => {
          (window as any).renderFrame(n);
          if (!wanted) return null;
          let canvas = document.getElementById("stage") as HTMLCanvasElement;
          if (label) {
            const out = document.createElement("canvas");
            out.width = canvas.width;
            out.height = canvas.height;
            const x = out.getContext("2d")!;
            x.drawImage(canvas, 0, 0);
            const size = Math.round(Math.min(out.width, out.height) * 0.028);
            const pad = size / 2;
            x.font = `${size}px "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", Meiryo, "IPAGothic", sans-serif`;
            const width = x.measureText(label).width + pad * 2;
            x.fillStyle = "rgba(0, 0, 0, 0.65)";
            x.fillRect(out.width - width - pad, pad, width, size + pad);
            x.fillStyle = "#fff";
            x.textBaseline = "middle";
            x.fillText(label, out.width - width, pad + (size + pad) / 2);
            canvas = out;
          }
          return canvas.toDataURL(format as string, 0.94);
        },
        [index, type, keep, stamp] as const,
      );
      if (errors.length) throw new Error(`コマ ${index}：${errors[0]}`);
      return data ? Buffer.from(data.split(",")[1], "base64") : null;
    };

    return {
      meta,
      problems: [...errors, ...timelineProblems(meta, stamp !== undefined)], // stamp は声を付けるときだけある
      close: () => browser.close(),
      frames: async (order, each) => {
        for (const [i, frame] of order.entries()) each(i, (await draw(frame, "image/jpeg", true))!);
      },
      preview: async (dir) => {
        // 区切りの 0.65 の所（文字が出そろい、動いている物がまだ行き先に重ならない）と、最後のコマ
        const shots = meta.segs.map((seg, i) => ({
          name: `seg-${String(i + 1).padStart(2, "0")}.png`,
          frame: Math.max(0, Math.min(meta.frames - 1, Math.round((seg.s + (seg.e - seg.s) * 0.65) * meta.scale * meta.fps))),
        }));
        shots.push({ name: "last.png", frame: meta.frames - 1 });
        const wanted = new Set(shots.map((s) => s.frame));
        const images = new Map<number, Uint8Array>();
        for (let i = 0; i < meta.frames; i++) {
          const png = await draw(i, "image/png", wanted.has(i));
          if (png) images.set(i, png);
        }
        mkdirSync(dir, { recursive: true });
        const written = shots.map(({ name, frame }) => {
          const file = resolve(join(dir, name));
          writeFileSync(file, images.get(frame)!);
          return file;
        });
        const sheet = await browser.newPage({ viewport: { width: 1240, height: 400 } });
        const cells = shots.map(({ name, frame }) => `<figure><img src="data:image/png;base64,${Buffer.from(images.get(frame)!).toString("base64")}"><figcaption>${name}</figcaption></figure>`);
        await sheet.setContent(`<style>body{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px;background:#0b1020;color:#dbe7ff;font:18px sans-serif}figure{margin:0}img{width:100%;display:block}</style>${cells.join("")}`);
        const file = resolve(join(dir, "sheet.png"));
        await sheet.screenshot({ path: file, fullPage: true });
        await sheet.close();
        return [...written, file];
      },
    };
  } catch (e) {
    await browser.close();
    throw e;
  }
}

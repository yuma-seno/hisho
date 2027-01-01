// 図の指定（JSON）を PNG にする。
// 使い方: diagram <指定JSON> <出力PNG> [--scale <倍>]
//   幅は図の種類と要素の数が決めるので受けない。倍の既定は render と同じ。
// 図は diagram-svg.ts が SVG に組み、ブラウザの探し方と撮り方は render（cli.ts）のものを使う。
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { DEFAULT_SCALE, findBrowser, shot } from "./cli.ts";
import { toSvg } from "./diagram-svg.ts";

const USAGE = "使い方: diagram <指定JSON> <出力PNG> [--scale <倍>]";

function parseArgs(args: string[]): { spec: string; output: string; scale: number } | null {
  const pos: string[] = [];
  let scale = DEFAULT_SCALE;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--scale") {
      scale = Number(args[++i]);
      if (!(scale > 0)) return null;
    } else if (args[i].startsWith("--")) return null;
    else pos.push(args[i]);
  }
  if (pos.length !== 2 || !pos[1].toLowerCase().endsWith(".png")) return null;
  return { spec: pos[0], output: pos[1], scale };
}

function readSpec(path: string): unknown {
  const text = readFileSync(path, "utf8").replace(/^\uFEFF/, ""); // Windows の道具が付ける BOM
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`指定が JSON として読めない：${(e as Error).message}`);
  }
}

// 戻りは終了コード（0 撮れた・2 撮れない）
async function main(args: string[]): Promise<number> {
  const o = parseArgs(args);
  if (!o) {
    console.error(USAGE);
    return 2;
  }
  let dir: string | undefined;
  try {
    const { svg, width } = toSvg(readSpec(o.spec)); // 指定の誤りは、ブラウザを探す前に言う
    const found = findBrowser({ platform: process.platform }, process.env.HISHO_BROWSER);
    if (found.path === null) {
      console.error(found.message);
      return 2;
    }
    dir = mkdtempSync(join(tmpdir(), "hisho-diagram-"));
    const input = join(dir, "diagram.html");
    writeFileSync(input, `<!doctype html><html lang="ja"><meta charset="utf-8"><style>body{margin:0}svg{display:block}</style>${svg}</html>`);
    const size = await shot({ input, output: o.output, width, scale: o.scale, browser: found.path });
    console.log(`撮りました：${resolve(o.output)}（${size.width}×${size.height} px）`);
    return 0;
  } catch (e) {
    console.error(`撮れませんでした：${o.spec}：${e instanceof Error ? e.message : String(e)}`);
    return 2;
  } finally {
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
}

process.exit(await main(process.argv.slice(2)));

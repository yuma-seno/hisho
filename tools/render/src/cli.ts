// この PC の HTML を開いて、指定した幅で PNG に撮る。
// 使い方: render <入力HTML> <出力PNG> [--width <px>] [--scale <倍>]
//   幅の既定は 1200、倍（deviceScaleFactor）の既定は 1.5（幅 1200 なら 1800 px 幅の画像になる）。高さは中身に合わせる。
//   ブラウザは同梱しない。OS ごとの置き場所から探し、見つからなければ、どの OS で何を探したかを 1 文にして終わる（黙って失敗しない）。
//   環境変数 HISHO_BROWSER に実行ファイルのパスを書けば、それを唯一の候補にする（置き場所が違う PC の逃げ道）。
// 作り：playwright-core で、その PC のブラウザを headless で起こして撮る。待つのは load と document.fonts.ready（Web フォントが入る前に撮ると、文字が別の書体で写る）。
// engine/lib/archive/shared/browser/browser.ts の openBrowser は使わない（保存庫の DATA_DIR が読み込み時に決まる世界の話で、撮影に要る物が無い）。
import { existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export type Shot = { input: string; output: string; width: number; scale: number };
export type Size = { width: number; height: number };
export type Shooter = (o: Shot & { browser: string }) => Promise<Size>;

export const USAGE = "使い方: render <入力HTML> <出力PNG> [--width <px>] [--scale <倍>]";
export const DEFAULT_WIDTH = 1200;
export const DEFAULT_SCALE = 1.5;

// 引数を読む。誤り（位置が 2 つでない・数でない・知らない欄）なら null
export function parseArgs(args: string[]): Shot | null {
  const pos: string[] = [];
  let width = DEFAULT_WIDTH;
  let scale = DEFAULT_SCALE;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--width" || a === "--scale") {
      const v = args[++i];
      if (v === undefined || v === "" || v.startsWith("--")) return null;
      const n = Number(v);
      if (!(n > 0)) return null;
      if (a === "--width") width = Math.round(n);
      else scale = n;
    } else if (a.startsWith("--")) return null;
    else pos.push(a);
  }
  if (pos.length !== 2) return null;
  return { input: pos[0], output: pos[1], width, scale };
}

// OS ごとのブラウザの置き場所。Windows は Edge（Windows に必ず入っている）を先に、次に Chrome。Mac は Chrome・Edge・Chromium の束
const PATHS: Record<string, string[]> = {
  win32: [
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  ],
  darwin: [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
  ],
  linux: [
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/microsoft-edge",
    "/usr/bin/microsoft-edge-stable",
    "/opt/microsoft/msedge/microsoft-edge",
  ],
};
// PATH から名前で探すもの（Linux は入れ方で名前が違う。Mac も brew で入れた Chromium はここ）
const NAMES: Record<string, string[]> = { linux: ["chromium", "chromium-browser", "google-chrome", "google-chrome-stable"], darwin: ["chromium"] };
const OS_LABEL: Record<string, string> = { win32: "Windows", darwin: "macOS", linux: "Linux" };

export type Probe = { platform: string; exists?: (p: string) => boolean; which?: (name: string) => string | null };

// 探す順（場所と名前）。試験と、見つからなかったときの文が使う
export const candidates = (platform: string) => ({ paths: PATHS[platform] ?? [], names: NAMES[platform] ?? [] });

// ブラウザを入れる 1 行（video と diagram も同じ文を出す）
const INSTALL: Record<string, string> = { win32: "winget install --id Google.Chrome -e", darwin: "brew install --cask google-chrome", linux: "sudo apt-get install chromium" };

// 見つからなかったときの文：どの OS で、何を探したか（黙って失敗させないための唯一の出口）
export function missingMessage(platform: string): string {
  const { paths, names } = candidates(platform);
  const tried = [...paths, ...names.map((n) => `PATH の ${n}`)].join("、");
  return (
    `ブラウザが見つかりません（この PC は ${OS_LABEL[platform] ?? platform}）。探した場所：${tried}。` +
    `Google Chrome か Microsoft Edge を入れる（${INSTALL[platform] ?? INSTALL.linux}）か、環境変数 HISHO_BROWSER にブラウザの実行ファイルのパスを指定してください。`
  );
}

// ブラウザの実行ファイルを探す。HISHO_BROWSER があればそれだけを見る（綴り違いを黙って見逃さないため）
export function findBrowser(p: Probe, override?: string): { path: string } | { path: null; message: string } {
  const exists = p.exists ?? existsSync;
  const which = p.which ?? ((n: string) => Bun.which(n));
  const os = OS_LABEL[p.platform] ?? p.platform;
  if (override) {
    if (exists(override)) return { path: override };
    return { path: null, message: `HISHO_BROWSER に指定されたブラウザが無い（${os}）：${override}。パスを直すか、HISHO_BROWSER を外してください。` };
  }
  const { paths, names } = candidates(p.platform);
  for (const c of paths) if (exists(c)) return { path: c };
  for (const n of names) {
    const w = which(n);
    if (w) return { path: w };
  }
  return { path: null, message: missingMessage(p.platform) };
}

// 中身の高さ（いちばん下の要素の下端。ビューポートより小さくならない documentElement.scrollHeight では測れない。
// doctype の無い HTML（quirks モード）では body が画面いっぱいに伸びるので、body 自身も数えない）。page.evaluate に渡すので外の変数は使わない
const contentHeight = () => {
  let h = 0;
  for (const e of document.body.querySelectorAll("*")) {
    const r = e.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) h = Math.max(h, r.bottom + window.scrollY);
  }
  return Math.ceil(h);
};

// 撮った画像の画素数（PNG の先頭の IHDR。8 バイトの署名の後に、幅・高さが 4 バイトずつ）。読めなければ null
export function pngSize(png: Uint8Array): Size | null {
  if (png.length < 24 || png[0] !== 0x89 || png[1] !== 0x50 || png[12] !== 0x49 || png[13] !== 0x48 || png[14] !== 0x44 || png[15] !== 0x52) return null;
  const n = (o: number) => ((png[o] << 24) | (png[o + 1] << 16) | (png[o + 2] << 8) | png[o + 3]) >>> 0;
  return { width: n(16), height: n(20) };
}

// HTML を開いて撮り、書いた画像の画素数を返す（起動できなければ投げる。文にするのは呼び手）
export async function shot(o: Shot & { browser: string }): Promise<Size> {
  const input = resolve(o.input);
  if (!existsSync(input)) throw new Error(`入力の HTML が無い：${input}`);
  const output = resolve(o.output);
  mkdirSync(dirname(output), { recursive: true });
  const { chromium } = await import("playwright-core"); // この版の node_modules の依存（ブラウザ本体は同梱しない）
  // --hide-scrollbars：中身が画面より高いと縦の帯が出て、その分だけ幅が狭い絵になる（撮るための起動なので帯は消す）
  const browser = await chromium.launch({ executablePath: o.browser, headless: true, args: ["--hide-scrollbars"] });
  try {
    const page = await browser.newPage({ viewport: { width: o.width, height: 800 }, deviceScaleFactor: o.scale });
    await page.goto(pathToFileURL(input).href, { waitUntil: "load" });
    await page.evaluate(async () => {
      await document.fonts.ready; // 書体が決まる前の絵を撮らない
    });
    const height = Math.max(1, await page.evaluate(contentHeight)); // 高さは中身に合わせる（--height は受けない）
    await page.setViewportSize({ width: o.width, height });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(null)))); // 高さを合わせた後の折り返しを待つ
    // fullPage：合わせた高さで折り返しが伸びても、伸びた分まで入れる
    const png = await page.screenshot({ type: "png", fullPage: true });
    await Bun.write(output, png);
    return pngSize(png) ?? { width: o.width, height };
  } finally {
    await browser.close();
  }
}

// 既定は本物（試験は deps.shot を差し替える）。戻りは終了コード（0 撮れた・2 撮れない）
export async function main(args: string[], env: Record<string, string | undefined> = process.env, deps: { shot?: Shooter } = {}): Promise<number> {
  const o = parseArgs(args);
  if (!o) {
    console.error(USAGE);
    return 2;
  }
  const found = findBrowser({ platform: process.platform }, env.HISHO_BROWSER);
  if (!found.path) {
    console.error(found.message);
    return 2;
  }
  try {
    const size = await (deps.shot ?? shot)({ ...o, browser: found.path });
    console.log(`撮りました：${resolve(o.output)}（${size.width}×${size.height} px）`);
    return 0;
  } catch (e) {
    console.error(`撮れませんでした：${o.input}：${e instanceof Error ? e.message : String(e)}`);
    return 2;
  }
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));

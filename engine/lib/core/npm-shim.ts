// npm が Windows に作る実行体の shim（<名前>.cmd）から、本体のパスを引く（実行体のアダプタで共通。副作用なし）。
// 形：`"%_prog%"  "%dp0%\node_modules\<pkg>\cli.js" %*`（node で動かす）か、本体の exe を直接呼ぶ行
import { readFileSync, statSync } from "node:fs";
import { posix, win32 } from "node:path";

const isFile = (f: string) => {
  try {
    return statSync(f).isFile();
  } catch {
    return false;
  }
};
const JS = /\.(?:c|m)?js$/i;

export function resolveShim(shim: string, platform: string = process.platform): { target: string; localNode?: string } | null {
  const P = platform === "win32" ? win32 : posix;
  let text: string;
  try {
    text = readFileSync(shim, "utf8");
  } catch {
    return null;
  }
  const dir = P.dirname(shim);
  let target: string | null = null;
  for (const m of text.matchAll(/"([^"\r\n]*(?:%~dp0|%dp0%)[^"\r\n]*)"/gi)) {
    const rest = m[1].replace(/%~dp0|%dp0%/gi, "").replace(/^[\\/]+/, "");
    if (!rest || /%/.test(rest)) continue; // 変数の入った行（%_prog% など）は本体ではない
    const p = P.resolve(dir, rest.replace(/[\\/]/g, P.sep));
    if (/(^|[\\/])node(\.exe)?$/i.test(p)) continue;
    if ((/\.exe$/i.test(p) || JS.test(p)) && isFile(p)) target = p; // 最後に出てくるものが、実際に呼ぶもの
  }
  if (!target) return null;
  const local = P.join(dir, "node.exe");
  return { target, localNode: JS.test(target) && isFile(local) ? local : undefined };
}

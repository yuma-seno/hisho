// config.json の形の番号（今のコードが読み書きできる最大。無い＝1）と、「新しい版が書いたか」の判断の 1 か所。
// 読む app/config.ts と、書く boot/init.ts が同じ判断を使う。paths.ts を読まない（init.ts は、ワークスペースが決まる前にも読み込まれるため。config.ts は paths.ts を読み、HISHO_WORKSPACE が無いと投げる）
import { classify } from "../core/form.ts";

export const CONFIG_VERSION = 1;

// 読んだ config.json の中身が新しい版の形（version が今より大きい・整数でない）なら、その version（JSON の文字）。そうでなければ undefined
export function configIsNewer(raw: unknown): string | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const v = (raw as { version?: unknown }).version;
  return classify(v, CONFIG_VERSION) === "newer" ? JSON.stringify(v) : undefined;
}

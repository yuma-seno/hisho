import "/home/runner/work/hisho/hisho/engine/test/preload.ts";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const { ROOT } = await import("/home/runner/work/hisho/hisho/engine/lib/app/paths.ts");
const { deskDirOf } = await import("/home/runner/work/hisho/hisho/engine/lib/core/desk-place.ts");
const { readMedia, writeMedia } = await import("/home/runner/work/hisho/hisho/engine/lib/core/card-media.ts");
const { checkNodes } = await import("/home/runner/work/hisho/hisho/engine/public/js/flow-logic.js");
mkdirSync(deskDirOf(ROOT), { recursive: true });
copyFileSync("/tmp/atomaton-workspace/608/v2-pc.png", join(ROOT, "a.png"));
const html = `<style>.two{display:flex;gap:10px;flex-wrap:wrap}.two>div{flex:1 1 180px;border:1px solid var(--line);border-radius:10px;padding:8px 12px}
body{background:red!important} .fl-answer{display:none!important} .fl-side-h{display:none!important}</style>
<p class="desc-action">見積は 120 万円と 108 万円のどちらで出すか</p>
<div class="desc-callout"><b>おすすめは 108 万円</b><p>先方の予算が 110 万円と聞いているため。</p></div>
<div class="two"><div data-option="list"><span class="desc-num">120</span> 万円<p>利益率が保てる。持ち帰りになりうる。</p></div><div data-option="discount"><span class="desc-num">108</span> 万円<p>予算内で通りやすい。</p></div></div>
<h3>比べる</h3><table><tr><th>見るところ</th><th data-option="list">120 万円で出す場合</th><th data-option="discount">108 万円で出す場合</th></tr><tr><th>予算 110 万円</th><td><span class="desc-note">×</span> 超えるので持ち帰りになる</td><td><span class="desc-ok">○</span> 収まる</td></tr></table>
<h3>日程</h3><div class="desc-gantt" data-from="2026-11-26" data-to="2026-12-19" data-mark="2026-12-05" data-mark-label="発注の締め切り"><div data-option="list"><div class="desc-note" data-start="2026-11-28" data-end="2026-12-12">持ち帰り</div></div><div data-option="discount"><div data-start="2026-11-28" data-end="2026-12-03">先方の確認</div></div></div>
<h3>流れ</h3><svg viewBox="0 0 600 70" width="600"><rect x="2" y="10" width="160" height="44" rx="8" fill="none" stroke="currentColor"/><text x="30" y="37" fill="currentColor" font-size="14">見積を送る</text><path d="M170 32H420" stroke="currentColor"/><rect x="430" y="10" width="160" height="44" rx="8" fill="none" stroke="currentColor"/><text x="470" y="37" fill="currentColor" font-size="14">発注</text></svg>
<h3>画面の見本</h3><figure data-shows="mockup"><img src="a.png" alt="見本"><figcaption>見本の画面</figcaption></figure>
<details><summary>経緯を読む</summary><p>11/25 に依頼が来た。</p></details>
<pre><code>hisho estimate --discount 10 --customer tanaka --output agents/secretary/work/estimate-2026-11.xlsx</code></pre>
<p>末尾の文：ここまで読めれば、末尾は隠れていない。</p>`;
const card = { html, options: [{ value: "list", label: "120 万円で出す" }, { value: "discount", label: "108 万円で出す", desc: "10% 値引き" }], recommend: "discount" };
const read = await readMedia(card as never, ROOT);
writeMedia(ROOT, read.copies);
const AT = "2026-12-30T00:00:00Z";
const node = (id: string, title: string, o: object) => ({ id, title, after: [], priority: 90, askRev: 1, createdAt: AT, updatedAt: AT, quote: "見積をお願い", ...o });
const old = { background: "前の形の背景。", problem: "前の形の困りごと。", ask: "締め日を何日にするか", options: [{ value: "a", label: "25日", outcome: "今月から", good: "早い", risk: "急ぎ" }, { value: "b", label: "末日", outcome: "来月から", good: "余裕", risk: "遅い" }], recommend: { value: "a", why: "通知に間に合う" }, unknown: [], materials: [] };
const nodes = [node("n1", "見積の金額を決める", { kind: "decide", card: read.card }), node("n2", "締め日を決める", { kind: "decide", card: old }), node("n3", "資料を確かめる", { kind: "check" }), node("n4", "敵対的な指定", { kind: "decide", card: { ...read.card, html: "<style>:host{position:fixed!important;inset:0!important;background:red!important;z-index:99999!important}</style><p class=\"desc-action\">外へ出るか</p>" } })];
const c = checkNodes(nodes.slice(0, 1) as never);
if (c.errors.length) console.log(c.errors);
writeFileSync(join(deskDirOf(ROOT), "todo.json"), JSON.stringify({ version: 4, seq: 100, workSeq: 100, nodes }));
const { startWeb } = await import("/home/runner/work/hisho/hisho/engine/lib/web/http.ts");
const { publicFile } = await import("/home/runner/work/hisho/hisho/engine/lib/boot/assets.ts");
startWeb(4599, publicFile, (t: string) => ["true", [t]], "dev");
console.log("ready", ROOT);
await new Promise(() => {});

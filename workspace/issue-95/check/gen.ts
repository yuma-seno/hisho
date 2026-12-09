import { sanitizeDesc } from "/home/runner/work/hisho/hisho/engine/lib/core/desc-html.ts";
const body = `
<div class="desc-flow"><span class="desc-step">依頼を受ける</span><span class="desc-step">todos/ に説明を書く</span><span class="desc-step">道具で理由を書く</span></div>
<p>なぜ：<span class="desc-em">読む量を減らす</span>ため。<span class="desc-note">期限は明日</span>。済みは<span class="desc-ok">済み</span>、薄字は<span class="desc-muted">補足</span>。</p>
<span class="desc-tag desc-ok">済み</span> <span class="desc-tag desc-warnish">?</span> <span class="desc-tag desc-note">注意</span> <span class="desc-tag">ふつう</span>
<div class="desc-say"><span class="desc-say-who">秘書</span><p>説明は図で書きます。</p></div>
<ol class="desc-time"><li>11/20 <b>案を出す</b></li><li>11/22 直す</li><li>11/24 済む</li></ol>
<svg class="desc-fig" viewBox="0 0 220 60" width="220" height="60"><defs><marker id="a" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path class="desc-fill" d="M0 0 L6 3 L0 6Z" /></marker></defs><path class="desc-strong" d="M10 30 H 90" marker-end="url(#a)" /><rect x="100" y="18" width="60" height="24" rx="4" /><text x="130" y="34" text-anchor="middle">図</text></svg>
<script>document.title="xss"</script><img src=x onerror="document.title='xss2'">
`;
const html = `<!doctype html><html data-theme="light"><head><meta charset="utf-8"><link rel="stylesheet" href="file:///home/runner/work/hisho/hisho/engine/public/style.css"></head><body class=""><div class="todo-dlg-box" style="width:640px"><div class="dlg-scroll"><div class="dlg-block"><div class="md dlg-body desc" id="d">${sanitizeDesc(body)}</div></div></div></div></body></html>`;
await Bun.write("/tmp/atomaton-workspace/check/page.html", html);
console.log(sanitizeDesc(body));

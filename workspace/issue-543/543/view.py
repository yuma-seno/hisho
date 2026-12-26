f='js/views/flow.js'; s=open(f).read()
def rep(a,b,c=1):
    global s
    assert s.count(a)>=1,a; s=s.replace(a,b,c)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b); s=s[:i]+new+s[j:]
rep('import { priorityTag, weightTag } from "./turns.js";\n','import { priorityTag, weightTag } from "./turns.js";\nimport { formOf } from "../flow-form.js";\nimport { formHtml, materialsHtml, readValues, summary, sync, writeValues, zoomImage } from "./flow-card.js";\n')
rep('const picks = new Map(); // id → 選んでいる選択肢\n','const answers = new Map(); // id → 回答欄の値\nlet sideWidth = store.get("flow.side", null); // 右の欄の幅（px）。変えていなければ style.css の幅\nlet shown = null; // 図で、見える所まで寄せた選択\n')

# 右の欄
cut('function infoHtml(x) {','const linksHtml =','''// 概要：問いとおすすめ → 判断材料 → （自分の番なら）回答欄。欄が広いと、材料と回答欄が左右に並ぶ
function infoHtml(x) {
  const c = x.card ?? {};
  const n = M.sum(x);
  const material =
    (isParent(x) ? `<div class="fl-counts">${counts(n)}<span class="fl-prog">済 ${n.done}/${n.total}</span></div>${meter(n)}` : "") +
    `<p class="fl-ask">${esc(c.ask ?? x.note ?? "") || line2(x) || "説明はまだありません。"}</p>` +
    (c.rec ? `<div class="fl-rec"><span>秘書のおすすめ</span><b>${esc(c.rec)}</b>${c.why ? list(c.why) : ""}</div>` : sec("理由", list(c.why))) +
    (c.unknown ? `<div class="fl-unknown"><span>分かっていないこと</span>${list(c.unknown)}</div>` : "") +
    materialsHtml(c) +
    sec("資料", c.refs?.map((r) => `<button type="button" class="btn sm" data-act="demo" title="別のタブで開く">${esc(r)}${icon("ext")}</button>`).join(" "));
  if (isParent(x) || M.state(x) !== "you") return `<div class="fl-scrolls">${material}</div>`;
  return (
    `<div class="fl-decide"><div class="fl-scrolls">${material}</div>` +
    `<form class="fl-form" onsubmit="return false"><div class="fl-scrolls">${formHtml(formOf(x))}</div>` +
    `<div class="fl-foot"><span class="fl-rest"></span><button type="button" class="btn primary" data-act="answer">この内容で進める</button></div></form></div>`
  );
}
// つながり：前は「そこから何が出てきたか」、後は「これを待って何が始まるか」
''')
rep('const rows = (title, ids) => `<h3>${title}</h3>${ids.map(row).join("") || `<p class="fl-q-sub">ありません。</p>`}`;','const rows = (title, ids) => `<h3>${title}</h3>${ids.map(row).join("") || `<p class="fl-q-sub">ありません。</p>`}`;')
rep('<span class="fl-row-t">${esc(x.title)}</span>','<span class="fl-row-t">${esc(x.title)}<small>${line2(x)}</small></span>')
rep('rows("前（これが要る）"','rows("前（ここから受け取る）"')
rep('rows("後（これが終わると動く）"','rows("後（これを待っている）"')
rep('const linksHtml = (x) => ','const linksHtml = (x) => `<div class="fl-scrolls">` + ')
rep('M.directAfter(x));\nfunction chatHtml','M.directAfter(x)) + `</div>`;\nfunction chatHtml')
rep('  return (\n    (msgs ||','  return (\n    `<div class="fl-scrolls">` +\n    (msgs ||')
rep('data-act="send">送る</button></div></div>`\n  );','data-act="send">送る</button></div></div></div>`\n  );')

cut('function renderSide() {','// ---------------- 操作 ----------------','''function renderSide() {
  // 一覧では、何も選んでいなければ先頭を出す。図では、選んだときだけ欄を出す
  const id = selected ?? (tab === "list" ? queue()[0]?.id : null);
  dom.side.hidden = dom.grip.hidden = !id;
  if (!id) return void (dom.side._html = dom.side._key = null);
  const x = M.byId.get(id);
  const html = detailHtml(x);
  if (dom.side._html === html) return;
  const key = `${id}/${sideTab}`;
  const scrolled = dom.side._key === key ? [...dom.side.querySelectorAll(".fl-scrolls, .fl-decide")].map((el) => el.scrollTop) : [];
  dom.side.innerHTML = dom.side._html = html;
  dom.side.querySelectorAll(".fl-scrolls, .fl-decide").forEach((el, i) => (el.scrollTop = scrolled[i] ?? 0));
  dom.side._key = key;
  dom.side._id = id;
  const form = dom.side.querySelector(".fl-form");
  if (!form) return;
  writeValues(form, formOf(x), answers.get(id) ?? {});
  sync(dom.side, formOf(x), answers.get(id) ?? {});
}

function onAnswer() {
  const x = M.byId.get(dom.side._id);
  const values = readValues(dom.side.querySelector(".fl-form"), formOf(x));
  answers.set(x.id, values);
  sync(dom.side, formOf(x), values);
}

// 右の欄の幅。図の側は 240px 残す
function setWidth(w) {
  sideWidth = w && Math.round(Math.max(340, Math.min(w, dom.main.clientWidth - 240)));
  store.set("flow.side", sideWidth);
  dom.side.style.width = sideWidth ? `${sideWidth}px` : "";
}
function gripEl() {
  const grip = h("div", { class: "fl-grip", role: "separator", tabindex: "0", "aria-orientation": "vertical", "aria-label": "右の欄の幅（左右の矢印キーでも変えられます）", title: "ドラッグで幅を変える。2 回押すと元の幅" });
  grip.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    const move = (ev) => setWidth(dom.main.getBoundingClientRect().right - ev.clientX);
    grip.addEventListener("pointermove", move);
    grip.addEventListener("lostpointercapture", () => grip.removeEventListener("pointermove", move), { once: true });
  });
  grip.addEventListener("dblclick", () => setWidth(null));
  grip.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: 40, ArrowRight: -40 }[e.key];
    if (step) (e.preventDefault(), setWidth(dom.side.offsetWidth + step));
  });
  return grip;
}

''')
# 選んだ箱が、狭くなった図の外に隠れないように寄せる
rep('''    scroller.scrollTop += (pos.get(anchor).y - old.get(anchor).y) * zoom;
  }
''','''    scroller.scrollTop += (pos.get(anchor).y - old.get(anchor).y) * zoom;
  }
  if (selected !== shown && pos.has((shown = selected))) {
    const p = pos.get(selected);
    const into = (at, size, start, view) => Math.min(at * zoom - 12, Math.max(start, (at + size) * zoom - view + 40));
    scroller.scrollTo({ left: into(p.x, p.w, scroller.scrollLeft, scroller.clientWidth), top: into(p.y, p.h, scroller.scrollTop, scroller.clientHeight) });
  }
''')
rep('[data-toggle],[data-tab],[data-side],','[data-toggle],[data-zoom],[data-tab],[data-side],')
rep('  if (d.toggle) return toggle(d.toggle);\n','  if (d.toggle) return toggle(d.toggle);\n  if (d.zoom) return zoomImage(d.zoom, t.querySelector("img").alt);\n')
rep('  if (d.act === "send") return send();\n','''  if (d.act === "send") return send();
  if (d.act === "answer") return toast(`見本の画面なので保存はしません。送る内容：${summary(formOf(M.byId.get(dom.side._id)), answers.get(dom.side._id) ?? {})}`);
''')
rep('  if (e.target.matches(\'[name="fl-opt"]\')) return void picks.set(dom.side._id, e.target.value);\n','  if (e.target.closest(".fl-form")) return onAnswer();\n')
rep('root.addEventListener("input", (e) => e.target.matches("textarea") && drafts.set(dom.side._id, e.target.value));','root.addEventListener("input", (e) => (e.target.closest(".fl-form") ? onAnswer() : e.target.matches(".fl-ask-box textarea") && drafts.set(dom.side._id, e.target.value)));')
rep('if (e.key === "Escape" && selected && !e.target.matches("textarea"))','if (e.key === "Escape" && selected && !e.target.matches("textarea, input, select"))')
rep('  const root = h("div", { class: "fl" }, tools, h("div", { class: "fl-main" }, queueEl, scroller, side));\n','  const grip = gripEl();\n  const main = h("div", { class: "fl-main" }, queueEl, scroller, grip, side);\n  const root = h("div", { class: "fl" }, tools, main);\n  if (sideWidth) side.style.width = `${sideWidth}px`;\n')
rep('dom = { tools, canvas, svg, sizer, scroller, side, list: queueEl };','dom = { tools, canvas, svg, sizer, scroller, side, grip, main, list: queueEl };\n  shown = null;')
rep('if (tab === "list") return void (dom.side.hidden = true);','if (tab === "list") return void (dom.side.hidden = dom.grip.hidden = true);')
open(f,'w').write(s)

f='style.css'; s=open(f).read()
import re
s=re.sub(r'\n\.fl-side \{ width:[^\n]*','\n.fl-side { width: min(880px, 58%); flex: none; display: flex; flex-direction: column; container-type: inline-size; border-left: 1px solid var(--line); background: var(--surface); padding: 0 20px; box-sizing: border-box; font-size: 13.5px; line-height: 1.6; }',s)
s=re.sub(r'\n\.fl-side-h \{[^\n]*','\n.fl-side-h { position: relative; flex: none; padding-top: 14px; margin-bottom: 8px; }',s)
s=re.sub(r'\n\.fl-side-b \{ padding-bottom: 24px; \}','''
.fl-side-b { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.fl-side-b > .fl-scrolls, .fl-decide { flex: 1; min-height: 0; overflow-y: auto; padding-bottom: 24px; }''',s)
s=re.sub(r'\n\.fl-foot \{[^\n]*','''
.fl-foot { position: sticky; bottom: 0; display: flex; align-items: center; justify-content: flex-end; gap: 10px; background: var(--surface); border-top: 1px solid var(--line); margin-top: 16px; padding: 10px 0; }
.fl-rest { flex: 1; min-width: 0; font-size: 12px; color: var(--muted); }''',s)
s=s.replace('.fl-decide { flex: 1;','.fl-decide { padding-bottom: 0 !important; flex: 1;') if False else s
s=s.replace('.fl-row-t { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }','.fl-row-t { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.fl-row-t small { display: block; overflow: hidden; text-overflow: ellipsis; font-size: 11.5px; color: var(--muted); }')
i=s.index('\n@media (max-width: 860px) {\n  .fl-main')
s=s[:i]+'''.fl-grip { flex: none; width: 9px; margin: 0 -4px; z-index: 3; cursor: col-resize; touch-action: none; }
.fl-grip:hover, .fl-grip:focus-visible { background: var(--accent); opacity: .45; }
.fl-grip[hidden] { display: none; }
.fl-rec ul, .fl-unknown ul { margin-top: 2px; font-size: 12.5px; }
.fl-unknown { margin-top: 10px; border-radius: 10px; padding: 8px 10px; background: var(--warn-soft); }
.fl-unknown span { font-size: 11px; font-weight: 700; color: var(--warn); }
.fl-cmp { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.fl-cmp th, .fl-cmp td { border-bottom: 1px solid var(--line); padding: 5px 8px; text-align: left; }
.fl-cmp tr > th:first-child { font-weight: 400; color: var(--text-2); }
.fl-cmp th small { display: block; font-size: 10.5px; color: var(--accent); }
.fl-cmp .on { background: var(--accent-soft); }
.fl-cmp i { font-style: normal; font-weight: 700; }
.fl-cmp .v-ng i { color: var(--warn); }
.fl-cmp .v-ok i { color: var(--fl-ai); }
.fl-tl { font-size: 12px; }
.fl-tl-name, .fl-tl-key { color: var(--muted); font-size: 11.5px; }
.fl-tl-row { display: flex; align-items: center; gap: 8px; }
.fl-tl-row > span { width: 62px; flex: none; }
.fl-tl-row > div { position: relative; flex: 1; height: 22px; margin-right: 34px; }
.fl-tl-row i { position: absolute; top: 6px; height: 10px; border-radius: 5px; background: var(--accent); }
.fl-tl-row i.warn { background: var(--sun); }
.fl-tl-row em { position: absolute; margin-left: 4px; font-style: normal; font-size: 11px; line-height: 22px; white-space: nowrap; }
.fl-tl-row u { position: absolute; top: 0; bottom: 0; border-left: 2px dashed var(--warn); }
.fl-imgs { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; }
.fl-imgs figure, .fl-video { margin: 0; }
.fl-imgs button { display: block; width: 100%; padding: 0; border: 1px solid var(--line); border-radius: 8px; overflow: hidden; background: none; cursor: zoom-in; }
.fl-imgs img, .fl-video video { display: block; width: 100%; height: auto; }
.fl-video video { border: 1px solid var(--line); border-radius: 8px; aspect-ratio: 960 / 520; }
.fl-side figcaption { font-size: 11.5px; color: var(--muted); line-height: 1.5; margin-top: 2px; }
.fl-side blockquote small { display: block; color: var(--muted); }
.fl-full { font-size: 12.5px; margin-top: 4px; }
.fl-full summary { cursor: pointer; color: var(--accent); }
.fl-zoomed { padding: 0; border: 0; border-radius: 10px; max-width: 92vw; max-height: 92vh; cursor: zoom-out; }
.fl-zoomed img { display: block; width: min(1200px, 92vw); max-height: 92vh; object-fit: contain; }
.fl-zoomed::backdrop { background: rgba(0,0,0,.6); }
.fl-form { display: flex; flex-direction: column; min-width: 0; }
.fl-form fieldset { border: 0; margin: 14px 0 0; padding: 0; min-width: 0; }
.fl-form legend { padding: 0; margin-bottom: 4px; font-weight: 650; font-size: 13px; }
.fl-form legend em { margin-left: 6px; font-style: normal; font-size: 10.5px; color: var(--accent); }
.fl-form fieldset:disabled { opacity: .45; }
.fl-form fieldset:disabled label { cursor: default; }
.fl-when { font-size: 11.5px; color: var(--muted); }
.fl-form fieldset:not(:disabled) .fl-when { display: none; }
.fl-form select, .fl-form input[type=text], .fl-form textarea { width: 100%; box-sizing: border-box; font: inherit; border: 1px solid var(--line); border-radius: 10px; padding: 6px 8px; background: var(--surface); color: var(--text); }
.fl-form textarea { resize: vertical; }
.fl-form .btn:disabled { opacity: .4; cursor: default; }
/* 欄が広いときは、材料と回答欄を左右に並べて、それぞれで送る */
@container (min-width: 700px) {
  .fl-decide { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(260px, 1fr); grid-template-rows: minmax(0, 1fr); gap: 20px; overflow: hidden; padding-bottom: 0; }
  .fl-decide > .fl-scrolls { overflow-y: auto; padding-bottom: 24px; }
  .fl-form { min-height: 0; border-left: 1px solid var(--line); padding-left: 18px; }
  .fl-form > .fl-scrolls { flex: 1; min-height: 0; overflow-y: auto; }
  .fl-form > .fl-foot { position: static; margin-top: 0; }
}
'''+s[i:]
s=s.replace('.fl-side { width: auto; max-height: 60%;','.fl-side { width: auto !important; height: 60%;').replace('  .fl-main { flex-direction: column; }\n','  .fl-main { flex-direction: column; }\n  .fl-grip { display: none; }\n')
open(f,'w').write(s)

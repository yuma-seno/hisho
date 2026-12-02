// md.js の画像まわりの配線を、DOM の代わりに最小の「要素」を置いて直接動かす（レイアウトは計算しない。
// 描画幅はブラウザで測る）。画像を開く → 100%（fit 幅）／Ctrl+wheel／ダブルクリック／キー／ボタン／文／遅れて届く画像
function el(id = "", tag = "div") {
  const ls = {};
  const e = {
    id, tagName: tag.toUpperCase(), className: "", textContent: "", innerHTML: "",
    hidden: false, disabled: false, open: false, clientWidth: 1000, parentNode: null,
    dataset: {}, style: {}, children: [], scrollLeft: 0, scrollTop: 0,
    addEventListener(t, f) { (ls[t] ??= []).push(f); },
    fire(t, ev = {}) {
      const e2 = { preventDefault() { e2.defaultPrevented = true; }, target: e, ...ev };
      for (const f of ls[t] ?? []) f(e2);
      if (typeof e[`on${t}`] === "function") e[`on${t}`](e2);
      return e2;
    },
    adopt(...c) { for (const x of c) if (x && typeof x === "object") x.parentNode = e; },
    append(...c) { e.children.push(...c); e.adopt(...c); },
    replaceChildren(...c) { for (const x of e.children) if (x?.parentNode === e) x.parentNode = null; e.children = c; e.adopt(...c); },
    setAttribute(k, v) { e[k] = v; },
    closest() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    getBoundingClientRect() { return { left: 0, top: 0, right: e.clientWidth, bottom: 500, width: e.clientWidth, height: 500 }; },
    showModal() { e.open = true; },
    close() { e.open = false; },
  };
  return e;
}
const ids = ["file", "fileTitle", "fileBody", "fileCopy", "fileClose", "imgZoom", "imgZoomOut", "imgZoomVal", "imgZoomIn"];
const byId = Object.fromEntries(ids.map((i) => [i, el(i)]));
const win = { resize: [] };
globalThis.document = {
  getElementById: (i) => byId[i] ?? null,
  createElement: (t) => el("", t),
  addEventListener() {},
  createTreeWalker() { return { nextNode: () => null }; },
};
globalThis.NodeFilter = { SHOW_TEXT: 4 };
globalThis.addEventListener = (t, f) => (win[t] ??= []).push(f);
globalThis.window = globalThis;

const md = await import("./md-stub.mjs");
let bad = 0;
const ok = (label, cond, info = "") => (cond ? console.log("ok  " + label) : (bad++, console.log("NG  " + label, JSON.stringify(info))));
const open = async (p) => {
  await md.openFile(p);
  return byId.fileBody.children[0];
};

// --- 画像を開く ---
const im = await open("ws/a.png");
ok("画像は 1 つだけ fileBody に置かれる", byId.fileBody.children.length === 1 && im.tagName === "IMG");
ok("読み終わる前はバーを隠している", byId.imgZoom.hidden === true);
im.naturalWidth = 800;
im.fire("load");
ok("読み終わったら 100%（fit 幅 = 実寸）", byId.imgZoom.hidden === false && im.style.width === "800px" && byId.imgZoomVal.textContent === "100%", [im.style.width, byId.imgZoomVal.textContent]);
ok("100% では max-width を書かない（CSS の max-width: 100% に任せる）", im.style.maxWidth === "", im.style.maxWidth);
ok("100% では − も ＋ も押せる", byId.imgZoomOut.disabled === false && byId.imgZoomIn.disabled === false);

// --- 拡大：max-width を外さないと、書いた px が入れ物の幅で切り詰められる ---
byId.imgZoomIn.fire("click"); // 125%
ok("125% で max-width: none（切り詰められない）", im.style.maxWidth === "none" && im.style.width === "1000px", [im.style.maxWidth, im.style.width]);
byId.imgZoomVal.fire("click");
ok("100% に戻すと max-width も戻す", im.style.maxWidth === "" && im.style.width === "800px", [im.style.maxWidth, im.style.width]);

// --- 窓の大きさが変わったら fit を測り直す ---
byId.fileBody.clientWidth = 400;
win.resize.forEach((f) => f());
ok("100% のまま窓を狭めても、幅は CSS に任せる（inline の幅を消す）", im.style.width === "", im.style.width);
byId.imgZoomIn.fire("click");
ok("狭い窓では fit 幅（400）から倍率をかける（125% → 500px）", im.style.width === "500px", im.style.width);
byId.imgZoomVal.fire("click");

// --- Ctrl＋ホイール：ポインタ（x=200）の下の絵を動かさない ---
byId.fileBody.clientWidth = 1000;
win.resize.forEach((f) => f());
byId.fileBody.scrollLeft = 100;
const ev = byId.fileBody.fire("wheel", { ctrlKey: true, deltaY: -100, clientX: 200, clientY: 0 });
ok("Ctrl＋ホイールで 1.1 倍", im.style.width === "880px" && byId.imgZoomVal.textContent === "110%", [im.style.width, byId.imgZoomVal.textContent]);
ok("wheel は既定のスクロールを止める（passive: false）", ev.defaultPrevented === true);
ok("ポインタの下の絵が動かない（scroll 100 → 130）", byId.fileBody.scrollLeft === 130, byId.fileBody.scrollLeft);
const before = im.style.width;
const ev2 = byId.fileBody.fire("wheel", { ctrlKey: false, deltaY: -100, clientX: 200, clientY: 0 });
ok("Ctrl なしのホイールは触らない（スクロールのまま）", ev2.defaultPrevented !== true && im.style.width === before, [before, im.style.width]);

// --- ダブルクリック：100% ↔ 前の倍率 ---
im.fire("dblclick", { clientX: 100, clientY: 50 });
ok("いま 110% なので、ダブルクリックで 100% に戻る", byId.imgZoomVal.textContent === "100%", byId.imgZoomVal.textContent);
im.fire("dblclick", { clientX: 100, clientY: 50 });
ok("もう一度で前の倍率（110%）へ戻る", byId.imgZoomVal.textContent === "110%", byId.imgZoomVal.textContent);

// --- キー ---
byId.file.fire("keydown", { key: "0" });
ok("キー 0 で 100%", byId.imgZoomVal.textContent === "100%");
byId.file.fire("keydown", { key: "+" });
ok("キー + で 125%", byId.imgZoomVal.textContent === "125%", byId.imgZoomVal.textContent);
byId.file.fire("keydown", { key: "-" });
ok("キー - で 100%", byId.imgZoomVal.textContent === "100%", byId.imgZoomVal.textContent);
byId.file.fire("keydown", { key: "=" });
ok("キー = でも拡がる（+ と同じ）", byId.imgZoomVal.textContent === "125%", byId.imgZoomVal.textContent);

// --- ボタンと端（disabled） ---
byId.imgZoomVal.fire("click");
for (let i = 0; i < 40; i++) byId.imgZoomIn.fire("click");
ok("上限 600% で止まり、＋ が disabled", byId.imgZoomVal.textContent === "600%" && byId.imgZoomIn.disabled === true, [byId.imgZoomVal.textContent, byId.imgZoomIn.disabled]);
for (let i = 0; i < 60; i++) byId.imgZoomOut.fire("click");
ok("下限 15% で止まり、− が disabled", byId.imgZoomVal.textContent === "15%" && byId.imgZoomOut.disabled === true, [byId.imgZoomVal.textContent, byId.imgZoomOut.disabled]);

// --- 開き直すと 100% から ---
const im2 = await open("ws/b.png");
im2.naturalWidth = 1200;
im2.fire("load");
ok("開き直すと 100% から始まる", byId.imgZoomVal.textContent === "100%" && im2.style.width === "1000px", [byId.imgZoomVal.textContent, im2.style.width]);

// --- 読み込み中の画像が、後から届いても、いま出している中身を壊さない ---
const slow = await open("ws/slow.png"); // まだ読み終わっていない
ok("読み込み中はバーが隠れている", byId.imgZoom.hidden === true);
globalThis.fetch = async () => ({ ok: true, text: async () => "hello", headers: { get: () => "a.txt" } });
await open("ws/a.txt"); // 文に切り替える（slow は fileBody から外れる）
ok("文を開くとバーが隠れる", byId.imgZoom.hidden === true);
slow.naturalWidth = 5000;
slow.fire("load"); // 遅れて届いた
ok("遅れて届いた画像では、バーを出さない", byId.imgZoom.hidden === true && byId.imgZoomVal.textContent === "100%", [byId.imgZoom.hidden, byId.imgZoomVal.textContent]);
slow.fire("error"); // 遅れて届いた失敗
ok("遅れて届いた失敗で、いま出している文を消さない", byId.fileBody.children[0]?.tagName === "PRE", byId.fileBody.children[0]?.tagName);

// --- 文を出している間は wheel もキーも効かない ---
byId.fileBody.fire("wheel", { ctrlKey: true, deltaY: -100, clientX: 10, clientY: 10 });
byId.file.fire("keydown", { key: "+" });
ok("文の間は wheel もキーも倍率を動かさない", byId.imgZoomVal.textContent === "100%" && byId.imgZoom.hidden === true);

console.log(bad === 0 ? "ALL OK" : `${bad} NG`);
process.exit(bad === 0 ? 0 : 1);

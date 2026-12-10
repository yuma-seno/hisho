// 入力欄（チャット・エージェントへのメッセージで共通）。
// Enter は改行、Ctrl+Enter（Mac は ⌘+Enter）か送るボタンで送る。設定の「Enter で送る」をオンにすると、Enter で送り Shift+Enter で改行する
// （案内の文も、その設定に従って替わる）。画像はボタン・貼り付け・ドラッグで添える（大きいものは縮める）。
// 書きかけは、行き先（key）ごとにこの画面の中で控える（ほかの画面へ移っても消えない）
import { enterSends, onPrefs, sendHint, sendsOnKey } from "./prefs.js";
import { div, h, icon, store, toast } from "./util.js";
import { draftEmpty, mergeDraft } from "./views/talk-logic.js";

// 書きかけは、この端末（localStorage）にも控える。再読み込みしても戻る。画像が大きくて入りきらないときは、文だけ控える
const drafts = new Map(); // key → { text, images, replyTo }（replyTo＝引用の元のメッセージの ID）
const withUrl = (images) => (images ?? []).map((a) => ({ ...a, url: `data:${a.type};base64,${a.data}` }));
const draftOf = (k) => {
  if (!drafts.has(k)) {
    const d = store.get(`draft.${k}`);
    if (d) drafts.set(k, { text: d.text ?? "", images: withUrl(d.images), replyTo: d.replyTo ?? null });
  }
  return drafts.get(k);
};
function persist(k) {
  const d = drafts.get(k);
  if (draftEmpty(d)) return store.del(`draft.${k}`);
  const raw = { text: d.text, images: d.images.map(({ type, data }) => ({ type, data })), ...(d.replyTo ? { replyTo: d.replyTo } : {}) };
  store.del(`draft.${k}`); // 入りきらないとき、古い版が残らないように
  store.set(`draft.${k}`, raw);
  if (d.images.length && store.get(`draft.${k}`) === undefined) store.set(`draft.${k}`, { text: d.text, images: [], ...(d.replyTo ? { replyTo: d.replyTo } : {}) }); // 入りきらなければ文だけ
}

async function shrinkImage(f) {
  const keep = ["image/png", "image/jpeg", "image/webp", "image/gif"].includes(f.type) && f.size <= 1.5 * 1024 * 1024;
  let blob = f;
  if (!keep) {
    const bmp = await createImageBitmap(f);
    const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    blob = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.85));
  }
  const url = await new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
  // 小さい表示も data: で出す（画面の CSP は blob: の画像を許していない）
  return { type: blob.type, data: url.split(",")[1], url };
}
// 1 回に送れる画像の合計（base64）。サーバーとのつなぎは 1 通 32MB までなので、余裕を持たせる
const MAX_TOTAL = 20 * 1024 * 1024;

// 指で触る端末（スマホ）には、送るキーの案内を出さない
const touch = matchMedia("(pointer: coarse)").matches;
// 呼び出し側の案内の後ろに、送り方の案内を付ける（設定の「Enter で送る」で替わる）
const hint = (p) => (p && !touch ? p + sendHint(enterSends()) : p);

export function composer({ placeholder = "", onSend, onReply, images: allowImages = true, sendTip = "送る（Ctrl+Enter）" }) {
  let key = "";
  let images = [];
  let reply = null; // 引用の元のメッセージの ID（書きかけと一緒に控える。変わったら onReply）
  const setReply = (id) => ((reply = id || null), onReply?.(reply));
  let base = placeholder; // 呼び出し側の案内（送り方の案内は hint が付ける）
  const input = h("textarea", { rows: 1, autocomplete: "off", enterkeyhint: "enter" });
  const paintHint = () => (input.placeholder = hint(base));
  paintHint();
  onPrefs((what) => what === "enterSend" && paintHint()); // 設定を変えたら、出ている案内もその場で替える
  const attachRow = div("attach-row");
  attachRow.hidden = true;
  const file = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true });
  const sendBtn = h("button", { type: "submit", class: "send-btn", title: sendTip, "aria-label": sendTip, html: icon("send") });
  const attachBtn = allowImages ? h("button", { type: "button", class: "icon-btn", title: "画像を添える（貼り付け・ドラッグでも）", "aria-label": "画像を添える", html: icon("image"), onclick: () => file.click() }) : null;
  const top = div("composer-top"); // 入力欄の上に、呼び出し側が置くもの（引用など）
  top.hidden = true;
  const form = h("form", { class: "composer" }, top, attachRow, h("div", { class: "composer-row" }, attachBtn, input, sendBtn), file);

  const grow = () => {
    if (!input.getClientRects().length) return; // 画面に出ていない間は scrollHeight が 0 になり、2px に潰れる。出たときに fit() で合わせる
    input.style.height = "auto";
    const max = Math.max(120, Math.round(innerHeight * 0.4));
    input.style.height = Math.min(input.scrollHeight + 2, max) + "px";
    input.style.overflowY = input.scrollHeight + 2 > max ? "auto" : "hidden";
  };
  const save = () => key && (drafts.set(key, { text: input.value, images, replyTo: reply }), persist(key));
  const renderAttach = () => {
    attachRow.hidden = !images.length;
    attachRow.replaceChildren(
      ...images.map((a, i) =>
        h("div", { class: "attach-item" }, h("img", { src: a.url, alt: "" }), h("button", { type: "button", title: "外す", "aria-label": "外す", text: "×", onclick: () => (images.splice(i, 1), renderAttach(), save()) })),
      ),
    );
  };
  async function addImages(files) {
    if (!allowImages) return;
    for (const f of [...files].filter((x) => /^image\//.test(x.type)).slice(0, 10 - images.length)) {
      try {
        const im = await shrinkImage(f);
        if (images.reduce((n, a) => n + a.data.length, im.data.length) > MAX_TOTAL) {
          toast("画像が大きすぎて、これ以上は一度に送れません（分けて送ってください）");
          break;
        }
        images.push(im);
      } catch {
        toast(`画像を読めませんでした：${f.name}`);
      }
    }
    renderAttach();
    save();
  }

  input.addEventListener("input", () => (grow(), save()));
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !sendsOnKey(e, enterSends())) return; // Enter のときだけ、端末の控え（Enter で送るか）を読む
    e.preventDefault();
    form.requestSubmit();
  });
  input.addEventListener("paste", (e) => {
    const files = [...(e.clipboardData?.files ?? [])].filter((f) => /^image\//.test(f.type));
    if (files.length) e.preventDefault(), addImages(files);
  });
  file.onchange = () => (addImages(file.files), (file.value = ""));
  form.addEventListener("dragover", (e) => e.dataTransfer?.types?.includes("Files") && e.preventDefault());
  form.addEventListener("drop", (e) => {
    if (!e.dataTransfer?.files?.length) return;
    e.preventDefault();
    addImages(e.dataTransfer.files);
  });
  form.onsubmit = (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text && !images.length) return;
    const sent = onSend(text, images.map(({ type, data }) => ({ type, data })), reply);
    if (sent === false) return;
    clear();
  };
  function clear() {
    images = [];
    setReply(null);
    input.value = "";
    if (key) drafts.delete(key), store.del(`draft.${key}`);
    renderAttach();
    grow();
  }

  return {
    el: form,
    top,
    input,
    fit: grow, // 出したあとに呼んで、高さを文に合わせる
    addImages,
    // 行き先を変える（今の書きかけを控え、その行き先の書きかけを戻す）
    setKey(k) {
      if (k === key) return;
      save();
      key = k;
      const d = draftOf(k);
      input.value = d?.text ?? "";
      images = d?.images ?? [];
      setReply(d?.replyTo);
      renderAttach();
      requestAnimationFrame(grow);
    },
    setPlaceholder: (p) => ((base = p), paintHint()),
    clear,
    // 送れなかった文（と引用）を、その行き先の書きかけに戻す（今の書きかけがあれば、後ろに足す。今の引用は上書きしない）
    stash(k, text, imgs = [], replyTo = null) {
      const back = { text, images: withUrl(imgs), replyTo };
      if (k === key) {
        const m = mergeDraft({ text: input.value, images, replyTo: reply }, back);
        input.value = m.text;
        images = m.images;
        if (m.replyTo !== reply) setReply(m.replyTo);
        renderAttach();
        save();
        requestAnimationFrame(grow);
      } else {
        drafts.set(k, mergeDraft(draftOf(k), back));
        persist(k);
      }
    },
    setReply: (id) => (setReply(id), save()),
    get reply() {
      return reply;
    },
    focus: () => input.focus(),
    get value() {
      return input.value;
    },
  };
}

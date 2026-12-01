// 設定：この端末の明るさ・通知・サーバーとのつながり（使用量は、PC は左の列の下、スマホはエージェントの画面の下）
import { pushOn, pushSupported, togglePush } from "../push.js";
import { S } from "../state.js";
import { btn, div, h } from "../util.js";

let uiRef = null;

// 画面の明るさの選び（この端末だけ。選びの読み書きと反映は theme-boot.js の window.wsTheme）
const THEME_LABELS = { auto: "自動", light: "ライト", dark: "ダーク" };
function themeSection() {
  const buttons = new Map();
  const mark = (cur) => {
    for (const [c, b] of buttons) b.classList.toggle("on", c === cur), b.setAttribute("aria-pressed", String(c === cur));
  };
  for (const c of window.wsTheme.CHOICES) {
    buttons.set(c, h("button", { type: "button", text: THEME_LABELS[c], onclick: () => window.wsTheme.set(c) && mark(c) }));
  }
  mark(window.wsTheme.read());
  return h("section", { class: "set-sec" }, h("h2", { class: "lane-h", text: "画面の明るさ" }), h("div", { class: "set-actions" }, h("div", { class: "u-seg", role: "group", "aria-label": "画面の明るさ" }, ...buttons.values())));
}

export function show(route, ui) {
  uiRef = ui;
  ui.setHead({ title: "設定", back: "#/todo" });
  render(ui);
}
export function refresh(what, route, ui) {
  if (what?.sessions || what === "conn") render(ui);
}

async function render(ui) {
  const box = ui.scroll("settings");
  const page = div("page settings");
  if (window.wsTheme) page.append(themeSection());
  // 通知
  const push = h("section", { class: "set-sec" }, h("h2", { class: "lane-h", text: "この端末の通知" }));
  if (!pushSupported()) {
    push.append(div("muted", /iPhone|iPad/.test(navigator.userAgent) ? "iPhone・iPad では、この画面をホーム画面に追加すると、通知を受け取れます。" : "このブラウザーでは通知を受け取れません。"));
  } else {
    const on = await pushOn();
    push.append(
      div("set-row", on ? "オン" : "オフ"),
      h("div", { class: "set-actions" }, btn(on ? "通知をオフにする" : "通知をオンにする", async () => (await togglePush()) && render(uiRef), on ? "sm" : "primary sm", on ? "bell-off" : "bell")),
    );
  }
  push.append(div("muted small", `通知を受ける端末：${S.pushDevices} 台`));
  page.append(push);
  // つながり
  page.append(
    h(
      "section",
      { class: "set-sec" },
      h("h2", { class: "lane-h", text: "サーバー" }),
      div("set-row", S.connected ? "つながっています" : "つながっていません（つなぎ直しています）"),
      S.saveError ? div("set-row warn", S.saveError) : null,
      div("muted small", `${location.host} · サーバーは PC の上で動いています（止まっていたら、PC で hisho start）`),
    ),
  );
  if (box.isConnected) box.replaceChildren(page); // 通知の状態を待つ間に、ほかの画面へ移っていたら描かない
}

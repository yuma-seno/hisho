// 設定：この端末の明るさ・通知・サーバーとのつながり（使用量は、PC は左の列の下、スマホはエージェントの画面の下）
import { send } from "../conn.js";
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

// 全エージェントの停止・再開。サーバーは止めない（止めると、この画面が届かず、ブラウザから再開できなくなる）。
// 止めている間は、どの会話も届けを待ちに置いてプロセスを起こさない（再開すると、待っていたものから届く）
function pauseSection() {
  const p = S.pause;
  const on = !!p?.on;
  const since = p?.since ? new Date(p.since) : null;
  const at = on && since && !isNaN(since.getTime()) ? `${since.getMonth() + 1}/${since.getDate()} ${String(since.getHours()).padStart(2, "0")}:${String(since.getMinutes()).padStart(2, "0")} から` : "";
  const toggle = () => void send({ type: "pauseSet", on: !on }); // 見た目は、サーバーの一覧（S.pause）が届いてから変わる
  return h(
    "section",
    { class: "set-sec" },
    h("h2", { class: "lane-h", text: "全エージェント" }),
    div("set-row", on ? `停止中${at ? `（${at}）` : ""}。届いたものは待ちになり、再開すると届く` : "動いている会話のプロセスを止める（サーバーは止まらないので、この画面から再開できる）"),
    h("div", { class: "set-actions" }, on ? btn("全エージェントを再開する", toggle, "primary sm", "check") : btn("全エージェントを止める", toggle, "danger sm", "stop")),
  );
}

// サーバー：つながりと、動いているエンジンの版（版がまだ分からないときは出さない）
export function serverSection() {
  return h(
    "section",
    { class: "set-sec" },
    h("h2", { class: "lane-h", text: "サーバー" }),
    div("set-row", S.connected ? "つながっています" : "つながっていません（つなぎ直しています）"),
    S.saveError ? div("set-row warn", S.saveError) : null,
    S.ver ? div("muted small", `版 ${S.ver}`) : null,
    div("muted small", `${location.host} · サーバーは PC の上で動いています（止まっていたら、PC で hisho start）`),
  );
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
  page.append(pauseSection());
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
  page.append(serverSection());
  if (box.isConnected) box.replaceChildren(page); // 通知の状態を待つ間に、ほかの画面へ移っていたら描かない
}

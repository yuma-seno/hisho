// 設定：この端末の明るさ・Enter で送るか・TODO の詳細の幅・帯を開け閉めするキー・通知・実行体ごとの能力・サーバーとのつながり
// （使用量は、PC は左の列の下、スマホはエージェントの画面の下）
import { send } from "../conn.js";
import { bandKey, dialogSize, enterSends, isModifierOnly, keyLabel, keyOf, setBandKey, setDialogSize, setEnterSends } from "../prefs.js";
import { pushOn, pushSupported, togglePush } from "../push.js";
import { S } from "../state.js";
import { btn, div, h, toast } from "../util.js";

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

// ---------------- この端末の使い方（どれも localStorage の ws.* に控え、サーバーには送らない） ----------------

// 選びの組（見本は画面の明るさ）。押したら控えて、画面を描き直す（案内の文も替わる）
function seg(label, items, cur, pick) {
  return h(
    "div",
    { class: "set-actions" },
    h(
      "div",
      { class: "u-seg", role: "group", "aria-label": label },
      ...items.map(([v, text]) => h("button", { type: "button", class: v === cur ? "on" : "", "aria-pressed": String(v === cur), text, onclick: () => pick(v) })),
    ),
  );
}
// 控えて、画面を描き直す。控えを残せなかったときは知らせる（残らないまま効いたように見せない）
function save(ok) {
  if (!ok) toast("この端末に控えられませんでした");
  render(uiRef);
}

// Enter で送るか（書く欄はすべて composer.js の共通のもの。TODO の詳細・エージェントの会話も同じ）
function enterSection() {
  const on = enterSends();
  return h(
    "section",
    { class: "set-sec" },
    h("h2", { class: "lane-h", text: "Enter で送る" }),
    div("set-row", on ? "Enter で送り、Shift+Enter で改行します。" : "Enter は改行、Ctrl+Enter（Mac は ⌘+Enter）か送るボタンで送ります。"),
    seg("Enter で送る", [[false, "オフ"], [true, "オン"]], on, (v) => save(setEnterSends(v))),
  );
}

// TODO の詳細のダイアログの幅（ほかのダイアログは替えない。スマホは画面いっぱいのまま）
function widthSection() {
  return h(
    "section",
    { class: "set-sec" },
    h("h2", { class: "lane-h", text: "TODO の詳細の幅" }),
    div("set-row", "TODO の詳細のダイアログの幅です。スマホは、どちらでも画面いっぱいになります。"),
    seg("TODO の詳細の幅", [["normal", "標準（640px）"], ["wide", "ワイド（860px）"]], dialogSize(), (v) => save(setDialogSize(v))),
  );
}

// 帯をまとめて開け閉めするキー（既定 ⌥B）。押したい組合せを 1 つ受け付ける。
// Esc と修飾キーだけの押下は取らない（Esc は受け付けをやめる）。キーは e.code と修飾キーで控える（Mac の ⌥B は e.key が "∫" になる）
let endCapture = null; // 受け付けている間だけ入る（画面を移ったら leave がやめる。ほかの画面のキーを取らないように）
function bandKeySection() {
  let listening = false;
  const now = div("set-row");
  const button = btn("キーを変える", () => (listening ? stop() : start()));
  const paint = () => {
    now.textContent = listening ? "キーを押してください（Esc でやめます）" : `いまは ${keyLabel(bandKey())} です`;
    button.classList.toggle("primary", listening);
  };
  // 受け付けている間は、ほかのキーの扱い（Esc で閉じるなど）より先に受け取る
  function grab(e) {
    if (e.key === "Escape") return e.preventDefault(), e.stopPropagation(), stop();
    if (isModifierOnly(e)) return e.preventDefault(), e.stopPropagation(); // 修飾キーだけでは決まらない（押し続けて次のキーを待つ）
    if (e.isComposing || !e.code) return;
    e.preventDefault();
    e.stopPropagation();
    const ok = setBandKey(keyOf(e));
    stop();
    if (!ok) toast("この端末に控えられませんでした");
  }
  function start() {
    listening = true;
    endCapture = stop;
    addEventListener("keydown", grab, true);
    paint();
  }
  function stop() {
    if (!listening) return;
    listening = false;
    if (endCapture === stop) endCapture = null;
    removeEventListener("keydown", grab, true);
    paint();
  }
  paint();
  return h(
    "section",
    { class: "set-sec" },
    h("h2", { class: "lane-h", text: "帯を開け閉めするキー" }),
    now,
    div("muted small", "チャットの TODO の帯を、まとめて開け閉めするキーです（既定 ⌥B）。入力欄に字を打っている間は効きません。"),
    h("div", { class: "set-actions" }, button),
  );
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

// 実行体の操作をすべて自動許可するか（既定オン）。オフにすると、危険・編集操作のたびにこの画面へ許可カードが出る
function autoApproveSection() {
  const on = S.autoApprove !== false;
  return h(
    "section",
    { class: "set-sec" },
    h("h2", { class: "lane-h", text: "実行体の操作許可" }),
    div("set-row", on ? "すべての実行体（Claude Code・Antigravity・Codex）の操作を自動で許可しています（既定オン）。" : "編集やコマンド実行などのたびに、会話画面で許可カードを出して確認します。"),
    seg("すべて自動で許可", [[false, "都度確認（カード）"], [true, "すべて自動許可"]], on, (v) => void send({ type: "autoApproveSet", on: v })),
  );
}

// 実行体：この PC で使える実行体と、Claude Code と同等でない軸の理由（サーバーが作った caps の gaps を並べるだけ）。
// by が cli（実行体の側の制約）か hisho（この側の未実装）かで、どちらが閉じる側かが分かる
function runtimeSection() {
  return h(
    "section",
    { class: "set-sec" },
    h("h2", { class: "lane-h", text: "実行体" }),
    div("muted small", "エージェントが使う実行体（agent.md の runtime）ごとの、Claude Code と同等でない軸と、その理由です。cli は実行体の側の制約、hisho はこの側の未実装です。"),
    ...S.runtimes.map((r) =>
      h(
        "div",
        { class: "set-row" },
        h("b", { text: r.id }),
        ...(r.gaps.length ? r.gaps.map((g) => div("muted small", `${g.label}（${g.by}）：${g.text}`)) : [div("muted small", "4 軸とも Claude Code と同じ")]),
      ),
    ),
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
// 画面を移ったら、キーの受け付けはやめる（受け付けたままにすると、ほかの画面のキーを取ってしまう）
export function leave() {
  endCapture?.();
}
export function refresh(what, route, ui) {
  if (what?.sessions || what === "conn") render(ui);
}

async function render(ui) {
  endCapture?.(); // 受け付け中に描き直したら、一度やめる（節を作り直すと古い受け付けが画面からはがれ、生き続ける）
  const box = ui.scroll("settings");
  const page = div("page settings");
  if (window.wsTheme) page.append(themeSection());
  page.append(enterSection(), widthSection(), bandKeySection());
  page.append(pauseSection(), autoApproveSection());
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
  page.append(runtimeSection(), serverSection());
  if (box.isConnected) box.replaceChildren(page); // 通知の状態を待つ間に、ほかの画面へ移っていたら描かない
}

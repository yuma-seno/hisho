// 前の形のカード（background・problem・ask・材料…を固定の順に並べるもの）を、今の形 { html, options, recommend, fields } にする。
// 中身は捨てず、前の画面と同じ順で html に移す。机を読むときに通し、次の保存で新しい形が残る（今の形のカードはそのまま返す）。
// 前の材料の html はそのまま入れる（危ないものは画面が取り除く）
import type { Card } from "./node-types.ts";

type Old = Record<string, any>;
const OLD_KEYS = ["background", "problem", "ask", "meanwhile", "unknown", "materials"];
const MARK: Record<string, [string, string]> = { ok: ["○", "desc-ok"], mid: ["△", "desc-muted"], ng: ["×", "desc-note"] };

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const sec = (title: string, body: string) => (body ? `<h3>${esc(title)}</h3>${body}` : "");
const para = (text: unknown) => (text ? `<p>${esc(text)}</p>` : "");

const isOld = (c: Old) => OLD_KEYS.some((k) => k in c) || (!!c.recommend && typeof c.recommend === "object") || (Array.isArray(c.options) && c.options.some((o: Old) => o && ("outcome" in o || "good" in o || "risk" in o)));

export function upgradeCard(card: unknown): Card {
  const c = card as Old;
  if (!c || typeof c !== "object" || !isOld(c)) return c as Card;
  const options: Old[] = Array.isArray(c.options) ? c.options : [];
  const values = options.map((o) => o?.value);
  const picked = c.recommend?.value;
  const label = options.find((o) => o?.value === picked)?.label ?? picked;
  const html = [
    c.ask ? `<p class="desc-action">${esc(c.ask)}</p>` : "",
    c.recommend ? `<div class="desc-callout"><b>秘書のおすすめ：${esc(label)}</b>${para(c.recommend.why)}</div>` : "",
    sec("これまで", para(c.background)),
    sec("困っていること", para(c.problem)),
    sec(
      "案ごとの違い",
      options.length
        ? `<div class="desc-grid">${options
            .map((o) => `<div class="desc-card" data-option="${esc(o.value)}"><b>${esc(o.label)}</b>${[["結果", o.outcome], ["良い点", o.good], ["危うさ", o.risk]].map(([k, v]) => (v ? `<p><span class="desc-muted">${k}</span> ${esc(v)}</p>` : "")).join("")}</div>`)
            .join("")}</div>`
        : "",
    ),
    sec("返事を待つ間に続けること", para(c.meanwhile)),
    Array.isArray(c.unknown) && c.unknown.length ? `<div class="desc-callout"><b>分かっていないこと</b><ul>${c.unknown.map((t: unknown) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : "",
    ...(Array.isArray(c.materials) ? c.materials.map((m: Old) => material(m, values)) : []),
  ].join("");
  return {
    ...(html ? { html } : {}),
    ...(c.options ? { options: options.map(({ value, label, text }) => ({ value, label, ...(text ? { text } : {}) })) } : {}),
    ...(picked ? { recommend: picked } : {}),
    ...(c.fields ? { fields: c.fields } : {}),
  };
}

// 形の崩れた材料でも机の読み込みは止めない（中身は JSON のまま見せる）
function material(m: Old, values: unknown[]): string {
  const title = m?.title ? `<h3>${esc(m.title)}</h3>` : "";
  try {
    const body = BODY[m.type]?.(m, values);
    if (body !== undefined) return title + body;
  } catch {}
  return `${title}<pre>${esc(JSON.stringify(m, null, 1))}</pre>`;
}

const shows = (m: Old) => (m.shows ? ` data-shows="${esc(m.shows)}"` : "");

const BODY: Record<string, (m: Old, values: unknown[]) => string> = {
  table: (m, values) => {
    const head = m.cols.map(([k, t]: [string, string]) => `<th${values.includes(k) ? ` data-option="${esc(k)}"` : ""}>${esc(t)}${k === m.pick ? "<br><small>おすすめ</small>" : ""}</th>`).join("");
    const rows = m.rows.map(([name, ...cells]: [string, ...[string, string][]]) => `<tr><th>${esc(name)}</th>${cells.map(([mark, t]) => (MARK[mark] ? `<td><span class="${MARK[mark][1]}">${MARK[mark][0]}</span> ${esc(t)}</td>` : `<td>${esc(t)}</td>`)).join("")}</tr>`);
    return `<table><tr><th></th>${head}</tr>${rows.join("")}</table>`;
  },
  timeline: (m, values) => {
    const plans = Object.entries(m.plans as Record<string, [string, string, string, string?][]>);
    // 案の value と合わない分け方は、切り替えにすると隠れる案が出るので、全部を並べる
    const switches = plans.every(([k]) => values.includes(k));
    const dates = `data-from="${esc(m.from)}" data-to="${esc(m.to)}"${m.mark ? ` data-mark="${esc(m.mark[0])}" data-mark-label="${esc(m.mark[1])}"` : ""}`;
    const plan = ([k, bars]: (typeof plans)[number]) =>
      `<div${switches ? ` data-option="${esc(k)}"` : ""}><b>案 ${esc(k)} の場合</b>${bars.map(([name, a, b, warn]) => `<div data-start="${esc(a)}" data-end="${esc(b)}"${warn === "warn" ? ` class="desc-note"` : ""}>${esc(name)}</div>`).join("")}</div>`;
    return switches ? `<div class="desc-gantt" ${dates}>${plans.map(plan).join("")}</div>` : plans.map((p) => `<div class="desc-gantt" ${dates}>${plan(p)}</div>`).join("");
  },
  images: (m) => `<div class="desc-grid">${m.items.map(([src, alt]: [string, string]) => `<figure class="desc-card"${shows(m)}><img src="${esc(src)}" alt="${esc(alt)}"><figcaption>${esc(alt)}</figcaption></figure>`).join("")}</div>`,
  video: (m) => `<figure${shows(m)}><video src="${esc(m.src)}"${m.poster ? ` poster="${esc(m.poster)}"` : ""} controls muted playsinline preload="metadata"></video><figcaption>${esc(m.caption)}</figcaption></figure>`,
  quote: (m) => `<blockquote>${esc(m.text).replaceAll("\n", "<br>")}${m.from ? `<br><small>${esc(m.from)}</small>` : ""}</blockquote>${m.full ? `<details><summary>全文を読む</summary><p>${esc(m.full).replaceAll("\n", "<br>")}</p></details>` : ""}`,
  link: (m) => (/^(https?:|mailto:)/i.test(m.url) ? `<p><a class="desc-link" href="${esc(m.url)}">${esc(m.title || m.url)}</a></p>` : para(`${m.title ?? ""} ${m.url}`.trim())),
  html: (m) => `<div>${m.html}</div>`,
};

// 仕事の右の欄の「判断材料」と「回答欄」を描く。どちらもノードの card に書かれたデータから作る。
// 回答欄の値で変わる所（使える欄・比べる表の列・日程・ボタン）は、描き直さずに sync で切り替える（打っている欄と再生中の動画を保つため）
import { answerOf, enabled, missing } from "../flow-form.js";
import { esc, h } from "../util.js";

const MARK = { ok: "○", mid: "△", ng: "×" };
const day = (d) => Date.parse(d) / 86400000;
const md = (d) => `${+d.slice(5, 7)}/${+d.slice(8)}`;

// 現物かイメージか（画像と動画）
const SHOWS = { actual: "現物", mockup: "イメージ" };
const shows = (m) => (SHOWS[m.shows] ? `<span class="fl-shows">${SHOWS[m.shows]}</span>` : "");
// 押して開いてよい URL（javascript: などは、文字として出す）
const openable = (url) => /^(https?:|mailto:|\/(?!\/))/i.test(url);

const MATERIAL = {
  table: (m) =>
    `<table class="fl-cmp" data-by="${esc(m.by ?? "")}" data-pick="${esc(m.pick ?? "")}"><tr><th></th>${m.cols.map(([k, t]) => `<th data-col="${esc(k)}">${esc(t)}${k === m.pick ? "<small>おすすめ</small>" : ""}</th>`).join("")}</tr>` +
    m.rows.map(([name, ...cells]) => `<tr><th>${esc(name)}</th>${cells.map(([mark, t], i) => `<td data-col="${esc(m.cols[i]?.[0] ?? "")}" class="v-${esc(mark)}"><i>${MARK[mark] ?? ""}</i> ${esc(t)}</td>`).join("")}</tr>`).join("") +
    `</table>`,
  timeline: (m) => {
    const at = (d) => ((day(d) - day(m.from)) / (day(m.to) - day(m.from))) * 100;
    const mark = m.mark ? `<u style="left:${at(m.mark[0])}%"></u>` : "";
    return `<div class="fl-tl" data-by="${esc(m.by ?? "")}" data-pick="${esc(m.pick ?? "")}">${Object.entries(m.plans)
      .map(
        ([k, bars], i) =>
          `<div data-plan="${esc(k)}"${k === m.pick || (!m.plans[m.pick] && i === 0) ? "" : " hidden"}><div class="fl-tl-name">案 ${esc(k)} の場合</div>` +
          bars.map(([name, a, b, warn]) => `<div class="fl-tl-row"><span>${esc(name)}</span><div><i class="${esc(warn ?? "")}" style="left:${at(a)}%;width:${at(b) - at(a)}%"></i><em style="left:${at(b)}%">${md(b)}</em>${mark}</div></div>`).join("") +
          `</div>`,
      )
      .join("")}${m.mark ? `<div class="fl-tl-key">縦線：${esc(m.mark[1])}（${md(m.mark[0])}）</div>` : ""}</div>`;
  },
  images: (m) => `${shows(m)}<div class="fl-imgs">${m.items.map(([src, alt]) => `<figure><button type="button" data-zoom="${esc(src)}" title="大きく見る"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"></button><figcaption>${esc(alt)}</figcaption></figure>`).join("")}</div>`,
  video: (m) => `${shows(m)}<figure class="fl-video"><video src="${esc(m.src)}"${m.poster ? ` poster="${esc(m.poster)}"` : ""} controls muted playsinline preload="metadata"></video><figcaption>${esc(m.caption ?? "")}</figcaption></figure>`,
  quote: (m) => `<blockquote>${esc(m.text)}<small>${esc(m.from ?? "")}</small></blockquote>` + (m.full ? `<details class="fl-full"><summary>全文を読む</summary><p>${esc(m.full).replaceAll("\n", "<br>")}</p></details>` : ""),
  link: (m) => (openable(m.url) ? `<p><a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">${esc(m.title || m.url)}</a></p>` : `<p>${esc(m.title || "")} ${esc(m.url)}</p>`),
  // html はサーバー（todoDetail）が無害化してから渡す
  html: (m) => `<div class="fl-html">${m.html}</div>`,
};
export const materialsHtml = (card) => (card.materials ?? []).map((m) => `<section>${m.title ? `<h3>${esc(m.title)}</h3>` : ""}${MATERIAL[m.type]?.(m) ?? ""}</section>`).join("");

const choice = (kind, f, { value: v, label: name, desc }) => `<label class="fl-opt"><input type="${kind}" name="fl-${f.key}" value="${esc(v)}"><span><b>${esc(name)}</b>${desc ? `<small>${esc(desc)}</small>` : ""}</span></label>`;
const INPUT = {
  radio: (f) => f.options.map((o) => choice("radio", f, o)).join(""),
  checks: (f) => f.options.map((o) => choice("checkbox", f, o)).join(""),
  check: (f) => choice("checkbox", f, { value: "yes", label: f.label }),
  select: (f) => `<select name="fl-${f.key}"><option value="">選んでください</option>${f.options.map(({ value: v, label: name }) => `<option value="${esc(v)}">${esc(name)}</option>`).join("")}</select>`,
  text: (f) => `<input type="text" name="fl-${f.key}" placeholder="${esc(f.placeholder ?? "")}">`,
  textarea: (f) => `<textarea name="fl-${f.key}" rows="3" placeholder="${esc(f.placeholder ?? "")}"></textarea>`,
};

const choiceName = (f, v) => f.options?.find((o) => o.value === v)?.label ?? v;
// 「〇〇で△△を選ぶと使えます」
const condition = (fields, f) =>
  Object.entries(f.when ?? {})
    .map(([key, want]) => {
      const src = fields.find((x) => x.key === key);
      return `「${src.label}」で${[want].flat().map((v) => `「${choiceName(src, v).replace(/^[A-Z]　/, "")}」`).join("か")}`;
    })
    .join("、") + "を選ぶと使えます";

export const formHtml = (fields) =>
  fields
    .map(
      (f) =>
        `<fieldset data-key="${f.key}">${f.type === "check" ? "" : `<legend>${esc(f.label)}${f.required ? `<em>必須</em>` : ""}</legend>`}` +
        (f.when ? `<p class="fl-when">${esc(condition(fields, f))}</p>` : "") +
        `${INPUT[f.type](f)}</fieldset>`,
    )
    .join("");

const controls = (root, key) => [...root.querySelectorAll(`[name="fl-${key}"]`)];
export function writeValues(root, fields, values) {
  for (const f of fields)
    for (const el of controls(root, f.key)) {
      if (el.type === "radio" || el.type === "checkbox") el.checked = [values[f.key]].flat().includes(f.type === "check" ? true : el.value);
      else el.value = values[f.key] ?? "";
    }
}
export function readValues(root, fields) {
  return Object.fromEntries(
    fields.map((f) => {
      const els = controls(root, f.key);
      if (f.type === "check") return [f.key, els[0]?.checked ?? false];
      if (f.type === "checks") return [f.key, els.filter((e) => e.checked).map((e) => e.value)];
      if (f.type === "radio") return [f.key, els.find((e) => e.checked)?.value ?? ""];
      return [f.key, els[0]?.value ?? ""];
    }),
  );
}

export function sync(root, fields, values) {
  const on = enabled(fields, values);
  for (const el of root.querySelectorAll("fieldset[data-key]")) el.disabled = !on.has(el.dataset.key);
  const rest = missing(fields, values);
  const go = root.querySelector('[data-act="answer"]');
  if (go) {
    go.disabled = rest.length > 0;
    root.querySelector(".fl-rest").textContent = rest.length ? `あと：${rest.map((f) => f.label).join("、")}` : "";
  }
  // 材料は、選んでいる案に合わせる（選ぶ前はおすすめ）
  for (const el of root.querySelectorAll("[data-by]")) {
    const keys = [...el.querySelectorAll("[data-col],[data-plan]")].map((c) => c.dataset.col ?? c.dataset.plan);
    const now = keys.includes(values[el.dataset.by]) ? values[el.dataset.by] : el.dataset.pick;
    for (const c of el.querySelectorAll("[data-col]")) c.classList.toggle("on", c.dataset.col === now);
    // 日程は 1 案しか出さないので、選択も pick も案に無いときは先頭の案（全部隠すと日程ごと消える）
    const plans = [...el.querySelectorAll("[data-plan]")];
    const shown = plans.find((c) => c.dataset.plan === now) ?? plans[0];
    for (const c of plans) c.hidden = c !== shown;
  }
}

// 送る中身を、人が読める 1 行にする
export const summary = (fields, values) =>
  Object.entries(answerOf(fields, values))
    .map(([key, v]) => {
      const f = fields.find((x) => x.key === key);
      return f.type === "check" ? f.label : `${f.label}＝${[v].flat().map((x) => choiceName(f, x)).join("・")}`;
    })
    .join("、");

export function zoomImage(src, alt) {
  const d = h("dialog", { class: "fl-zoomed", onclick: () => d.close(), onclose: () => d.remove() }, h("img", { src, alt }));
  document.body.append(d);
  d.showModal();
}

// 仕事の右の欄の「回答欄」を描く。ノードの card に書かれたデータから作る（説明は card-desc.js）。
// 回答欄の値で変わる所（使える欄・ボタン）は、描き直さずに sync で切り替える（打っている欄を保つため）
import { answerOf, enabled, missing } from "../flow-form.js";
import { openModal } from "../nav.js";
import { esc, h } from "../util.js";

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
  openModal(d);
}

// 判断カードの説明（card.html。自由な HTML）を描く。Shadow DOM の中に置くので、説明の CSS は画面に効かず、画面の class の操作も届かない。
// 外側の .fl-desc（style.css）が :host の指定・position: fixed・はみ出しを枠の中に留める。
// 危ないものは、解析した DOM から取り除いてから足す（文字列に戻さないので、書き直しですり抜けない）
import { attrProblem, cssProblem, SHOWS, tagProblem } from "../card-safe.js";
import { addCopyButtons, localPath, openLink } from "../md.js";
import { linkTitle } from "../md-link-logic.js";
import { linkRefs } from "../refs.js";
import { div, h } from "../util.js";
import { zoomImage } from "./flow-card.js";

function clean(root) {
  for (const el of root.querySelectorAll("*")) {
    const tag = el.localName.toLowerCase();
    if (tagProblem(tag) || (tag === "style" && cssProblem(el.textContent))) el.remove();
    else for (const a of [...el.attributes]) if (attrProblem(tag, a.name.toLowerCase(), a.value)) el.removeAttributeNode(a);
  }
}

// この PC のファイルのパス（前の形から移した説明に残る）はサーバーから読む。/api/ から始まるものはそのまま
function localSources(root) {
  for (const el of root.querySelectorAll("img, video, source"))
    for (const name of ["src", "poster"]) {
      const raw = el.getAttribute(name);
      const path = raw && !raw.startsWith("/api/") ? localPath(raw, "") : null;
      if (path) el.setAttribute(name, `/api/file?p=${encodeURIComponent(path)}`);
    }
}

// 外へのリンクは別のタブ、この PC のファイルへのリンクは文中のパスと同じく開く
function links(root) {
  for (const a of root.querySelectorAll("a")) {
    const href = a.getAttribute("href") ?? a.getAttribute("xlink:href") ?? "";
    if (/^https?:/i.test(href)) {
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
      continue;
    }
    const path = href.startsWith("#") ? null : localPath(href, "");
    if (!path) continue;
    a.removeAttribute("href");
    a.removeAttribute("xlink:href");
    a.classList.add("file-link");
    a.setAttribute("title", linkTitle(path));
    a.dataset.path = path;
  }
}

const day = (d) => Date.parse(d) / 86400000;
const md = (d) => `${+d.slice(5, 7)}/${+d.slice(8)}`;

// 日程（.desc-gantt）：data-start と data-end を持つ行を、棒にする。期間は data-from・data-to（無ければ行と縦線から）
function gantt(root) {
  for (const chart of root.querySelectorAll(".desc-gantt")) {
    const rows = [...chart.querySelectorAll("[data-start][data-end]")];
    if (!rows.length) continue;
    const { mark, markLabel = "" } = chart.dataset;
    const days = [...rows.flatMap((r) => [r.dataset.start, r.dataset.end]), ...(mark ? [mark] : [])].sort();
    const from = day(chart.dataset.from ?? days[0]);
    const span = day(chart.dataset.to ?? days.at(-1)) - from || 1;
    const at = (d) => ((day(d) - from) / span) * 100;
    for (const row of rows) {
      const { start, end } = row.dataset;
      const name = h("span", {}, ...row.childNodes);
      const bar = h("i", { style: `left:${at(start)}%;width:${at(end) - at(start)}%`, class: row.classList.contains("desc-note") ? "warn" : "" });
      const label = h("em", { style: `left:${at(end)}%`, text: md(end) });
      row.classList.add("fl-tl-row");
      row.replaceChildren(name, h("div", {}, bar, label, mark ? h("u", { style: `left:${at(mark)}%` }) : ""));
    }
    if (mark) chart.append(h("div", { class: "fl-tl-key", text: `縦線：${markLabel}（${md(mark)}）` }));
  }
}

function labels(root) {
  for (const el of root.querySelectorAll("[data-shows]")) {
    const text = SHOWS[el.dataset.shows];
    if (!text) continue;
    const tag = h("span", { class: "fl-shows", text });
    if (el.localName === "figure") el.prepend(tag);
    else el.before(tag);
  }
}

// 手で書いた図（文字のある svg）は、字が読めないほどには縮めず、横に送る
function figures(root) {
  for (const svg of root.querySelectorAll("svg")) {
    const width = Number(svg.getAttribute("viewBox")?.trim().split(/[\s,]+/)[2]);
    if (!width || !svg.querySelector("text")) continue;
    const written = parseFloat(svg.getAttribute("width")) || Infinity;
    svg.style.minWidth = `${Math.min(width * 0.8, written)}px`;
    const box = div("fl-fig");
    svg.replaceWith(box);
    box.append(svg);
  }
}

function click(e, root) {
  // 画像を囲むリンクは、リンクとして開く
  const target = e.target.closest("a, summary") ?? e.target.closest("img");
  if (!target) return;
  if (target.classList.contains("file-link")) {
    e.preventDefault();
    openLink(target.dataset.path);
  } else if (target.localName === "img") zoomImage(target.src, target.alt);
  else {
    // 説明の中の #id は、画面の行き先（location.hash）を変えずに、そこへ送る（画面の #/… のリンクは通す）
    const href = target.getAttribute("href") ?? "";
    if (!href.startsWith("#") || href.startsWith("#/")) return;
    e.preventDefault();
    root.getElementById(href.slice(1))?.scrollIntoView({ block: "nearest" });
  }
}

export function cardDesc(html) {
  const host = div("");
  const root = host.attachShadow({ mode: "open" });
  const t = document.createElement("template"); // 中の画像は、掃除して置き場所を直すまで読みにいかない
  t.innerHTML = html;
  clean(t.content);
  localSources(t.content);
  const body = div("desc card-desc");
  body.append(t.content);
  links(body);
  gantt(body);
  labels(body);
  figures(body);
  addCopyButtons(body);
  linkRefs(body);
  root.append(h("link", { rel: "stylesheet", href: "/style.css" }), body);
  root.addEventListener("click", (e) => click(e, root));
  const box = div("fl-desc");
  box.append(host);
  return box;
}

// data-option の付いた所を、選んでいる案（選ぶ前・案でない答えはおすすめ）に合わせる。
// 表は見出しに付ければ列ごと、日程は案ごとのまとまりを 1 つだけ出す
export function showOption(box, { options = [], recommend }, choice) {
  const root = box.querySelector(".fl-desc")?.firstChild?.shadowRoot;
  if (!root) return;
  const now = options.some((o) => o.value === choice) ? choice : recommend;
  for (const el of root.querySelectorAll("[data-option]")) el.classList.toggle("on", el.dataset.option === now);
  for (const table of root.querySelectorAll("table")) {
    const head = [...(table.rows[0]?.cells ?? [])];
    head.forEach((th, i) => {
      if (th.dataset.option === undefined) return;
      for (const row of table.rows) row.cells[i]?.classList.toggle("on", th.dataset.option === now);
    });
  }
  for (const chart of root.querySelectorAll(".desc-gantt")) {
    const plans = [...chart.querySelectorAll(":scope > [data-option]")];
    const shown = plans.find((p) => p.dataset.option === now) ?? plans[0];
    for (const p of plans) p.hidden = p !== shown;
  }
}

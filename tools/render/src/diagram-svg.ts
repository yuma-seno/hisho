// diagram の指定（JSON）から SVG を組む。指定の誤りは SpecError（どの欄が違うかを文にする）。書き方は skills/diagram/SKILL.md。
// 大きさは種類と要素の数で決まる固定の配置で、指定からは変えられない。
//
// yuma-seno/atomaton の diagram スキル（scripts/render.mjs）を移したもの。図の考え方と描き方の設計は
// Paldom/diagram-skills (MIT License, Copyright (c) 2026 Paldom) が元。許諾の全文は skills/diagram/LICENSE.txt。

const FONT = "ui-sans-serif, 'Noto Sans JP', 'Hiragino Sans', 'Yu Gothic UI', sans-serif";
const INK = "#1b1b1f";
const ACCENT = "#2563eb";
const MUTED = "#6b7280";
const FILL = "#f4f4f3";
const FILL_ACCENT = "#eff4fd";
const STROKE = 1.5;
export class SpecError extends Error {}
type Spec = Record<string, unknown>;
type TextStyle = { size?: number; weight?: number; fill?: string; anchor?: string; maxChars?: number; halo?: boolean };
type Boxed = { fill?: string; stroke?: string; rx?: number };
type Drawing = { width: number; height: number; body: string };
type TreeNode = { text: string; children?: TreeNode[] };
type Placed = { x: number; y: number; node: TreeNode; parentX?: number; parentY?: number };
type FlowNode = { id: string; text: string; shape: string };
function fail(msg: string): never {
  throw new SpecError(msg);
}
function obj(v: unknown, what: string): Spec {
  if (typeof v !== "object" || v === null || Array.isArray(v)) {
    fail(`${what} は JSON のオブジェクトで書く`);
  }
  return v as Spec;
}
function arr(v: unknown, what: string): unknown[] {
  if (!Array.isArray(v))
    fail(`${what} は配列で書く`);
  return v;
}
function str(v: unknown, what: string): string {
  if (typeof v !== "string")
    fail(`${what} は文字列で書く`);
  return v;
}
function optStr(v: unknown, what: string): string | undefined {
  if (v === undefined)
    return undefined;
  if (typeof v !== "string")
    fail(`${what} は文字列で書く`);
  return v;
}
function esc(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
// ---------------------------------------------------------------- primitives
// 枠の幅に合わせて折り返す。maxChars は全角の字数で、半角は 0.6 字と数える。
// 半角の語は途中で切らない（1 語が枠より長いときだけ切る）。句読点・閉じ括弧・長音は行の頭に置かない
const widthOf = (s: string) => [...s].reduce((w, ch) => w + (ch <= "~" ? 0.6 : 1), 0);
function wrapText(text: string, maxChars: number) {
  const lines: string[] = [];
  for (const raw of text.split("\n")) {
    let cur = "";
    for (const word of raw.match(/[!-~]+|./gu) ?? []) {
      for (const token of widthOf(word) > maxChars ? [...word] : [word]) {
        if (cur.trim() && widthOf(cur + token) > maxChars && !/^[ 、。，．,.!?！？）」』】)ー]/.test(token)) {
          lines.push(cur.trim());
          cur = "";
        }
        cur += token;
      }
    }
    lines.push(cur.trim());
  }
  return lines;
}
function text(x: number, y: number, content: string, opts: TextStyle = {}) {
  const size = opts.size ?? 14;
  const attrs = [
    `x="${x}"`,
    `y="${y}"`,
    `font-family="${FONT}"`,
    `font-size="${size}"`,
    opts.weight ? `font-weight="${opts.weight}"` : "",
    opts.fill ? `fill="${opts.fill}"` : "",
    opts.anchor ? `text-anchor="${opts.anchor}"` : "",
    // 下を通る線の上でも読めるように、白で縁取る
    opts.halo ? `paint-order="stroke" stroke="#ffffff" stroke-width="6"` : "",
  ]
    .filter(Boolean)
    .join(" ");
  return `<text ${attrs}>${esc(content)}</text>`;
}
function multiText(cx: number, cy: number, content: string, opts: TextStyle = {}) {
  const size = opts.size ?? 14;
  const lines = wrapText(content, opts.maxChars ?? 12);
  const start = cy - ((lines.length - 1) * size * 1.3) / 2 + size * 0.35;
  return lines
    .map((l, i) => text(cx, start + i * size * 1.3, l, { size, anchor: "middle", fill: opts.fill, weight: opts.weight }))
    .join("\n");
}
function rect(x: number, y: number, w: number, h: number, opts: Boxed = {}) {
  const attrs = [
    `x="${x}"`,
    `y="${y}"`,
    `width="${w}"`,
    `height="${h}"`,
    `rx="${opts.rx ?? 8}"`,
    `fill="${opts.fill ?? FILL}"`,
    `stroke="${opts.stroke ?? INK}"`,
    `stroke-width="${STROKE}"`,
  ].join(" ");
  return `<rect ${attrs}/>`;
}
function arrow(x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  const hx = 8;
  const head = `${x2},${y2} ${x2 - ux * hx + px * 4},${y2 - uy * hx + py * 4} ${x2 - ux * hx - px * 4},${y2 - uy * hx - py * 4}`;
  const sx = x1 + ux * 4;
  const sy = y1 + uy * 4;
  const parts = [
    `<line x1="${sx}" y1="${sy}" x2="${x2}" y2="${y2}" stroke="${MUTED}" stroke-width="${STROKE}"/>`,
    `<polygon points="${head}" fill="${MUTED}"/>`,
  ];
  return parts.join("\n");
}
function canvas(width: number, height: number, body: string): Drawing {
  return { width, height, body };
}
function withTitle(spec: Spec, width: number, body: string) {
  const t = optStr(spec.title, "title");
  return t ? text(width / 2, 40, t, { size: 20, weight: 700, anchor: "middle", fill: INK }) + "\n" + body : body;
}
// ------------------------------------------------------------------ kinds
const renderCycle = (spec: Spec): Drawing => {
  const steps = arr(spec.steps, "steps").map((s) => str(s, "steps[i]"));
  if (steps.length < 2)
    fail("steps は 2 つ以上（cycle）");
  if (steps.length > 10)
    fail("steps は 10 まで（cycle）");
  const bw = 170;
  const bh = 56;
  const space = 30; // 隣の枠との間に、矢印が入る長さ
  const dirs: [number, number][] = steps.map((_, i) => {
    const a = (i / steps.length) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(a), Math.sin(a)];
  });
  // 手順が多いと円周が足りず枠が重なるので、どの隣どうしも横か縦に離れるまで半径を広げる
  const r = Math.max(190, ...dirs.map(([x, y], i) => {
    const [nx, ny] = dirs[(i + 1) % dirs.length]!;
    return Math.min((bw + space) / Math.abs(nx - x), (bh + space) / Math.abs(ny - y));
  }));
  const width = Math.max(760, 2 * r + bw + 40);
  const height = 2 * r + 180;
  const cx = width / 2;
  const cy = r + 110;
  const pts: [number, number][] = dirs.map(([x, y]) => [cx + r * x, cy + r * y]);
  const parts: string[] = [];
  // Where the line between two centres leaves a step box: at its outline,
  // as decision does. Endpoints computed from the ellipse alone start inside
  // the box, and the next box -- drawn later -- covers the arrowhead.
  const exit = (cx: number, cy: number, tx: number, ty: number): [number, number] => {
    const dx = tx - cx;
    const dy = ty - cy;
    const len = Math.hypot(dx, dy) || 1;
    const t = Math.min(Math.abs(dx) > 1e-6 ? bw / 2 / Math.abs(dx) : Infinity, Math.abs(dy) > 1e-6 ? bh / 2 / Math.abs(dy) : Infinity);
    return [cx + (dx * (t * len + 4)) / len, cy + (dy * (t * len + 4)) / len];
  };
  for (let i = 0; i < steps.length; i++) {
    const p = pts[i] ?? [0, 0];
    const [x, y] = p;
    const accent = i === 0;
    parts.push(rect(x - bw / 2, y - bh / 2, bw, bh, { fill: accent ? FILL_ACCENT : FILL, stroke: accent ? ACCENT : INK }));
    parts.push(multiText(x, y, steps[i] ?? "", { maxChars: 10 }));
    const next = pts[(i + 1) % steps.length] ?? [0, 0];
    const [nx, ny] = next;
    const [ax1, ay1] = exit(x, y, nx, ny);
    const [ax2, ay2] = exit(nx, ny, x, y);
    parts.push(arrow(ax1, ay1, ax2, ay2));
  }
  return canvas(width, height, withTitle(spec, width, parts.join("\n")));
};
const renderBeforeAfter = (spec: Spec): Drawing => {
  const before = arr(spec.before, "before").map((s) => str(s, "before[i]"));
  const after = arr(spec.after, "after").map((s) => str(s, "after[i]"));
  if (!before.length)
    fail("before は 1 つ以上（before_after）");
  if (!after.length)
    fail("after は 1 つ以上（before_after）");
  // Two columns plus the arrow gutter between them: 20 + colW + gap + colW + 20.
  const width = 900;
  const rowH = 48;
  const top = 90;
  const colW = 380;
  const gap = 100;
  const height = Math.max(top + Math.max(before.length, after.length) * rowH + 40, 240);
  const parts: string[] = [];
  const col = (x: number, items: string[], accent: boolean, header: string) => {
    parts.push(text(x + colW / 2, top - 16, header, { size: 16, weight: 700, anchor: "middle", fill: accent ? ACCENT : MUTED }));
    items.forEach((item, i) => {
      const y = top + i * rowH;
      parts.push(rect(x, y, colW, 38, { fill: accent ? FILL_ACCENT : FILL, stroke: accent ? ACCENT : INK }));
      parts.push(multiText(x + colW / 2, y + 19, item, { maxChars: 24, size: 13 }));
    });
  };
  col(20, before, false, "前");
  col(20 + colW + gap, after, true, "後");
  parts.push(arrow(20 + colW + 16, height / 2 + 10, 20 + colW + gap - 16, height / 2 + 10));
  return canvas(width, height, withTitle(spec, width, parts.join("\n")));
};
const renderSwimlane = (spec: Spec): Drawing => {
  const lanes = arr(spec.lanes, "lanes").map((s) => str(s, "lanes[i]"));
  const steps = arr(spec.steps, "steps").map((s, i) => {
    const o = obj(s, `steps[${i}]`);
    return { lane: str(o.lane, `steps[${i}].lane`), text: str(o.text, `steps[${i}].text`) };
  });
  if (lanes.length < 1)
    fail("lanes は 1 つ以上（swimlane）");
  if (steps.length < 1)
    fail("steps は 1 つ以上（swimlane）");
  const unknown = steps.find((s) => !lanes.includes(s.lane));
  if (unknown)
    fail(`「${unknown.text}」の lane「${unknown.lane}」が lanes に無い`);
  const laneH = 90;
  const laneW = 120;
  const colW = 190;
  const width = laneW + steps.length * colW + 60;
  const height = lanes.length * laneH + 140;
  const parts: string[] = [];
  // One column per step, wherever its lane puts it, so a step is placed by
  // its position in the sequence rather than by its lane's own counter.
  const boxes: { x: number; cy: number; w: number }[] = [];
  lanes.forEach((lane, li) => {
    const y = 80 + li * laneH;
    parts.push(rect(20, y, laneW, laneH - 8, { fill: FILL }));
    parts.push(multiText(20 + laneW / 2, y + (laneH - 8) / 2, lane, { maxChars: 8, weight: 700 }));
    steps.forEach((s, si) => {
      if (s.lane !== lane)
        return;
      const x = laneW + 40 + si * colW;
      boxes[si] = { x, cy: y + 16 + (laneH - 40) / 2, w: colW - 30 };
      parts.push(rect(x, y + 16, colW - 30, laneH - 40, { fill: FILL_ACCENT, stroke: ACCENT }));
      parts.push(multiText(x + (colW - 30) / 2, y + 16 + (laneH - 40) / 2, s.text, { maxChars: 12, size: 13 }));
    });
  });
  // Arrows join consecutive steps, not consecutive columns: a lane whose next
  // column is empty used to point its arrow at nothing.
  for (let i = 0; i + 1 < steps.length; i++) {
    const from = boxes[i];
    const to = boxes[i + 1];
    parts.push(arrow(from.x + from.w, from.cy, to.x, to.cy));
  }
  return canvas(width, height, withTitle(spec, width, parts.join("\n")));
};
const renderDecision = (spec: Spec): Drawing => {
  const nodes = arr(spec.nodes, "nodes").map((n, i) => {
    const o = obj(n, `nodes[${i}]`);
    const shape = optStr(o.shape, `nodes[${i}].shape`) ?? "box";
    if (shape !== "box" && shape !== "diamond")
      fail(`nodes[${i}].shape は box か diamond（書かれたのは ${shape}）`);
    return { id: str(o.id, `nodes[${i}].id`), text: str(o.text, `nodes[${i}].text`), shape };
  });
  const edges = arr(spec.edges, "edges").map((e, i) => {
    const o = obj(e, `edges[${i}]`);
    return { from: str(o.from, `edges[${i}].from`), to: str(o.to, `edges[${i}].to`), label: optStr(o.label, `edges[${i}].label`) };
  });
  if (nodes.length < 1)
    fail("nodes は 1 つ以上（decision）");
  const ids = new Set<string>();
  for (const n of nodes) {
    if (ids.has(n.id))
      fail(`nodes の id「${n.id}」が重なっている`);
    ids.add(n.id);
  }
  for (const e of edges) {
    if (!ids.has(e.from))
      fail(`edges の from「${e.from}」が nodes に無い`);
    if (!ids.has(e.to))
      fail(`edges の to「${e.to}」が nodes に無い`);
    if (e.from === e.to)
      fail(`edges の「${e.from}」が自分自身に戻っている`);
  }
  // A node's layer is one below the deepest node pointing at it. An edge that
  // skips a layer draws as a straight line through whatever sits in between --
  // rows are centred, so the intermediate node shares the same x. Rather than
  // route around it, refuse the spec: a skipped-layer edge wants a different
  // kind of diagram, not a cleverer renderer.
  const layer = new Map(nodes.map((n) => [n.id, 0]));
  for (let pass = 0; pass < nodes.length; pass++) {
    let moved = false;
    for (const e of edges) {
      const want = (layer.get(e.from) ?? 0) + 1;
      // `want < nodes.length` bounds a cycle: no node sinks forever.
      if (want > (layer.get(e.to) ?? 0) && want < nodes.length) {
        layer.set(e.to, want);
        moved = true;
      }
    }
    if (!moved)
      break;
  }
  for (const e of edges) {
    const skip = (layer.get(e.to) ?? 0) - (layer.get(e.from) ?? 0);
    if (skip > 1)
      fail(`edges の「${e.from}」→「${e.to}」が ${skip - 1} 段を飛び越している。間の node を経由させる`);
    // A back edge pulls its target below its own layer: the entry diamond
    // of "fail and return" ends up under its children, with an empty row
    // above. In longest-path layers every edge of an acyclic spec has
    // skip >= 1, so skip < 0 catches exactly a cycle -- including the
    // closed loop the layering cap leaves untouched, whose target stays
    // at layer 0. A cycle is what the `cycle` kind is for.
    if (skip < 0)
      fail(`edges の「${e.from}」→「${e.to}」が前の段に戻っている。戻る流れは kind: cycle で描く`);
  }
  const nw = 190;
  const nh = 70;
  const colGap = 60;
  // One row per layer, laid out centred; see the layer note above.
  const rows: FlowNode[][] = [];
  for (const n of nodes)
    (rows[layer.get(n.id) ?? 0] ??= []).push(n);
  const rowWidth = (row: FlowNode[]) => row.length * nw + (row.length - 1) * colGap;
  const width = Math.max(rowWidth(rows.reduce((a, b) => (rowWidth(b) > rowWidth(a) ? b : a), [])), 640);
  const rowH = 150;
  const height = 110 + rows.length * rowH + 20;
  const pos = new Map<string, [number, number]>();
  rows.forEach((row, li) => {
    if (!row)
      return;
    const left = (width - rowWidth(row)) / 2;
    row.forEach((n, i) => pos.set(n.id, [left + i * (nw + colGap) + nw / 2, 110 + li * rowH]));
  });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  // Where the line between two centres leaves a node: at its outline, so an
  // arrow starts and ends at the edge of a box or a diamond rather than at
  // its middle.
  const exit = (n: FlowNode, cx: number, cy: number, tx: number, ty: number): [number, number] => {
    const dx = tx - cx;
    const dy = ty - cy;
    const len = Math.hypot(dx, dy) || 1;
    const t = n.shape === "diamond"
      ? 1 / (Math.abs(dx) / (nw / 2) + Math.abs(dy) / (nh / 2))
      : Math.min(Math.abs(dx) > 1e-6 ? nw / 2 / Math.abs(dx) : Infinity, Math.abs(dy) > 1e-6 ? nh / 2 / Math.abs(dy) : Infinity);
    return [cx + (dx * (t * len + 4)) / len, cy + (dy * (t * len + 4)) / len];
  };
  const parts: string[] = [];
  for (const n of nodes) {
    const [cx, cy] = pos.get(n.id)!;
    const x = cx - nw / 2;
    const y = cy - nh / 2;
    if (n.shape === "diamond") {
      const pts = `${cx},${cy - nh / 2} ${cx + nw / 2},${cy} ${cx},${cy + nh / 2} ${cx - nw / 2},${cy}`;
      parts.push(`<polygon points="${pts}" fill="${FILL_ACCENT}" stroke="${ACCENT}" stroke-width="${STROKE}"/>`);
    }
    else {
      parts.push(rect(x, y, nw, nh, { fill: FILL }));
    }
    parts.push(multiText(cx, cy, n.text, { maxChars: 13, size: 13 }));
  }
  for (const e of edges) {
    const [fcx, fcy] = pos.get(e.from)!;
    const [tcx, tcy] = pos.get(e.to)!;
    const [sx, sy] = exit(byId.get(e.from)!, fcx, fcy, tcx, tcy);
    const [ex, ey] = exit(byId.get(e.to)!, tcx, tcy, fcx, fcy);
    parts.push(arrow(sx, sy, ex, ey));
    if (e.label) {
      // Two edges leaving one diamond share a midpoint, so the label sits
      // nearer the source, where they have already diverged -- and beside the
      // line, on the side the edge leans to, so the line does not cross it.
      const left = ex < sx;
      parts.push(text(sx + (ex - sx) * 0.45 + (left ? -10 : 10), sy + (ey - sy) * 0.45, e.label, { size: 12, fill: MUTED, anchor: left ? "end" : "start" }));
    }
  }
  return canvas(width, height, withTitle(spec, width, parts.join("\n")));
};
const renderSequence = (spec: Spec): Drawing => {
  const actors = arr(spec.actors, "actors").map((s) => str(s, "actors[i]"));
  const messages = arr(spec.messages, "messages").map((m, i) => {
    const o = obj(m, `messages[${i}]`);
    return { from: str(o.from, `messages[${i}].from`), to: str(o.to, `messages[${i}].to`), text: str(o.text, `messages[${i}].text`) };
  });
  if (actors.length < 2)
    fail("actors は 2 つ以上（sequence）");
  if (messages.length < 1)
    fail("messages は 1 つ以上（sequence）");
  for (const m of messages) {
    if (!actors.includes(m.from))
      fail(`messages の「${m.text}」の from「${m.from}」が actors に無い`);
    if (!actors.includes(m.to))
      fail(`messages の「${m.text}」の to「${m.to}」が actors に無い`);
  }
  const aw = 160;
  const gap = Math.max(100, 860 - actors.length * aw) / Math.max(1, actors.length - 1);
  const width = actors.length * aw + (actors.length - 1) * gap + 80;
  const msgH = 64;
  const height = 130 + messages.length * msgH + 40;
  const parts: string[] = [];
  const xs = actors.map((a, i) => 40 + aw / 2 + i * (aw + gap));
  actors.forEach((a, i) => {
    const x = xs[i] ?? 0;
    parts.push(rect(x - aw / 2, 70, aw, 44, { fill: FILL_ACCENT, stroke: ACCENT }));
    parts.push(multiText(x, 92, a, { maxChars: 10, weight: 700 }));
    parts.push(`<line x1="${x}" y1="114" x2="${x}" y2="${height - 30}" stroke="${MUTED}" stroke-width="${STROKE}" stroke-dasharray="4 4"/>`);
  });
  messages.forEach((m, mi) => {
    const y = 140 + mi * msgH;
    const fx = xs[actors.indexOf(m.from)] ?? 0;
    const tx = xs[actors.indexOf(m.to)] ?? 0;
    if (fx === tx) {
      // A message to oneself has no span to draw an arrow across: give it a
      // short one beside the lifeline, with its text after the head. The last
      // actor has no room on its right, so its note goes to the left.
      const side = m.from === actors.at(-1) ? -1 : 1;
      parts.push(arrow(fx, y, fx + side * 40, y));
      parts.push(text(fx + side * 48, y + 4, m.text, { size: 13, anchor: side < 0 ? "end" : "start", fill: INK, halo: true }));
      return;
    }
    parts.push(arrow(fx, y, tx, y));
    parts.push(text((fx + tx) / 2, y - 8, m.text, { size: 13, anchor: "middle", fill: INK, halo: true }));
  });
  return canvas(width, height, withTitle(spec, width, parts.join("\n")));
};
function parseNode(v: unknown, what: string): TreeNode {
  const o = obj(v, what);
  const node: TreeNode = { text: str(o.text, `${what}.text`) };
  if (o.children !== undefined) {
    node.children = arr(o.children, `${what}.children`).map((c, i) => parseNode(c, `${what}.children[${i}]`));
  }
  return node;
}
const renderTree = (spec: Spec): Drawing => {
  // `root` is a string with `children` beside it, or a nested `{ text, children }`.
  // The first is what spec.schema.md documents, so it has to render.
  const root = typeof spec.root === "string"
    ? parseNode({ text: spec.root, children: spec.children }, "root")
    : parseNode(spec.root, "root");
  const nodeW = 170;
  const nodeH = 44;
  const levelH = 110;
  const siblingGap = 30;
  let maxDepth = 0;
  // Width-based placement: leaves consume columns; parents centre over children.
  const placed: Placed[] = [];
  const measure = (n: TreeNode, depth: number): number => {
    maxDepth = Math.max(maxDepth, depth);
    if (!n.children?.length)
      return nodeW;
    const kidsWidth = n.children.reduce((s, c) => s + measure(c, depth + 1) + siblingGap, -siblingGap);
    return Math.max(nodeW, kidsWidth);
  };
  const place = (n: TreeNode, depth: number, midX: number, parent?: { x: number; y: number }) => {
    const y = 110 + depth * levelH;
    placed.push({ x: midX, y, node: n, parentX: parent?.x, parentY: parent?.y });
    if (!n.children?.length)
      return;
    const total = measure(n, depth);
    const childTotal = n.children.reduce((s, c) => s + measure(c, depth + 1) + siblingGap, -siblingGap);
    const start = midX - total / 2 + (total - childTotal) / 2;
    let acc = start;
    for (const c of n.children) {
      const cw = measure(c, depth + 1);
      const cmid = acc + cw / 2;
      place(c, depth + 1, cmid, { x: midX, y });
      acc += cw + siblingGap;
    }
  };
  measure(root, 0);
  place(root, 0, 0);
  // Normalise so the leftmost node sits at x=80.
  const minX = Math.min(...placed.map((p) => p.x - nodeW / 2));
  const shift = 80 - minX;
  for (const p of placed) {
    p.x += shift;
    if (p.parentX !== undefined)
      p.parentX += shift;
  }
  const width = Math.max(Math.max(...placed.map((p) => p.x + nodeW / 2)) + 80, 640);
  const height = 110 + (maxDepth + 1) * levelH + 40;
  const parts: string[] = [];
  for (const p of placed) {
    if (p.parentX !== undefined && p.parentY !== undefined) {
      parts.push(`<path d="M ${p.parentX} ${p.parentY + nodeH / 2} C ${p.parentX} ${p.parentY + nodeH / 2 + levelH / 2}, ${p.x} ${p.y - nodeH / 2 - levelH / 2}, ${p.x} ${p.y - nodeH / 2}" fill="none" stroke="${MUTED}" stroke-width="${STROKE}"/>`);
    }
  }
  for (const p of placed) {
    const accent = p.parentX === undefined;
    parts.push(rect(p.x - nodeW / 2, p.y - nodeH / 2, nodeW, nodeH, { fill: accent ? FILL_ACCENT : FILL, stroke: accent ? ACCENT : INK }));
    parts.push(multiText(p.x, p.y, p.node.text, { maxChars: 11, size: 13 }));
  }
  return canvas(width, height, withTitle(spec, width, parts.join("\n")));
};
const renderMetrics = (spec: Spec): Drawing => {
  const items = arr(spec.items, "items").map((v, i) => {
    const o = obj(v, `items[${i}]`);
    return { value: str(o.value, `items[${i}].value`), label: str(o.label, `items[${i}].label`) };
  });
  if (items.length < 1)
    fail("items は 1 つ以上（metrics）");
  if (items.length > 5)
    fail("items は 5 つまで（metrics）");
  const cardW = 240;
  const cardH = 150;
  const gap = 40;
  const width = Math.max(items.length * (cardW + gap) - gap + 80, 640);
  const height = 320;
  const parts: string[] = [];
  items.forEach((item, i) => {
    const x = 40 + i * (cardW + gap);
    const y = 110;
    parts.push(rect(x, y, cardW, cardH, { fill: FILL_ACCENT, stroke: ACCENT }));
    parts.push(text(x + cardW / 2, y + 78, item.value, { size: 44, weight: 700, anchor: "middle", fill: ACCENT }));
    parts.push(text(x + cardW / 2, y + 116, item.label, { size: 15, anchor: "middle", fill: INK }));
  });
  return canvas(width, height, withTitle(spec, width, parts.join("\n")));
};
const RENDERERS: Record<string, (spec: Spec) => Drawing> = {
  cycle: renderCycle,
  before_after: renderBeforeAfter,
  swimlane: renderSwimlane,
  decision: renderDecision,
  sequence: renderSequence,
  tree: renderTree,
  metrics: renderMetrics,
};
// 指定（JSON を読んだ値）を SVG にする。幅と高さは整数（撮るときの画面の幅にそのまま使う）
export function toSvg(value: unknown): Drawing & { svg: string } {
  const spec = obj(value, "spec");
  const kind = str(spec.kind, "kind");
  const renderer = RENDERERS[kind];
  if (!renderer)
    fail(`kind「${kind}」は無い（${Object.keys(RENDERERS).join("・")} のどれか）`);
  const drawing = renderer(spec);
  const width = Math.ceil(drawing.width);
  const height = Math.ceil(drawing.height);
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="${width}" height="${height}" fill="#ffffff"/>`,
    drawing.body,
    `</svg>`,
  ].join("\n");
  return { ...drawing, width, height, svg };
}

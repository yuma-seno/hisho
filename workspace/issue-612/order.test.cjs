const E = require(process.cwd() + "/public/vendor/elk-0.12.2.bundled.js");
(async () => {
  const { model } = await import(process.cwd() + "/public/js/flow-logic.js");
  const { graph } = await import(process.cwd() + "/public/js/views/flow-layout.js");
  const n = (id, o) => ({ id, title: id, after: [], ...o });
  const extra = JSON.parse(process.argv[2] || "{}");
  const out = [];
  for (const open of [["t"], ["t", "x"]])
    for (const ids of [["a","b","c","x"], ["c","x","a","b"], ["x","c","b","a"], ["a","x","b"], ["x","a"]]) {
      const M = model([n("t"), ...ids.map((i) => n(i, { in: "t" })), n("d", { in: "x" })]);
      const g = graph(M, M.byId.get("t"), new Set(open), new Set());
      Object.assign(g.layoutOptions, extra); Object.assign(g.children[0].layoutOptions, extra);
      const r = await new E().layout(g);
      const at = r.children[0].children;
      if (process.env.XY) out.push("[" + at.map((c) => `${c.id}(${c.x},${c.y},${c.width})`).join(" ") + "]");
      const xs = [...new Set(at.map((c) => c.x))].sort((a, b) => a - b);
      out.push(`${ids.join("")}:` + xs.map((x) => at.filter((c) => c.x === x).sort((a, b) => a.y - b.y).map((c) => c.id).join("")).join("|"));
    }
  console.log(process.argv[2] || "{}", out.join(" "));
  process.exit(0);
})();

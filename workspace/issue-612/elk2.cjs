const ELK = require(process.argv[2]);
const elk = new ELK();
const leaf = (id) => ({ id, width: 248, height: 120 });
const base = { "elk.algorithm": "layered", "elk.direction": "RIGHT", "elk.hierarchyHandling": "INCLUDE_CHILDREN", "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES", "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX" };
const cases = { loose: ["abcde", []], mix: ["abcd", ["ab"]], two: ["abxy", ["ax","by"]], comps: ["abcde", ["ab","cd","de"]], fan: ["sabc", ["sa","sb","sc"]] };
async function run(o, nest, po = {}) {
  const out = [];
  for (const [name, [ids, edges]] of Object.entries(cases)) for (const k of [[...ids], [...ids].reverse()]) {
    const E = edges.map(([s, t]) => ({ id: s + t, sources: [s], targets: [t] }));
    const kids = k.map((id, i) => ({ ...leaf(id), layoutOptions: { "elk.position": `(0,${i * 1000})` } }));
    try {
      const g = await elk.layout({ id: "r", layoutOptions: { ...base, ...o }, children: nest ? [{ id: "p", layoutOptions: po, children: kids }] : kids, edges: E });
      const c = nest ? g.children[0].children : g.children;
      const xs = [...new Set(c.map((n) => n.x))].sort((a, b) => a - b);
      out.push(`${name} ${k.join("")}:` + xs.map((x) => c.filter((n) => n.x === x).sort((a, b) => a.y - b.y).map((n) => n.id).join("")).join("|"));
    } catch (e) { out.push(`${name} ERR ${String(e.message).slice(0, 80)}`); }
  }
  console.log("p", JSON.stringify(po), "\n  ", out.join("  "));
}
(async () => {
  const si = {"elk.layered.crossingMinimization.semiInteractive": "true"};
  const sc = {"elk.separateConnectedComponents": "false"};
  await run(si, false); await run(si, true, si); await run({...si,...sc}, true, {...si,...sc}); await run({...si}, true, {...si,...sc});
  await run(sc, true, sc);
  process.exit(0);
})();

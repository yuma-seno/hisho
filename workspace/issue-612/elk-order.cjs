const ELK = require(process.argv[2]);
const elk = new ELK();
const opts = JSON.parse(process.argv[3] || "{}");
const leaf = (id) => ({ id, width: 248, height: 120 });
async function run(name, kids, edges) {
  const g = await elk.layout({ id: "r", layoutOptions: { "elk.algorithm": "layered", "elk.direction": "RIGHT", "elk.hierarchyHandling": "INCLUDE_CHILDREN", "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES", "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX", ...opts },
    children: [{ id: "p", layoutOptions: JSON.parse(process.argv[4] || "{}"), children: kids.map(leaf) }], edges: edges.map(([s, t]) => ({ id: s + t, sources: [s], targets: [t] })) });
  console.log(name, kids.join(""), "->", g.children[0].children.map((c) => `${c.id}(${c.x},${c.y})`).join(" "));
}
(async () => {
  for (const k of [["a","b","c"], ["c","a","b"]]) await run("loose", k, []);
  for (const k of [["a","b","c","d"], ["d","c","b","a"]]) await run("chain+loose", k, [["a","b"]]);
  for (const k of [["a","b","x","y"], ["b","a","y","x"]]) await run("two chains", k, [["a","x"],["b","y"]]);
  for (const k of [["a","b","c","d","e"], ["c","d","e","a","b"]]) await run("comps", k, [["a","b"],["c","d"],["d","e"]]);
  process.exit(0);
})();

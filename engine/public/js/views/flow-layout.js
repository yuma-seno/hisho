// 図の配置を ELK に頼む形（DOM を持たない）。M は flow-logic.js の model()、open は開いた親、gone は出さないノード
export const W = 248, H = 120;
const HEAD = 62;

// semiInteractive は、同じ列の上下を elk.position の順にする。箱の中（INCLUDE_CHILDREN）では、
// considerModelOrder だけだと配列の順が崩れ、親ごとにも指定できない。兄弟の順を位置で渡す
const ORDERED = { "elk.layered.crossingMinimization.semiInteractive": "true" };

const toElk = (M, open, gone, x, i) => {
  const at = { "elk.position": `(0,${i * 1000})` };
  const kids = M.kids.get(x.id);
  if (!kids.length || !open.has(x.id)) return { id: x.id, width: W, height: H, layoutOptions: at };
  return {
    id: x.id,
    layoutOptions: { ...at, ...ORDERED, "elk.padding": `[top=${HEAD + 12},left=18,bottom=18,right=18]`, "elk.nodeSize.constraints": "MINIMUM_SIZE", "elk.nodeSize.minimum": `(${W + 60},${HEAD})` },
    children: kids.filter((k) => !gone.has(k.id)).map((k, n) => toElk(M, open, gone, k, n)),
  };
};

// 別の木を指す after は線にせず、箱の文で出す（flow-words.js の line）
export const edgesOf = (M, top, open, gone) => M.edges(top.id, open, gone).filter((e) => M.rootOf(M.byId.get(e.s)).id === top.id);

export function graph(M, top, open, gone) {
  return {
    id: `top:${top.id}`,
    layoutOptions: {
      ...ORDERED,
      "elk.algorithm": "layered",
      "elk.direction": "RIGHT",
      "elk.hierarchyHandling": "INCLUDE_CHILDREN",
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.json.edgeCoords": "ROOT",
      "elk.padding": "[top=0,left=0,bottom=0,right=0]",
      "elk.spacing.nodeNode": "18",
      "elk.layered.spacing.nodeNodeBetweenLayers": "44",
      "elk.spacing.edgeNode": "16",
      "elk.layered.spacing.edgeNodeBetweenLayers": "16",
      "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
      "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
    },
    children: [toElk(M, open, gone, top, 0)],
    edges: edgesOf(M, top, open, gone).map((e) => ({ id: e.id, sources: [e.s], targets: [e.t] })),
  };
}

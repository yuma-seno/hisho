// サンプルの todo.json を、リポジトリの検査（checkNodes）と model で確かめる（読むだけ）
import { readFileSync } from "node:fs";
const repo = "/home/runner/work/hisho/hisho/engine/public/js";
const { checkNodes, model } = await import(`${repo}/flow-logic.js`);
const f = "/tmp/atomaton-workspace/ui/ws/agents/secretary/desk/todo.json";
const { nodes } = JSON.parse(readFileSync(f, "utf8"));
const { errors, warnings } = checkNodes(nodes);
console.log("errors:", JSON.stringify(errors));
console.log("warnings:", JSON.stringify(warnings));
const m = model(nodes, []);
for (const x of nodes) console.log(x.id, x.kind ?? "(box)", m.state(x), x.title);

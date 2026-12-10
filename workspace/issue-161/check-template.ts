import { readFileSync } from "node:fs";
import { sanitizeDesc, plainDesc, DESC_CLASSES } from "/home/runner/work/hisho/hisho/engine/lib/core/desc-html.ts";
const src = readFileSync("/tmp/atomaton-workspace/desc-template.html", "utf8").trim();
const out = sanitizeDesc(src);
console.log("sanitize round trip:", out === src);
if (out !== src) { console.log("--- in ---\n" + src + "\n--- out ---\n" + out); }
for (const m of src.matchAll(/class="([^"]+)"/g)) for (const c of m[1].split(/\s+/)) if (!DESC_CLASSES.has(c)) console.log("NOT ALLOWED:", c);
console.log("plainDesc:", JSON.stringify(plainDesc(out)));

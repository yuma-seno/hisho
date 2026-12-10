import { readFileSync, writeFileSync } from "node:fs";
import { sanitizeDesc } from "/home/runner/work/hisho/hisho/engine/lib/core/desc-html.ts";
const src = readFileSync("/tmp/atomaton-workspace/desc-template.html", "utf8").trim();
writeFileSync("/tmp/atomaton-workspace/desc-body.html", sanitizeDesc(src));
writeFileSync("/tmp/atomaton-workspace/desc-raw.html", src);

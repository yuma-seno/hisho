import { readFileSync, writeFileSync } from "node:fs";
import { sanitizeDesc } from "/home/runner/work/hisho/hisho/engine/lib/core/desc-html.ts";
const s = readFileSync("/tmp/atomaton-workspace/desc-latin.html", "utf8").trim();
writeFileSync("/tmp/atomaton-workspace/desc-latin-out.html", sanitizeDesc(s));

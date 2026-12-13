// Decode a GitHub contents API response saved by the fetch tool into the file it holds.
// The tool hard-wraps long lines, so every real newline is removed before parsing
// (JSON needs none between tokens, and the base64 body ignores the escapes it keeps).
// usage: bun decode.ts <saved.json> <out>
import { readFileSync, writeFileSync } from "node:fs";

const [saved, out] = process.argv.slice(2);
const text = readFileSync(saved, "utf8");
const body = JSON.parse(text.replace(/\n/g, "")) as { size: number; content: string };
const bytes = Buffer.from(body.content.replace(/\\n|\s+/g, ""), "base64");
writeFileSync(out, bytes);
console.log(`${out}: ${bytes.length} bytes (api size ${body.size})${bytes.length === body.size ? " ok" : " MISMATCH"}`);

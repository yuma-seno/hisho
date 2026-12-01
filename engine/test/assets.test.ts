// 画面の外の部品（public/vendor/）：marked も mermaid も同じ置き方（public/ の普通のファイル）で、publicFile() で読める
import { expect, test } from "bun:test";
import { publicFile } from "../lib/boot/assets.ts";

test("/vendor/marked.js と mermaid は publicFile() で読める（marked は ESM で marked を出す）", async () => {
  const marked = publicFile("vendor/marked.js");
  expect(marked).not.toBeNull();
  const text = await marked!.text();
  expect(text).toContain("marked v");
  expect(text).toMatch(/export\s*\{[^}]*\bx as marked\b/);
  expect(publicFile("vendor/mermaid-12.2.0.min.js")).not.toBeNull();
  expect(publicFile("vendor/none.js")).toBeNull();
});

test("画面のファイルの道：/vendor/marked.js を普通の public の道（js として）で返し、外へ出るパス・知らない拡張子は断る", async () => {
  const { staticFile } = await import("../lib/web/static.ts");
  const r = staticFile("/vendor/marked.js", publicFile);
  expect(r).not.toBeNull();
  expect(r![1]).toContain("javascript");
  expect(await r![0].text()).toContain("marked v");
  expect(staticFile("/vendor/none.js", publicFile)).toBeNull();
  expect(staticFile("/../package.json", publicFile)).toBeNull();
  expect(staticFile("/vendor/marked.txt", publicFile)).toBeNull();
  expect(staticFile("/", publicFile)?.[1]).toContain("html");
});

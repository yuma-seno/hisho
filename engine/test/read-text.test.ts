// 文字・JSON の読み取り（BOM を取る）と、それを使う設定の読み取り（config.json の既定値）・hisho init の設定の読み取りの試験
// config.ts は paths.ts を読むので、場所は一時フォルダにしておく（preload.ts が HISHO_WORKSPACE を一時フォルダに向ける。引数なしの readConfig は、その中の data/config.json を読む）
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { CONFIG_FILE, configNewer, readConfig } from "../lib/app/config.ts";
import { readHomeConfig } from "../lib/boot/home.ts";
import { InitStop, readInitConfig } from "../lib/boot/init.ts";
import { readJson, readText, stripBom } from "../lib/core/read-text.ts";

const root = mkdtempSync(join(tmpdir(), "aw-readtext-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const BOM = "﻿"; // 見えない文字を直接書かない（整形の道具が落とすと、試験が空振りで通る）
let n = 0;
const put = (text: string | Uint8Array) => {
  const f = join(root, `f${++n}`);
  writeFileSync(f, text);
  return f;
};

describe("read-text", () => {
  test("先頭の BOM だけ取る（中にあるものと、BOM のないものはそのまま）", () => {
    expect(stripBom(`${BOM}abc`)).toBe("abc");
    expect(stripBom("abc")).toBe("abc");
    expect(stripBom(`a${BOM}b`)).toBe(`a${BOM}b`);
    expect(stripBom(`${BOM}${BOM}a`)).toBe(`${BOM}a`); // 1 つだけ
    expect(stripBom("")).toBe("");
  });
  test("BOM 付きの UTF-8 のファイルを、BOM なしの文字として読む（日本語も崩れない）", () => {
    const bytes = new Uint8Array([0xef, 0xbb, 0xbf, ...new TextEncoder().encode("秘書\r\n")]);
    expect(readText(put(bytes))).toBe("秘書\r\n");
    expect(readText(put("秘書"))).toBe("秘書");
  });
  test("JSON：BOM 付きでも読める。壊れていれば投げる・無ければ投げる", () => {
    expect(readJson(put(`${BOM}{"a":1}`))).toEqual({ a: 1 });
    expect(readJson(put(`{"a":1}`))).toEqual({ a: 1 });
    expect(() => readJson(put(`${BOM}{"a":`))).toThrow();
    expect(() => readJson(join(root, "none.json"))).toThrow();
  });
});

describe("config.json の読み取り", () => {
  test("BOM 付きでも port・allowHosts を読む（読み捨てて既定に戻さない）", () => {
    const f = put(`${BOM}${JSON.stringify({ port: 8800, allowHosts: ["X.example"] })}`);
    expect(readConfig(f)).toEqual({ port: 8800, allowHosts: ["x.example"] });
  });
  test("引数なしは、ワークスペースの data/config.json（BOM 付きでも読む）", () => {
    expect(CONFIG_FILE).toBe(join(process.env.HISHO_WORKSPACE!, "data", "config.json"));
    mkdirSync(join(process.env.HISHO_WORKSPACE!, "data"), { recursive: true });
    writeFileSync(CONFIG_FILE, `${BOM}{"port":8802}`);
    expect(readConfig().port).toBe(8802);
  });
  test("無い・壊れている・オブジェクトでないときは既定（8790・許可なし）", () => {
    const dflt = { port: 8790, allowHosts: [] };
    expect(readConfig(join(root, "none.json"))).toEqual(dflt);
    expect(readConfig(put("{"))).toEqual(dflt);
    expect(readConfig(put("[1]"))).toEqual(dflt);
    expect(readConfig(put("null"))).toEqual(dflt);
  });
  test("port は 1〜65535 の整数だけ。範囲外・小数・文字は既定", () => {
    const p = (port: unknown) => readConfig(put(JSON.stringify({ port }))).port;
    expect(p(1)).toBe(1);
    expect(p(65535)).toBe(65535);
    for (const bad of [0, -1, 65536, 80.5, "8800", null]) expect(p(bad)).toBe(8790);
  });
  test("allowHosts は空でない文字だけ・前後の空白を取って小文字にする。配列でなければ空", () => {
    const h = (allowHosts: unknown) => readConfig(put(JSON.stringify({ allowHosts }))).allowHosts;
    expect(h([" A.example ", "", "  ", 3, null, "b.example:8800"])).toEqual(["a.example", "b.example:8800"]);
    expect(h("a.example")).toEqual([]);
  });
});

describe("hisho init の設定の読み取り", () => {
  test("BOM 付きでも読める（キーを残したまま書き戻すため）。無ければ {}", () => {
    expect(readInitConfig(put(`${BOM}{"port":8801,"extra":1}`))).toEqual({ port: 8801, extra: 1 });
    expect(readInitConfig(join(root, "none.json"))).toEqual({});
  });
  test("読めない・オブジェクトでない・フォルダのときは、何も書かずに止める", () => {
    expect(() => readInitConfig(put("{"))).toThrow(InitStop);
    expect(() => readInitConfig(put("[]"))).toThrow(InitStop);
    expect(() => readInitConfig(put("null"))).toThrow(InitStop);
    const dir = join(root, "dir");
    mkdirSync(dir);
    expect(() => readInitConfig(dir)).toThrow(InitStop);
  });
});

describe("家の config.json（hisho init が覚えた場所）", () => {
  test("BOM 付きでも workspace を読む。無い・壊れている・オブジェクトでないときは {}", () => {
    const home = (text?: string) => {
      const env = { LOCALAPPDATA: join(root, `home${++n}`), XDG_DATA_HOME: join(root, `home${n}`) };
      if (text !== undefined) {
        mkdirSync(join(env.LOCALAPPDATA, "hisho"), { recursive: true });
        writeFileSync(join(env.LOCALAPPDATA, "hisho", "config.json"), text);
      }
      return env;
    };
    expect(readHomeConfig(home(`${BOM}{"workspace":"/w"}`))).toEqual({ workspace: "/w" });
    expect(readHomeConfig(home())).toEqual({});
    expect(readHomeConfig(home("{"))).toEqual({});
    expect(readHomeConfig(home("[1]"))).toEqual({});
  });
});

describe("config.json の形の番号（version）", () => {
  test("version が無い・今と同じ・壊れている・オブジェクトでないときは、新しい版の知らせを出さない。port・allowHosts は今までどおり読む", () => {
    for (const t of [`{"port":8801}`, `{"version":1,"port":8801}`, "{", "[1]", "null"]) expect(configNewer(put(t))).toBeNull();
    expect(configNewer(join(root, "none-config.json"))).toBeNull();
    expect(readConfig(put(`{"version":1,"port":8801,"allowHosts":[" A.example "]}`))).toEqual({ port: 8801, allowHosts: ["a.example"] });
  });
  test("新しい版（version 2・整数でない）は知らせる。port・allowHosts は読めて、ファイルは書き換えない", () => {
    for (const v of [2, `"2"`, 1.5]) {
      const f = put(`{"version":${v},"port":8802,"allowHosts":["x.example"],"future":1}`);
      const note = configNewer(f);
      expect(note).toContain("新しい版");
      expect(note).toContain(String(v));
      expect(readConfig(f)).toEqual({ port: 8802, allowHosts: ["x.example"] });
      expect(readText(f)).toBe(`{"version":${v},"port":8802,"allowHosts":["x.example"],"future":1}`);
    }
  });
});

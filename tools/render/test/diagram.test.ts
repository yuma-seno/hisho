// diagram の試験。コマンド（src/diagram.ts）を子プロセスで起こし、終了コード・標準エラー・できた PNG を見る。
// PNG を撮る試験は、ブラウザが見つかる機械でだけ流す（render.test.ts と同じ）。
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findBrowser, pngSize } from "../src/cli.ts";
import { toSvg } from "../src/diagram-svg.ts";

const CLI = join(import.meta.dir, "..", "src", "diagram.ts");
const SKILL = join(import.meta.dir, "..", "skills", "diagram", "SKILL.md");
const found = findBrowser({ platform: process.platform }, process.env.HISHO_BROWSER);

const EXAMPLES = {
  cycle: { kind: "cycle", title: "回す", steps: ["計画", "実装", "確認"] },
  before_after: { kind: "before_after", before: ["手で集める"], after: ["自動で届く"] },
  swimlane: { kind: "swimlane", lanes: ["秘書", "担当"], steps: [{ lane: "秘書", text: "頼む" }, { lane: "担当", text: "作る" }] },
  decision: { kind: "decision", nodes: [{ id: "a", text: "通る?", shape: "diamond" }, { id: "b", text: "出す" }], edges: [{ from: "a", to: "b", label: "はい" }] },
  sequence: { kind: "sequence", actors: ["画面", "サーバー"], messages: [{ from: "画面", to: "サーバー", text: "取得" }] },
  tree: { kind: "tree", root: "道具", children: [{ text: "撮影" }, { text: "図解" }] },
  metrics: { kind: "metrics", items: [{ value: "42%", label: "削減" }] },
};

const dir = mkdtempSync(join(tmpdir(), "hisho-diagram-test-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

let made = 0;
const file = (text: string) => {
  const path = join(dir, `${++made}.json`);
  writeFileSync(path, text);
  return path;
};
const png = () => join(dir, "figs", `${++made}.png`); // figs は無い（道具が作る）

async function diagram(args: string[], env: Record<string, string> = {}) {
  const p = Bun.spawn([process.execPath, CLI, ...args], { env: { ...process.env, ...env }, stdout: "ignore", stderr: "pipe" });
  const [err, code] = await Promise.all([new Response(p.stderr).text(), p.exited]);
  return { code, err };
}

// 撮れたことを確かめて、PNG の画素数を返す
async function drawn(spec: unknown, ...options: string[]) {
  const out = png();
  const r = await diagram([file(JSON.stringify(spec)), out, ...options]);
  expect(r.code, r.err).toBe(0);
  const size = pngSize(new Uint8Array(await Bun.file(out).arrayBuffer()));
  expect(size).not.toBeNull();
  return size!;
}

function skillExamples(): { kind: string }[] {
  expect(existsSync(SKILL), `スキルがある：${SKILL}`).toBe(true);
  return [...readFileSync(SKILL, "utf8").matchAll(/```json\r?\n([\s\S]*?)```/g)].map((m) => JSON.parse(m[1]));
}

describe("スキル", () => {
  test("7 つの種類の JSON の例と、問いのカードに渡せる出力先が書いてある", () => {
    expect(new Set(skillExamples().map((e) => e.kind))).toEqual(new Set(Object.keys(EXAMPLES)));
    expect(readFileSync(SKILL, "utf8")).toContain("agents/secretary/work/figs/");
  });
});

// PNG の画素数からは確かめられないので、組んだ SVG を直接見る
describe("指定の文言", () => {
  test("書式として解釈しない（< と & は逃がす）", () => {
    const { svg } = toSvg({ kind: "cycle", steps: ["<b>", "a&b"] });
    expect(svg).toContain("&lt;b&gt;");
    expect(svg).toContain("a&amp;b");
  });
});

// 配置の崩れは終了コードにも PNG の大きさにも出ないので、組んだ SVG の座標を見る
describe("配置", () => {
  const numbers = (svg: string, tag: string, names: string[]) =>
    [...svg.matchAll(new RegExp(`<${tag} [^>]*>`, "g"))].map((m) => names.map((n) => Number(m[0].match(new RegExp(` ${n}="([^"]*)"`))?.[1])));

  test("cycle は 2〜10 個のどれでも、枠が離れて画像に収まり、矢印が次の手順を向く", () => {
    for (let n = 2; n <= 10; n++) {
      const { svg, width, height } = toSvg({ kind: "cycle", steps: Array.from({ length: n }, (_, i) => `手順 ${i}`) });
      const boxes = numbers(svg, "rect", ["x", "y", "width", "height"]).filter(([x]) => !Number.isNaN(x)); // 背景は x を持たない
      const arrows = numbers(svg, "line", ["x1", "y1", "x2", "y2"]);
      expect([boxes.length, arrows.length]).toEqual([n, n]);
      for (const [i, [x, y, w, h]] of boxes.entries()) {
        expect(x >= 0 && y >= 0 && x + w <= width && y + h <= height, `${n} 個：枠 ${i}`).toBe(true);
        for (const [x2, y2, w2, h2] of boxes.slice(i + 1))
          expect(x + w <= x2 || x2 + w2 <= x || y + h <= y2 || y2 + h2 <= y, `${n} 個：枠 ${i} が重なる`).toBe(true);
        const [nx, ny] = boxes[(i + 1) % n];
        const [x1, y1, ax, ay] = arrows[i];
        expect((ax - x1) * (nx - x) + (ay - y1) * (ny - y), `${n} 個：矢印 ${i}`).toBeGreaterThan(0);
      }
    }
  });

  test("sequence の自分宛ての文は、どの参加者でも画像に収まる", () => {
    const message = "自分宛ての十文字の文";
    for (const actor of ["a", "b"]) {
      const { svg, width } = toSvg({ kind: "sequence", actors: ["a", "b"], messages: [{ from: actor, to: actor, text: message }] });
      const [, attrs] = svg.match(new RegExp(`<text ([^>]*)>${message}<`))!;
      const x = Number(attrs.match(/ ?x="([^"]*)"/)![1]);
      const left = attrs.includes('text-anchor="end"') ? x - message.length * 13 : x; // 全角は 1 字が文字の大きさ
      expect(left).toBeGreaterThanOrEqual(0);
      expect(left + message.length * 13).toBeLessThanOrEqual(width);
    }
  });
});

describe("撮れないときは 2 と理由", () => {
  // ブラウザは「ある」ことにする（指定の誤りは、撮る前に言う）
  const env = { HISHO_BROWSER: process.execPath };

  test("引数の誤りは使い方を出す（幅は図の種類が決めるので受けない。出力は PNG だけ）", async () => {
    const spec = file(JSON.stringify(EXAMPLES.cycle));
    for (const args of [[], [spec], [spec, png(), "x"], [spec, png(), "--width", "800"], [spec, png(), "--scale", "0"], [spec, join(dir, "a.svg")]]) {
      const r = await diagram(args, env);
      expect(r.code, r.err).toBe(2);
      expect(r.err).toContain("使い方: diagram");
    }
  }, 60_000);

  test("指定が読めない・JSON でないとき", async () => {
    const missing = join(dir, "nai.json");
    for (const [spec, word] of [[missing, missing], [file("{"), "JSON"]]) {
      const r = await diagram([spec, png()], env);
      expect(r.code, r.err).toBe(2);
      expect(r.err).toContain(word);
    }
  }, 60_000);

  test("指定の誤りは、どこが違うかを言う", async () => {
    const bad: [unknown, string][] = [
      [[], "spec"],
      [{ kind: "pie" }, "pie"],
      [{ kind: "cycle", steps: ["1 つだけ"] }, "steps"],
      [{ kind: "swimlane", lanes: ["a"], steps: [{ lane: "b", text: "x" }] }, "lanes"],
      [{ kind: "decision", nodes: [{ id: "a", text: "x" }, { id: "b", text: "y" }], edges: [{ from: "a", to: "b" }, { from: "b", to: "a" }] }, "cycle"],
      [{ kind: "metrics", items: [{ value: 1, label: "x" }] }, "items[0].value"],
    ];
    for (const [spec, word] of bad) {
      const out = png();
      const r = await diagram([file(JSON.stringify(spec)), out], env);
      expect(r.code, r.err).toBe(2);
      expect(r.err).toContain(word);
      expect(existsSync(out)).toBe(false);
    }
  }, 60_000);

  test("ブラウザが見つからないときは、直し方を言う", async () => {
    const r = await diagram([file(JSON.stringify(EXAMPLES.cycle)), png()], { HISHO_BROWSER: join(dir, "no-browser") });
    expect(r.code, r.err).toBe(2);
    expect(r.err).toContain("HISHO_BROWSER");
  }, 60_000);

  test("ブラウザが起こせないとき", async () => {
    const out = png();
    const r = await diagram([file(JSON.stringify(EXAMPLES.cycle)), out], { HISHO_BROWSER: file("ブラウザではない") });
    expect(r.code, r.err).toBe(2);
    expect(r.err).toContain("撮れませんでした");
    expect(existsSync(out)).toBe(false);
  }, 60_000);
});

describe.skipIf(found.path === null)("実物のブラウザで撮る", () => {
  for (const [kind, spec] of Object.entries(EXAMPLES))
    test(`${kind} が PNG になる`, async () => {
      await drawn(spec);
    }, 120_000);

  test("倍は画素数に効き、既定は render と同じ 1.5", async () => {
    const one = await drawn(EXAMPLES.metrics, "--scale", "1");
    expect(await drawn(EXAMPLES.metrics, "--scale", "2")).toEqual({ width: one.width * 2, height: one.height * 2 });
    expect(await drawn(EXAMPLES.metrics)).toEqual({ width: one.width * 1.5, height: one.height * 1.5 });
  }, 120_000);

  test("スキルに書いた JSON の例は、そのまま PNG になる", async () => {
    for (const example of skillExamples()) await drawn(example);
  }, 300_000);
});

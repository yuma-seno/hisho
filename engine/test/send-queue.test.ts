// 外からの依頼の待ち行列（app/send-queue.ts）：1 通 1 ファイルで置く・名前順に届けて消す・届けられないものを秘書に知らせて消す
import "./preload.ts";
import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { append, drain, type SendIo } from "../lib/app/send-queue.ts";

const root = mkdtempSync(join(tmpdir(), "aw-send-queue-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let n = 0;
const fresh = () => join(root, `q${++n}`);
const prepared = () => {
  const dir = fresh();
  mkdirSync(dir, { recursive: true });
  return dir;
};
const put = (dir: string, name: string, m: object) => writeFileSync(join(dir, name), JSON.stringify(m));
const queued = (dir: string) => readdirSync(dir).filter((f) => f.endsWith(".json"));

function rig(has: (name: string) => boolean = (name) => name === "alice" || name === "secretary") {
  const delivered: { to: string; text: string }[] = [];
  const told: string[] = [];
  const io: SendIo = { has, deliver: (to, text) => delivered.push({ to, text }), tell: (text) => told.push(text) };
  return { io, delivered, told };
}

describe("append（置く）", () => {
  let dir: string;
  beforeEach(() => (dir = fresh()));

  test("1 通が 1 ファイル（{ id, to, body, at }）。名前順が届ける順になる名前にする。一時ファイルは残さない", () => {
    const m = append("alice", "1 通目", dir);
    expect(readdirSync(dir)).toHaveLength(1); // .tmp が残っていない
    const file = queued(dir)[0];
    expect(file).toMatch(/^\d+-\w+\.json$/);
    expect(JSON.parse(readFileSync(join(dir, file), "utf8"))).toEqual(m);
    expect([m.to, m.body]).toEqual(["alice", "1 通目"]);
    expect(m.id).toBeTruthy();
    expect(Number.isNaN(Date.parse(m.at))).toBe(false);
  });

  test("置き場が無ければ作る。2 通は 2 ファイル", () => {
    expect(existsSync(dir)).toBe(false);
    append("alice", "1 通目", dir);
    append("bob", "2 通目", dir);
    expect(queued(dir)).toHaveLength(2);
  });
});

describe("drain（届ける）", () => {
  test("名前順に届け、届けたファイルを消す。囲みは from=\"外\"・agent は空（画面からの書き込みではない）", () => {
    const dir = prepared();
    put(dir, "200-b.json", { id: "2", to: "alice", body: "2 通目", at: "" });
    put(dir, "100-a.json", { id: "1", to: "alice", body: "1 通目", at: "" });
    const r = rig();
    drain(r.io, dir);
    expect(r.delivered.map((d) => d.text)).toEqual([
      '<workspace-message from="外" agent="">\n1 通目\n</workspace-message>',
      '<workspace-message from="外" agent="">\n2 通目\n</workspace-message>',
    ]);
    expect(new Set(r.delivered.map((d) => d.to))).toEqual(new Set(["alice"]));
    expect(queued(dir)).toEqual([]);
    expect(r.told).toEqual([]);
  });

  test("置き場が無ければ何もしない（サーバーが止まっている間、まだ 1 通も送られていない）", () => {
    const r = rig();
    drain(r.io, fresh());
    expect([r.delivered, r.told]).toEqual([[], []]);
  });

  test("宛先の定義がないものは届けず、秘書に宛先と本文を知らせてから消す", () => {
    const dir = prepared();
    put(dir, "100-a.json", { id: "1", to: "gone", body: "宛先のいない本文", at: "" });
    put(dir, "101-b.json", { id: "2", to: "alice", body: "届く本文", at: "" });
    const r = rig();
    drain(r.io, dir);
    expect(r.delivered.map((d) => d.to)).toEqual(["alice"]); // 後ろの 1 通は届く
    expect(r.told).toHaveLength(1);
    expect(r.told[0]).toContain("届けられなかった（宛先のエージェントがいない）");
    expect(r.told[0]).toContain("gone");
    expect(r.told[0]).toContain("宛先のいない本文");
    expect(queued(dir)).toEqual([]);
  });

  test("読めないファイル（壊れた JSON・to/body が文字列でない）は消して、次の 1 通を続けて届ける", () => {
    const dir = prepared();
    writeFileSync(join(dir, "050-broken.json"), "{ 途中で切れた");
    put(dir, "051-wrong.json", { to: 1, body: null });
    put(dir, "100-a.json", { id: "1", to: "alice", body: "届く本文", at: "" });
    const r = rig();
    drain(r.io, dir);
    expect(r.delivered.map((d) => d.text)).toEqual(['<workspace-message from="外" agent="">\n届く本文\n</workspace-message>']);
    expect(r.told).toHaveLength(2);
    expect(r.told[0]).toContain("読めない");
    expect(queued(dir)).toEqual([]);
  });
});

// ワークスペースの受信の部品の .core を張る見回り（app/parts-patrol.ts）。本物のジャンクションを一時フォルダの中に張る。本物の家・ワークスペースには触れない
import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, rmdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createPartsPatrol, PARTS_ALERT } from "../lib/app/parts-patrol.ts";
import { ensureCoreLink } from "../lib/archive/lib/core-link.ts";
import { partsCoreLink } from "../lib/archive/lib/parts-dirs.ts";

const made: string[] = [];
const tmp = () => { const d = mkdtempSync(join(tmpdir(), "parts-patrol-")); made.push(d); return d; };
afterEach(() => {
  for (const d of made.splice(0)) {
    try { rmdirSync(join(d, "ws", "receivers", ".core")); } catch {} // ジャンクションは rmdir で外す（先の中身を消さない）
    rmSync(d, { recursive: true, force: true });
  }
});

function setup(o: { receivers?: boolean; workspace?: boolean } = {}) {
  const base = tmp(), ws = join(base, "ws"), core = join(base, "hisho", "current", "engine", "lib", "archive");
  mkdirSync(core, { recursive: true });
  writeFileSync(join(core, "mark.txt"), "current");
  if (o.receivers !== false) mkdirSync(join(ws, "receivers"), { recursive: true });
  const raised: [string, string][] = [];
  const resolved: string[] = [];
  const resolvedMsgs: string[] = [];
  const st = { workspace: o.workspace !== false };
  const logs: string[] = [];
  const p = createPartsPatrol({
    workspace: () => (st.workspace ? ws : undefined),
    linkPath: partsCoreLink,
    ensure: ensureCoreLink,
    links: () => ({ coreTarget: core, bun: "" }),
    alerts: { raise: (k, m) => (raised.push([k, m]), true), resolve: (k, m) => (resolved.push(k), resolvedMsgs.push(m ?? ""), true) },
    log: (s) => logs.push(s),
  });
  return { p, ws, core, link: join(ws, "receivers", ".core"), raised, resolved, resolvedMsgs, logs, st };
}

describe("部品の .core の見回り", () => {
  test("receivers/ があれば、.core を今の版の archive の根へ張る（核の中身が .core 越しに見える）。もう一度呼んでも張り直さない", () => {
    const s = setup();
    s.p.tick();
    expect(readFileSync(join(s.link, "mark.txt"), "utf8")).toBe("current");
    expect(realpathSync(s.link).toLowerCase()).toBe(realpathSync(s.core).toLowerCase());
    expect(s.logs.length).toBe(1);
    s.p.tick();
    expect(s.logs.length, "張れていれば、記録を重ねない").toBe(1);
    expect(s.raised).toEqual([]);
  });

  test("receivers/ が無ければ何も作らない（部品を使わない人のワークスペースにフォルダを足さない）。ワークスペースの記録が無くても何もしない", () => {
    const s = setup({ receivers: false });
    s.p.tick();
    expect(existsSync(join(s.ws, "receivers"))).toBe(false);
    expect(s.raised).toEqual([]);
    const t = setup({ workspace: false });
    t.p.tick();
    expect(existsSync(t.link)).toBe(false);
  });

  test("別の版を指していれば張り直す。先の古い版の中身は消さない", () => {
    const s = setup();
    const old = join(tmp(), "old");
    mkdirSync(old);
    writeFileSync(join(old, "mark.txt"), "old");
    ensureCoreLink({ link: s.link, target: old, create: false });
    expect(readFileSync(join(s.link, "mark.txt"), "utf8")).toBe("old");
    s.p.tick();
    expect(readFileSync(join(s.link, "mark.txt"), "utf8")).toBe("current");
    expect(existsSync(join(old, "mark.txt"))).toBe(true);
  });

  test(".core が普通のフォルダなら、触らず [異常]（部品が読まれていないことを書く）。投げない。消せば張り直し、[直った] 用に下げる", () => {
    const s = setup();
    mkdirSync(s.link);
    writeFileSync(join(s.link, "mine.txt"), "x");
    expect(() => s.p.tick()).not.toThrow();
    expect(s.raised.length).toBe(1);
    expect(s.raised[0]![0]).toBe(PARTS_ALERT);
    expect(s.raised[0]![1]).toContain("ワークスペースの部品は読まれていない");
    expect(s.raised[0]![1]).toContain("止まる");
    expect(s.resolved).toEqual([]);
    expect(existsSync(join(s.link, "mine.txt")), "利用者の置いたものを消した").toBe(true);
    rmSync(s.link, { recursive: true });
    s.p.tick();
    expect(lstatSync(s.link).isSymbolicLink()).toBe(true);
    expect(s.resolved).toEqual([PARTS_ALERT]);
  });

  test("[異常] を上げたあとワークスペースの記録が消えたら、下げる（[異常] が画面に残り続けない）", () => {
    const s = setup();
    mkdirSync(s.link);
    s.p.tick();
    expect(s.raised.length).toBe(1);
    s.st.workspace = false;
    s.p.tick();
    expect(s.resolved).toEqual(["receiver-parts"]);
  });

  test("[異常] を上げたあと receivers/ ごと消えたら、下げる文は「receivers/ が無くなった」（張れた、とは書かない）", () => {
    const s = setup();
    mkdirSync(s.link);
    s.p.tick();
    expect(s.raised.length).toBe(1);
    rmSync(join(s.ws, "receivers"), { recursive: true });
    s.p.tick();
    expect(s.resolved).toEqual([PARTS_ALERT]);
    expect(s.resolvedMsgs[0]).toContain("receivers/");
    expect(s.resolvedMsgs[0]).not.toContain("張れた");
  });

  test("張れない（ensure が投げる）ときも投げず、[異常] を上げて記録する", () => {
    const raised: string[] = [];
    const logs: string[] = [];
    const p = createPartsPatrol({
      workspace: () => "C:\ws", linkPath: partsCoreLink, ensure: () => { throw new Error("アクセスが拒否された"); }, links: () => null,
      alerts: { raise: (k, m) => (raised.push(`${k}:${m}`), true), resolve: () => true }, log: (s) => logs.push(s),
    });
    expect(() => p.tick()).not.toThrow();
    expect(raised.length).toBe(1);
    expect(raised[0]).toContain("張れない");
    expect(raised[0]).toContain("アクセスが拒否された");
    expect(logs.length).toBe(1);
  });
});

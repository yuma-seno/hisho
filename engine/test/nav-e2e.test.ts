// 画面の移り方と「戻る」（#633）：本物の画面（engine/public）をブラウザーで開き、押す・戻るだけで確かめる。
// 模擬するのはサーバー（WebSocket）だけ。URL・履歴・画面はブラウザーの本物。PC 幅とスマホ幅の両方で流す
import { afterAll, afterEach, beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { chromium, type Browser, type Locator, type Page } from "playwright-core";
import { findBrowser } from "../../tools/render/src/cli.ts";

const PUBLIC = join(import.meta.dir, "..", "public");
const found = findBrowser({ platform: process.platform }, process.env.HISHO_BROWSER);

const node = (id: string, title: string, extra: object = {}) => ({ id, title, after: [], priority: 0, ...extra });
const DESK = {
  type: "desk", tops: ["n1"], answers: [], todoChat: {}, mark: {}, badDue: [], chatLast: "m60", chatRead: "m60", chatUnread: 0,
  nodes: [
    node("n1", "あるPJ"),
    node("t2", "確認してほしい件", { in: "n1", kind: "check", note: "詳しくは t3 を参照" }),
    node("t3", "次の確認", { in: "n1", kind: "do", note: "きっかけは m5" }),
  ],
};
const at = (i: number) => new Date(Date.UTC(2027, 0, 1, 0, i)).toISOString();
const CHAT = Array.from({ length: 60 }, (_, i) => ({ id: `m${i + 1}`, ts: at(i), by: i % 2 ? "user" : "secretary", text: i === 20 ? "この件は t2 です" : `メッセージ ${i + 1}\n\n本文の行`, todos: [] }));
const TALK = Array.from({ length: 40 }, (_, i) => ({ kind: i % 2 ? "user" : "assistant", id: `a${i}`, ts: at(i), text: `発言 ${i + 1}\n\n本文の行` }));

// ページの中で WebSocket を差し替える（サーバーの代わり）
function fakeServer({ desk, chat, talk }: { desk: any; chat: any[]; talk: any[] }) {
  (window as any).WebSocket = class {
    readyState = 0;
    onopen?: (e: object) => void;
    onmessage?: (e: { data: string }) => void;
    constructor() {
      setTimeout(() => {
        this.readyState = 1;
        this.onopen?.({});
        this.emit({ type: "sessions", agents: [{ name: "worker", label: "作業係", purpose: "", pj: "" }], retired: [], runtimes: [] });
        this.emit(desk);
      }, 10);
    }
    emit(m: object) {
      this.onmessage?.({ data: JSON.stringify(m) });
    }
    send(s: string) {
      const m = JSON.parse(s);
      const reply = (v: object) => setTimeout(() => this.emit(v), 10);
      if (m.type === "todoOpen") reply({ type: "todoDetail", id: m.id, node: [...desk.nodes, ...(desk.old ?? [])].find((n: any) => n.id === m.id), path: [], messages: [] });
      if (m.type === "chatRange") reply({ type: "chat", items: chat, hasMore: false, before: m.before });
      if (m.type === "changesOpen") reply({ type: "changes", node: m.node, items: [{ id: 1, ts: desk.nodes && new Date().toISOString(), by: "user", action: "add", todo: "t2", title: "記録の行" }], hasMore: false });
      if (m.type === "view" || m.type === "jumpId") reply({ type: "history", agent: m.agent, start: 0, items: talk, total: talk.length, queued: [] });
    }
    close() {}
  };
}

async function until(check: () => Promise<boolean>, what: string) {
  const end = Date.now() + 5000;
  while (!(await check())) {
    if (Date.now() > end) throw new Error(`待っても起きない：${what}`);
    await new Promise((r) => setTimeout(r, 20));
  }
}

describe.skipIf(found.path === null)("画面の移り方", () => {
  let server: ReturnType<typeof Bun.serve>;
  let browser: Browser;
  let page: Page;

  beforeAll(async () => {
    server = Bun.serve({
      port: 0,
      fetch(req) {
        const path = new URL(req.url).pathname;
        return new Response(Bun.file(join(PUBLIC, path === "/" ? "index.html" : path)));
      },
    });
    browser = await chromium.launch({ executablePath: found.path!, headless: true });
  }, 60_000);
  afterEach(async () => {
    await page?.context().close();
  });
  afterAll(async () => {
    await browser?.close();
    server?.stop(true);
  });

  for (const [device, width] of [["PC 幅", 1280], ["スマホ幅", 390]] as const) {
    describe(device, () => {
      const open = async (hash = "", { desk = DESK as any, chat = CHAT } = {}) => {
        const context = await browser.newContext({ viewport: { width, height: 800 }, serviceWorkers: "block" });
        page = await context.newPage();
        page.setDefaultTimeout(5000);
        await page.addInitScript(fakeServer, { desk, chat, talk: TALK });
        await page.goto(`http://localhost:${server.port}/${hash}`);
      };
      const detail = () => page.getByRole("complementary", { name: "ノードの詳細" });
      const detailShows = (title: string) => until(() => detail().getByRole("heading", { name: title }).isVisible(), `${title} の詳細が出る`);
      const noDetail = () => until(async () => !(await detail().isVisible()), "詳細が閉じる");
      const urlIs = (hash: string) => until(async () => new URL(page.url()).hash === hash, `URL が ${hash}`);
      // 下のタブ（スマホ）・左の列（PC）のうち、見えているほう
      const place = (name: string) => page.getByRole("navigation", { name: "画面" }).getByRole("link", { name: new RegExp(`^${name}`) }).filter({ visible: true }).first().click();
      const workTab = (name: string) => page.getByRole("tab", { name: new RegExp(`^${name}`) });
      const onTab = (name: string) => until(async () => (await workTab(name).getAttribute("aria-selected")) === "true", `${name} のタブ`);
      const row = (title: string) => page.getByText(title, { exact: true }).first().click();
      const closeDetail = () => detail().getByRole("button", { name: "閉じる", exact: true }).first().click();
      const toFlow = () => detail().getByRole("button", { name: "流れで見る" });
      const top = async (l: Locator) => Math.round((await l.boundingBox())?.y ?? NaN);
      const staysAt = (l: Locator, y: number) => until(async () => Math.abs((await top(l)) - y) <= 2, `読んでいた位置（y=${y}）に戻る`);
      // 途中まで読む：その文を画面の中ほどに置いて、位置を返す
      const readAt = async (l: Locator) => {
        await l.waitFor();
        await l.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        return top(l);
      };
      const chatLine = () => page.getByText("この件は");

      test("「あなたの番」は何も開かずに始まり、開いた詳細は「戻る」で閉じてタブは変わらない", async () => {
        await open("#/yours");
        await workTab("あなたの番").waitFor();
        await page.getByText("次の確認", { exact: true }).waitFor();
        expect(await detail().isVisible()).toBe(false);
        await row("確認してほしい件");
        await detailShows("確認してほしい件");
        await urlIs("#/yours?node=t2");
        await onTab("あなたの番");
        await page.goBack();
        await noDetail();
        await urlIs("#/yours");
        await onTab("あなたの番");
      }, 30_000);

      test("詳細の中の番号をたどると「戻る」で 1 つ前の詳細へ。× は全部閉じる", async () => {
        await open("#/yours");
        await row("確認してほしい件");
        await detail().getByRole("link", { name: "t3" }).click();
        await detailShows("次の確認");
        await page.goBack();
        await detailShows("確認してほしい件");
        await detail().getByRole("link", { name: "t3" }).click();
        await detailShows("次の確認");
        await closeDetail();
        await noDetail();
        await urlIs("#/yours");
      }, 30_000);

      test("チャットの番号はチャットの上に詳細を開き、「戻る」でも × でも読んでいた位置のまま", async () => {
        await open("#/chat");
        const y = await readAt(chatLine());
        for (const leave of [() => page.goBack(), closeDetail]) {
          await page.getByRole("link", { name: "t2" }).click();
          await detailShows("確認してほしい件");
          await urlIs("#/chat?node=t2");
          await leave();
          await noDetail();
          await urlIs("#/chat");
          await staysAt(chatLine(), y);
        }
      }, 30_000);

      test("チャットの上の詳細の「流れで見る」は全体の流れで強調し、「戻る」でチャットの同じ位置へ帰る", async () => {
        await open("#/chat");
        const y = await readAt(chatLine());
        await page.getByRole("link", { name: "t2" }).click();
        await toFlow().click();
        await urlIs("#/flow");
        await noDetail();
        const box = page.getByRole("button", { name: "確認してほしい件", exact: true });
        await until(async () => (await box.getAttribute("aria-current")) === "true", "図のノードが強調される");
        await until(async () => box.evaluate((el) => { const r = el.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; }), "見える位置に来る");
        await page.goBack();
        await urlIs("#/chat");
        await staysAt(chatLine(), y);
      }, 30_000);

      test("「全体の流れ」の上の詳細には「流れで見る」を出さない", async () => {
        await open("#/flow");
        await page.getByRole("button", { name: "確認してほしい件", exact: true }).click();
        await detailShows("確認してほしい件");
        expect(await toFlow().count()).toBe(0);
      }, 30_000);

      test("「流れで見る」は閉じた親を開き、隠している済んだ流れも出す", async () => {
        const done = { doneAt: at(0), doneBy: "user" };
        const desk = { ...DESK, tops: ["n1", "n8"], nodes: [...DESK.nodes, node("n8", "済んだPJ", done), node("n9", "済んだまとまり", { in: "n8", ...done }), node("t9", "奥の済んだ件", { in: "n9", kind: "do", ...done })] };
        await open("#/flow", { desk });
        const box = () => page.getByRole("button", { name: "奥の済んだ件", exact: true });
        await page.getByRole("button", { name: "確認してほしい件", exact: true }).waitFor();
        expect(await box().count()).toBe(0);
        await page.context().close();
        await open("#/chat?node=t9", { desk });
        await toFlow().click();
        await until(async () => (await box().count()) === 1 && (await box().getAttribute("aria-current")) === "true", "図のノードが出て強調される");
      }, 30_000);

      test("図にないノードの詳細には「流れで見る」を出さない", async () => {
        await open("#/chat?node=t99", { desk: { ...DESK, old: [node("t99", "古い件", { kind: "do", doneAt: at(0) })] } as any });
        await detailShows("古い件");
        expect(await toFlow().count()).toBe(0);
      }, 30_000);

      test("「あなたの番」の行の「流れで見る」は、詳細を開かずに全体の流れで強調する", async () => {
        await open("#/chat");
        await chatLine().waitFor();
        await place("仕事");
        await workTab("あなたの番").click();
        await page.locator('[data-go="t2"]').click();
        await urlIs("#/flow");
        const box = page.getByRole("button", { name: "確認してほしい件", exact: true });
        await until(async () => (await box.getAttribute("aria-current")) === "true", "図のノードが強調される");
        await noDetail();
        await page.goBack();
        await urlIs("#/chat");
      }, 30_000);

      // スマホ幅は詳細のシートが一覧を覆うので、選び直せない
      test.skipIf(width < 800)("詳細を開いたまま別の行を選び直すと、履歴に積まない", async () => {
        await open("#/yours");
        await row("確認してほしい件");
        await detailShows("確認してほしい件");
        await row("次の確認");
        await detailShows("次の確認");
        await page.goBack();
        await noDetail();
        await urlIs("#/yours");
      }, 30_000);

      test("チャットの中のメッセージ番号は、何度押してもそこへ飛び、履歴に積まない", async () => {
        const chat = CHAT.map((m) => (m.id === "m60" ? { ...m, text: "きっかけは m5 です" } : m));
        await open("#/chat", { chat });
        const link = page.locator('a.todo-link[href="#/chat/m5"]');
        const target = page.getByText("メッセージ 5", { exact: true });
        await link.waitFor();
        const length = await page.evaluate(() => history.length);
        for (let i = 0; i < 2; i++) {
          await link.evaluate((el) => el.scrollIntoView({ block: "center" }));
          await link.click();
          await until(async () => { const y = await top(target); return y > 0 && y < 800; }, "飛び先が見える");
          await urlIs("#/chat");
        }
        expect(await page.evaluate(() => history.length)).toBe(length);
      }, 30_000);

      test("タブの切り替えは履歴を置き換える（「あなたの番」の詳細の「流れで見る」も）", async () => {
        await open("#/chat");
        await chatLine().waitFor();
        await place("仕事");
        await workTab("あなたの番").click();
        await row("確認してほしい件");
        await toFlow().click();
        await urlIs("#/flow");
        await noDetail();
        await page.goBack();
        await urlIs("#/chat");
      }, 30_000);

      test("下のタブの「仕事」は、最後に見ていたほうを開く", async () => {
        await open("#/yours");
        await onTab("あなたの番");
        await place("チャット");
        await urlIs("#/chat");
        await place("仕事");
        await urlIs("#/yours");
      }, 30_000);

      for (const [from, to] of [["#/flow/t2", "#/flow?node=t2"], ["#/todo/t2", "#/flow?node=t2"], ["#/yours/t2", "#/yours?node=t2"]]) {
        test(`直接開いた ${from} は下の画面の上に詳細を重ね、「戻る」でまず詳細が閉じる`, async () => {
          await open(from);
          await detailShows("確認してほしい件");
          await urlIs(to!);
          await page.goBack();
          await noDetail();
          await urlIs(to!.split("?")[0]!);
        }, 30_000);
      }

      test("詳細のメッセージ番号はチャットへ移り、「戻る」で元の画面と詳細に帰る", async () => {
        await open("#/yours");
        await row("次の確認");
        await detail().getByRole("link", { name: "m5" }).click();
        await urlIs("#/chat");
        await noDetail();
        await page.goBack();
        await urlIs("#/yours?node=t3");
        await detailShows("次の確認");
      }, 30_000);

      test("履歴パネルは「戻る」で閉じ、行から開いた詳細は「戻る」でパネルに帰る", async () => {
        await open("#/flow");
        const panel = page.getByRole("dialog", { name: "履歴" });
        await page.getByRole("button", { name: "履歴", exact: true }).click();
        await panel.getByText("記録の行").click();
        await detailShows("確認してほしい件");
        await page.goBack();
        await panel.waitFor();
        await noDetail();
        await page.goBack();
        await panel.waitFor({ state: "hidden" });
        await urlIs("#/flow");
      }, 30_000);

      test("ダイアログは「戻る」で閉じ、画面は移らない", async () => {
        await open("#/flow");
        await place("チャット");
        await page.getByRole("button", { name: "チャットを検索" }).click();
        const dialog = page.getByRole("dialog", { name: "チャットを検索" });
        await dialog.waitFor();
        await page.goBack();
        await dialog.waitFor({ state: "hidden" });
        await urlIs("#/chat");
      }, 30_000);

      test("エージェントの会話は、「戻る」で帰ると読んでいた位置のまま", async () => {
        await open("#/agents/worker");
        const line = page.getByText("発言 11", { exact: true });
        const y = await readAt(line);
        // スマホ幅の会話の画面は下のタブを隠すので、どちらの幅にもある「設定」へ移る
        await page.getByRole("link", { name: "設定", exact: true }).filter({ visible: true }).click();
        await urlIs("#/settings");
        await page.goBack();
        await urlIs("#/agents/worker");
        await staysAt(line, y);
      }, 30_000);
    });
  }
});

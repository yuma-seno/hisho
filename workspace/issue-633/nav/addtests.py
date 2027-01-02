p='test/nav-e2e.test.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a))
    s=s.replace(a,b)
rep('const at = (i: number) => new Date(Date.UTC(2027, 0, 1, 0, i)).toISOString();\n','const at = (i: number) => new Date(Date.UTC(2027, 0, 1, 0, i)).toISOString();\n')
rep('node: desk.nodes.find((n: any) => n.id === m.id), messages: [] });','node: [...desk.nodes, ...(desk.old ?? [])].find((n: any) => n.id === m.id), path: [], messages: [] });')
rep('      const open = async (hash = "") => {\n','      const open = async (hash = "", { desk = DESK as any, chat = CHAT } = {}) => {\n')
rep('{ desk: DESK, chat: CHAT, talk: TALK });','{ desk, chat, talk: TALK });')
rep('''      test("タブの切り替えは履歴を置き換える''','''      test("「流れで見る」は閉じた親を開き、隠している済んだ流れも出す", async () => {
        const done = { doneAt: at(0), doneBy: "user" };
        const desk = { ...DESK, tops: ["n1", "n8"], nodes: [...DESK.nodes, node("n8", "済んだPJ", done), node("n9", "済んだまとまり", { in: "n8", ...done }), node("t9", "奥の済んだ件", { in: "n9", kind: "do", ...done })] };
        await open("#/flow", { desk });
        const box = page.getByRole("button", { name: "奥の済んだ件", exact: true });
        await page.getByRole("button", { name: "確認してほしい件", exact: true }).waitFor();
        expect(await box.count()).toBe(0);
        await open("#/chat?node=t9", { desk });
        await toFlow().click();
        await until(async () => (await box.count()) === 1 && (await box.getAttribute("aria-current")) === "true", "図のノードが出て強調される");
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
        const link = page.getByRole("link", { name: "m5", exact: true });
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

      test("タブの切り替えは履歴を置き換える''')
open(p,'w').write(s)
p='test/talk-place.test.ts'
s=open(p).read()
s=s[:s.index('describe("下の画面の出し方（basePlan）')]+s[s.index('describe("開く・飛ぶときの「最初の窓は来ている」'):]
rep('import { basePlan } from "../public/js/dlg-nav.js";\n','')
rep('（talk-logic.js・dlg-nav.js の basePlan）','（talk-logic.js）')
open(p,'w').write(s)

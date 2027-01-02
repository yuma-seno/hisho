p='test/nav-e2e.test.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a))
    s=s.replace(a,b)
rep('''        const box = page.getByRole("button", { name: "奥の済んだ件", exact: true });
        await page''','''        const box = () => page.getByRole("button", { name: "奥の済んだ件", exact: true });
        await page''')
rep('''        expect(await box.count()).toBe(0);
        await open(''','''        expect(await box().count()).toBe(0);
        await page.context().close();
        await open(''')
rep('(await box.count()) === 1 && (await box.getAttribute("aria-current")) === "true"','(await box().count()) === 1 && (await box().getAttribute("aria-current")) === "true"')
rep('const link = page.getByRole("link", { name: "m5", exact: true });','const link = page.locator(\'a.todo-link[href="#/chat/m5"]\');')
open(p,'w').write(s)

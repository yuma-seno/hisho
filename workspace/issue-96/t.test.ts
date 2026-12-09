import { test, expect } from "bun:test";
const mk2 = (tag: string): any => ({ tag, className: "", textContent: "", attrs: {}, kids: [], dataset: {}, setAttribute(k: string, v: string) { this.attrs[k] = v; }, append(...c: any[]) { this.kids.push(...c); }, addEventListener() {} });
(globalThis as any).document = { createElement: mk2, querySelectorAll: () => [], querySelector: () => null };
test("listRow", async () => {
  const { listRow } = await import("/home/runner/work/hisho/hisho/engine/public/js/views/todo.js");
  const r = listRow({ id: "t1", title: "題" }, { href: "#/todo/t1", last: "秘書の番", lastCls: "mark owed", cls: "t-none" });
  console.log(r.className, JSON.stringify(r.kids[0].kids.map((k: any) => [k.className, k.textContent])));
  expect(r.className).toContain("t-none");
});

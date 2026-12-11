import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 });
await p.goto("file:///tmp/atomaton-workspace/shots/pat2.html");
await p.evaluate(() => document.fonts.ready);
const read = () =>
  p.evaluate(() =>
    [...document.querySelectorAll("#works .todo-row")].map((row) => {
      const cell = row.querySelector(".c-pri").getBoundingClientRect();
      const ring = row.querySelector(".c-pri > *:last-child").getBoundingClientRect();
      return { id: row.querySelector(".tag-id").textContent, cellX: +cell.left.toFixed(1), cellW: +cell.width.toFixed(1), ringX: +ring.left.toFixed(1) };
    }),
  );
const after = await read();
await p.addStyleTag({ content: ".todo-row > .c-pri { justify-content: flex-end; }" }); // 直す前の規則
const before = await read();
await p.addStyleTag({ content: ".todo-row > .c-due { position: relative; z-index: 1; }" }); // 直す前の規則（期限の欄）
const dueBefore = await p.evaluate(() => {
  const row = document.querySelectorAll("#todos .todo-row")[0];
  const chip = row.querySelector(".c-due > .due").getBoundingClientRect();
  const dr = row.querySelector(".c-due").getBoundingClientRect();
  const pick = (x, y) => {
    const e = document.elementFromPoint(x, y);
    return e ? `${e.tagName.toLowerCase()}.${e.className}` : "none";
  };
  return { onChip: pick(chip.left + chip.width / 2, chip.top + chip.height / 2), rightOfChip: pick(chip.right + 8, chip.top + chip.height / 2), belowChip: pick(dr.left + 4, dr.bottom - 2) };
});
console.log(JSON.stringify({ works_before: before, works_after: after, dueWithOldRule: dueBefore }, null, 1));
await b.close();

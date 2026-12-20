import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 960, height: 600 } });
for (const n of ['a','b','c']) {
  await p.goto('file:///tmp/atomaton-workspace/design/'+n+'.html');
  await p.waitForTimeout(800); await p.screenshot({ path: n+'.png', fullPage: true });
}
await b.close();

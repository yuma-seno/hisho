// copyDir の有無で、systray2 が起こす補助プロセスのパスがどう変わるかを測る（リポジトリの外に置く）
import SysTray from "/home/runner/work/hisho/hisho/node_modules/systray2/index.js";

const conf = (copyDir: boolean | string) => ({ menu: { icon: "", title: "", tooltip: "", items: [] }, debug: false, copyDir });

const probe = async (copyDir: boolean | string) => {
  const t = new SysTray(conf(copyDir));
  t.ready().catch(() => {}); // 画面のない環境では起きない
  await Bun.sleep(300);
  return { path: (t as unknown as { binPath?: string }).binPath, home: process.env.HOME };
};

console.log("hisho version:", (await Bun.file("/home/runner/work/hisho/hisho/package.json").json()).version);
console.log("systray2 version:", (await Bun.file("/home/runner/work/hisho/hisho/node_modules/systray2/package.json").json()).version);
for (const c of [false, true] as const) {
  const r = await probe(c);
  console.log(`copyDir=${c}: ${r.path}  (HOME=${r.home})`);
}
process.exit(0);

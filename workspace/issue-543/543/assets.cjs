// 見本の画像と動画を engine/public/demo/flow に作る。/tmp/fdes に @fontsource/noto-sans-jp が要る
const { chromium } = require("/home/runner/work/hisho/hisho/node_modules/playwright-core");
const fs = require("fs");
const F = "/tmp/fdes/node_modules/@fontsource/noto-sans-jp";
const OUT = "/home/runner/work/hisho/hisho/engine/public/demo/flow";
const css = [400, 700].map((w) => fs.readFileSync(`${F}/${w}.css`, "utf8").replace(/url\(\.\/files\/([^)]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(`${F}/files/${f}`).toString("base64")})`)).join("");
const base = `*{box-sizing:border-box;margin:0;font-family:"Noto Sans JP",sans-serif}body{width:720px;height:450px;overflow:hidden;background:#f5f6f8;color:#222;font-size:14px}
header{background:#24344d;color:#fff;padding:10px 18px;font-weight:700;display:flex;justify-content:space-between}main{padding:14px 18px}
table{width:100%;border-collapse:collapse;background:#fff}th,td{border:1px solid #dde0e6;padding:7px 10px;text-align:left}th{background:#eef1f6;font-size:12px}
.tag{border-radius:99px;padding:1px 10px;font-size:12px;background:#dcefe5;color:#17603c}.w{background:#fdecc8;color:#8a5a00}.g{background:#e6e7eb;color:#888}`;
const PAGES = {
  order: `<header><span>受注管理（注文一覧）</span><span>A社</span></header><main>
    <div style="display:flex;gap:8px;margin-bottom:10px"><div style="border:2px dashed #e0a82e;background:#fff8e6;border-radius:8px;padding:6px 12px;color:#8a5a00;flex:1">絞り込み（作成中）：期間・取引先</div><div style="background:#2f6fed;color:#fff;border-radius:8px;padding:8px 18px;font-weight:700">新規登録</div></div>
    <table><tr><th>注文番号</th><th>取引先</th><th>金額</th><th>納期</th><th>状態</th></tr>${[["1042", "青葉商事", "128,000", "1/12", "受付"], ["1041", "北斗工業", "46,500", "1/09", "出荷準備"], ["1040", "みなと食品", "212,300", "1/08", "受付"], ["1039", "青葉商事", "18,900", "1/06", "出荷済"], ["1038", "南風堂", "77,000", "1/05", "出荷済"], ["1037", "北斗工業", "154,200", "12/27", "出荷済"]].map((r) => `<tr><td>A-${r[0]}</td><td>${r[1]}</td><td>${r[2]} 円</td><td>${r[3]}</td><td><span class="tag${r[4] === "出荷準備" ? " w" : ""}">${r[4]}</span></td></tr>`).join("")}</table></main>`,
  report: `<header><span>月次帳票（見本）</span><span>2026年12月分</span></header><main>
    <table><tr><th>取引先</th><th>件数</th><th>売上</th><th style="background:#e6e7eb;color:#888">入金予定日 ？</th><th style="background:#e6e7eb;color:#888">担当者 ？</th></tr>${[["青葉商事", 14, "1,204,000"], ["北斗工業", 9, "862,500"], ["みなと食品", 7, "1,530,200"], ["南風堂", 5, "318,000"], ["東雲物産", 4, "205,800"]].map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]} 円</td><td style="background:#f1f2f4;color:#aaa">未定</td><td style="background:#f1f2f4;color:#aaa">未定</td></tr>`).join("")}<tr><th>合計</th><th>39</th><th>4,120,500 円</th><th></th><th></th></tr></table>
    <p style="margin-top:14px;color:#666">灰色の 2 項目は、要るかどうかを先方に確認中です。</p></main>`,
  error: `<header style="background:#666"><span>B社 業務ポータル</span><span></span></header><main style="text-align:center;padding-top:56px">
    <div style="font-size:52px;color:#c0392b">⚠</div><div style="font-size:21px;font-weight:700;margin:8px">この接続ではプライバシーが保護されません</div>
    <p style="color:#666">サーバー証明書の有効期限が切れています（2026/12/20 23:59 まで）</p><p style="margin-top:28px;font-size:13px;color:#999">12/21 9:00 時点で、利用者 12 人がログインできていません</p></main>`,
};
// 帳票が後になる場合の手作業。12 秒を canvas に描いて録る
const video = () => new Promise((done) => {
  const c = document.querySelector("canvas"), g = c.getContext("2d"), W = c.width, H = c.height, T = 12;
  const box = (x, y, w, h, fill, line) => { g.beginPath(); g.roundRect(x, y, w, h, 12); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 2; g.stroke(); } };
  const text = (s, x, y, size = 18, color = "#222", bold = false, align = "left") => { g.font = `${bold ? 700 : 400} ${size}px "Noto Sans JP"`; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); };
  const STEPS = [["1", "一覧を書き出す", "注文画面から CSV を保存", "約 5 分"], ["2", "表計算に貼る", "取引先ごとに並べ替え", "約 15 分"], ["3", "手で集計する", "件数と売上を足し上げる", "約 15 分"], ["4", "経理に送る", "確認してメールで渡す", "約 5 分"]];
  const frame = (t) => {
    g.fillStyle = "#f5f6f8"; g.fillRect(0, 0, W, H);
    text("帳票ができるまでの月末作業（1/29 まで）", 30, 46, 24, "#222", true);
    const at = Math.min(3, Math.floor(t / 2.75));
    STEPS.forEach(([n, a, b, m], i) => {
      const x = 30 + i * 228, on = i === at && t < 11;
      box(x, 80, 210, 120, i <= at ? "#fff" : "#eceef1", on ? "#2f6fed" : "#d6d9df");
      text(`${n}. ${a}`, x + 14, 114, 18, i <= at ? "#222" : "#999", true); text(b, x + 14, 146, 14, "#666"); text(m, x + 14, 180, 16, "#c2621a", true);
    });
    box(30, 224, W - 60, 250, "#fff", "#d6d9df");
    const rows = [["青葉商事", "14", "1,204,000"], ["北斗工業", "9", "862,500"], ["みなと食品", "7", "1,530,200"], ["南風堂", "5", "318,000"], ["東雲物産", "4", "205,800"]];
    ["取引先", "件数", "売上（円）"].forEach((s, i) => text(s, 60 + i * 300, 260, 15, "#888", true));
    rows.forEach((r, i) => {
      const shown = t > 1.2 + i * 0.35; if (!shown) return;
      const k = Math.max(0, Math.min(1, (t - 6 - i * 0.6) / 0.5));
      if (at === 2 && t > 6 + i * 0.6 && t < 6.6 + i * 0.6) { g.fillStyle = "#fff3cf"; g.fillRect(46, 274 + i * 34, W - 92, 30); }
      r.forEach((s, j) => text(j && at >= 2 && k === 0 ? "…" : s, 60 + j * 300, 296 + i * 34, 17));
    });
    if (t > 9) { text("合計　39 件　4,120,500 円", W - 60, 462, 20, "#17603c", true, "right"); }
    if (t > 10.4) { box(W / 2 - 250, 250, 500, 110, "#24344d"); text("月末 1 回・約 40 分の手作業", W / 2, 300, 28, "#fff", true, "center"); text("1/29 に帳票が入れば、この作業はなくなります", W / 2, 336, 17, "#cfd8ea", false, "center"); }
    g.fillStyle = "#d6d9df"; g.fillRect(30, 492, W - 60, 6); g.fillStyle = "#2f6fed"; g.fillRect(30, 492, (W - 60) * Math.min(1, t / T), 6);
  };
  const b64 = (blob) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.readAsDataURL(blob); });
  frame(10); const poster = c.toDataURL("image/png").split(",")[1];
  const rec = new MediaRecorder(c.captureStream(15), { mimeType: "video/webm;codecs=vp9", videoBitsPerSecond: 250000 });
  const parts = []; rec.ondataavailable = (e) => parts.push(e.data);
  rec.onstop = async () => done({ poster, video: await b64(new Blob(parts)) });
  const t0 = performance.now(); frame(0); rec.start();
  const tick = () => { const t = (performance.now() - t0) / 1000; frame(Math.min(t, T)); if (t < T + 0.2) setTimeout(tick, 60); else rec.stop(); };
  tick();
});
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  const p = await b.newPage({ viewport: { width: 720, height: 450 } });
  for (const [name, body] of Object.entries(PAGES)) {
    await p.setContent(`<meta charset=utf-8><style>${css}${base}</style>${body}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    await p.screenshot({ path: `${OUT}/${name}.png` });
  }
  await p.setContent(`<meta charset=utf-8><style>${css}</style><canvas width=960 height=520></canvas>`);
  await p.evaluate(async () => { await Promise.all([...document.fonts].map((f) => f.load())); });
  const r = await p.evaluate(video);
  fs.writeFileSync(`${OUT}/manual-poster.png`, Buffer.from(r.poster, "base64"));
  fs.writeFileSync(`${OUT}/manual.webm`, Buffer.from(r.video, "base64"));
  await b.close();
})();

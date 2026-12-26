import base64,sys
F='/tmp/f543b/font/node_modules/@fontsource/noto-sans-jp/files/noto-sans-jp-japanese-%d-normal.woff2'
font=''.join('@font-face{font-family:J;font-weight:%d;src:url("data:font/woff2;base64,%s") format("woff2")}'%(w,base64.b64encode(open(F%w,'rb').read()).decode()) for w in (400,700))
def node(kind,text,sub=''):
    if not text: return '<div></div>'
    lab={'you':'あなた','ai':'AI','wait':'待ち','next':'','join':'合流'}[kind]
    b=f'<span class="b {kind}">{lab}</span>' if lab else ''
    return f'<div class="n n-{kind}">{b}{text}<div class="s">{sub}</div></div>'
def lane(name,done,now,nxt):
    return f'<div class="lane"><div class="name">{name}</div><div class="done">✓ {done}件</div>{node(*now)}<div class="ar">→</div>{node(*nxt) if nxt else "<div></div>"}</div>'
head='<div class="lane head"><div></div><div>済み</div><div>いま</div><div></div><div>次</div></div>'
html=f'''<meta charset="utf-8"><style>{font}
*{{box-sizing:border-box;margin:0;padding:0}}body{{font-family:J,sans-serif;background:#f4f5f7;color:#1f2328;width:1200px;padding:20px;font-size:15px;line-height:1.45}}
.box{{background:#fff;border:1px solid #d8dce2;border-radius:10px;padding:14px 16px;margin-bottom:12px}}
h2{{font-size:17px}}h2 small{{font-size:13px;color:#6b7280;font-weight:400;margin-left:12px}}
.lane{{display:grid;grid-template-columns:130px 70px 1fr 30px 1fr;gap:8px;align-items:center;margin-top:8px}}
.head{{font-size:12px;color:#6b7280}}.name{{font-weight:700}}.done{{font-size:13px;color:#6b7280;background:#f3f4f6;border-radius:6px;text-align:center;padding:4px}}
.ar{{color:#9aa2ad;text-align:center}}
.n{{border:1px solid #d8dce2;border-radius:8px;padding:7px 10px}}.s{{font-size:12px;color:#6b7280}}
.n-you{{border:2px solid #2563eb;background:#eff5ff}}.n-next{{border-style:dashed;color:#4b5563}}.n-join{{border-style:dashed}}
.b{{font-size:12px;font-weight:700;border-radius:4px;padding:0 6px;margin-right:6px}}
.you{{background:#2563eb;color:#fff}}.ai{{background:#ede9fe;color:#5b21b6}}.wait{{background:#fef3c7;color:#92400e}}.join{{background:#e5e7eb}}
.top{{display:flex;gap:10px;align-items:center}}.chip{{border:1px solid #2563eb;border-radius:20px;padding:3px 14px;font-size:13px}}
</style><body>
<div class="box top"><b>あなたで止まっている 3件</b><span class="chip">A社：納期を決める（今日）</span><span class="chip">B社：要望の中身を教える</span><span class="chip">社内：経費の申請を確かめる</span></div>
<div class="box"><h2>A社改修<small>目標：第1回納品　・　流れ3本が並行</small></h2>{head}
{lane('前倒し対応',2,('you','納期の回答案を決める','これが決まるまで帳票は止まる'),('next','返信の下書き → 送る'))}
{lane('注文画面',3,('ai','画面を作っている','予定より3日遅れ'),('join','受け入れテスト','帳票と合流してから'))}
{lane('帳票',1,('wait','納期の回答しだい','↑「前倒し対応」の後'),('join','受け入れテスト','注文画面と合流してから'))}
</div>
<div class="box"><h2>B社保守<small>流れ2本</small></h2>
{lane('要望の整理',0,('you','定例で出た要望を教える'),('next','見積を作る'))}
{lane('不具合の調査',4,('wait','先方の再現手順を待つ','12/22に依頼'),('next','原因を調べる'))}
</div>
<div class="box"><h2>社内<small>単発の用事は、流れにせず一覧にする</small></h2><div style="margin-top:8px">{node('you','経費の申請内容を確かめる')}</div></div>
</body>'''
open('/tmp/f543b/lanes.html','w').write(html)

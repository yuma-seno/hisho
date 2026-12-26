import base64
F='/tmp/f543d/font/node_modules/@fontsource/noto-sans-jp/files/noto-sans-jp-japanese-%d-normal.woff2'
font=''.join('@font-face{font-family:J;font-weight:%d;src:url("data:font/woff2;base64,%s") format("woff2")}'%(w,base64.b64encode(open(F%w,'rb').read()).decode()) for w in (400,700))
COL={'you':('#eff5ff','#2563eb',3),'ai':('#f5f3ff','#7c3aed',2),'done':('#f3f4f6','#d1d5db',1),'next':('#fff','#9ca3af',1),'ghost':('#f9fafb','#d1d5db',1)}
s=['<svg width="1200" height="640" font-family="J"><defs><marker id="a" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0L9,4.5L0,9z" fill="#6b7280"/></marker></defs>']
def text(x,y,t,size=14,color='#1f2328',bold=False):
    s.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" font-weight="{700 if bold else 400}">{t}</text>')
def panel(y,h): s.append(f'<rect x="10" y="{y}" width="1180" height="{h}" rx="12" fill="#fff" stroke="#d8dce2"/>')
def box(x,y,w,kind,lab,title,sub=''):
    f,st,sw=COL[kind]; dash=' stroke-dasharray="5 4"' if kind=='ghost' else ''
    s.append(f'<rect x="{x}" y="{y}" width="{w}" height="70" rx="9" fill="{f}" stroke="{st}" stroke-width="{sw}"{dash}/>')
    text(x+12,y+21,lab,11,st if kind in('you','ai') else '#6b7280',True)
    text(x+12,y+43,title,15,'#6b7280' if kind=='ghost' else '#1f2328',True)
    text(x+12,y+61,sub,11,'#4b5563')
def edge(x1,y1,x2,y2): s.append(f'<path d="M{x1},{y1} C{x1+30},{y1} {x2-30},{y2} {x2},{y2}" fill="none" stroke="#6b7280" stroke-width="1.8" marker-end="url(#a)"/>')
panel(10,190)
text(28,40,'A社改修',17,bold=True); text(110,40,'いちばん上：大きな区切りだけ',13,'#6b7280')
for x,k,l,t,sub in ((30,'done','済','要件を固める','5件すべて済'),(330,'you','あなたの番 1','前倒しの調整','5件中 1件済 ▸ 開く'),(630,'ai','AI作業中','第1回の開発','6件中 3件済'),(930,'next','これから','納品','まだ分けていない')):
    box(x,80,230,k,l,t,sub)
for x in (260,560,860): edge(x,115,x+70,115)
s.append('<path d="M445,150 L445,235" stroke="#2563eb" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#a)"/>')
text(458,222,'箱を開く',13,'#2563eb',True)
panel(240,390)
text(28,272,'A社改修 ›',15,'#2563eb'); text(115,272,'前倒しの調整',17,bold=True); text(240,272,'箱の中：同じ形のフロー。外とのつながりは、両端に薄く残す',13,'#6b7280')
box(30,390,150,'ghost','前','要件を固める','済')
box(230,390,170,'done','AI 済','影響を調べる','報告あり')
box(450,390,170,'you','あなた・決める','納期を決める','今日まで')
box(670,310,170,'next','これから・AI','返信を下書き','')
box(670,470,170,'next','これから・AI','計画を組み直す','')
box(890,310,110,'next','あなた','返信を送る','')
box(1030,390,145,'ghost','次','第1回の開発','AI作業中')
edge(180,425,230,425); edge(400,425,450,425); edge(620,425,670,345); edge(620,425,670,505)
edge(840,345,890,345); edge(1000,345,1030,425); edge(840,505,1030,425)
text(30,600,'上の箱の色と「あなたの番 1」は、中の状態から画面が自動で出す',13,'#4b5563')
open('/tmp/f543d/nest.html','w').write(f'<meta charset="utf-8"><style>{font}body{{margin:0;background:#f4f5f7;width:1200px}}svg{{display:block}}</style>'+''.join(s)+'</svg>')

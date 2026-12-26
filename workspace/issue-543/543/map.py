import base64
F='/tmp/f543c/font/node_modules/@fontsource/noto-sans-jp/files/noto-sans-jp-japanese-%d-normal.woff2'
font=''.join('@font-face{font-family:J;font-weight:%d;src:url("data:font/woff2;base64,%s") format("woff2")}'%(w,base64.b64encode(open(F%w,'rb').read()).decode()) for w in (400,700))
W,H=190,62
# id: (x,y,kind,title,sub)
N={'done':(30,120,'done','要件と影響調査','済 2件'),
'ans':(270,60,'you','納期を決める','今日まで・3件が待つ'),
'mail':(510,60,'next','先方の了承','返信を送ったら'),
'rep':(750,60,'next','帳票','未着手'),
'scr':(510,180,'ai','注文画面','3日遅れ'),
'test':(990,120,'next','受け入れテスト','2つがそろったら'),
'ask':(270,420,'you','要望を教える','定例で出た分'),
'est':(510,420,'next','見積',''),
'rec':(270,330,'wait','再現手順の返事','12/22に依頼'),
'fix':(510,330,'next','原因調査と修正','')}
E=[('done','ans'),('done','scr'),('ans','mail'),('mail','rep'),('rep','test'),('scr','test'),('ask','est'),('rec','fix'),('scr','fix')]
LAB={'you':'あなた','ai':'AI作業中','wait':'待ち','done':'済','next':'これから'}
COL={'you':('#eff5ff','#2563eb',3),'ai':('#f5f3ff','#7c3aed',2),'wait':('#fffbeb','#d97706',2),'done':('#f3f4f6','#d1d5db',1),'next':('#fff','#9ca3af',1)}
def svg(focus=None):
    keep=set(N)
    ke=set(E)
    if focus:
        def walk(s,i,j):
            out={s}; 
            for e in E:
                if e[i]==s: out|=walk(e[j],i,j)
            return out
        up,down=walk(focus,1,0),walk(focus,0,1)
        keep=up|down; ke={(a,b) for a,b in E if (a in up and b in up) or (a in down and b in down)}
    s='<svg width="1200" height="510" viewBox="0 0 1200 510" font-family="J"><defs>'
    for n,c in (('g','#6b7280'),('r','#2563eb')):
        s+=f'<marker id="{n}" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0L9,4.5L0,9z" fill="{c}"/></marker>'
    s+='</defs>'
    for y,h,t in ((20,250,'A社改修'),(292,205,'B社保守')):
        s+=f'<rect x="10" y="{y}" width="1180" height="{h}" rx="12" fill="#fff" stroke="#d8dce2"/><text x="26" y="{y+26}" font-weight="700" font-size="16">{t}</text>'
    for a,b in E:
        x1,y1=N[a][0]+W,N[a][1]+H/2; x2,y2=N[b][0],N[b][1]+H/2
        on=(a,b) in ke; c='#2563eb' if focus and on else '#6b7280'; m='r' if focus and on else 'g'
        o=1 if on else .12; d=' stroke-dasharray="6 4"' if (a,b)==('scr','fix') else ''
        if d: x1,y1,x2,y2=N[a][0]+40,N[a][1]+H,N[b][0]+40,N[b][1]; path=f'M{x1},{y1} L{x2},{y2}'
        else: path=f'M{x1},{y1} C{x1+35},{y1} {x2-35},{y2} {x2},{y2}'
        s+=f'<path d="{path}" fill="none" stroke="{c}" stroke-width="{3 if focus and on else 1.8}" opacity="{o}" marker-end="url(#{m})"{d}/>'
    if not focus or ('scr','fix') in ke: op=1
    else: op=.15
    s+=f'<text x="562" y="285" font-size="12" fill="#4b5563" opacity="{op}">注文画面が終わるまで、同じ担当は手が空かない</text>'
    for k,(x,y,kind,t,sub) in N.items():
        f,st,sw=COL[kind]; o=1 if k in keep else .18
        s+=f'<g opacity="{o}"><rect x="{x}" y="{y}" width="{W}" height="{H}" rx="9" fill="{f}" stroke="{st}" stroke-width="{sw}"/>'
        s+=f'<text x="{x+12}" y="{y+22}" font-size="11" font-weight="700" fill="{st if kind in ("you","ai","wait") else "#6b7280"}">{LAB[kind]}</text>'
        s+=f'<text x="{x+12}" y="{y+40}" font-size="15" font-weight="700">{t}</text><text x="{x+12}" y="{y+56}" font-size="11" fill="#6b7280">{sub}</text></g>'
    return s+'</svg>'
for name,fc in (('map',None),('map-focus','ans')):
    open(f'/tmp/f543c/{name}.html','w').write(f'<meta charset="utf-8"><style>{font}body{{margin:0;background:#f4f5f7;width:1200px}}svg{{display:block}}</style>'+svg(fc))

import base64,sys,json
F='/tmp/fdes/font/node_modules/@fontsource/noto-sans-jp/files/noto-sans-jp-%s-%d-normal.woff2'
font=''.join('@font-face{font-family:J%s;font-weight:%d;src:url("data:font/woff2;base64,%s") format("woff2")}'%(s,w,base64.b64encode(open(F%(s,w),'rb').read()).decode()) for s in ('japanese','latin') for w in (400,500,700))
W,H=1720,980
NW,NH,GX,GY,PAD,HEAD=144,74,40,18,14,46
def leaf(i,t,kind,sub): return dict(id=i,t=t,kind=kind,sub=sub)
def box(i,t,cols,sub=''): return dict(id=i,t=t,cols=cols,sub=sub)
# cols: 左から右の段。段の中は上から下。{'gap':n} は線の通り道として空ける高さ
A=[[box('g1','要件を固める',[[leaf('a1','要件の聞き取り','done','済 12/10'),leaf('a2','見積の合意','done','済 12/15')]])],
   [box('g2','前倒しの調整',[[leaf('b1','影響を調べる','done','済 12/25')],[leaf('b2','納期を決める','you','今日まで')],[leaf('b3','先方の了承','wait','返信のあと')]]),
    box('g3','注文画面',[[leaf('c1','画面の設計','done','済 12/20')],
        [box('g3i','実装',[[leaf('d1','一覧の画面','done','済 12/24'),leaf('d2','入力の画面','ai','7割まで'),leaf('d3','確認の画面','next','入力のあと')]])],
        [leaf('c3','動きを確かめる','next','実装のあと')]])],
   [box('g4','帳票',[[{'gap':230},leaf('e1','項目を教える','you','経理の締め方')],[leaf('e2','帳票の実装','next','2つがそろったら')]])],
   [box('g5','テストと納品',[[leaf('f1','受け入れテスト','next','帳票のあと')],[leaf('f2','納品','next','1/30 予定')]])]]
B=[[leaf('h1','再現手順の返事','wait','12/22 に依頼'),leaf('h3','要望を教える','you','定例で出た分')],
   [leaf('h2','原因調査と修正','next','返事のあと'),leaf('h4','見積を作る','next','要望のあと')]]
E=[('a2','b1'),('a2','c1'),('b1','b2'),('b2','b3'),('b3','e2'),('e1','e2'),('d1','e1'),('c1','d2'),('d2','c3'),('c3','e2'),('e2','f1'),('f1','f2'),('h1','h2'),('h3','h4')]
KIND={'b2':'決める','e1':'教える','h3':'教える','c3':'確かめる'}
ALL={}; PARENT={}
def reg(cols,p):
    for c in cols:
        for n in c:
            if 'gap' in n: continue
            ALL[n['id']]=n; PARENT[n['id']]=p
            if 'cols' in n: reg(n['cols'],n['id'])
reg(A,None); reg(B,None)
def leaves(i):
    n=ALL[i]
    if 'cols' not in n: return [n]
    return [l for c in n['cols'] for x in c if 'gap' not in x for l in leaves(x['id'])]
def status(i):
    ls=leaves(i); k=[l['kind'] for l in ls]
    st='done' if all(x=='done' for x in k) else 'you' if 'you' in k else 'ai' if 'ai' in k else 'wait' if 'wait' in k else 'next'
    return st,k.count('done'),len(k),k.count('you')
def size(n,op):
    if 'gap' in n: return (NW,n['gap'])
    if 'cols' not in n or n['id'] not in op: return (NW,NH if 'cols' not in n else 86)
    cs=[[size(x,op) for x in c] for c in n['cols']]
    w=sum(max(a for a,b in c) for c in cs)+GX*(len(cs)-1)+2*PAD
    h=max(sum(b for a,b in c)+GY*(len(c)-1) for c in cs)+HEAD+PAD
    return (max(w,210),h)
def place(cols,x,y,op,out):
    for c in cols:
        cw=max(size(n,op)[0] for n in c); yy=y
        for n in c:
            w,h=size(n,op)
            if 'gap' not in n:
                out[n['id']]=(x,yy,w,h)
                if 'cols' in n and n['id'] in op: place(n['cols'],x+PAD,yy+HEAD,op,out)
            yy+=h+GY
        x+=cw+GX
def extent(cols,op):
    cs=[[size(x,op) for x in c] for c in cols]
    return sum(max(a for a,b in c) for c in cs)+GX*(len(cs)-1), max(sum(b for a,b in c)+GY*(len(c)-1) for c in cs)
def esc(s): return s
def render(op,sel=None,card=''):
    op=set(op); pos={}
    wa,ha=extent(A,op); ax,ay=24,52
    place(A,ax,ay,op,pos)
    by=ay+ha+40
    wb,hb=extent(B,op); place(B,ax,by+38,op,pos)
    def vis(i):
        chain=[i]
        while PARENT[chain[-1]]: chain.append(PARENT[chain[-1]])
        for a in reversed(chain):
            if a==i or a not in op: return a
    def walk(s,fwd):
        out={s}
        for a,b in E:
            if (a if fwd else b)==s: out|=walk(b if fwd else a,fwd)
        return out
    hi=set(); hn=set()
    if sel:
        up,down=walk(sel,False),walk(sel,True)
        hn=up|down
        hi={(a,b) for a,b in E if (a in up and b in up) or (a in down and b in down)}
    vn={vis(i) for i in hn}
    for i in list(vn):
        while PARENT[i]: i=PARENT[i]; vn.add(i)
    edges={}
    for a,b in E:
        va,vb=vis(a),vis(b)
        if va==vb: continue
        e=edges.setdefault((va,vb),[0,False]); e[0]+=1; e[1]|=(a,b) in hi
    boxes=''
    order=sorted(pos,key=lambda i:-pos[i][2]*pos[i][3])
    for i in order:
        x,y,w,h=pos[i]; n=ALL[i]; st,d,t,you=status(i)
        dim=' dim' if sel and i not in vn else ''
        s=' sel' if i==sel else ''
        style=f'style="left:{x}px;top:{y}px;width:{w}px;height:{h}px"'
        pill=f'<span class="pill">あなた {you}</span>' if you else ''
        if 'cols' in n and i in op:
            boxes+=f'<div class="group{dim}" {style}><div class="ghead"><span class="chev">▾</span><b>{n["t"]}</b><em>{d}/{t}</em>{pill}</div></div>'
        elif 'cols' in n:
            label={'done':'済','you':'あなた','ai':'AI作業中','wait':'待ち','next':'これから'}[st]
            boxes+=f'<div class="node box {st}{dim}" {style}><div class="kind"><span><span class="chev">▸</span> {label}</span>{pill}</div><div class="t">{n["t"]}</div><div class="bar"><i style="width:{100*d/t}%"></i></div><div class="sub">{d}/{t} 済</div></div>'
        else:
            k=n['kind']; label={'done':'✓ 済','you':'あなた・'+KIND.get(i,''),'ai':'● AI作業中','wait':'待ち','next':'これから'+('（あなた）' if i in KIND else '')}[k]
            boxes+=f'<div class="node {k}{dim}{s}" {style}><div class="kind">{label}</div><div class="t">{n["t"]}</div><div class="sub">{n["sub"]}</div></div>'
    paths=''; badges=''
    for (a,b),(c,on) in sorted(edges.items(),key=lambda e:e[1][1]):
        x1,y1,w1,h1=pos[a]; x2,y2,w2,h2=pos[b]
        def mid(i,y,h): return y+(43 if ('cols' in ALL[i] and i in op and False) else h/2)
        sx,sy,tx,ty=x1+w1,mid(a,y1,h1),x2,mid(b,y2,h2)
        dx=max(28,(tx-sx)*0.5)
        cls='on' if on else ('off' if sel else '')
        m='url(#mb)' if on else ('url(#mo)' if sel else 'url(#m)')
        paths+=f'<path class="{cls}" d="M{sx},{sy} C{sx+dx},{sy} {tx-dx},{ty} {tx-3},{ty}" marker-end="{m}"/>'
        if c>1: badges+=f'<span class="cnt" style="left:{(sx+tx)/2-13}px;top:{(sy+ty)/2-10}px">{c}本</span>'
    canvas_h=by+38+hb+24
    frames=f'<div class="frame" style="left:10px;top:12px;width:{max(wa,900)+24}px;height:{ha+54}px"><h3>A社改修</h3></div><div class="frame" style="left:10px;top:{by}px;width:{max(wa,900)+24}px;height:{hb+52}px"><h3>B社保守</h3></div>'
    def mk(i,c): return f'<marker id="{i}" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L8,4L0,8z" fill="{c}"/></marker>'
    svg=f'<svg width="{max(wa,900)+60}" height="{canvas_h}"><defs>{mk("m","#9a9aa6")}{mk("mb","#4f46e5")}{mk("mo","#dcdce2")}</defs>{paths}</svg>'
    nyou=sum(1 for i in ALL if ALL[i].get('kind')=='you')
    rail=f'''<aside><div class="logo">hisho</div><a>チャット</a><a class="on">仕事のフロー<span class="pill">{nyou}</span></a><a>ファイル</a><h5>プロジェクト</h5><a class="p">A社改修<span class="pill">2</span></a><a class="p">B社保守<span class="pill">1</span></a><a class="p">社内</a><div class="foot">設定</div></aside>'''
    head=f'''<header><h2>仕事のフロー</h2><div class="seg"><span class="on">全体</span><span>あなたの番だけ {nyou}</span></div><div class="leg"><span class="k you"></span>あなた<span class="k ai"></span>AI作業中<span class="k wait"></span>待ち<span class="k next"></span>これから<span class="k done"></span>済</div></header>'''
    return f'''<!doctype html><meta charset="utf-8"><style>{font}{CSS}</style><body>{rail}<main>{head}<div class="canvas">{frames}{svg}{boxes}{badges}<div class="ask">このフローについて聞く・頼む…<span>送る</span></div></div></main>{card}'''
CSS='''*{box-sizing:border-box}body{margin:0;width:%dpx;height:%dpx;display:flex;background:#f7f7f8;color:#18181b;font:14px/1.5 Jlatin,Jjapanese,sans-serif;overflow:hidden}
aside{width:156px;flex:none;background:#f0f0f2;border-right:1px solid #e4e4e7;padding:14px 10px;position:relative}
.logo{font-weight:700;font-size:17px;padding:0 8px 12px}aside a{display:flex;justify-content:space-between;align-items:center;padding:6px 9px;border-radius:9px;color:#52525b}aside a.on{background:rgba(79,70,229,.1);color:#4f46e5;font-weight:700}
h5{margin:18px 9px 4px;font-size:11.5px;color:#8b8b94;font-weight:500}.foot{position:absolute;bottom:14px;left:19px;color:#52525b;font-size:12.5px}
main{flex:1;min-width:0;display:flex;flex-direction:column}header{height:58px;flex:none;display:flex;align-items:center;gap:18px;padding:0 20px;background:#fff;border-bottom:1px solid #e4e4e7}h2{margin:0;font-size:17px}
.seg{display:flex;border:1px solid #e4e4e7;border-radius:9px;padding:2px;font-size:13px}.seg span{padding:2px 12px;border-radius:7px;color:#52525b}.seg .on{background:#eef0ff;color:#4f46e5;font-weight:700}
.leg{margin-left:auto;display:flex;align-items:center;gap:6px;font-size:12px;color:#52525b}.k{width:13px;height:13px;border-radius:4px;margin-left:10px;border:1.5px solid}.k.you{background:#4f46e5;border-color:#4f46e5}.k.ai{background:#fdf3e2;border-color:#f59e0b}.k.wait{background:#eaf2f9;border-color:#2b6ca3}.k.next{background:#fff;border-color:#b4b4bc;border-style:dashed}.k.done{background:#ececef;border-color:#ececef}
.canvas{position:relative;flex:1;overflow:hidden}svg{position:absolute;left:0;top:0;z-index:1;pointer-events:none}svg>path{fill:none;stroke:#9a9aa6;stroke-width:1.6}svg>path.on{stroke:#4f46e5;stroke-width:2.6}svg>path.off{stroke:#dcdce2}
.frame{position:absolute;background:#fff;border:1px solid #e4e4e7;border-radius:14px}.frame h3{margin:8px 16px;font-size:14px}
.group{position:absolute;background:rgba(240,240,244,.65);border:1.5px solid #d4d4db;border-radius:12px}.ghead{display:flex;align-items:center;gap:8px;padding:10px 14px;font-size:13.5px}.ghead em{font-style:normal;color:#8b8b94;font-size:12px}.ghead .pill{margin-left:auto}
.group .group{background:#fff}.chev{color:#52525b}
.node{position:absolute;border-radius:10px;border:1.5px solid #e4e4e7;background:#fff;padding:7px 11px;z-index:2;white-space:nowrap}.kind{font-size:11px;font-weight:700;display:flex;justify-content:space-between;align-items:center;color:#8b8b94;line-height:1.5}.t{font-weight:700;font-size:14px}.sub{font-size:11.5px;color:#8b8b94}
.node.box{box-shadow:3px 3px 0 -1px #fff,3px 3px 0 0 #d4d4db}
.node.you{border:2px solid #4f46e5;background:#eef0ff}.node.you .kind{color:#4f46e5}
.node.ai{border-color:#f59e0b;background:#fdf6e9}.node.ai .kind{color:#b45309}
.node.wait{border-color:#2b6ca3;background:#eef4fa}.node.wait .kind{color:#2b6ca3}
.node.next{border-style:dashed;border-color:#b4b4bc}
.node.done{background:#f4f4f5;border-color:#ececef}.node.done .t{font-weight:400;color:#8b8b94}
.box .t{margin-top:0}.bar{height:4px;background:#e4e4e7;border-radius:2px;margin:3px 0 1px}.bar i{display:block;height:4px;background:#8b8b94;border-radius:2px}
.pill{background:#4f46e5;color:#fff;border-radius:20px;padding:0 7px;font-size:11px;font-weight:700;line-height:17px}
.dim{opacity:.35}.node.sel{box-shadow:0 0 0 4px rgba(79,70,229,.3)}
.cnt{position:absolute;z-index:4;background:#fff;border:1px solid #9a9aa6;border-radius:10px;font-size:11px;line-height:18px;width:28px;text-align:center;color:#52525b}
.ask{position:absolute;left:24px;right:24px;bottom:16px;max-width:760px;background:#fff;border:1px solid #e4e4e7;border-radius:12px;box-shadow:0 4px 16px rgba(0,0,0,.06);padding:10px 14px;color:#8b8b94;display:flex;justify-content:space-between}.ask span{color:#4f46e5;font-weight:700}
.panel{width:420px;flex:none;background:#fff;border-left:1px solid #e4e4e7;padding:14px 20px;box-shadow:-6px 0 20px rgba(0,0,0,.06)}
.crumb{font-size:12px;color:#8b8b94;display:flex;justify-content:space-between}.panel h1{font-size:18px;margin:4px 0 6px;line-height:1.4}.rec{background:#eef0ff;border-radius:10px;padding:8px 12px;font-size:13px}
.panel h4{font-size:12px;color:#52525b;margin:11px 0 5px}.g{display:grid;grid-template-columns:86px 1fr;gap:5px;font-size:12px;align-items:center}.tl{position:relative;height:12px;background:#f4f4f5;border-radius:3px}.tl i{position:absolute;top:0;height:12px;border-radius:3px}.tl u{position:absolute;left:72%%;top:-3px;height:18px;width:2px;background:#dc2626}
.q{border:1px solid #e4e4e7;border-radius:10px;padding:7px 11px;font-size:12.5px}mark{background:#fde68a}.two{display:flex;gap:8px}.two>div{flex:1}
table{border-collapse:collapse;width:100%%;font-size:11px}td,th{border:1px solid #e4e4e7;padding:0 6px;text-align:left}th{background:#f0f0f2}
.opt{border:1.5px solid #e4e4e7;border-radius:10px;padding:6px 12px;margin-bottom:6px;display:flex;align-items:center;gap:10px}.opt div{flex:1;font-size:12px;color:#52525b;line-height:1.45}.opt b{display:block;font-size:13.5px;color:#18181b}.opt span{border:1px solid #e4e4e7;border-radius:9px;padding:3px 10px;font-size:12.5px;white-space:nowrap}.opt.best{border-color:#4f46e5;background:#f8f8ff}.opt.best span{background:#4f46e5;color:#fff;border-color:#4f46e5;font-weight:700}'''%(W,H)
CARD='''<div class="panel"><div class="crumb"><span>A社改修 › 前倒しの調整</span><span>✕ 閉じる</span></div>
<h1>A社の「2週間前倒し」にどう答えるか</h1><div class="rec"><b>おすすめは A：注文画面を先に納め、帳票は後から。</b><br>帳票を急ぐ理由があると分かれば、変わります。今日が回答期限です。</div>
<h4>日程（赤線が先方の希望日）</h4><div class="g"><span>いまの計画</span><div class="tl"><i style="left:0;width:55%;background:#a1a1aa"></i><i style="left:55%;width:40%;background:#4f46e5"></i><u></u></div><span>遅れを反映</span><div class="tl"><i style="left:0;width:66%;background:#a1a1aa"></i><i style="left:66%;width:34%;background:#dc2626"></i><u></u></div></div><div style="font-size:11px;color:#8b8b94;margin-left:91px">灰：注文画面　青・赤：帳票</div>
<h4>根拠</h4><div class="two"><div class="q"><b>先方のメール 12/24</b><br>「決算の準備があるため、<mark>全体を2週間早く</mark>いただけないでしょうか。<mark>26日中に</mark>ご回答を」<br><a style="color:#4f46e5">全文を開く</a></div><div class="q"><b>後回しになる帳票</b><table><tr><th>取引先</th><th>件数</th><th>金額</th></tr><tr><td>X商事</td><td>12</td><td>480,000</td></tr><tr><td>Y工業</td><td>7</td><td>215,000</td></tr></table><a style="color:#4f46e5">▶ 手作業の場合の動画 40秒</a></div></div>
<h4>選択肢（選ぶとフローがこう変わる）</h4>
<div class="opt best"><div><b>A. 分けて納品（おすすめ）</b>「第2回の納品」が増え、帳票が移る。帳票は2週間後</div><span>Aにする</span></div>
<div class="opt"><div><b>B. 納期を変えない</b>断りの返信が増える。先方の希望は満たせない</div><span>Bにする</span></div>
<div class="opt"><div><b>C. 全部を前倒し</b>休日作業が増え、B社保守が後ろにずれる</div><span>Cにする</span></div>
<h4>分かっていないこと</h4><div class="q">帳票がいつから必要か。メールには「決算の準備」とだけあります。<a style="color:#4f46e5">先方に聞く文面を作る</a></div>
<div class="q" style="margin-top:8px;color:#8b8b94">どれでもない・質問する…</div></div>'''
S={'1-closed':([],None,''),'2-open':(['g2','g4'],None,''),'3-nested':(['g2','g4','g3','g3i'],None,''),'4-selected':(['g2'],'b2',CARD)}
for k,(op,sel,card) in S.items(): open(k+'.html','w').write(render(op,sel,card))

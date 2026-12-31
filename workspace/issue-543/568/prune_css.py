import re,glob
src=''.join(open(f).read() for f in glob.glob('js/**/*.js',recursive=True)+['index.html']+glob.glob('../lib/**/*.ts',recursive=True))
css=open('style.css').read()
prefixes=set(re.findall(r'([a-z][a-zA-Z0-9]*-)\$\{',src))
def used(c): return re.search(r'(?<![\w-])%s(?![\w-])'%re.escape(c),src) or any(c.startswith(p) for p in prefixes)
def split(sel):
    out=[];d=0;cur=''
    for ch in sel:
        if ch in '([':d+=1
        if ch in ')]':d-=1
        if ch==',' and d==0: out.append(cur);cur=''
        else: cur+=ch
    out.append(cur);return out
def dead(s):
    t=re.sub(r':(not|where|is|has)\([^()]*\)','',s)
    return any(not used(c) for c in re.findall(r'\.([a-zA-Z][\w-]*)',t))
removed=[]
def proc(text):
    out='';i=0
    while i<len(text):
        m=re.compile(r'\s+|/\*.*?\*/',re.S).match(text,i)
        if m: out+=m.group();i=m.end();continue
        j=text.find('{',i)
        if j<0: out+=text[i:];break
        d=1;k=j+1
        while d:
            if text.startswith('/*',k): k=text.index('*/',k)+2;continue
            d+={'{':1,'}':-1}.get(text[k],0);k+=1
        sel=text[i:j];body=text[j+1:k-1]
        if sel.lstrip().startswith(('@media','@container','@supports')):
            inner=proc(body)
            if re.sub(r'/\*.*?\*/','',inner,flags=re.S).strip(): out+=sel+'{'+inner+'}'
            else: out+='\0'
        elif sel.lstrip().startswith('@'): out+=text[i:k]
        else:
            parts=split(sel.strip()); keep=[p for p in parts if not dead(p)]
            if not keep: removed.append(sel.strip()); out+='\0'
            elif len(keep)==len(parts): out+=text[i:k]
            else: removed.append(sel.strip()); out+=','.join(keep).strip()+' {'+body+'}'
        i=k
    return out
r=proc(css)
r=re.sub(r'\n[ \t]*(\0[ \t]*)+(?=\n)','',r).replace('\0','')
r=r.replace(':not(.dlg-link, .dlg-quote)','').replace('（TODO の詳細のリンクは、元から印を持つ）','')
open('style.css','w').write(r)
print(len(removed)); print('\n'.join(removed))

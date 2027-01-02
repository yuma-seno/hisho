import struct,sys
b=open(sys.argv[1],'rb').read()
pe=struct.unpack_from('<I',b,0x3c)[0]; ns=struct.unpack_from('<H',b,pe+6)[0]; os_=struct.unpack_from('<H',b,pe+20)[0]; opt=pe+24
secs=[struct.unpack_from('<IIII',b,opt+os_+i*40+8) for i in range(ns)]
def off(r):
    for vs,va,rs,rp in secs:
        if va<=r<va+max(vs,rs): return r-va+rp
def name(r): o=off(r); return b[o:b.index(b'\0',o)].decode()
dd=opt+112
for idx,label,size,namef in ((1,'import',20,12),(13,'delay',32,4)):
    r=struct.unpack_from('<I',b,dd+idx*8)[0]
    if not r: continue
    o=off(r)
    while struct.unpack_from('<I',b,o+namef)[0]:
        print(label,name(struct.unpack_from('<I',b,o+namef)[0])); o+=size

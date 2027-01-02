import struct,sys
b=open(sys.argv[1],'rb').read()
n=struct.unpack_from('<I',b,16)[0]; at=32
for i in range(n):
    c,s=struct.unpack_from('<II',b,at)
    if c in (0xc,0x8000001c,0xd,0x32,0x24):
        if c==0x32: v=struct.unpack_from('<I',b,at+12)[0]; print('minos',v>>16,(v>>8)&255)
        elif c==0x24: v=struct.unpack_from('<I',b,at+8)[0]; print('minos',v>>16,(v>>8)&255)
        else:
            o=struct.unpack_from('<I',b,at+8)[0]; print({0xc:'load',0xd:'id',0x8000001c:'rpath'}[c],b[at+o:at+s].split(b'\0')[0].decode())
    at+=s

import struct, zlib, sys
def decode(path):
    d = open(path,'rb').read()
    assert d[:8] == b'\x89PNG\r\n\x1a\n'
    i = 8; idat = b''; w=h=bd=ct=None
    while i < len(d):
        ln = struct.unpack('>I', d[i:i+4])[0]; typ = d[i+4:i+8]; data = d[i+8:i+8+ln]; i += 12 + ln
        if typ == b'IHDR': w,h,bd,ct = struct.unpack('>IIBB', data[:10])
        elif typ == b'IDAT': idat += data
        elif typ == b'IEND': break
    raw = zlib.decompress(idat)
    ch = {0:1,2:3,4:2,6:4}[ct]
    assert bd == 8, bd
    stride = w*ch
    px = []; prev = bytearray(stride)
    p = 0
    for y in range(h):
        f = raw[p]; p += 1; line = bytearray(raw[p:p+stride]); p += stride
        for x in range(stride):
            a = line[x-ch] if x >= ch else 0; b = prev[x]; c = prev[x-ch] if x >= ch else 0
            if f == 1: line[x] = (line[x] + a) & 255
            elif f == 2: line[x] = (line[x] + b) & 255
            elif f == 3: line[x] = (line[x] + (a+b)//2) & 255
            elif f == 4:
                pa, pb, pc = abs(b-c), abs(a-c), abs(a+b-2*c)
                pr = a if pa <= pb and pa <= pc else (b if pb <= pc else c)
                line[x] = (line[x] + pr) & 255
        px.append(bytes(line)); prev = line
    return w,h,ch,px
w,h,ch,px = decode(sys.argv[1])
print('size', w, h, 'ch', ch)
for (x,y) in [(0,0),(1,1),(3,3),(8,8),(100,50),(w-1,h-1),(w-1,0),(0,h-1)]:
    row = px[y]; print((x,y), tuple(row[x*ch:(x+1)*ch]))

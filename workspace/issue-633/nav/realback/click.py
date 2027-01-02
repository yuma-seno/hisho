import ctypes, sys, time
x = ctypes.CDLL("libX11.so.6"); t = ctypes.CDLL("libXtst.so.6")
x.XOpenDisplay.restype = ctypes.c_void_p
d = ctypes.c_void_p(x.XOpenDisplay(None))
t.XTestFakeMotionEvent(d, -1, int(sys.argv[1]), int(sys.argv[2]), 0); x.XFlush(d); time.sleep(0.2)
for down in (1, 0):
    t.XTestFakeButtonEvent(d, 1, down, 0); x.XFlush(d); time.sleep(0.08)
x.XSync(d, 0)

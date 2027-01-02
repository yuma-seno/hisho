import ctypes, sys, time
x = ctypes.CDLL("libX11.so.6"); t = ctypes.CDLL("libXtst.so.6")
x.XOpenDisplay.restype = ctypes.c_void_p
d = ctypes.c_void_p(x.XOpenDisplay(None))
x.XStringToKeysym.restype = ctypes.c_ulong
x.XKeysymToKeycode.argtypes = [ctypes.c_void_p, ctypes.c_ulong]
kc = lambda n: x.XKeysymToKeycode(d, x.XStringToKeysym(n.encode()))
t.XTestFakeMotionEvent(d, -1, 400, 400, 0); x.XFlush(d); time.sleep(0.3)
for k, down in (("Alt_L", 1), ("Left", 1), ("Left", 0), ("Alt_L", 0)):
    t.XTestFakeKeyEvent(d, kc(k), down, 0); x.XFlush(d); time.sleep(0.05)
x.XSync(d, 0)

import re,sys
p='lib/archive/adapters/websocket/source.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)
rep('''    let matched = 0, failed = 0;
    try {''','''    let matched = 0, failed = 0;
    let failure: unknown; // ここでは投げない。すり抜けで Edge を落とすと goto なども失敗するので、理由は下で選ぶ
    try {''')
rep('''        if (signal.aborted) return;
        throw new ReadError("network", `ページを開けない''','''        throw new ReadError("network", `ページを開けない''')
rep('''    } catch (e) {
      if (e instanceof ReadError) throw e;
      if (signal.aborted) return;
      throw new ReadError("network", oneLine(e));
    } finally {''','''    } catch (e) {
      failure = e;
    } finally {''')
rep('''    if (leak) throw new ReadError("network", leak);
''','''    if (leak) throw new ReadError("network", leak);
    if (failure) {
      if (signal.aborted) return;
      throw failure instanceof ReadError ? failure : new ReadError("network", oneLine(failure));
    }
''')
open(p,'w').write(s)
p='lib/archive/shared/browser/browser.ts'
s=open(p).read()
rep('''    await close();
    throw e;
  }''','''    await close();
    // すり抜けで Edge を落としたから失敗した場合は、そちらを理由にする
    const leak = opts.wsGuardTest?.keepOpenOnLeak ? null : leakDetail(state);
    throw leak ? new Error(leak) : e;
  }''')
open(p,'w').write(s)

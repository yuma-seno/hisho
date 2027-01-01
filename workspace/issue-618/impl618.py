import pathlib
def sub(p, a, b, n=1):
    f = pathlib.Path(p); s = f.read_text()
    assert s.count(a) == n, (p, a, s.count(a))
    f.write_text(s.replace(a, b))

t = "engine/test/node-answer-text.test.ts"
sub(t, '{ q: "末日" }', '{ q: "何日" }')
sub(t, 'toEqual(["末日"])', 'toEqual(["何日"])')
sub(t, '''    const { isNodeHref } = link as unknown as { isNodeHref: (href: string) => boolean };
''', '''    const { isNodeHref } = link as unknown as { isNodeHref?: (href: string) => boolean };
''')
sub(t, 'expect(isNodeHref(href), href).toBe(true)', 'expect(isNodeHref?.(href), href).toBe(true)')
sub(t, 'expect(isNodeHref(href), href).toBe(false)', 'expect(isNodeHref?.(href), href).toBe(false)')

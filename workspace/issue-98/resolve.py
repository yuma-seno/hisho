import sys, re
def resolve(path, picks):
    """picks: list of strings, one per conflict, in order. Each is the text to keep ('' = drop)."""
    s = open(path, encoding='utf-8').read()
    pat = re.compile(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n', re.S)
    blocks = list(pat.finditer(s))
    assert len(blocks) == len(picks), f"{path}: {len(blocks)} conflicts, {len(picks)} picks"
    out = []
    last = 0
    for m, pick in zip(blocks, picks):
        out.append(s[last:m.start()])
        out.append(pick)
        last = m.end()
    out.append(s[last:])
    open(path, 'w', encoding='utf-8').write(''.join(out))

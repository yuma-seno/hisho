import pathlib,re
def sub(p,a,b,n=1):
    f=pathlib.Path(p); s=f.read_text()
    assert s.count(a)==n,(p,a,s.count(a))
    f.write_text(s.replace(a,b))
p='test/md-link.test.ts'
s=pathlib.Path(p).read_text()
i=s.index('describe("説明の HTML（card.html）"'); j=s.index('  test("img の src は、Markdown の画像と同じ関数で',i)
s=s[:i]+'describe("Markdown の画像とリンクの書き換え", () => {\n'+s[j:]
s=s.replace('const cardDescSrc = src("js/views/card-desc.js"); // 説明（card.html）の描き方。前の mdHtml の役目\n','').replace('説明の HTML は mdHtml を通る','説明の HTML の行き先は card-view.js')
pathlib.Path(p).write_text(s)
p='test/md-copy.test.ts'
s=pathlib.Path(p).read_text()
s=re.sub(r'const cardDescBody = src\([^\n]*\n','',s)
pathlib.Path(p).write_text(s)

p='test/card-media.test.ts'
s=pathlib.Path(p).read_text()
i=s.index('// 説明（html）の危ないものは、保存の前に'); j=s.index('const plain = (html: string)')
s=s[:i]+'// 説明（html）の危ないものは、保存の前に readMedia が理由を付けて断る（黙って落とさない）\n'+s[j:]
pathlib.Path(p).write_text(s)
sub(p,'''    ["ない案を指す data-option", '<div data-option="z">a</div>', "options にありません"],''','''    ["ない案を指す data-option", '<div data-option="z">a</div>', "options にありません"],
    ["area の javascript:", '<map name="m"><area href="javascript:alert(1)"></map>', "javascript:alert(1)"],
    ["日程の終わりが始まりより前", '<div class="desc-gantt" data-from="2026-12-10" data-to="2026-12-01"></div>', "data-to は data-from より後"],
    ["日程の終わりが始まりと同じ日", '<div class="desc-gantt" data-from="2026-12-10" data-to="2026-12-10"></div>', "data-to は data-from より後"],''')
sub(p,'''    expect((await plain(html)).card.html).toBe(html);''','''    const r = await plain(html);
    expect(r.card.html).toBe(html);
    expect(r.copies).toEqual([]);''')

import sys
root = "/home/runner/work/hisho/hisho/"
p = root + "engine/lib/app/session.ts"
s = open(p, encoding="utf-8").read()
old = "人・場・ユーザーの直しは 1 行にして、send でメモ係か秘書に送る。ユーザーに伝えたいこと・聞きたいこと（通常のレスポンスはユーザーにも他のエージェントにも届かない。send は MCP ツールで、`hisho send` CLI は使わない）');"
new = "ユーザーに伝えたいこと・聞きたいこと（通常のレスポンスはユーザーにも他のエージェントにも届かない。send は MCP ツールで、`hisho send` CLI は使わない）は、send で \"secretary\" に送る。人・場・ユーザーの直しは 1 行にして、send でメモ係か秘書に送る。');"
if s.count(old) != 1: sys.exit(f"matches={s.count(old)}")
s = s.replace(old, new)
open(p, "w", encoding="utf-8").write(s)
t = root + "engine/test/session.test.ts"
ts = open(t, encoding="utf-8").read()
anchor = 'expect(ap).toContain("shared/memory/ はメモ係だけが書く");'
if ts.count(anchor) != 1: sys.exit("anchor")
ts = ts.replace(anchor, anchor + '\n    expect(ap).toContain(\'は、send で "secretary" に送る。\');')
open(t, "w", encoding="utf-8").write(ts)
print("ok")

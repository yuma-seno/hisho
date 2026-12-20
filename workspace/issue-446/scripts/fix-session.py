import sys
root = "/home/runner/work/hisho/hisho/"
edits = {
 "engine/lib/app/session.ts": [
  ("（定義は agent.md。作業ファイル・覚え書きは ${home}/work/ に置く）",
   "（定義は agent.md。今の仕事の続きは ${home}/work/、仕事で覚えたことは ${home}/memory/ に置く）"),
  ("ユーザーの判断の軸をメモリに蒸留するのは、あなただけ。\");",
   "ユーザーの直しは 1 行にしてメモ係に送る（メモ係が shared/memory/ を書く）。\");"),
  ("'- あなたは秘書ではない。メモリには書かない。ユーザーに伝えたいこと",
   "'- あなたは秘書ではない。自分の memory/ には書いてよい。shared/memory/ はメモ係だけが書く。人・場・ユーザーの直しは 1 行にして、send でメモ係か秘書に送る。ユーザーに伝えたいこと"),
  ("、ユーザーの訂正や判断の軸に気づいたら、send で \"secretary\" に送る。');",
   "');"),
 ],
 "engine/test/session.test.ts": [
  ("expect(ap).toContain(\"あなたは秘書ではない。メモリには書かない。\");",
   "expect(ap).toContain(\"shared/memory/ はメモ係だけが書く\");"),
 ],
}
for f, pairs in edits.items():
    p = root + f
    s = open(p, encoding="utf-8").read()
    for old, new in pairs:
        n = s.count(old)
        if n != 1:
            sys.exit(f"{n} matches in {f}: {old[:50]}")
        s = s.replace(old, new)
    open(p, "w", encoding="utf-8").write(s)
    print("ok", f)

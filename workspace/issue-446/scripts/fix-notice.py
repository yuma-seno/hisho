import sys
root = "/home/runner/work/hisho/hisho/"
new = "Send the user's own judgement axes, preferences, and what you learn about people and places to the memory keeper (`memory-keeper`), one line each; it writes `shared/memory/`."
files = {
  "engine/lib/core/chat-notice.ts": [("Save the user's own judgement axes and preferences to memory, and what you learn about people and places to `work/knowledge/`.", new)],
  "engine/test/tools.test.ts": [("Save the user's own judgement axes and preferences to memory, and what you learn about people and places to `work/knowledge/`.", new)],
  "dev/mutate/cases/rel015.ts": [("Save the user\\'s own judgement axes and preferences to memory, and what you learn about people and places to `work/knowledge/`.", new.replace("'", "\\'"))],
  "docs/dev/design.md": [("Save the user's own judgement axes and preferences to memory, and what you learn about people and places to `work/knowledge/`。", new + "。"), ("メモリ・知識に残すこと", "メモ係に送ること")],
}
for f, pairs in files.items():
    p = root + f
    s = open(p, encoding="utf-8").read()
    for old, rep in pairs:
        n = s.count(old)
        if n == 0:
            sys.exit(f"no match in {f}: {old[:40]}")
        s = s.replace(old, rep)
        print(f, n)
    open(p, "w", encoding="utf-8").write(s)

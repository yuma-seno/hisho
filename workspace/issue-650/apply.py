def sub(path, old, new):
    s = open(path, encoding="utf-8").read()
    assert s.count(old) == 1, (path, old)
    open(path, "w", encoding="utf-8").write(s.replace(old, new))

r = ".github/atomaton/agent-definitions/reviewer.md"
sub(r, """insertions and deletions, and `truncated` with the count of characters not in the
file — not the diff. Read the part you want from that path with `read` and a line
range, and `grep -n '^diff --git' <path>` to see where each file's section starts.
""", """insertions and deletions, and `truncated` with `dropped` (characters cut at the file
size limit) plus, when the per-file fallback lacked patches or had unparseable entries,
`omitted_patches` and `unreadable_entries` — not the diff. Read the part you want from
that path with `read` and a line range, and `grep -n '^diff --git' <path>` to see where
each file's section starts.
""")
sub(r, """One case leaves part of a diff unread: `get_pr_diff` answers `truncated`, because the
saved file has a size limit of its own. Then name the files you could not read, the one
the cut falls in included. Where their names are past the cut too, name the last file
you reached and how many of `files_changed` are missing. Do not conclude that the pull
request has no merge-blocking defects, do not call `merge_pr`, and end by calling the
person this work belongs to. That holds when you found defects as well: list them in
the same comment and write no directive line.
""", """One case leaves part of a diff unread: `get_pr_diff` answers `truncated`, either because
the saved file hit its size limit (`dropped > 0`) or because the `pulls/<n>/files`
fallback omitted patches (`omitted_patches > 0`) or had entries that could not be parsed
(`unreadable_entries > 0`). Then name the files you could not read, the one the cut falls
in included. Where names are past the cut, name the last file you reached and how many of
`files_changed` are missing. Where patches were omitted, locate the `[diff not shown:`
placeholders right after each `diff --git` header in the saved file (a diff itself can
contain that literal string inside a hunk), list the affected files, and report
`unreadable_entries` when present because those entries' names are unknown. Do not
conclude that the pull request has no merge-blocking defects, do not call `merge_pr`, and
end by calling the person this work belongs to. That holds when you found defects as well:
list them in the same comment and write no directive line.
""")
sub(r, "| `get_pr_diff` answered `truncated` | no `merge_pr` and no directive line: report the defects found and the files not read, and end",
 "| `get_pr_diff` answered `truncated` (size limit, omitted patches, or unreadable entries) | no `merge_pr` and no directive line: report the defects found, the files not read, and any `omitted_patches` / `unreadable_entries` counts, and end")

v = ".github/atomaton/skills/design/explainer-video/SKILL.md"
s = open(v, encoding="utf-8").read()
a = s.index("2. **The beat sheet.**"); b = s.index("4. **Every fact.**")
s = s[:a] + """2. **The beat sheet.** Open by stating what this video is for — what the viewer
   will understand or decide — in the first few seconds, then move into the Hook.
   Scale the seconds to the length you were asked for.

   | Beat | 30s | 60s | What it does |
   | --- | --- | --- | --- |
   | Goal | 0–3 | 0–5 | what this video is for — what to decide or what becomes clear |
   | Hook | 3–7 | 5–12 | a counter-intuitive fact or question — buys attention |
   | Tension | 7–12 | 12–20 | why the obvious answer fails |
   | Mechanism | 12–21 | 20–39 | how it actually works: the "why", not the "what" |
   | Boundary | 21–25 | 39–48 | where the rule breaks — stops over-generalising |
   | Payoff | 25–30 | 48–60 | what to do with it: a rule of thumb, not a slogan |

   When the video asks the viewer to make a decision, spend the body explaining
   every option and how they differ — not only the recommended one — so the viewer
   can choose from watching alone without reading accompanying prose.

3. **One claim per screen, simple motion.** Write the sentence first, then design
   a picture that *proves* it. A segment needing two sentences or two ideas on
   screen is two segments. Keep motion strictly explanatory — reveal items in the
   order they are discussed and move a highlight or pointer to what changes — and
   leave out decorative animation. Nothing checks this; it is the difference
   between a lesson and a slideshow.
4. **Show the real artifact, then point at it.** Do not settle for abstract boxes
   and generic labels. Reproduce the actual comment body, UI screen, command
   output, or configuration lines in canvas layout, then draw a red box,
   highlight, or arrow on the exact part that reacts or changes so the viewer sees
   what you mean immediately.
""" + "5. **Every fact.**" + s[b+len("4. **Every fact.**"):]
open(v, "w", encoding="utf-8").write(s)
sub(v, "5. **The narration**", "6. **The narration**")
sub(v, """6. **The picture** — copy `template.html`, edit only the CONTENT section first.
7. `check.mjs` until every line is ✓.
8. **Look** at the previews.
9. `make-video.mjs`, then publish.
""", """7. **The picture** — copy `template.html`, edit only the CONTENT section first.
8. `check.mjs` until every line is ✓.
9. **Look** at the previews.
10. `make-video.mjs`, then publish.
""")
sub(v, """## Narration: voice, and how much fits

""", """## Narration: voice, and how much fits

Spoken narration is the default; use `--no-audio` only as a temporary motion
check. Include the three anchors in the spoken script, not only on screen: the
opening goal (what this video is for), what the red box or highlight is pointing
to on the real artifact, and — when asking for a decision — how each option
differs.

""")

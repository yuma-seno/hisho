def sub(path, old, new):
    s = open(path).read()
    assert s.count(old) == 1, (path, old)
    open(path, 'w').write(s.replace(old, new))
d = '.github/atomaton/agent-definitions/'
a = d + 'atomaton.md'
sub(a, 'reviewer=...)` to open', 'reviewer=..., on_red=...)` to open')
sub(a, 'which is dispatched once CI passes, or `""`', 'which is dispatched once CI passes (with `on_red` naming who is dispatched when it does not), or `""`')
e = d + 'engineer.md'
s = open(e).read()
i = s.index('## After pushing to an open pull request'); j = s.index('## Leaf Guard')
new = '''## After pushing to an open pull request, call `hand_off_after_ci`

**End a pull request run that pushed with
`hand_off_after_ci(on_green="reviewer", on_red="engineer", report=...)`** (`on_green`
being whichever agent the review names).
A push to an existing pull request schedules
nobody: `create_pr` names the next agents only when the pull request opens, and
taking it out of draft starts no agent either. The call starts `on_green` once CI
passes on your head and `on_red` once it fails, and your closing report goes in
`report`. While the pull request still holds the tests
alone, its red is intended: pass `on_red="reviewer"`.

A closing `/reviewer` line does not wait for CI: it starts the reviewer at once.
Use it only when there is nothing for CI to judge, such as an answer to a review
that pushed nothing.

**Ending with "the reviewer gets it once the checks pass" and neither call is
wrong.** That sentence calls nobody: no agent starts, and the pull request waits
for a person.

'''
open(e, 'w').write(s[:i] + new + s[j:])
sub(e, '''  with `commit_and_push`, and end with `/reviewer` on a line of its own. The
  reviewer is started once CI is green; on red the work comes back to you.
''', '''  with `commit_and_push`, and call `hand_off_after_ci` with
  `on_green="reviewer"` and `on_red="engineer"`. On the first pull request, the
  tests-only one, pass `on_red="reviewer"` to `create_pr`, so that its red
  reaches the reviewer.
''')
sub(e, '''6. Call `create_pr(title=..., body=..., reviewer="reviewer")`, with the
   behaviour and the verification in the body. `reviewer` is required, and it is
   one value: an existing agent's name — that agent is dispatched once CI passes —
   or `""` to hand the pull request to a person, told so on it and given the turn
   once CI is green. Then read `validation_dispatched` in the result — when it is
''', '''6. Call `create_pr(title=..., body=..., reviewer="reviewer", on_red="engineer")`,
   with the behaviour and the verification in the body. `reviewer` is required,
   and it is one value: an existing agent's name — that agent is dispatched once
   CI passes — or `""` to hand the pull request to a person, told so on it and
   given the turn once CI is green. With a name, `on_red` is required too: the
   agent dispatched when CI does not pass. Then read `validation_dispatched` in the result — when it is
''')
sub(e, '`commit_and_push`, then `/reviewer` as the last line |', '`commit_and_push`, then `hand_off_after_ci` |')
r = d + 'reviewer.md'
sub(r, 'End with `/reviewer` as a line of its own: a verdict routes only the call a comment asks for, so that line is what brings you back once the check lands |',
 'Call `hand_off_after_ci` with `on_green="reviewer"`, `on_red` naming the agent the body\'s `Opened by` line names (`reviewer` when it names none) and your comment in `report`: that brings a run back once CI has judged the head. A `/reviewer` line would start one at once |')
sub(r, '| `checks-pending` | a required check has not finished | the same: report which one and end, with `/reviewer` on a line of its own to be called back on the verdict |',
 '| `checks-pending` | a required check has not finished | with no defect and no other blocker, call `merge_pr` with `report`: it queues the pull request and merges once CI passes, or hands it back. Beside another blocker, that blocker\'s row decides |')

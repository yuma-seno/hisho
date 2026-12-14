# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-14.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 693 | 0.9% | 97 | 2,481 | 11 | 9.0 |
| Last 30 days | 810 | 1.1% | 103 | 4,313 | 12 | 9.3 |
| Last year | 810 | 1.1% | 103 | 4,313 | 12 | 9.3 |
| All time | 810 | 1.1% | 103 | 4,313 | 12 | 9.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 801 |
| `failed` | 8 |
| `stopped` | 1 |

## Last 7 days

279 sessions.

**Ran to an end without a report:** 92 of 277 sessions whose last run the core recorded as `completed` — 33.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**548,817,935 tokens** over 311 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 973,256 | 3,316,329 | 15,220,824 | 27,016,300 | 548,817,935 |
| messages per session | 105 | 220 | 355 | 496 | 33,355 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 96 | 34.4% |
| `engineer` | 91 | 32.6% |
| `atomaton` | 86 | 30.8% |
| `architect` | 4 | 1.4% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,793 | 204 | 107 | 3% |
| `read` | 3,297 | 24 | 0 | 0.7% |
| `grep` | 1,867 | 14 | 0 | 0.7% |
| `edit` | 1,386 | 26 | 0 | 1.9% |
| `fetch` | 306 | 25 | 0 | 8.2% |
| `get_issue_comments` | 291 | 1 | 0 | 0.3% |
| `get_check_runs` | 261 | 4 | 0 | 1.5% |
| `get_pr` | 225 | 0 | 0 | 0% |
| `check_merge_readiness` | 215 | 0 | 0 | 0% |
| `commit_and_push` | 205 | 16 | 0 | 7.8% |
| `get_issue` | 205 | 0 | 0 | 0% |
| `write` | 184 | 7 | 0 | 3.8% |
| `load_skill` | 159 | 0 | 0 | 0% |
| `create_pr` | 137 | 6 | 0 | 4.4% |
| `get_pr_diff` | 135 | 0 | 0 | 0% |
| `list` | 135 | 0 | 0 | 0% |
| `get_branch` | 132 | 0 | 0 | 0% |
| `merge_pr` | 106 | 0 | 0 | 0% |
| `get_pr_reviews` | 101 | 0 | 0 | 0% |
| `request_close_issue` | 99 | 3 | 0 | 3% |
| `glob` | 94 | 0 | 0 | 0% |
| `search_code` | 71 | 0 | 0 | 0% |
| `list_pr_review_comments` | 60 | 0 | 0 | 0% |
| `create_sub_issue` | 57 | 4 | 0 | 7% |
| `update_pr` | 54 | 1 | 0 | 1.9% |
| `search_issues` | 32 | 0 | 0 | 0% |
| `launch_sub_agent` | 30 | 0 | 0 | 0% |
| `list_prs` | 24 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 11 | 4 | 0 | 36.4% |
| `search_remote_code` | 9 | 4 | 0 | 44.4% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,863 | 71.6% |
| `edit` | 818 | 12% |
| `search` | 627 | 9.2% |
| `open` | 324 | 4.8% |
| `verify` | 161 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 139 | 87.4% |
| `web-search` | 13 | 8.2% |
| `invariant-shape` | 4 | 2.5% |
| `agent-prompt-surface` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last 30 days

337 sessions.

**Ran to an end without a report:** 102 of 335 sessions whose last run the core recorded as `completed` — 30.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**640,441,752 tokens** over 377 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 948,053 | 3,316,329 | 15,220,824 | 27,016,300 | 640,441,752 |
| messages per session | 100 | 218 | 350 | 496 | 39,565 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 121 | 35.9% |
| `atomaton` | 108 | 32% |
| `engineer` | 102 | 30.3% |
| `architect` | 4 | 1.2% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,962 | 251 | 140 | 3.2% |
| `read` | 3,973 | 33 | 1 | 0.8% |
| `grep` | 2,304 | 19 | 1 | 0.8% |
| `edit` | 1,586 | 30 | 0 | 1.9% |
| `fetch` | 382 | 33 | 0 | 8.6% |
| `get_issue_comments` | 338 | 1 | 0 | 0.3% |
| `get_check_runs` | 307 | 7 | 0 | 2.3% |
| `get_pr` | 287 | 2 | 0 | 0.7% |
| `list` | 255 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 252 | 0 | 0 | 0% |
| `commit_and_push` | 249 | 21 | 0 | 8.4% |
| `write` | 235 | 12 | 0 | 5.1% |
| `get_issue` | 233 | 0 | 0 | 0% |
| `load_skill` | 206 | 0 | 0 | 0% |
| `create_pr` | 161 | 7 | 0 | 4.3% |
| `get_pr_diff` | 157 | 1 | 0 | 0.6% |
| `get_branch` | 155 | 0 | 0 | 0% |
| `glob` | 145 | 0 | 0 | 0% |
| `get_pr_reviews` | 129 | 0 | 0 | 0% |
| `merge_pr` | 119 | 1 | 0 | 0.8% |
| `request_close_issue` | 117 | 4 | 0 | 3.4% |
| `search_code` | 79 | 0 | 0 | 0% |
| `list_pr_review_comments` | 74 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `create_sub_issue` | 61 | 5 | 0 | 8.2% |
| `search_issues` | 37 | 0 | 0 | 0% |
| `launch_sub_agent` | 33 | 0 | 0 | 0% |
| `list_prs` | 32 | 0 | 0 | 0% |
| `merge_base_into_branch` | 26 | 2 | 0 | 7.7% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 14 | 4 | 0 | 28.6% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,750 | 72.2% |
| `edit` | 972 | 12.2% |
| `search` | 694 | 8.7% |
| `open` | 358 | 4.5% |
| `verify` | 188 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 180 | 87.4% |
| `web-search` | 15 | 7.3% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.5% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

337 sessions.

**Ran to an end without a report:** 102 of 335 sessions whose last run the core recorded as `completed` — 30.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**640,441,752 tokens** over 377 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 948,053 | 3,316,329 | 15,220,824 | 27,016,300 | 640,441,752 |
| messages per session | 100 | 218 | 350 | 496 | 39,565 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 121 | 35.9% |
| `atomaton` | 108 | 32% |
| `engineer` | 102 | 30.3% |
| `architect` | 4 | 1.2% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,962 | 251 | 140 | 3.2% |
| `read` | 3,973 | 33 | 1 | 0.8% |
| `grep` | 2,304 | 19 | 1 | 0.8% |
| `edit` | 1,586 | 30 | 0 | 1.9% |
| `fetch` | 382 | 33 | 0 | 8.6% |
| `get_issue_comments` | 338 | 1 | 0 | 0.3% |
| `get_check_runs` | 307 | 7 | 0 | 2.3% |
| `get_pr` | 287 | 2 | 0 | 0.7% |
| `list` | 255 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 252 | 0 | 0 | 0% |
| `commit_and_push` | 249 | 21 | 0 | 8.4% |
| `write` | 235 | 12 | 0 | 5.1% |
| `get_issue` | 233 | 0 | 0 | 0% |
| `load_skill` | 206 | 0 | 0 | 0% |
| `create_pr` | 161 | 7 | 0 | 4.3% |
| `get_pr_diff` | 157 | 1 | 0 | 0.6% |
| `get_branch` | 155 | 0 | 0 | 0% |
| `glob` | 145 | 0 | 0 | 0% |
| `get_pr_reviews` | 129 | 0 | 0 | 0% |
| `merge_pr` | 119 | 1 | 0 | 0.8% |
| `request_close_issue` | 117 | 4 | 0 | 3.4% |
| `search_code` | 79 | 0 | 0 | 0% |
| `list_pr_review_comments` | 74 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `create_sub_issue` | 61 | 5 | 0 | 8.2% |
| `search_issues` | 37 | 0 | 0 | 0% |
| `launch_sub_agent` | 33 | 0 | 0 | 0% |
| `list_prs` | 32 | 0 | 0 | 0% |
| `merge_base_into_branch` | 26 | 2 | 0 | 7.7% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 14 | 4 | 0 | 28.6% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,750 | 72.2% |
| `edit` | 972 | 12.2% |
| `search` | 694 | 8.7% |
| `open` | 358 | 4.5% |
| `verify` | 188 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 180 | 87.4% |
| `web-search` | 15 | 7.3% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.5% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

354 sessions.

**Ran to an end without a report:** 102 of 335 sessions whose last run the core recorded as `completed` — 30.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 17 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**640,441,752 tokens** over 377 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 948,053 | 3,316,329 | 15,220,824 | 27,016,300 | 640,441,752 |
| messages per session | 95 | 218 | 350 | 496 | 39,674 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 122 | 34.5% |
| `engineer` | 115 | 32.5% |
| `atomaton` | 108 | 30.5% |
| `architect` | 4 | 1.1% |
| `designer` | 3 | 0.8% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,962 | 251 | 140 | 3.2% |
| `read` | 3,973 | 33 | 1 | 0.8% |
| `grep` | 2,304 | 19 | 1 | 0.8% |
| `edit` | 1,586 | 30 | 0 | 1.9% |
| `fetch` | 382 | 33 | 0 | 8.6% |
| `get_issue_comments` | 338 | 1 | 0 | 0.3% |
| `get_check_runs` | 307 | 7 | 0 | 2.3% |
| `get_pr` | 287 | 2 | 0 | 0.7% |
| `list` | 255 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 252 | 0 | 0 | 0% |
| `commit_and_push` | 249 | 21 | 0 | 8.4% |
| `write` | 235 | 12 | 0 | 5.1% |
| `get_issue` | 233 | 0 | 0 | 0% |
| `load_skill` | 206 | 0 | 0 | 0% |
| `create_pr` | 161 | 7 | 0 | 4.3% |
| `get_pr_diff` | 157 | 1 | 0 | 0.6% |
| `get_branch` | 155 | 0 | 0 | 0% |
| `glob` | 145 | 0 | 0 | 0% |
| `get_pr_reviews` | 129 | 0 | 0 | 0% |
| `merge_pr` | 119 | 1 | 0 | 0.8% |
| `request_close_issue` | 117 | 4 | 0 | 3.4% |
| `search_code` | 79 | 0 | 0 | 0% |
| `list_pr_review_comments` | 74 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `create_sub_issue` | 61 | 5 | 0 | 8.2% |
| `search_issues` | 37 | 0 | 0 | 0% |
| `launch_sub_agent` | 33 | 0 | 0 | 0% |
| `list_prs` | 32 | 0 | 0 | 0% |
| `merge_base_into_branch` | 26 | 2 | 0 | 7.7% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 14 | 4 | 0 | 28.6% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,750 | 72.2% |
| `edit` | 972 | 12.2% |
| `search` | 694 | 8.7% |
| `open` | 358 | 4.5% |
| `verify` | 188 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 180 | 87.4% |
| `web-search` | 15 | 7.3% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.5% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Degraded answers

A tool can answer and report that it answered badly — a search that came back unranked, a log that went nowhere. The call succeeded, so it is neither a failure nor a refusal, and it is easy for one of these to run for months with nobody reading it. **Read `last seen` before `reports`**: an old count is a fixed fault. That date is when the session file was last written, which is the run that touched it last and not necessarily the run that reported the problem — so it errs recent.

Nothing reported a problem alongside an answer.

## Never used

Over all time, because something used once a year is still used. Each of these sits in the prompt of every run and returns nothing.

Every declared server has been called at least once.

Skills never loaded:

- `customer-doc`
- `gh-actions-surface`
- `on-demand-audit`
- `post-send-review`
- `reference-repos`
- `vector-design`

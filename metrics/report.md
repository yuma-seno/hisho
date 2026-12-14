# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-14.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 706 | 1.3% | 97 | 2,481 | 11 | 9.0 |
| Last 30 days | 823 | 1.5% | 103 | 4,313 | 11 | 9.2 |
| Last year | 823 | 1.5% | 103 | 4,313 | 11 | 9.2 |
| All time | 823 | 1.5% | 103 | 4,313 | 11 | 9.2 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 811 |
| `failed` | 10 |
| `context_limit` | 1 |
| `stopped` | 1 |

## Last 7 days

285 sessions.

**Ran to an end without a report:** 91 of 281 sessions whose last run the core recorded as `completed` — 32.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**553,303,999 tokens** over 317 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 948,053 | 3,316,329 | 15,220,824 | 27,016,300 | 553,303,999 |
| messages per session | 103 | 220 | 355 | 496 | 33,862 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 99 | 34.7% |
| `engineer` | 93 | 32.6% |
| `atomaton` | 87 | 30.5% |
| `architect` | 4 | 1.4% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,870 | 206 | 110 | 3% |
| `read` | 3,353 | 24 | 0 | 0.7% |
| `grep` | 1,903 | 14 | 0 | 0.7% |
| `edit` | 1,401 | 26 | 0 | 1.9% |
| `fetch` | 322 | 27 | 0 | 8.4% |
| `get_issue_comments` | 306 | 1 | 0 | 0.3% |
| `get_check_runs` | 266 | 4 | 0 | 1.5% |
| `get_pr` | 233 | 0 | 0 | 0% |
| `check_merge_readiness` | 220 | 0 | 0 | 0% |
| `get_issue` | 213 | 0 | 0 | 0% |
| `commit_and_push` | 208 | 16 | 0 | 7.7% |
| `write` | 184 | 7 | 0 | 3.8% |
| `load_skill` | 164 | 0 | 0 | 0% |
| `create_pr` | 139 | 7 | 0 | 5% |
| `get_pr_diff` | 137 | 0 | 0 | 0% |
| `list` | 136 | 0 | 0 | 0% |
| `get_branch` | 135 | 0 | 0 | 0% |
| `merge_pr` | 108 | 0 | 0 | 0% |
| `get_pr_reviews` | 105 | 0 | 0 | 0% |
| `request_close_issue` | 101 | 3 | 0 | 3% |
| `glob` | 95 | 0 | 0 | 0% |
| `search_code` | 72 | 0 | 0 | 0% |
| `list_pr_review_comments` | 62 | 0 | 0 | 0% |
| `create_sub_issue` | 57 | 4 | 0 | 7% |
| `update_pr` | 56 | 1 | 0 | 1.8% |
| `search_issues` | 34 | 0 | 0 | 0% |
| `launch_sub_agent` | 30 | 0 | 0 | 0% |
| `list_prs` | 25 | 0 | 0 | 0% |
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
| `other` | 4,927 | 71.7% |
| `edit` | 819 | 11.9% |
| `search` | 635 | 9.2% |
| `open` | 328 | 4.8% |
| `verify` | 161 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 143 | 87.2% |
| `web-search` | 14 | 8.5% |
| `invariant-shape` | 4 | 2.4% |
| `agent-prompt-surface` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last 30 days

343 sessions.

**Ran to an end without a report:** 101 of 339 sessions whose last run the core recorded as `completed` — 29.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**644,927,816 tokens** over 383 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 945,700 | 3,300,011 | 15,220,824 | 27,016,300 | 644,927,816 |
| messages per session | 99 | 218 | 350 | 496 | 40,072 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 124 | 36.2% |
| `atomaton` | 109 | 31.8% |
| `engineer` | 104 | 30.3% |
| `architect` | 4 | 1.2% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,039 | 253 | 143 | 3.1% |
| `read` | 4,029 | 33 | 1 | 0.8% |
| `grep` | 2,340 | 19 | 1 | 0.8% |
| `edit` | 1,601 | 30 | 0 | 1.9% |
| `fetch` | 398 | 35 | 0 | 8.8% |
| `get_issue_comments` | 353 | 1 | 0 | 0.3% |
| `get_check_runs` | 312 | 7 | 0 | 2.2% |
| `get_pr` | 295 | 2 | 0 | 0.7% |
| `check_merge_readiness` | 257 | 0 | 0 | 0% |
| `list` | 256 | 1 | 0 | 0.4% |
| `commit_and_push` | 252 | 21 | 0 | 8.3% |
| `get_issue` | 241 | 0 | 0 | 0% |
| `write` | 235 | 12 | 0 | 5.1% |
| `load_skill` | 211 | 0 | 0 | 0% |
| `create_pr` | 163 | 8 | 0 | 4.9% |
| `get_pr_diff` | 159 | 1 | 0 | 0.6% |
| `get_branch` | 158 | 0 | 0 | 0% |
| `glob` | 146 | 0 | 0 | 0% |
| `get_pr_reviews` | 133 | 0 | 0 | 0% |
| `merge_pr` | 121 | 1 | 0 | 0.8% |
| `request_close_issue` | 119 | 4 | 0 | 3.4% |
| `search_code` | 80 | 0 | 0 | 0% |
| `list_pr_review_comments` | 76 | 0 | 0 | 0% |
| `update_pr` | 76 | 5 | 0 | 6.6% |
| `create_sub_issue` | 61 | 5 | 0 | 8.2% |
| `search_issues` | 39 | 0 | 0 | 0% |
| `launch_sub_agent` | 33 | 0 | 0 | 0% |
| `list_prs` | 33 | 0 | 0 | 0% |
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
| `other` | 5,814 | 72.3% |
| `edit` | 973 | 12.1% |
| `search` | 702 | 8.7% |
| `open` | 362 | 4.5% |
| `verify` | 188 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 184 | 87.2% |
| `web-search` | 16 | 7.6% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

343 sessions.

**Ran to an end without a report:** 101 of 339 sessions whose last run the core recorded as `completed` — 29.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**644,927,816 tokens** over 383 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 945,700 | 3,300,011 | 15,220,824 | 27,016,300 | 644,927,816 |
| messages per session | 99 | 218 | 350 | 496 | 40,072 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 124 | 36.2% |
| `atomaton` | 109 | 31.8% |
| `engineer` | 104 | 30.3% |
| `architect` | 4 | 1.2% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,039 | 253 | 143 | 3.1% |
| `read` | 4,029 | 33 | 1 | 0.8% |
| `grep` | 2,340 | 19 | 1 | 0.8% |
| `edit` | 1,601 | 30 | 0 | 1.9% |
| `fetch` | 398 | 35 | 0 | 8.8% |
| `get_issue_comments` | 353 | 1 | 0 | 0.3% |
| `get_check_runs` | 312 | 7 | 0 | 2.2% |
| `get_pr` | 295 | 2 | 0 | 0.7% |
| `check_merge_readiness` | 257 | 0 | 0 | 0% |
| `list` | 256 | 1 | 0 | 0.4% |
| `commit_and_push` | 252 | 21 | 0 | 8.3% |
| `get_issue` | 241 | 0 | 0 | 0% |
| `write` | 235 | 12 | 0 | 5.1% |
| `load_skill` | 211 | 0 | 0 | 0% |
| `create_pr` | 163 | 8 | 0 | 4.9% |
| `get_pr_diff` | 159 | 1 | 0 | 0.6% |
| `get_branch` | 158 | 0 | 0 | 0% |
| `glob` | 146 | 0 | 0 | 0% |
| `get_pr_reviews` | 133 | 0 | 0 | 0% |
| `merge_pr` | 121 | 1 | 0 | 0.8% |
| `request_close_issue` | 119 | 4 | 0 | 3.4% |
| `search_code` | 80 | 0 | 0 | 0% |
| `list_pr_review_comments` | 76 | 0 | 0 | 0% |
| `update_pr` | 76 | 5 | 0 | 6.6% |
| `create_sub_issue` | 61 | 5 | 0 | 8.2% |
| `search_issues` | 39 | 0 | 0 | 0% |
| `launch_sub_agent` | 33 | 0 | 0 | 0% |
| `list_prs` | 33 | 0 | 0 | 0% |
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
| `other` | 5,814 | 72.3% |
| `edit` | 973 | 12.1% |
| `search` | 702 | 8.7% |
| `open` | 362 | 4.5% |
| `verify` | 188 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 184 | 87.2% |
| `web-search` | 16 | 7.6% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

360 sessions.

**Ran to an end without a report:** 101 of 339 sessions whose last run the core recorded as `completed` — 29.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 17 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**644,927,816 tokens** over 383 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 945,700 | 3,300,011 | 15,220,824 | 27,016,300 | 644,927,816 |
| messages per session | 94 | 218 | 350 | 496 | 40,181 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 125 | 34.7% |
| `engineer` | 117 | 32.5% |
| `atomaton` | 109 | 30.3% |
| `architect` | 4 | 1.1% |
| `designer` | 3 | 0.8% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,039 | 253 | 143 | 3.1% |
| `read` | 4,029 | 33 | 1 | 0.8% |
| `grep` | 2,340 | 19 | 1 | 0.8% |
| `edit` | 1,601 | 30 | 0 | 1.9% |
| `fetch` | 398 | 35 | 0 | 8.8% |
| `get_issue_comments` | 353 | 1 | 0 | 0.3% |
| `get_check_runs` | 312 | 7 | 0 | 2.2% |
| `get_pr` | 295 | 2 | 0 | 0.7% |
| `check_merge_readiness` | 257 | 0 | 0 | 0% |
| `list` | 256 | 1 | 0 | 0.4% |
| `commit_and_push` | 252 | 21 | 0 | 8.3% |
| `get_issue` | 241 | 0 | 0 | 0% |
| `write` | 235 | 12 | 0 | 5.1% |
| `load_skill` | 211 | 0 | 0 | 0% |
| `create_pr` | 163 | 8 | 0 | 4.9% |
| `get_pr_diff` | 159 | 1 | 0 | 0.6% |
| `get_branch` | 158 | 0 | 0 | 0% |
| `glob` | 146 | 0 | 0 | 0% |
| `get_pr_reviews` | 133 | 0 | 0 | 0% |
| `merge_pr` | 121 | 1 | 0 | 0.8% |
| `request_close_issue` | 119 | 4 | 0 | 3.4% |
| `search_code` | 80 | 0 | 0 | 0% |
| `list_pr_review_comments` | 76 | 0 | 0 | 0% |
| `update_pr` | 76 | 5 | 0 | 6.6% |
| `create_sub_issue` | 61 | 5 | 0 | 8.2% |
| `search_issues` | 39 | 0 | 0 | 0% |
| `launch_sub_agent` | 33 | 0 | 0 | 0% |
| `list_prs` | 33 | 0 | 0 | 0% |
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
| `other` | 5,814 | 72.3% |
| `edit` | 973 | 12.1% |
| `search` | 702 | 8.7% |
| `open` | 362 | 4.5% |
| `verify` | 188 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 184 | 87.2% |
| `web-search` | 16 | 7.6% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.4% |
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

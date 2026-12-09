# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-09.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 164 | 2.4% | 173 | 1,518 | 17 | 9.0 |
| Last 30 days | 216 | 2.3% | 192 | 4,313 | 17 | 9.5 |
| Last year | 216 | 2.3% | 192 | 4,313 | 17 | 9.5 |
| All time | 216 | 2.3% | 192 | 4,313 | 17 | 9.5 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 211 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

104 sessions.

**Ran to an end without a report:** 40 of 104 sessions whose last run the core recorded as `completed` — 38.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**116,071,133 tokens** over 78 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 925,211 | 3,221,844 | 8,817,782 | 8,817,782 | 116,071,133 |
| messages per session | 100 | 210 | 348 | 355 | 11,812 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 41 | 39.4% |
| `engineer` | 32 | 30.8% |
| `reviewer` | 31 | 29.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 2,624 | 70 | 35 | 2.7% |
| `read` | 1,275 | 13 | 0 | 1% |
| `grep` | 736 | 10 | 0 | 1.4% |
| `edit` | 418 | 7 | 0 | 1.7% |
| `list` | 138 | 1 | 0 | 0.7% |
| `write` | 91 | 3 | 0 | 3.3% |
| `get_issue_comments` | 74 | 0 | 0 | 0% |
| `get_issue` | 67 | 0 | 0 | 0% |
| `commit_and_push` | 65 | 4 | 0 | 6.2% |
| `get_pr` | 65 | 1 | 0 | 1.5% |
| `load_skill` | 60 | 0 | 0 | 0% |
| `search_code` | 56 | 0 | 0 | 0% |
| `create_pr` | 52 | 4 | 0 | 7.7% |
| `glob` | 50 | 0 | 0 | 0% |
| `check_merge_readiness` | 46 | 0 | 0 | 0% |
| `get_check_runs` | 46 | 1 | 0 | 2.2% |
| `fetch` | 39 | 3 | 0 | 7.7% |
| `get_pr_reviews` | 35 | 0 | 0 | 0% |
| `get_pr_diff` | 32 | 1 | 0 | 3.1% |
| `get_branch` | 29 | 0 | 0 | 0% |
| `request_close_issue` | 25 | 0 | 0 | 0% |
| `merge_pr` | 24 | 1 | 0 | 4.2% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `list_pr_review_comments` | 18 | 0 | 0 | 0% |
| `update_pr` | 17 | 1 | 0 | 5.9% |
| `launch_sub_agent` | 10 | 0 | 0 | 0% |
| `search_issues` | 9 | 0 | 0 | 0% |
| `list_prs` | 7 | 0 | 0 | 0% |
| `create_root_issue` | 6 | 1 | 0 | 16.7% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `search_remote_code` | 4 | 2 | 0 | 50% |
| `sync_branch` | 4 | 1 | 0 | 25% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,933 | 73.7% |
| `edit` | 404 | 15.4% |
| `search` | 187 | 7.1% |
| `open` | 70 | 2.7% |
| `verify` | 30 | 1.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 55 | 91.7% |
| `web-search` | 3 | 5% |
| `invariant-shape` | 1 | 1.7% |
| `pipeline-setup` | 1 | 1.7% |

## Last 30 days

131 sessions.

**Ran to an end without a report:** 43 of 131 sessions whose last run the core recorded as `completed` — 32.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**158,182,501 tokens** over 105 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 965,020 | 3,221,844 | 6,740,847 | 8,817,782 | 158,182,501 |
| messages per session | 93 | 210 | 348 | 355 | 14,383 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 52 | 39.7% |
| `reviewer` | 42 | 32.1% |
| `engineer` | 37 | 28.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,118 | 97 | 54 | 3.1% |
| `read` | 1,543 | 16 | 1 | 1% |
| `grep` | 929 | 14 | 1 | 1.5% |
| `edit` | 515 | 10 | 0 | 1.9% |
| `list` | 183 | 1 | 0 | 0.5% |
| `write` | 115 | 7 | 0 | 6.1% |
| `get_issue_comments` | 94 | 0 | 0 | 0% |
| `get_pr` | 94 | 2 | 0 | 2.1% |
| `fetch` | 88 | 9 | 0 | 10.2% |
| `commit_and_push` | 82 | 5 | 0 | 6.1% |
| `load_skill` | 82 | 0 | 0 | 0% |
| `get_issue` | 81 | 0 | 0 | 0% |
| `get_check_runs` | 72 | 3 | 0 | 4.2% |
| `glob` | 69 | 0 | 0 | 0% |
| `create_pr` | 62 | 4 | 0 | 6.5% |
| `check_merge_readiness` | 59 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_pr_reviews` | 46 | 0 | 0 | 0% |
| `get_branch` | 40 | 0 | 0 | 0% |
| `get_pr_diff` | 36 | 1 | 0 | 2.8% |
| `request_close_issue` | 32 | 1 | 0 | 3.1% |
| `merge_pr` | 27 | 1 | 0 | 3.7% |
| `update_pr` | 26 | 4 | 0 | 15.4% |
| `list_pr_review_comments` | 25 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 11 | 0 | 0 | 0% |
| `launch_sub_agent` | 10 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `search_remote_code` | 6 | 3 | 0 | 50% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,326 | 74.6% |
| `edit` | 448 | 14.4% |
| `search` | 213 | 6.8% |
| `open` | 89 | 2.9% |
| `verify` | 42 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 74 | 90.2% |
| `environment` | 3 | 3.7% |
| `web-search` | 3 | 3.7% |
| `invariant-shape` | 1 | 1.2% |
| `pipeline-setup` | 1 | 1.2% |

## Last year

131 sessions.

**Ran to an end without a report:** 43 of 131 sessions whose last run the core recorded as `completed` — 32.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**158,182,501 tokens** over 105 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 965,020 | 3,221,844 | 6,740,847 | 8,817,782 | 158,182,501 |
| messages per session | 93 | 210 | 348 | 355 | 14,383 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 52 | 39.7% |
| `reviewer` | 42 | 32.1% |
| `engineer` | 37 | 28.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,118 | 97 | 54 | 3.1% |
| `read` | 1,543 | 16 | 1 | 1% |
| `grep` | 929 | 14 | 1 | 1.5% |
| `edit` | 515 | 10 | 0 | 1.9% |
| `list` | 183 | 1 | 0 | 0.5% |
| `write` | 115 | 7 | 0 | 6.1% |
| `get_issue_comments` | 94 | 0 | 0 | 0% |
| `get_pr` | 94 | 2 | 0 | 2.1% |
| `fetch` | 88 | 9 | 0 | 10.2% |
| `commit_and_push` | 82 | 5 | 0 | 6.1% |
| `load_skill` | 82 | 0 | 0 | 0% |
| `get_issue` | 81 | 0 | 0 | 0% |
| `get_check_runs` | 72 | 3 | 0 | 4.2% |
| `glob` | 69 | 0 | 0 | 0% |
| `create_pr` | 62 | 4 | 0 | 6.5% |
| `check_merge_readiness` | 59 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_pr_reviews` | 46 | 0 | 0 | 0% |
| `get_branch` | 40 | 0 | 0 | 0% |
| `get_pr_diff` | 36 | 1 | 0 | 2.8% |
| `request_close_issue` | 32 | 1 | 0 | 3.1% |
| `merge_pr` | 27 | 1 | 0 | 3.7% |
| `update_pr` | 26 | 4 | 0 | 15.4% |
| `list_pr_review_comments` | 25 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 11 | 0 | 0 | 0% |
| `launch_sub_agent` | 10 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `search_remote_code` | 6 | 3 | 0 | 50% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,326 | 74.6% |
| `edit` | 448 | 14.4% |
| `search` | 213 | 6.8% |
| `open` | 89 | 2.9% |
| `verify` | 42 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 74 | 90.2% |
| `environment` | 3 | 3.7% |
| `web-search` | 3 | 3.7% |
| `invariant-shape` | 1 | 1.2% |
| `pipeline-setup` | 1 | 1.2% |

## All time

140 sessions.

**Ran to an end without a report:** 43 of 131 sessions whose last run the core recorded as `completed` — 32.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 9 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**158,182,501 tokens** over 105 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 965,020 | 3,221,844 | 6,740,847 | 8,817,782 | 158,182,501 |
| messages per session | 90 | 210 | 348 | 355 | 14,417 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 52 | 37.1% |
| `engineer` | 44 | 31.4% |
| `reviewer` | 43 | 30.7% |
| `automaton` | 1 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,118 | 97 | 54 | 3.1% |
| `read` | 1,543 | 16 | 1 | 1% |
| `grep` | 929 | 14 | 1 | 1.5% |
| `edit` | 515 | 10 | 0 | 1.9% |
| `list` | 183 | 1 | 0 | 0.5% |
| `write` | 115 | 7 | 0 | 6.1% |
| `get_issue_comments` | 94 | 0 | 0 | 0% |
| `get_pr` | 94 | 2 | 0 | 2.1% |
| `fetch` | 88 | 9 | 0 | 10.2% |
| `commit_and_push` | 82 | 5 | 0 | 6.1% |
| `load_skill` | 82 | 0 | 0 | 0% |
| `get_issue` | 81 | 0 | 0 | 0% |
| `get_check_runs` | 72 | 3 | 0 | 4.2% |
| `glob` | 69 | 0 | 0 | 0% |
| `create_pr` | 62 | 4 | 0 | 6.5% |
| `check_merge_readiness` | 59 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_pr_reviews` | 46 | 0 | 0 | 0% |
| `get_branch` | 40 | 0 | 0 | 0% |
| `get_pr_diff` | 36 | 1 | 0 | 2.8% |
| `request_close_issue` | 32 | 1 | 0 | 3.1% |
| `merge_pr` | 27 | 1 | 0 | 3.7% |
| `update_pr` | 26 | 4 | 0 | 15.4% |
| `list_pr_review_comments` | 25 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 11 | 0 | 0 | 0% |
| `launch_sub_agent` | 10 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `search_remote_code` | 6 | 3 | 0 | 50% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,326 | 74.6% |
| `edit` | 448 | 14.4% |
| `search` | 213 | 6.8% |
| `open` | 89 | 2.9% |
| `verify` | 42 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 74 | 90.2% |
| `environment` | 3 | 3.7% |
| `web-search` | 3 | 3.7% |
| `invariant-shape` | 1 | 1.2% |
| `pipeline-setup` | 1 | 1.2% |

## Degraded answers

A tool can answer and report that it answered badly — a search that came back unranked, a log that went nowhere. The call succeeded, so it is neither a failure nor a refusal, and it is easy for one of these to run for months with nobody reading it. **Read `last seen` before `reports`**: an old count is a fixed fault. That date is when the session file was last written, which is the run that touched it last and not necessarily the run that reported the problem — so it errs recent.

Nothing reported a problem alongside an answer.

## Never used

Over all time, because something used once a year is still used. Each of these sits in the prompt of every run and returns nothing.

Every declared server has been called at least once.

Skills never loaded:

- `agent-prompt-surface`
- `customer-doc`
- `gh-actions-surface`
- `on-demand-audit`
- `secrets-in-a-check`
- `vector-design`
- `visual-design`

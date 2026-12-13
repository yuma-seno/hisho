# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-13.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 534 | 1.1% | 105 | 2,349 | 13 | 9.0 |
| Last 30 days | 651 | 1.4% | 112 | 4,313 | 13 | 9.0 |
| Last year | 651 | 1.4% | 112 | 4,313 | 13 | 9.0 |
| All time | 651 | 1.4% | 112 | 4,313 | 13 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 642 |
| `failed` | 8 |
| `stopped` | 1 |

## Last 7 days

231 sessions.

**Ran to an end without a report:** 77 of 229 sessions whose last run the core recorded as `completed` — 33.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**434,044,159 tokens** over 258 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,040,282 | 3,345,562 | 14,086,999 | 17,885,547 | 434,044,159 |
| messages per session | 101 | 218 | 326 | 355 | 27,021 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 80 | 34.6% |
| `atomaton` | 73 | 31.6% |
| `engineer` | 73 | 31.6% |
| `architect` | 3 | 1.3% |
| `designer` | 2 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,425 | 156 | 79 | 2.9% |
| `read` | 2,803 | 19 | 0 | 0.7% |
| `grep` | 1,573 | 12 | 0 | 0.8% |
| `edit` | 1,128 | 23 | 0 | 2% |
| `get_issue_comments` | 251 | 1 | 0 | 0.4% |
| `get_check_runs` | 196 | 3 | 0 | 1.5% |
| `get_pr` | 190 | 0 | 0 | 0% |
| `fetch` | 174 | 14 | 0 | 8% |
| `get_issue` | 173 | 0 | 0 | 0% |
| `check_merge_readiness` | 169 | 0 | 0 | 0% |
| `commit_and_push` | 156 | 5 | 0 | 3.2% |
| `write` | 154 | 7 | 0 | 4.5% |
| `load_skill` | 137 | 0 | 0 | 0% |
| `list` | 126 | 0 | 0 | 0% |
| `get_pr_diff` | 117 | 0 | 0 | 0% |
| `create_pr` | 107 | 6 | 0 | 5.6% |
| `get_branch` | 106 | 0 | 0 | 0% |
| `get_pr_reviews` | 85 | 0 | 0 | 0% |
| `request_close_issue` | 85 | 3 | 0 | 3.5% |
| `merge_pr` | 83 | 0 | 0 | 0% |
| `glob` | 74 | 0 | 0 | 0% |
| `search_code` | 70 | 0 | 0 | 0% |
| `update_pr` | 49 | 1 | 0 | 2% |
| `list_pr_review_comments` | 46 | 0 | 0 | 0% |
| `create_sub_issue` | 40 | 3 | 0 | 7.5% |
| `launch_sub_agent` | 23 | 0 | 0 | 0% |
| `search_issues` | 23 | 0 | 0 | 0% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `list_prs` | 19 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `sync_branch` | 9 | 3 | 0 | 33.3% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `search_remote_code` | 6 | 4 | 0 | 66.7% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,930 | 72.4% |
| `edit` | 690 | 12.7% |
| `search` | 478 | 8.8% |
| `open` | 241 | 4.4% |
| `verify` | 86 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 123 | 89.8% |
| `web-search` | 8 | 5.8% |
| `invariant-shape` | 3 | 2.2% |
| `agent-prompt-surface` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

## Last 30 days

289 sessions.

**Ran to an end without a report:** 87 of 287 sessions whose last run the core recorded as `completed` — 30.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**525,667,976 tokens** over 324 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,002,726 | 3,300,011 | 12,266,063 | 17,885,547 | 525,667,976 |
| messages per session | 98 | 218 | 326 | 355 | 33,231 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 105 | 36.3% |
| `atomaton` | 95 | 32.9% |
| `engineer` | 84 | 29.1% |
| `architect` | 3 | 1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,594 | 203 | 112 | 3.1% |
| `read` | 3,479 | 28 | 1 | 0.8% |
| `grep` | 2,010 | 17 | 1 | 0.8% |
| `edit` | 1,328 | 27 | 0 | 2% |
| `get_issue_comments` | 298 | 1 | 0 | 0.3% |
| `get_pr` | 252 | 2 | 0 | 0.8% |
| `fetch` | 250 | 22 | 0 | 8.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `get_check_runs` | 242 | 6 | 0 | 2.5% |
| `check_merge_readiness` | 206 | 0 | 0 | 0% |
| `write` | 205 | 12 | 0 | 5.9% |
| `get_issue` | 201 | 0 | 0 | 0% |
| `commit_and_push` | 200 | 10 | 0 | 5% |
| `load_skill` | 184 | 0 | 0 | 0% |
| `get_pr_diff` | 139 | 1 | 0 | 0.7% |
| `create_pr` | 131 | 7 | 0 | 5.3% |
| `get_branch` | 129 | 0 | 0 | 0% |
| `glob` | 125 | 0 | 0 | 0% |
| `get_pr_reviews` | 113 | 0 | 0 | 0% |
| `request_close_issue` | 103 | 4 | 0 | 3.9% |
| `merge_pr` | 96 | 1 | 0 | 1% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 69 | 5 | 0 | 7.2% |
| `list_pr_review_comments` | 60 | 0 | 0 | 0% |
| `create_sub_issue` | 44 | 4 | 0 | 9.1% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `list_prs` | 27 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `search_remote_code` | 11 | 6 | 0 | 54.5% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,817 | 73.1% |
| `edit` | 844 | 12.8% |
| `search` | 545 | 8.3% |
| `open` | 275 | 4.2% |
| `verify` | 113 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 164 | 89.1% |
| `web-search` | 10 | 5.4% |
| `environment` | 3 | 1.6% |
| `invariant-shape` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

289 sessions.

**Ran to an end without a report:** 87 of 287 sessions whose last run the core recorded as `completed` — 30.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**525,667,976 tokens** over 324 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,002,726 | 3,300,011 | 12,266,063 | 17,885,547 | 525,667,976 |
| messages per session | 98 | 218 | 326 | 355 | 33,231 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 105 | 36.3% |
| `atomaton` | 95 | 32.9% |
| `engineer` | 84 | 29.1% |
| `architect` | 3 | 1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,594 | 203 | 112 | 3.1% |
| `read` | 3,479 | 28 | 1 | 0.8% |
| `grep` | 2,010 | 17 | 1 | 0.8% |
| `edit` | 1,328 | 27 | 0 | 2% |
| `get_issue_comments` | 298 | 1 | 0 | 0.3% |
| `get_pr` | 252 | 2 | 0 | 0.8% |
| `fetch` | 250 | 22 | 0 | 8.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `get_check_runs` | 242 | 6 | 0 | 2.5% |
| `check_merge_readiness` | 206 | 0 | 0 | 0% |
| `write` | 205 | 12 | 0 | 5.9% |
| `get_issue` | 201 | 0 | 0 | 0% |
| `commit_and_push` | 200 | 10 | 0 | 5% |
| `load_skill` | 184 | 0 | 0 | 0% |
| `get_pr_diff` | 139 | 1 | 0 | 0.7% |
| `create_pr` | 131 | 7 | 0 | 5.3% |
| `get_branch` | 129 | 0 | 0 | 0% |
| `glob` | 125 | 0 | 0 | 0% |
| `get_pr_reviews` | 113 | 0 | 0 | 0% |
| `request_close_issue` | 103 | 4 | 0 | 3.9% |
| `merge_pr` | 96 | 1 | 0 | 1% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 69 | 5 | 0 | 7.2% |
| `list_pr_review_comments` | 60 | 0 | 0 | 0% |
| `create_sub_issue` | 44 | 4 | 0 | 9.1% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `list_prs` | 27 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `search_remote_code` | 11 | 6 | 0 | 54.5% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,817 | 73.1% |
| `edit` | 844 | 12.8% |
| `search` | 545 | 8.3% |
| `open` | 275 | 4.2% |
| `verify` | 113 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 164 | 89.1% |
| `web-search` | 10 | 5.4% |
| `environment` | 3 | 1.6% |
| `invariant-shape` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

304 sessions.

**Ran to an end without a report:** 87 of 287 sessions whose last run the core recorded as `completed` — 30.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 15 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**525,667,976 tokens** over 324 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,002,726 | 3,300,011 | 12,266,063 | 17,885,547 | 525,667,976 |
| messages per session | 93 | 216 | 307 | 355 | 33,283 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 106 | 34.9% |
| `engineer` | 96 | 31.6% |
| `atomaton` | 95 | 31.3% |
| `architect` | 3 | 1% |
| `designer` | 3 | 1% |
| `automaton` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,594 | 203 | 112 | 3.1% |
| `read` | 3,479 | 28 | 1 | 0.8% |
| `grep` | 2,010 | 17 | 1 | 0.8% |
| `edit` | 1,328 | 27 | 0 | 2% |
| `get_issue_comments` | 298 | 1 | 0 | 0.3% |
| `get_pr` | 252 | 2 | 0 | 0.8% |
| `fetch` | 250 | 22 | 0 | 8.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `get_check_runs` | 242 | 6 | 0 | 2.5% |
| `check_merge_readiness` | 206 | 0 | 0 | 0% |
| `write` | 205 | 12 | 0 | 5.9% |
| `get_issue` | 201 | 0 | 0 | 0% |
| `commit_and_push` | 200 | 10 | 0 | 5% |
| `load_skill` | 184 | 0 | 0 | 0% |
| `get_pr_diff` | 139 | 1 | 0 | 0.7% |
| `create_pr` | 131 | 7 | 0 | 5.3% |
| `get_branch` | 129 | 0 | 0 | 0% |
| `glob` | 125 | 0 | 0 | 0% |
| `get_pr_reviews` | 113 | 0 | 0 | 0% |
| `request_close_issue` | 103 | 4 | 0 | 3.9% |
| `merge_pr` | 96 | 1 | 0 | 1% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 69 | 5 | 0 | 7.2% |
| `list_pr_review_comments` | 60 | 0 | 0 | 0% |
| `create_sub_issue` | 44 | 4 | 0 | 9.1% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `list_prs` | 27 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `search_remote_code` | 11 | 6 | 0 | 54.5% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,817 | 73.1% |
| `edit` | 844 | 12.8% |
| `search` | 545 | 8.3% |
| `open` | 275 | 4.2% |
| `verify` | 113 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 164 | 89.1% |
| `web-search` | 10 | 5.4% |
| `environment` | 3 | 1.6% |
| `invariant-shape` | 3 | 1.6% |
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
- `vector-design`

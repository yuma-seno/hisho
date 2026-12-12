# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-12.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 506 | 1.2% | 106 | 2,104 | 14 | 8.8 |
| Last 30 days | 623 | 1.4% | 117 | 4,313 | 14 | 9.0 |
| Last year | 623 | 1.4% | 117 | 4,313 | 14 | 9.0 |
| All time | 623 | 1.4% | 117 | 4,313 | 14 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 614 |
| `failed` | 8 |
| `stopped` | 1 |

## Last 7 days

227 sessions.

**Ran to an end without a report:** 76 of 225 sessions whose last run the core recorded as `completed` — 33.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**403,682,032 tokens** over 244 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,048,985 | 3,260,695 | 12,266,063 | 17,885,547 | 403,682,032 |
| messages per session | 98 | 216 | 307 | 355 | 25,868 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 78 | 34.4% |
| `atomaton` | 73 | 32.2% |
| `engineer` | 71 | 31.3% |
| `architect` | 3 | 1.3% |
| `designer` | 2 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,195 | 151 | 74 | 2.9% |
| `read` | 2,704 | 18 | 0 | 0.7% |
| `grep` | 1,514 | 12 | 0 | 0.8% |
| `edit` | 1,047 | 20 | 0 | 1.9% |
| `get_issue_comments` | 245 | 1 | 0 | 0.4% |
| `get_check_runs` | 188 | 3 | 0 | 1.6% |
| `get_pr` | 184 | 0 | 0 | 0% |
| `fetch` | 174 | 14 | 0 | 8% |
| `get_issue` | 167 | 0 | 0 | 0% |
| `check_merge_readiness` | 164 | 0 | 0 | 0% |
| `commit_and_push` | 149 | 4 | 0 | 2.7% |
| `write` | 148 | 7 | 0 | 4.7% |
| `load_skill` | 135 | 0 | 0 | 0% |
| `list` | 126 | 0 | 0 | 0% |
| `get_pr_diff` | 111 | 0 | 0 | 0% |
| `get_branch` | 102 | 0 | 0 | 0% |
| `create_pr` | 101 | 4 | 0 | 4% |
| `get_pr_reviews` | 82 | 0 | 0 | 0% |
| `request_close_issue` | 82 | 3 | 0 | 3.7% |
| `merge_pr` | 77 | 0 | 0 | 0% |
| `glob` | 73 | 0 | 0 | 0% |
| `search_code` | 70 | 0 | 0 | 0% |
| `list_pr_review_comments` | 44 | 0 | 0 | 0% |
| `update_pr` | 44 | 0 | 0 | 0% |
| `create_sub_issue` | 39 | 2 | 0 | 5.1% |
| `launch_sub_agent` | 23 | 0 | 0 | 0% |
| `search_issues` | 23 | 0 | 0 | 0% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `delegate` | 12 | 1 | 0 | 8.3% |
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
| `other` | 3,776 | 72.7% |
| `edit` | 680 | 13.1% |
| `search` | 439 | 8.5% |
| `open` | 220 | 4.2% |
| `verify` | 80 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 121 | 89.6% |
| `web-search` | 8 | 5.9% |
| `invariant-shape` | 3 | 2.2% |
| `agent-prompt-surface` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

## Last 30 days

285 sessions.

**Ran to an end without a report:** 86 of 283 sessions whose last run the core recorded as `completed` — 30.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**495,305,849 tokens** over 310 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,008,374 | 3,260,695 | 10,830,366 | 17,885,547 | 495,305,849 |
| messages per session | 95 | 216 | 307 | 355 | 32,078 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 103 | 36.1% |
| `atomaton` | 95 | 33.3% |
| `engineer` | 82 | 28.8% |
| `architect` | 3 | 1.1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,364 | 198 | 107 | 3.1% |
| `read` | 3,380 | 27 | 1 | 0.8% |
| `grep` | 1,951 | 17 | 1 | 0.9% |
| `edit` | 1,247 | 24 | 0 | 1.9% |
| `get_issue_comments` | 292 | 1 | 0 | 0.3% |
| `fetch` | 250 | 22 | 0 | 8.8% |
| `get_pr` | 246 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `get_check_runs` | 234 | 6 | 0 | 2.6% |
| `check_merge_readiness` | 201 | 0 | 0 | 0% |
| `write` | 199 | 12 | 0 | 6% |
| `get_issue` | 195 | 0 | 0 | 0% |
| `commit_and_push` | 193 | 9 | 0 | 4.7% |
| `load_skill` | 182 | 0 | 0 | 0% |
| `get_pr_diff` | 133 | 1 | 0 | 0.8% |
| `create_pr` | 125 | 5 | 0 | 4% |
| `get_branch` | 125 | 0 | 0 | 0% |
| `glob` | 124 | 0 | 0 | 0% |
| `get_pr_reviews` | 110 | 0 | 0 | 0% |
| `request_close_issue` | 100 | 4 | 0 | 4% |
| `merge_pr` | 90 | 1 | 0 | 1.1% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 64 | 4 | 0 | 6.3% |
| `list_pr_review_comments` | 58 | 0 | 0 | 0% |
| `create_sub_issue` | 43 | 3 | 0 | 7% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `list_prs` | 25 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 14 | 1 | 0 | 7.1% |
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
| `other` | 4,663 | 73.3% |
| `edit` | 834 | 13.1% |
| `search` | 506 | 8% |
| `open` | 254 | 4% |
| `verify` | 107 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 162 | 89% |
| `web-search` | 10 | 5.5% |
| `environment` | 3 | 1.6% |
| `invariant-shape` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

285 sessions.

**Ran to an end without a report:** 86 of 283 sessions whose last run the core recorded as `completed` — 30.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**495,305,849 tokens** over 310 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,008,374 | 3,260,695 | 10,830,366 | 17,885,547 | 495,305,849 |
| messages per session | 95 | 216 | 307 | 355 | 32,078 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 103 | 36.1% |
| `atomaton` | 95 | 33.3% |
| `engineer` | 82 | 28.8% |
| `architect` | 3 | 1.1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,364 | 198 | 107 | 3.1% |
| `read` | 3,380 | 27 | 1 | 0.8% |
| `grep` | 1,951 | 17 | 1 | 0.9% |
| `edit` | 1,247 | 24 | 0 | 1.9% |
| `get_issue_comments` | 292 | 1 | 0 | 0.3% |
| `fetch` | 250 | 22 | 0 | 8.8% |
| `get_pr` | 246 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `get_check_runs` | 234 | 6 | 0 | 2.6% |
| `check_merge_readiness` | 201 | 0 | 0 | 0% |
| `write` | 199 | 12 | 0 | 6% |
| `get_issue` | 195 | 0 | 0 | 0% |
| `commit_and_push` | 193 | 9 | 0 | 4.7% |
| `load_skill` | 182 | 0 | 0 | 0% |
| `get_pr_diff` | 133 | 1 | 0 | 0.8% |
| `create_pr` | 125 | 5 | 0 | 4% |
| `get_branch` | 125 | 0 | 0 | 0% |
| `glob` | 124 | 0 | 0 | 0% |
| `get_pr_reviews` | 110 | 0 | 0 | 0% |
| `request_close_issue` | 100 | 4 | 0 | 4% |
| `merge_pr` | 90 | 1 | 0 | 1.1% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 64 | 4 | 0 | 6.3% |
| `list_pr_review_comments` | 58 | 0 | 0 | 0% |
| `create_sub_issue` | 43 | 3 | 0 | 7% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `list_prs` | 25 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 14 | 1 | 0 | 7.1% |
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
| `other` | 4,663 | 73.3% |
| `edit` | 834 | 13.1% |
| `search` | 506 | 8% |
| `open` | 254 | 4% |
| `verify` | 107 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 162 | 89% |
| `web-search` | 10 | 5.5% |
| `environment` | 3 | 1.6% |
| `invariant-shape` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

300 sessions.

**Ran to an end without a report:** 86 of 283 sessions whose last run the core recorded as `completed` — 30.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 15 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**495,305,849 tokens** over 310 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,008,374 | 3,260,695 | 10,830,366 | 17,885,547 | 495,305,849 |
| messages per session | 92 | 214 | 307 | 355 | 32,130 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 104 | 34.7% |
| `atomaton` | 95 | 31.7% |
| `engineer` | 94 | 31.3% |
| `architect` | 3 | 1% |
| `designer` | 3 | 1% |
| `automaton` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,364 | 198 | 107 | 3.1% |
| `read` | 3,380 | 27 | 1 | 0.8% |
| `grep` | 1,951 | 17 | 1 | 0.9% |
| `edit` | 1,247 | 24 | 0 | 1.9% |
| `get_issue_comments` | 292 | 1 | 0 | 0.3% |
| `fetch` | 250 | 22 | 0 | 8.8% |
| `get_pr` | 246 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `get_check_runs` | 234 | 6 | 0 | 2.6% |
| `check_merge_readiness` | 201 | 0 | 0 | 0% |
| `write` | 199 | 12 | 0 | 6% |
| `get_issue` | 195 | 0 | 0 | 0% |
| `commit_and_push` | 193 | 9 | 0 | 4.7% |
| `load_skill` | 182 | 0 | 0 | 0% |
| `get_pr_diff` | 133 | 1 | 0 | 0.8% |
| `create_pr` | 125 | 5 | 0 | 4% |
| `get_branch` | 125 | 0 | 0 | 0% |
| `glob` | 124 | 0 | 0 | 0% |
| `get_pr_reviews` | 110 | 0 | 0 | 0% |
| `request_close_issue` | 100 | 4 | 0 | 4% |
| `merge_pr` | 90 | 1 | 0 | 1.1% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 64 | 4 | 0 | 6.3% |
| `list_pr_review_comments` | 58 | 0 | 0 | 0% |
| `create_sub_issue` | 43 | 3 | 0 | 7% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `list_prs` | 25 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 14 | 1 | 0 | 7.1% |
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
| `other` | 4,663 | 73.3% |
| `edit` | 834 | 13.1% |
| `search` | 506 | 8% |
| `open` | 254 | 4% |
| `verify` | 107 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 162 | 89% |
| `web-search` | 10 | 5.5% |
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

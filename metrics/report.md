# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-20.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 547 | 1.8% | 35 | 6,191 | 5 | 7.8 |
| Last 30 days | 1,224 | 1.6% | 73 | 6,191 | 7 | 8.5 |
| Last year | 1,224 | 1.6% | 73 | 6,191 | 7 | 8.5 |
| All time | 1,224 | 1.6% | 73 | 6,191 | 7 | 8.5 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,205 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

199 sessions.

**Ran to an end without a report:** 40 of 195 sessions whose last run the core recorded as `completed` — 20.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**254,981,872 tokens** over 301 runs that reported them, **99.3% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.1% of that prompt was served from cache**, over the 300 of 301 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 189,110 | 1,659,577 | 10,056,901 | 27,016,300 | 254,981,872 |
| messages per session | 55 | 202 | 496 | 1,458 | 17,820 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 69 | 34.7% |
| `engineer` | 66 | 33.2% |
| `atomaton` | 52 | 26.1% |
| `architect` | 10 | 5% |
| `designer` | 2 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,964 | 120 | 83 | 3% |
| `read` | 1,170 | 18 | 3 | 1.5% |
| `grep` | 728 | 13 | 0 | 1.8% |
| `edit` | 497 | 16 | 0 | 3.2% |
| `fetch` | 202 | 13 | 0 | 6.4% |
| `commit_and_push` | 138 | 17 | 0 | 12.3% |
| `check_merge_readiness` | 134 | 1 | 0 | 0.7% |
| `get_issue_comments` | 126 | 0 | 1 | 0% |
| `create_pr` | 123 | 24 | 0 | 19.5% |
| `get_check_runs` | 113 | 1 | 0 | 0.9% |
| `get_issue` | 105 | 0 | 0 | 0% |
| `get_pr` | 99 | 0 | 0 | 0% |
| `merge_pr` | 82 | 0 | 0 | 0% |
| `load_skill` | 71 | 0 | 0 | 0% |
| `get_branch` | 66 | 1 | 0 | 1.5% |
| `request_close_issue` | 65 | 2 | 0 | 3.1% |
| `write` | 65 | 1 | 0 | 1.5% |
| `create_sub_issue` | 56 | 5 | 0 | 8.9% |
| `glob` | 48 | 0 | 0 | 0% |
| `get_pr_diff` | 44 | 0 | 0 | 0% |
| `get_pr_reviews` | 39 | 0 | 0 | 0% |
| `list` | 39 | 0 | 0 | 0% |
| `list_pr_review_comments` | 31 | 0 | 0 | 0% |
| `search_issues` | 31 | 0 | 0 | 0% |
| `launch_sub_agent` | 28 | 1 | 0 | 3.6% |
| `update_pr` | 25 | 0 | 0 | 0% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `merge_base_into_branch` | 21 | 4 | 0 | 19% |
| `search_code` | 16 | 0 | 0 | 0% |
| `delegate_readonly` | 8 | 0 | 0 | 0% |
| `publish_draft` | 8 | 0 | 0 | 0% |
| `sync_branch` | 8 | 4 | 0 | 50% |
| `delegate` | 6 | 0 | 0 | 0% |
| `delegate_readonly_large` | 6 | 0 | 0 | 0% |
| `create_root_issue` | 4 | 0 | 0 | 0% |
| `get_job_log` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `search_remote_code` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `get_workflow_run` | 3 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,251 | 56.8% |
| `verify` | 849 | 21.4% |
| `edit` | 388 | 9.8% |
| `search` | 322 | 8.1% |
| `open` | 154 | 3.9% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 53 | 74.6% |
| `web-search` | 8 | 11.3% |
| `invariant-shape` | 2 | 2.8% |
| `vector-design` | 2 | 2.8% |
| `visual-design` | 2 | 2.8% |
| `agent-prompt-surface` | 1 | 1.4% |
| `environment` | 1 | 1.4% |
| `reference-repos` | 1 | 1.4% |
| `testing` | 1 | 1.4% |

## Last 30 days

485 sessions.

**Ran to an end without a report:** 126 of 479 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**780,385,379 tokens** over 623 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 622 of 623 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 561,871 | 2,979,216 | 10,830,366 | 27,016,300 | 780,385,379 |
| messages per session | 79 | 210 | 350 | 1,458 | 50,705 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 173 | 35.7% |
| `engineer` | 150 | 30.9% |
| `atomaton` | 145 | 29.9% |
| `architect` | 13 | 2.7% |
| `designer` | 4 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,540 | 323 | 195 | 3.1% |
| `read` | 4,616 | 45 | 4 | 1% |
| `grep` | 2,709 | 30 | 1 | 1.1% |
| `edit` | 1,825 | 43 | 0 | 2.4% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 391 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 349 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 338 | 1 | 0 | 0.3% |
| `commit_and_push` | 338 | 27 | 0 | 8% |
| `get_issue` | 304 | 0 | 0 | 0% |
| `list` | 280 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `create_pr` | 254 | 31 | 0 | 12.2% |
| `load_skill` | 252 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 182 | 1 | 0 | 0.5% |
| `merge_pr` | 176 | 1 | 0 | 0.6% |
| `glob` | 172 | 0 | 0 | 0% |
| `request_close_issue` | 168 | 6 | 0 | 3.6% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 96 | 9 | 0 | 9.4% |
| `search_code` | 94 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `launch_sub_agent` | 53 | 1 | 0 | 1.9% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 45 | 6 | 0 | 13.3% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `delegate` | 20 | 1 | 0 | 5% |
| `sync_branch` | 20 | 7 | 0 | 35% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_job_log` | 4 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `get_workflow_run` | 3 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,060 | 67% |
| `edit` | 1,231 | 11.7% |
| `verify` | 962 | 9.1% |
| `search` | 860 | 8.2% |
| `open` | 427 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 216 | 85.7% |
| `web-search` | 18 | 7.1% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `testing` | 1 | 0.4% |

## Last year

485 sessions.

**Ran to an end without a report:** 126 of 479 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**780,385,379 tokens** over 623 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 622 of 623 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 561,871 | 2,979,216 | 10,830,366 | 27,016,300 | 780,385,379 |
| messages per session | 79 | 210 | 350 | 1,458 | 50,705 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 173 | 35.7% |
| `engineer` | 150 | 30.9% |
| `atomaton` | 145 | 29.9% |
| `architect` | 13 | 2.7% |
| `designer` | 4 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,540 | 323 | 195 | 3.1% |
| `read` | 4,616 | 45 | 4 | 1% |
| `grep` | 2,709 | 30 | 1 | 1.1% |
| `edit` | 1,825 | 43 | 0 | 2.4% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 391 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 349 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 338 | 1 | 0 | 0.3% |
| `commit_and_push` | 338 | 27 | 0 | 8% |
| `get_issue` | 304 | 0 | 0 | 0% |
| `list` | 280 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `create_pr` | 254 | 31 | 0 | 12.2% |
| `load_skill` | 252 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 182 | 1 | 0 | 0.5% |
| `merge_pr` | 176 | 1 | 0 | 0.6% |
| `glob` | 172 | 0 | 0 | 0% |
| `request_close_issue` | 168 | 6 | 0 | 3.6% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 96 | 9 | 0 | 9.4% |
| `search_code` | 94 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `launch_sub_agent` | 53 | 1 | 0 | 1.9% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 45 | 6 | 0 | 13.3% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `delegate` | 20 | 1 | 0 | 5% |
| `sync_branch` | 20 | 7 | 0 | 35% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_job_log` | 4 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `get_workflow_run` | 3 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,060 | 67% |
| `edit` | 1,231 | 11.7% |
| `verify` | 962 | 9.1% |
| `search` | 860 | 8.2% |
| `open` | 427 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 216 | 85.7% |
| `web-search` | 18 | 7.1% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `testing` | 1 | 0.4% |

## All time

506 sessions.

**Ran to an end without a report:** 126 of 479 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**780,385,379 tokens** over 623 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 622 of 623 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 561,871 | 2,979,216 | 10,830,366 | 27,016,300 | 780,385,379 |
| messages per session | 76 | 210 | 326 | 1,458 | 50,826 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 174 | 34.4% |
| `engineer` | 166 | 32.8% |
| `atomaton` | 146 | 28.9% |
| `architect` | 13 | 2.6% |
| `designer` | 5 | 1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,540 | 323 | 195 | 3.1% |
| `read` | 4,616 | 45 | 4 | 1% |
| `grep` | 2,709 | 30 | 1 | 1.1% |
| `edit` | 1,825 | 43 | 0 | 2.4% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 391 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 349 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 338 | 1 | 0 | 0.3% |
| `commit_and_push` | 338 | 27 | 0 | 8% |
| `get_issue` | 304 | 0 | 0 | 0% |
| `list` | 280 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `create_pr` | 254 | 31 | 0 | 12.2% |
| `load_skill` | 252 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 182 | 1 | 0 | 0.5% |
| `merge_pr` | 176 | 1 | 0 | 0.6% |
| `glob` | 172 | 0 | 0 | 0% |
| `request_close_issue` | 168 | 6 | 0 | 3.6% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 96 | 9 | 0 | 9.4% |
| `search_code` | 94 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `launch_sub_agent` | 53 | 1 | 0 | 1.9% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 45 | 6 | 0 | 13.3% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `delegate` | 20 | 1 | 0 | 5% |
| `sync_branch` | 20 | 7 | 0 | 35% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_job_log` | 4 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `get_workflow_run` | 3 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,060 | 67% |
| `edit` | 1,231 | 11.7% |
| `verify` | 962 | 9.1% |
| `search` | 860 | 8.2% |
| `open` | 427 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 216 | 85.7% |
| `web-search` | 18 | 7.1% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `testing` | 1 | 0.4% |

## Degraded answers

A tool can answer and report that it answered badly — a search that came back unranked, a log that went nowhere. The call succeeded, so it is neither a failure nor a refusal, and it is easy for one of these to run for months with nobody reading it. **Read `last seen` before `reports`**: an old count is a fixed fault. That date is when the session file was last written, which is the run that touched it last and not necessarily the run that reported the problem — so it errs recent.

Nothing reported a problem alongside an answer.

## Never used

Over all time, because something used once a year is still used. Each of these sits in the prompt of every run and returns nothing.

Every declared server has been called at least once.

Skills never loaded:

- `customer-doc`
- `diagram`
- `explainer-video`
- `gh-actions-surface`
- `object-design`
- `on-demand-audit`
- `post-send-review`
- `project-bootstrap`
- `screenshot`

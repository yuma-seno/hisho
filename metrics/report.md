# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-20.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 575 | 1.7% | 25 | 6,191 | 4 | 5.4 |
| Last 30 days | 1,331 | 1.4% | 62 | 6,191 | 7 | 8.1 |
| Last year | 1,331 | 1.4% | 62 | 6,191 | 7 | 8.1 |
| All time | 1,331 | 1.4% | 62 | 6,191 | 7 | 8.1 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,312 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

191 sessions.

**Ran to an end without a report:** 42 of 187 sessions whose last run the core recorded as `completed` — 22.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**200,341,292 tokens** over 351 runs that reported them, **99.2% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.4% of that prompt was served from cache**, over the 350 of 351 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 121,669 | 1,122,050 | 8,467,050 | 22,361,402 | 200,341,292 |
| messages per session | 52 | 188 | 442 | 1,458 | 15,618 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 64 | 33.5% |
| `engineer` | 61 | 31.9% |
| `atomaton` | 52 | 27.2% |
| `architect` | 11 | 5.8% |
| `designer` | 3 | 1.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,474 | 100 | 75 | 2.9% |
| `read` | 1,047 | 17 | 3 | 1.6% |
| `grep` | 658 | 15 | 0 | 2.3% |
| `edit` | 438 | 15 | 0 | 3.4% |
| `fetch` | 150 | 6 | 0 | 4% |
| `check_merge_readiness` | 116 | 1 | 0 | 0.9% |
| `commit_and_push` | 114 | 9 | 0 | 7.9% |
| `create_pr` | 113 | 25 | 0 | 22.1% |
| `get_issue` | 104 | 0 | 0 | 0% |
| `get_issue_comments` | 87 | 0 | 1 | 0% |
| `get_pr` | 85 | 0 | 0 | 0% |
| `get_check_runs` | 73 | 1 | 0 | 1.4% |
| `merge_pr` | 71 | 0 | 0 | 0% |
| `load_skill` | 67 | 0 | 0 | 0% |
| `request_close_issue` | 64 | 2 | 0 | 3.1% |
| `create_sub_issue` | 59 | 5 | 0 | 8.5% |
| `get_branch` | 54 | 1 | 0 | 1.9% |
| `write` | 52 | 1 | 0 | 1.9% |
| `glob` | 42 | 0 | 0 | 0% |
| `list` | 38 | 0 | 0 | 0% |
| `get_pr_diff` | 37 | 0 | 0 | 0% |
| `get_pr_reviews` | 34 | 0 | 0 | 0% |
| `launch_sub_agent` | 31 | 2 | 0 | 6.5% |
| `list_pr_review_comments` | 29 | 0 | 0 | 0% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `merge_base_into_branch` | 21 | 4 | 0 | 19% |
| `update_pr` | 20 | 0 | 0 | 0% |
| `list_prs` | 19 | 0 | 0 | 0% |
| `search_code` | 18 | 0 | 0 | 0% |
| `get_job_log` | 9 | 0 | 0 | 0% |
| `publish_draft` | 9 | 0 | 0 | 0% |
| `delegate_readonly` | 8 | 0 | 0 | 0% |
| `sync_branch` | 8 | 4 | 0 | 50% |
| `delegate` | 7 | 0 | 0 | 0% |
| `delegate_readonly_large` | 6 | 0 | 0 | 0% |
| `get_workflow_run` | 6 | 0 | 0 | 0% |
| `create_root_issue` | 4 | 0 | 0 | 0% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,972 | 56.8% |
| `verify` | 816 | 23.5% |
| `edit` | 328 | 9.4% |
| `search` | 253 | 7.3% |
| `open` | 105 | 3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 51 | 76.1% |
| `web-search` | 8 | 11.9% |
| `vector-design` | 2 | 3% |
| `visual-design` | 2 | 3% |
| `environment` | 1 | 1.5% |
| `reference-repos` | 1 | 1.5% |
| `screenshot` | 1 | 1.5% |
| `testing` | 1 | 1.5% |

## Last 30 days

494 sessions.

**Ran to an end without a report:** 131 of 488 sessions whose last run the core recorded as `completed` — 26.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**790,918,988 tokens** over 705 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 704 of 705 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 426,593 | 2,812,145 | 10,378,917 | 27,016,300 | 790,918,988 |
| messages per session | 79 | 210 | 353 | 1,458 | 51,365 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 174 | 35.2% |
| `engineer` | 152 | 30.8% |
| `atomaton` | 149 | 30.2% |
| `architect` | 14 | 2.8% |
| `designer` | 5 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,622 | 326 | 197 | 3.1% |
| `read` | 4,634 | 45 | 4 | 1% |
| `grep` | 2,727 | 32 | 1 | 1.2% |
| `edit` | 1,830 | 43 | 0 | 2.3% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 393 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 351 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 343 | 1 | 0 | 0.3% |
| `commit_and_push` | 342 | 27 | 0 | 7.9% |
| `get_issue` | 311 | 0 | 0 | 0% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 272 | 13 | 0 | 4.8% |
| `create_pr` | 257 | 32 | 0 | 12.5% |
| `load_skill` | 256 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 183 | 1 | 0 | 0.5% |
| `merge_pr` | 178 | 1 | 0 | 0.6% |
| `glob` | 176 | 0 | 0 | 0% |
| `request_close_issue` | 171 | 6 | 0 | 3.5% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 103 | 9 | 0 | 8.7% |
| `search_code` | 96 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 57 | 2 | 0 | 3.5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 46 | 6 | 0 | 13% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 22 | 1 | 0 | 4.5% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 20 | 7 | 0 | 35% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 9 | 0 | 0 | 0% |
| `get_job_log` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_workflow_run` | 6 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,132 | 67.1% |
| `edit` | 1,241 | 11.7% |
| `verify` | 962 | 9.1% |
| `search` | 860 | 8.1% |
| `open` | 427 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 219 | 85.5% |
| `web-search` | 18 | 7% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `screenshot` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `testing` | 1 | 0.4% |

## Last year

494 sessions.

**Ran to an end without a report:** 131 of 488 sessions whose last run the core recorded as `completed` — 26.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**790,918,988 tokens** over 705 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 704 of 705 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 426,593 | 2,812,145 | 10,378,917 | 27,016,300 | 790,918,988 |
| messages per session | 79 | 210 | 353 | 1,458 | 51,365 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 174 | 35.2% |
| `engineer` | 152 | 30.8% |
| `atomaton` | 149 | 30.2% |
| `architect` | 14 | 2.8% |
| `designer` | 5 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,622 | 326 | 197 | 3.1% |
| `read` | 4,634 | 45 | 4 | 1% |
| `grep` | 2,727 | 32 | 1 | 1.2% |
| `edit` | 1,830 | 43 | 0 | 2.3% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 393 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 351 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 343 | 1 | 0 | 0.3% |
| `commit_and_push` | 342 | 27 | 0 | 7.9% |
| `get_issue` | 311 | 0 | 0 | 0% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 272 | 13 | 0 | 4.8% |
| `create_pr` | 257 | 32 | 0 | 12.5% |
| `load_skill` | 256 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 183 | 1 | 0 | 0.5% |
| `merge_pr` | 178 | 1 | 0 | 0.6% |
| `glob` | 176 | 0 | 0 | 0% |
| `request_close_issue` | 171 | 6 | 0 | 3.5% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 103 | 9 | 0 | 8.7% |
| `search_code` | 96 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 57 | 2 | 0 | 3.5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 46 | 6 | 0 | 13% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 22 | 1 | 0 | 4.5% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 20 | 7 | 0 | 35% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 9 | 0 | 0 | 0% |
| `get_job_log` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_workflow_run` | 6 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,132 | 67.1% |
| `edit` | 1,241 | 11.7% |
| `verify` | 962 | 9.1% |
| `search` | 860 | 8.1% |
| `open` | 427 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 219 | 85.5% |
| `web-search` | 18 | 7% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `screenshot` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `testing` | 1 | 0.4% |

## All time

515 sessions.

**Ran to an end without a report:** 131 of 488 sessions whose last run the core recorded as `completed` — 26.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**790,918,988 tokens** over 705 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 704 of 705 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 426,593 | 2,812,145 | 10,378,917 | 27,016,300 | 790,918,988 |
| messages per session | 75 | 210 | 350 | 1,458 | 51,486 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 175 | 34% |
| `engineer` | 168 | 32.6% |
| `atomaton` | 150 | 29.1% |
| `architect` | 14 | 2.7% |
| `designer` | 6 | 1.2% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,622 | 326 | 197 | 3.1% |
| `read` | 4,634 | 45 | 4 | 1% |
| `grep` | 2,727 | 32 | 1 | 1.2% |
| `edit` | 1,830 | 43 | 0 | 2.3% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 393 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 351 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 343 | 1 | 0 | 0.3% |
| `commit_and_push` | 342 | 27 | 0 | 7.9% |
| `get_issue` | 311 | 0 | 0 | 0% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 272 | 13 | 0 | 4.8% |
| `create_pr` | 257 | 32 | 0 | 12.5% |
| `load_skill` | 256 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 183 | 1 | 0 | 0.5% |
| `merge_pr` | 178 | 1 | 0 | 0.6% |
| `glob` | 176 | 0 | 0 | 0% |
| `request_close_issue` | 171 | 6 | 0 | 3.5% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 103 | 9 | 0 | 8.7% |
| `search_code` | 96 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 57 | 2 | 0 | 3.5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 46 | 6 | 0 | 13% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 22 | 1 | 0 | 4.5% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 20 | 7 | 0 | 35% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 9 | 0 | 0 | 0% |
| `get_job_log` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_workflow_run` | 6 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,132 | 67.1% |
| `edit` | 1,241 | 11.7% |
| `verify` | 962 | 9.1% |
| `search` | 860 | 8.1% |
| `open` | 427 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 219 | 85.5% |
| `web-search` | 18 | 7% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `screenshot` | 1 | 0.4% |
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

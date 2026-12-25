# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-25.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 486 | 0% | 22 | 3,705 | 3 | 5.0 |
| Last 30 days | 1,566 | 1.2% | 63 | 6,191 | 7 | 8.0 |
| Last year | 1,566 | 1.2% | 63 | 6,191 | 7 | 8.0 |
| All time | 1,566 | 1.2% | 63 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,547 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

129 sessions.

**Ran to an end without a report:** 34 of 129 sessions whose last run the core recorded as `completed` — 26.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**142,663,161 tokens** over 324 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.2% of that prompt was served from cache**, over the 321 of 324 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 121,081 | 919,681 | 3,814,774 | 20,816,851 | 142,663,161 |
| messages per session | 64 | 147 | 353 | 361 | 9,705 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 58 | 45% |
| `atomaton` | 36 | 27.9% |
| `engineer` | 29 | 22.5% |
| `architect` | 5 | 3.9% |
| `designer` | 1 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 983 | 22 | 4 | 2.2% |
| `bash` | 585 | 25 | 31 | 4.3% |
| `grep` | 510 | 25 | 0 | 4.9% |
| `edit` | 192 | 5 | 1 | 2.6% |
| `check_merge_readiness` | 140 | 0 | 1 | 0% |
| `get_job_log` | 139 | 1 | 0 | 0.7% |
| `load_skill` | 134 | 2 | 0 | 1.5% |
| `get_pr` | 80 | 0 | 0 | 0% |
| `get_issue_comments` | 69 | 0 | 0 | 0% |
| `commit_and_push` | 67 | 0 | 0 | 0% |
| `get_issue` | 65 | 2 | 0 | 3.1% |
| `get_pr_diff` | 60 | 0 | 0 | 0% |
| `create_pr` | 55 | 13 | 0 | 23.6% |
| `get_workflow_run` | 42 | 11 | 0 | 26.2% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `glob` | 38 | 1 | 0 | 2.6% |
| `fetch` | 36 | 2 | 0 | 5.6% |
| `get_check_runs` | 34 | 0 | 0 | 0% |
| `list_workflow_runs` | 34 | 0 | 0 | 0% |
| `merge_pr` | 33 | 0 | 0 | 0% |
| `request_close_issue` | 32 | 2 | 0 | 6.3% |
| `get_branch` | 27 | 0 | 0 | 0% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `get_pr_reviews` | 24 | 0 | 0 | 0% |
| `list` | 24 | 1 | 0 | 4.2% |
| `merge_base_into_branch` | 23 | 1 | 3 | 4.3% |
| `create_sub_issue` | 21 | 1 | 0 | 4.8% |
| `write` | 21 | 1 | 0 | 4.8% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `search_code` | 18 | 0 | 0 | 0% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `update_pr` | 16 | 1 | 0 | 6.3% |
| `delegate_readonly` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 14 | 2 | 0 | 14.3% |
| `search_issues` | 14 | 0 | 0 | 0% |
| `delegate` | 9 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 3 | 0 | 0 | 0% |
| `sync_branch` | 3 | 1 | 0 | 33.3% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |
| `publish_draft` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 441 | 75.4% |
| `edit` | 98 | 16.8% |
| `open` | 21 | 3.6% |
| `search` | 14 | 2.4% |
| `verify` | 11 | 1.9% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 61 | 45.5% |
| `testing` | 37 | 27.6% |
| `object-design` | 31 | 23.1% |
| `invariant-shape` | 3 | 2.2% |
| `reference-repos` | 1 | 0.7% |
| `screenshot` | 1 | 0.7% |

## Last 30 days

584 sessions.

**Ran to an end without a report:** 149 of 578 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**905,869,536 tokens** over 825 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 821 of 825 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 450,951 | 2,570,490 | 10,830,366 | 27,016,300 | 905,869,536 |
| messages per session | 78 | 207 | 353 | 1,458 | 59,180 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 222 | 38% |
| `engineer` | 175 | 30% |
| `atomaton` | 166 | 28.4% |
| `architect` | 16 | 2.7% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,021 | 345 | 215 | 3.1% |
| `read` | 5,547 | 65 | 6 | 1.2% |
| `grep` | 3,163 | 46 | 1 | 1.5% |
| `edit` | 2,000 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 463 | 1 | 1 | 0.2% |
| `get_issue_comments` | 456 | 1 | 1 | 0.2% |
| `get_pr` | 421 | 2 | 0 | 0.5% |
| `commit_and_push` | 394 | 27 | 0 | 6.9% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `load_skill` | 380 | 2 | 0 | 0.5% |
| `get_issue` | 358 | 2 | 0 | 0.6% |
| `list` | 301 | 2 | 0 | 0.7% |
| `create_pr` | 291 | 37 | 0 | 12.7% |
| `write` | 291 | 14 | 0 | 4.8% |
| `get_pr_diff` | 240 | 1 | 0 | 0.4% |
| `get_branch` | 215 | 1 | 0 | 0.5% |
| `glob` | 208 | 1 | 0 | 0.5% |
| `merge_pr` | 201 | 1 | 0 | 0.5% |
| `request_close_issue` | 193 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 175 | 0 | 0 | 0% |
| `get_job_log` | 140 | 1 | 0 | 0.7% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `update_pr` | 110 | 6 | 0 | 5.5% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `merge_base_into_branch` | 66 | 7 | 3 | 10.6% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 59 | 0 | 0 | 0% |
| `get_workflow_run` | 43 | 11 | 0 | 25.6% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 34 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,416 | 67.3% |
| `edit` | 1,310 | 11.9% |
| `verify` | 973 | 8.8% |
| `search` | 874 | 7.9% |
| `open` | 448 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 272 | 71.6% |
| `testing` | 37 | 9.7% |
| `object-design` | 31 | 8.2% |
| `web-search` | 18 | 4.7% |
| `invariant-shape` | 7 | 1.8% |
| `environment` | 4 | 1.1% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## Last year

584 sessions.

**Ran to an end without a report:** 149 of 578 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**905,869,536 tokens** over 825 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 821 of 825 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 450,951 | 2,570,490 | 10,830,366 | 27,016,300 | 905,869,536 |
| messages per session | 78 | 207 | 353 | 1,458 | 59,180 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 222 | 38% |
| `engineer` | 175 | 30% |
| `atomaton` | 166 | 28.4% |
| `architect` | 16 | 2.7% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,021 | 345 | 215 | 3.1% |
| `read` | 5,547 | 65 | 6 | 1.2% |
| `grep` | 3,163 | 46 | 1 | 1.5% |
| `edit` | 2,000 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 463 | 1 | 1 | 0.2% |
| `get_issue_comments` | 456 | 1 | 1 | 0.2% |
| `get_pr` | 421 | 2 | 0 | 0.5% |
| `commit_and_push` | 394 | 27 | 0 | 6.9% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `load_skill` | 380 | 2 | 0 | 0.5% |
| `get_issue` | 358 | 2 | 0 | 0.6% |
| `list` | 301 | 2 | 0 | 0.7% |
| `create_pr` | 291 | 37 | 0 | 12.7% |
| `write` | 291 | 14 | 0 | 4.8% |
| `get_pr_diff` | 240 | 1 | 0 | 0.4% |
| `get_branch` | 215 | 1 | 0 | 0.5% |
| `glob` | 208 | 1 | 0 | 0.5% |
| `merge_pr` | 201 | 1 | 0 | 0.5% |
| `request_close_issue` | 193 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 175 | 0 | 0 | 0% |
| `get_job_log` | 140 | 1 | 0 | 0.7% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `update_pr` | 110 | 6 | 0 | 5.5% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `merge_base_into_branch` | 66 | 7 | 3 | 10.6% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 59 | 0 | 0 | 0% |
| `get_workflow_run` | 43 | 11 | 0 | 25.6% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 34 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,416 | 67.3% |
| `edit` | 1,310 | 11.9% |
| `verify` | 973 | 8.8% |
| `search` | 874 | 7.9% |
| `open` | 448 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 272 | 71.6% |
| `testing` | 37 | 9.7% |
| `object-design` | 31 | 8.2% |
| `web-search` | 18 | 4.7% |
| `invariant-shape` | 7 | 1.8% |
| `environment` | 4 | 1.1% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## All time

613 sessions.

**Ran to an end without a report:** 149 of 578 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 29 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**905,869,536 tokens** over 825 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 821 of 825 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 450,951 | 2,570,490 | 10,830,366 | 27,016,300 | 905,869,536 |
| messages per session | 75 | 205 | 350 | 1,458 | 59,355 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 231 | 37.7% |
| `engineer` | 191 | 31.2% |
| `atomaton` | 167 | 27.2% |
| `architect` | 16 | 2.6% |
| `designer` | 6 | 1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,021 | 345 | 215 | 3.1% |
| `read` | 5,547 | 65 | 6 | 1.2% |
| `grep` | 3,163 | 46 | 1 | 1.5% |
| `edit` | 2,000 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 463 | 1 | 1 | 0.2% |
| `get_issue_comments` | 456 | 1 | 1 | 0.2% |
| `get_pr` | 421 | 2 | 0 | 0.5% |
| `commit_and_push` | 394 | 27 | 0 | 6.9% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `load_skill` | 380 | 2 | 0 | 0.5% |
| `get_issue` | 358 | 2 | 0 | 0.6% |
| `list` | 301 | 2 | 0 | 0.7% |
| `create_pr` | 291 | 37 | 0 | 12.7% |
| `write` | 291 | 14 | 0 | 4.8% |
| `get_pr_diff` | 240 | 1 | 0 | 0.4% |
| `get_branch` | 215 | 1 | 0 | 0.5% |
| `glob` | 208 | 1 | 0 | 0.5% |
| `merge_pr` | 201 | 1 | 0 | 0.5% |
| `request_close_issue` | 193 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 175 | 0 | 0 | 0% |
| `get_job_log` | 140 | 1 | 0 | 0.7% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `update_pr` | 110 | 6 | 0 | 5.5% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `merge_base_into_branch` | 66 | 7 | 3 | 10.6% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 59 | 0 | 0 | 0% |
| `get_workflow_run` | 43 | 11 | 0 | 25.6% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 34 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,416 | 67.3% |
| `edit` | 1,310 | 11.9% |
| `verify` | 973 | 8.8% |
| `search` | 874 | 7.9% |
| `open` | 448 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 272 | 71.6% |
| `testing` | 37 | 9.7% |
| `object-design` | 31 | 8.2% |
| `web-search` | 18 | 4.7% |
| `invariant-shape` | 7 | 1.8% |
| `environment` | 4 | 1.1% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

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
- `on-demand-audit`
- `post-send-review`
- `project-bootstrap`

## GitHub API calls

### By MCP tool, all records

A `@untrusted` row is counted from a file the run's shell commands can write.

| tool | times called | API calls | per call | by endpoint |
| --- | --- | --- | --- | --- |
| `atomaton-github-mcp/check_merge_readiness` | 48 | 447 | 9.3 | `pr view` 55, `api graphql` 50, `api repos/:repo/actions/runs` 48, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 48, `api repos/:repo/issues/:n/comments` 48, `api repos/:repo/pulls/:n/files` 48, `api repos/:repo/rules/branches/main` 45, `api repos/:repo/collaborators/yuma-seno/permission` 6, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1 |
| `atomaton-github-mcp/get_issue_comments` | 82 | 276 | 3.4 | `api graphql` 194, `issue view` 82 |
| `atomaton-github-mcp/merge_pr` | 9 | 192 | 21.3 | `api repos/:repo/issues/:n/comments` 49, `api graphql` 28, `workflow run` 13, `api repos/:repo/issues/:n` 11, `pr view` 11, `api repos/:repo/actions/runs` 9, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 9, `api repos/:repo/pulls/:n/files` 9, `api repos/:repo/rules/branches/main` 8, `api repos/:repo/pulls` 5, `pr merge` 5, `issue comment` 4, `workflow view` 4, `api repos/:repo/collaborators/yuma-seno/permission` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/get_issue` | 40 | 157 | 3.9 | `api graphql` 117, `issue view` 40 |
| `atomaton-github-mcp/get_job_log` | 150 | 150 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 150 |
| `atomaton-github-mcp/create_pr` | 11 | 127 | 11.5 | `api repos/:repo/issues/:n/comments` 31, `api graphql` 11, `api repos/:repo/issues/:n` 11, `api repos/:repo/issues/comments/:n` 11, `api repos/:repo/collaborators` 10, `api repos/:repo/pulls/:n/files` 10, `issue comment` 10, `pr create` 10, `run list` 10, `workflow run` 10, `api repos/:repo/actions/runs/:n/jobs` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/pulls` 1 |
| `atomaton-search-mcp/search_issues` | 10 | 127 | 12.7 | `api repos/:repo/issues/:n/comments` 62, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues` 27, `api rate_limit` 3 |
| `atomaton-github-mcp/commit_and_push` | 25 | 116 | 4.6 | `pr list` 25, `api repos/:repo/issues/:n/comments` 16, `api repos/:repo/pulls/:n/files` 16, `run list` 16, `workflow run` 16, `api graphql` 11, `api repos/:repo/actions/runs/:n/jobs` 4, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-public-mcp/read_public_thread` | 34 | 72 | 2.1 | `api repos/:repo/issues/:n` 34, `api repos/:repo/issues/:n/comments` 34, `api repos/:repo/pulls/:n/reviews` 4 |
| `atomaton-github-mcp/request_close_issue` | 6 | 67 | 11.2 | `api graphql` 24, `api repos/:repo/issues/:n` 13, `api repos/:repo/issues/:n/comments` 8, `issue comment` 7, `issue view` 6, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `issue close` 1, `workflow run` 1 |
| `atomaton-github-mcp/update_pr` | 14 | 65 | 4.6 | `api repos/:repo/collaborators` 13, `api repos/:repo/issues/:n` 13, `api repos/:repo/issues/:n/comments` 13, `pr edit` 13, `pr view` 13 |
| `atomaton-github-mcp/merge_base_into_branch` | 12 | 57 | 4.8 | `pr view` 12, `api repos/:repo/issues/:n/comments` 8, `api repos/:repo/pulls/:n/files` 8, `pr list` 8, `run list` 8, `workflow run` 8, `api repos/:repo/actions/runs/:n/jobs` 5 |
| `atomaton-github-mcp/get_pr` | 54 | 54 | 1.0 | `pr view` 54 |
| `atomaton-github-public-mcp/search_public_issues` | 23 | 46 | 2.0 | `api rate_limit` 23, `api search/issues` 23 |
| `atomaton-github-mcp/get_pr_diff` | 41 | 41 | 1.0 | `api repos/:repo/pulls/:n` 41 |
| `atomaton-github-mcp/get_workflow_run` | 19 | 38 | 2.0 | `api repos/:repo/actions/runs/:n` 19, `api repos/:repo/actions/runs/:n/jobs` 19 |
| `atomaton-github-mcp/get_pr_reviews` | 29 | 29 | 1.0 | `pr view` 29 |
| `atomaton-mcp-server/launch_sub_agent` | 2 | 27 | 13.5 | `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `issue comment` 1, `issue edit` 1, `label create` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/get_branch` | 11 | 11 | 1.0 | `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/main` 3, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_prs` | 7 | 10 | 1.4 | `pr list` 7, `api graphql` 3 |
| `atomaton-github-mcp/list_workflow_runs` | 9 | 9 | 1.0 | `api repos/:repo/actions/runs` 8, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 1 |
| `atomaton-github-mcp/create_sub_issue` | 1 | 9 | 9.0 | `api graphql` 3, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/:n` 1, `api repos/:repo/issues/:n/comments` 1, `issue create` 1, `issue list` 1, `label create` 1 |
| `atomaton-github-mcp/get_check_runs` | 7 | 7 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 903 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 324 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 241 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 193 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 118 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 75 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 33 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 30 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 15 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 8 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 8 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 7 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 5 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 4 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 3 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 2 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 1 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 645 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 132 |
| Atomaton Runner | `api graphql` | 102 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 77 |
| Atomaton Runner | `run list` | 68 |
| Atomaton Runner | `pr view` | 37 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 35 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 19 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 16 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 14 |
| Atomaton Runner | `issue view` | 14 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 13 |
| Atomaton Runner | `api rate_limit` | 10 |
| Atomaton Runner | `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` | 10 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 9 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 9 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 8 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 7 |
| Atomaton Runner | `workflow run` | 7 |
| Atomaton Runner | `api repos/:repo/collaborators` | 6 |
| Atomaton Runner | `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` | 6 |
| Atomaton Runner | `pr list` | 6 |
| Atomaton Runner | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 5 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 4 |
| Atomaton Runner | `label create` | 4 |
| Atomaton Runner | `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` | 3 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 3 |
| Atomaton Runner | `issue comment` | 3 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` | 2 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 2 |
| Atomaton Runner | `api repos/:repo/branches/main` | 1 |
| Atomaton Runner | `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/git/refs/heads/atomaton/issue-529` | 1 |
| Atomaton Runner | `api repos/:repo/pulls` | 1 |
| Atomaton Runner | `pr edit` | 1 |
| Atomaton Runner | `pr merge` | 1 |
| Atomaton Runner | `workflow view` | 1 |
| **Atomaton Patrol** | (all) | 195 |
| Atomaton Patrol | `api graphql` | 51 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 51 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 47 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 6 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 5 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `pr view` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` | 1 |
| **Atomaton Validate PR** | (all) | 134 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 24 |
| Atomaton Validate PR | `pr view` | 14 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 13 |
| Atomaton Validate PR | `run list` | 12 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 9 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |
| Atomaton Validate PR | `workflow run` | 7 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 6 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/069d2f3bf43b3c78c1104f59129dcddf606d81e8/check-runs` | 4 |
| Atomaton Validate PR | `workflow view` | 4 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 3 |
| Atomaton Validate PR | `api graphql` | 2 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 1 |
| Atomaton Validate PR | `issue comment` | 1 |
| **Atomaton Sub-Issue Closed** | (all) | 116 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/comments` | 77 |
| Atomaton Sub-Issue Closed | `api graphql` | 18 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n` | 10 |
| Atomaton Sub-Issue Closed | `api repos/:repo/collaborators/yuma-seno/permission` | 4 |
| Atomaton Sub-Issue Closed | `pr list` | 3 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Sub-Issue Closed | `issue comment` | 1 |
| **Atomaton Merge Queue** | (all) | 51 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n/comments` | 10 |
| Atomaton Merge Queue | `pr view` | 6 |
| Atomaton Merge Queue | `api graphql` | 5 |
| Atomaton Merge Queue | `api repos/:repo/pulls` | 3 |
| Atomaton Merge Queue | `api repos/:repo/pulls/:n/files` | 3 |
| Atomaton Merge Queue | `workflow run` | 3 |
| Atomaton Merge Queue | `api repos/:repo/actions/runs` | 2 |
| Atomaton Merge Queue | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |
| Atomaton Merge Queue | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n` | 2 |
| Atomaton Merge Queue | `api repos/:repo/rules/branches/main` | 2 |
| Atomaton Merge Queue | `issue comment` | 2 |
| Atomaton Merge Queue | `api repos/:repo/commits/069d2f3bf43b3c78c1104f59129dcddf606d81e8/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...069d2f3bf43b3c78c1104f59129dcddf606d81e8` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` | 1 |
| Atomaton Merge Queue | `api repos/:repo/git/refs/heads/atomaton/issue-514` | 1 |
| Atomaton Merge Queue | `api repos/:repo/merges` | 1 |
| Atomaton Merge Queue | `pr merge` | 1 |
| Atomaton Merge Queue | `run list` | 1 |
| Atomaton Merge Queue | `workflow view` | 1 |
| **Atomaton Manual Comment** | (all) | 44 |
| Atomaton Manual Comment | `run list` | 14 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 8 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 5 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 3 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/files` | 2 |
| Atomaton Manual Comment | `pr view` | 2 |
| Atomaton Manual Comment | `workflow run` | 2 |
| **Atomaton Check** | (all) | 24 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 4 |
| Atomaton Check | `pr view` | 4 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 3 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 3 |
| Atomaton Check | `run list` | 3 |
| Atomaton Check | `workflow run` | 3 |
| Atomaton Check | `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/069d2f3bf43b3c78c1104f59129dcddf606d81e8/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` | 1 |
| **Atomaton Deploy** | (all) | 6 |
| Atomaton Deploy | `api repos/:repo/git/matching-refs/tags` | 4 |
| Atomaton Deploy | `api repos/:repo/rules/branches/main` | 2 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |

Total: 1217 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-25 17:00 | 127 | 4407 | 904 | Atomaton Validate PR: 650, Atomaton Check: 123, Atomaton Runner: 2109, Atomaton Patrol: 763, Atomaton PR Closed: 58, Atomaton Merge Queue: 114, Atomaton Entry: 2, Atomaton Sub-Issue Closed: 169, Atomaton Manual Comment: 359, Atomaton Deploy: 23, Atomaton Deploy Entry: 5, Atomaton Update: 19, Atomaton PR Entry: 9, Atomaton New Release: 4 |
| 2026-12-25 18:00 | 42 | 2666 | 518 | Atomaton Check: 52, Atomaton Patrol: 492, Atomaton Validate PR: 212, Atomaton Sub-Issue Closed: 36, Atomaton Manual Comment: 17, Atomaton Deploy: 3, Atomaton Runner: 1852, Atomaton New Release: 2 |
| 2026-12-25 19:00 | 9 | 486 | 140 | Atomaton Validate PR: 43, Atomaton Patrol: 325, Atomaton Check: 7, Atomaton Runner: 109, Atomaton New Release: 2 |
| 2026-12-25 20:00 | 3 | 262 | 100 | Atomaton Patrol: 260, Atomaton New Release: 2 |
| 2026-12-25 21:00 | 3 | 262 | 100 | Atomaton Patrol: 260, Atomaton New Release: 2 |
| 2026-12-25 22:00 | 32 | 1217 | 290 | Atomaton Patrol: 195, Atomaton Manual Comment: 44, Atomaton Validate PR: 134, Atomaton Merge Queue: 51, Atomaton Sub-Issue Closed: 116, Atomaton Deploy: 6, Atomaton Check: 24, Atomaton Runner: 645, Atomaton New Release: 2 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-25 17:00 | 3204 / 5000 | 4608 / 5000 | 24 / 30 | 10 / 10 | 4784 / 5000 | 4868 / 5000 |
| 2026-12-25 18:00 | 4096 / 5000 | 4811 / 5000 | 30 / 30 | 9 / 10 | unknown | unknown |
| 2026-12-25 19:00 | 4602 / 5000 | 4958 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 20:00 | 4984 / 5000 | 4972 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 21:00 | 4981 / 5000 | 4972 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 22:00 | 4722 / 5000 | 4890 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51855936005#1** |  |  | 136 | 39 | 40 | 18 |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 31 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 19 |  |  |  |
| 51855936005 | Atomaton Runner / run | `run list` | 18 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api graphql` | 13 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 51855936005 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 4 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` | 3 |  |  |  |
| 51855936005 | Atomaton Runner / run | `workflow run` | 3 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` | 2 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51855936005 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` | 1 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51855936005 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51855936005 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 51855936005 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| **51856664753#1** |  |  | 19 | 4 |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` | 2 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51856711969#1** |  |  | 19 | 4 |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` | 2 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51856970304#1** |  |  | 3 | 0 |  |  |
| 51856970304 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51856970304 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51856970304 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| **51856482489#1** |  |  | 157 | 35 | 40 | 17 |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 30 |  |  |  |
| 51856482489 | Atomaton Runner / run | `run list` | 18 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api graphql` | 17 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 16 |  |  |  |
| 51856482489 | Atomaton Runner / run | `pr view` | 12 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` | 7 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 7 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 4 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` | 4 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 4 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 51856482489 | Atomaton Runner / run | `workflow run` | 3 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 2 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/git/refs/heads/atomaton/issue-529` | 1 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 51856482489 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51856482489 | Atomaton Runner / run | `issue view` | 1 |  |  |  |
| 51856482489 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 51856482489 | Atomaton Runner / run | `pr merge` | 1 |  |  |  |
| 51856482489 | Atomaton Runner / run | `workflow view` | 1 |  |  |  |
| **51855618812#1** |  |  | 167 | 24 | 120 | 49 |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 39 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api graphql` | 30 |  |  |  |
| 51855618812 | Atomaton Runner / run | `pr view` | 15 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 14 |  |  |  |
| 51855618812 | Atomaton Runner / run | `issue view` | 9 |  |  |  |
| 51855618812 | Atomaton Runner / run | `run list` | 8 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 5 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 5 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 5 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 3 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` | 3 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 3 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 3 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 51855618812 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51855618812 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 51855618812 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 51855618812 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 51855618812 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **51857094759#1** |  |  | 19 | 1 |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `issue comment` | 2 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `pr view` | 2 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api graphql` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/merges` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `run list` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `workflow run` | 1 |  |  |  |
| **51857154405#1** |  |  | 8 | 1 |  |  |
| 51857154405 | Atomaton Validate PR / validate | `api repos/:repo/commits/069d2f3bf43b3c78c1104f59129dcddf606d81e8/check-runs` | 2 |  |  |  |
| 51857154405 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51857154405 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51857154405 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51857154405 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51857154405 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51857154405 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51857244574#1** |  |  | 7 | 0 |  |  |
| 51857244574 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51857244574 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51857244574 | Atomaton Check / signal-validation | `api repos/:repo/commits/069d2f3bf43b3c78c1104f59129dcddf606d81e8/check-runs` | 1 |  |  |  |
| 51857244574 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51857244574 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 51857244574 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 51857244574 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **51856983175#1** |  |  | 92 | 21 | 33 | 21 |
| 51856983175 | Atomaton Runner / run | `api graphql` | 21 |  |  |  |
| 51856983175 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 16 |  |  |  |
| 51856983175 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 14 |  |  |  |
| 51856983175 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 51856983175 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 6 |  |  |  |
| 51856983175 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 5 |  |  |  |
| 51856983175 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51856983175 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` | 2 |  |  |  |
| 51856983175 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51856983175 | Atomaton Runner / run | `issue view` | 2 |  |  |  |
| 51856983175 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51856983175 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51856983175 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51856983175 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 51856983175 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51856983175 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51856983175 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 51856983175 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 51856983175 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 51856983175 | Atomaton Runner / run | `pr view` | 1 |  |  |  |
| **51857322839#1** |  |  | 76 | 51 |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / branch-guard | `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / stop-run | `api graphql` | 3 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / stop-run | `pr list` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / strip-turn-labels | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / dashboard | `api graphql` | 2 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / check | `api graphql` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/issues/:n/comments` | 57 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / prune | `api graphql` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| **51857321472#1** |  |  | 3 | 0 |  |  |
| 51857321472 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51857321472 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51857321472 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **51857486403#1** |  |  | 19 | 3 |  |  |
| 51857486403 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/commits/069d2f3bf43b3c78c1104f59129dcddf606d81e8/check-runs` | 2 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51857582987#1** |  |  | 32 | 4 |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n/comments` | 8 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api graphql` | 4 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `pr view` | 4 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 2 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `workflow run` | 2 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/commits/069d2f3bf43b3c78c1104f59129dcddf606d81e8/check-runs` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/compare/main...069d2f3bf43b3c78c1104f59129dcddf606d81e8` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/git/refs/heads/atomaton/issue-514` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `pr merge` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `workflow view` | 1 |  |  |  |
| **51857640069#1** |  |  | 3 | 0 |  |  |
| 51857640069 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51857640069 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51857640069 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| **51857648492#1** |  |  | 93 | 21 | 19 | 14 |
| 51857648492 | Atomaton Runner / run | `api graphql` | 21 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 16 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 14 |  |  |  |
| 51857648492 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 6 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 5 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` | 2 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51857648492 | Atomaton Runner / run | `issue view` | 2 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api repos/:repo/branches/main` | 1 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51857648492 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51857648492 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 51857648492 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 51857648492 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 51857648492 | Atomaton Runner / run | `pr view` | 1 |  |  |  |
| **51857982597#1** |  |  | 54 | 0 | 72 | 9 |
| 51857982597 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51857982597 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 46 |  |  |  |
| 51857982597 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51857982597 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51857982597 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51857982597 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51857981603#1** |  |  | 40 | 10 |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / branch-guard | `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` | 1 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / check | `api graphql` | 1 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / dashboard | `api graphql` | 2 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / stop-run | `api graphql` | 7 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n/comments` | 5 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / stop-run | `pr list` | 2 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / stop-run | `issue comment` | 1 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / prune | `api graphql` | 1 |  |  |  |
| 51857981603 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| **51857980914#1** |  |  | 3 | 0 |  |  |
| 51857980914 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51857980914 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51857980914 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **51857985260#1** |  |  | 10 | 2 |  |  |
| 51857985260 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51857985260 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51857985260 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51857985260 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51857985260 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |

# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-26.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 502 | 0% | 23 | 3,705 | 3 | 5.0 |
| Last 30 days | 1,582 | 1.2% | 63 | 6,191 | 7 | 8.0 |
| Last year | 1,582 | 1.2% | 63 | 6,191 | 7 | 8.0 |
| All time | 1,582 | 1.2% | 63 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,563 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

137 sessions.

**Ran to an end without a report:** 35 of 137 sessions whose last run the core recorded as `completed` — 25.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**146,990,811 tokens** over 332 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.2% of that prompt was served from cache**, over the 329 of 332 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 122,257 | 919,681 | 3,814,774 | 20,816,851 | 146,990,811 |
| messages per session | 62 | 146 | 353 | 361 | 10,125 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 61 | 44.5% |
| `atomaton` | 39 | 28.5% |
| `engineer` | 31 | 22.6% |
| `architect` | 5 | 3.6% |
| `designer` | 1 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,019 | 23 | 4 | 2.3% |
| `bash` | 642 | 35 | 31 | 5.5% |
| `grep` | 527 | 25 | 0 | 4.7% |
| `edit` | 193 | 5 | 1 | 2.6% |
| `load_skill` | 146 | 2 | 0 | 1.4% |
| `check_merge_readiness` | 145 | 0 | 1 | 0% |
| `get_job_log` | 142 | 1 | 0 | 0.7% |
| `get_pr` | 85 | 0 | 0 | 0% |
| `commit_and_push` | 74 | 0 | 0 | 0% |
| `get_issue_comments` | 71 | 0 | 0 | 0% |
| `get_issue` | 66 | 1 | 0 | 1.5% |
| `get_pr_diff` | 62 | 0 | 0 | 0% |
| `create_pr` | 57 | 13 | 0 | 22.8% |
| `get_workflow_run` | 45 | 11 | 0 | 24.4% |
| `glob` | 39 | 1 | 0 | 2.6% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `fetch` | 36 | 2 | 0 | 5.6% |
| `list_workflow_runs` | 35 | 0 | 0 | 0% |
| `get_check_runs` | 34 | 0 | 0 | 0% |
| `merge_pr` | 34 | 0 | 0 | 0% |
| `request_close_issue` | 33 | 2 | 0 | 6.1% |
| `get_branch` | 27 | 0 | 0 | 0% |
| `get_pr_reviews` | 26 | 0 | 0 | 0% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `list` | 24 | 1 | 0 | 4.2% |
| `merge_base_into_branch` | 23 | 0 | 3 | 0% |
| `write` | 22 | 1 | 0 | 4.5% |
| `create_sub_issue` | 21 | 1 | 0 | 4.8% |
| `update_pr` | 21 | 3 | 0 | 14.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `search_code` | 18 | 0 | 0 | 0% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `search_issues` | 15 | 0 | 0 | 0% |
| `delegate_readonly` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 14 | 2 | 0 | 14.3% |
| `delegate` | 10 | 0 | 0 | 0% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `search_remote_code` | 3 | 0 | 0 | 0% |
| `sync_branch` | 3 | 1 | 0 | 33.3% |
| `create_root_issue` | 2 | 0 | 0 | 0% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `publish_draft` | 2 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 475 | 74% |
| `edit` | 118 | 18.4% |
| `open` | 23 | 3.6% |
| `search` | 15 | 2.3% |
| `verify` | 11 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 68 | 46.6% |
| `testing` | 39 | 26.7% |
| `object-design` | 32 | 21.9% |
| `invariant-shape` | 3 | 2.1% |
| `screenshot` | 2 | 1.4% |
| `environment` | 1 | 0.7% |
| `reference-repos` | 1 | 0.7% |

## Last 30 days

592 sessions.

**Ran to an end without a report:** 150 of 586 sessions whose last run the core recorded as `completed` — 25.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**910,197,186 tokens** over 833 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 829 of 833 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 450,951 | 2,563,450 | 10,830,366 | 27,016,300 | 910,197,186 |
| messages per session | 78 | 206 | 353 | 1,458 | 59,600 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 225 | 38% |
| `engineer` | 177 | 29.9% |
| `atomaton` | 169 | 28.5% |
| `architect` | 16 | 2.7% |
| `designer` | 5 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,078 | 355 | 215 | 3.2% |
| `read` | 5,583 | 66 | 6 | 1.2% |
| `grep` | 3,180 | 46 | 1 | 1.4% |
| `edit` | 2,001 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 468 | 1 | 1 | 0.2% |
| `get_issue_comments` | 458 | 1 | 1 | 0.2% |
| `get_pr` | 426 | 2 | 0 | 0.5% |
| `commit_and_push` | 401 | 27 | 0 | 6.7% |
| `load_skill` | 392 | 2 | 0 | 0.5% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `get_issue` | 359 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `create_pr` | 293 | 37 | 0 | 12.6% |
| `write` | 292 | 14 | 0 | 4.8% |
| `get_pr_diff` | 242 | 1 | 0 | 0.4% |
| `get_branch` | 215 | 1 | 0 | 0.5% |
| `glob` | 209 | 1 | 0 | 0.5% |
| `merge_pr` | 202 | 1 | 0 | 0.5% |
| `request_close_issue` | 194 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 177 | 0 | 0 | 0% |
| `get_job_log` | 143 | 1 | 0 | 0.7% |
| `update_pr` | 115 | 8 | 0 | 7% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 69 | 0 | 0 | 0% |
| `merge_base_into_branch` | 66 | 6 | 3 | 9.1% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 59 | 0 | 0 | 0% |
| `get_workflow_run` | 46 | 11 | 0 | 23.9% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 35 | 0 | 0 | 0% |
| `publish_draft` | 29 | 0 | 0 | 0% |
| `delegate` | 27 | 1 | 0 | 3.7% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `create_root_issue` | 22 | 2 | 0 | 9.1% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 13 | 0 | 0 | 0% |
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
| `other` | 7,450 | 67.3% |
| `edit` | 1,330 | 12% |
| `verify` | 973 | 8.8% |
| `search` | 875 | 7.9% |
| `open` | 450 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 279 | 71.2% |
| `testing` | 39 | 9.9% |
| `object-design` | 32 | 8.2% |
| `web-search` | 18 | 4.6% |
| `invariant-shape` | 7 | 1.8% |
| `environment` | 5 | 1.3% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `screenshot` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## Last year

592 sessions.

**Ran to an end without a report:** 150 of 586 sessions whose last run the core recorded as `completed` — 25.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**910,197,186 tokens** over 833 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 829 of 833 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 450,951 | 2,563,450 | 10,830,366 | 27,016,300 | 910,197,186 |
| messages per session | 78 | 206 | 353 | 1,458 | 59,600 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 225 | 38% |
| `engineer` | 177 | 29.9% |
| `atomaton` | 169 | 28.5% |
| `architect` | 16 | 2.7% |
| `designer` | 5 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,078 | 355 | 215 | 3.2% |
| `read` | 5,583 | 66 | 6 | 1.2% |
| `grep` | 3,180 | 46 | 1 | 1.4% |
| `edit` | 2,001 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 468 | 1 | 1 | 0.2% |
| `get_issue_comments` | 458 | 1 | 1 | 0.2% |
| `get_pr` | 426 | 2 | 0 | 0.5% |
| `commit_and_push` | 401 | 27 | 0 | 6.7% |
| `load_skill` | 392 | 2 | 0 | 0.5% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `get_issue` | 359 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `create_pr` | 293 | 37 | 0 | 12.6% |
| `write` | 292 | 14 | 0 | 4.8% |
| `get_pr_diff` | 242 | 1 | 0 | 0.4% |
| `get_branch` | 215 | 1 | 0 | 0.5% |
| `glob` | 209 | 1 | 0 | 0.5% |
| `merge_pr` | 202 | 1 | 0 | 0.5% |
| `request_close_issue` | 194 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 177 | 0 | 0 | 0% |
| `get_job_log` | 143 | 1 | 0 | 0.7% |
| `update_pr` | 115 | 8 | 0 | 7% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 69 | 0 | 0 | 0% |
| `merge_base_into_branch` | 66 | 6 | 3 | 9.1% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 59 | 0 | 0 | 0% |
| `get_workflow_run` | 46 | 11 | 0 | 23.9% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 35 | 0 | 0 | 0% |
| `publish_draft` | 29 | 0 | 0 | 0% |
| `delegate` | 27 | 1 | 0 | 3.7% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `create_root_issue` | 22 | 2 | 0 | 9.1% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 13 | 0 | 0 | 0% |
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
| `other` | 7,450 | 67.3% |
| `edit` | 1,330 | 12% |
| `verify` | 973 | 8.8% |
| `search` | 875 | 7.9% |
| `open` | 450 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 279 | 71.2% |
| `testing` | 39 | 9.9% |
| `object-design` | 32 | 8.2% |
| `web-search` | 18 | 4.6% |
| `invariant-shape` | 7 | 1.8% |
| `environment` | 5 | 1.3% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `screenshot` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## All time

621 sessions.

**Ran to an end without a report:** 150 of 586 sessions whose last run the core recorded as `completed` — 25.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 29 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**910,197,186 tokens** over 833 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 829 of 833 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 450,951 | 2,563,450 | 10,830,366 | 27,016,300 | 910,197,186 |
| messages per session | 75 | 204 | 350 | 1,458 | 59,775 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 234 | 37.7% |
| `engineer` | 193 | 31.1% |
| `atomaton` | 170 | 27.4% |
| `architect` | 16 | 2.6% |
| `designer` | 6 | 1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,078 | 355 | 215 | 3.2% |
| `read` | 5,583 | 66 | 6 | 1.2% |
| `grep` | 3,180 | 46 | 1 | 1.4% |
| `edit` | 2,001 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 468 | 1 | 1 | 0.2% |
| `get_issue_comments` | 458 | 1 | 1 | 0.2% |
| `get_pr` | 426 | 2 | 0 | 0.5% |
| `commit_and_push` | 401 | 27 | 0 | 6.7% |
| `load_skill` | 392 | 2 | 0 | 0.5% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `get_issue` | 359 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `create_pr` | 293 | 37 | 0 | 12.6% |
| `write` | 292 | 14 | 0 | 4.8% |
| `get_pr_diff` | 242 | 1 | 0 | 0.4% |
| `get_branch` | 215 | 1 | 0 | 0.5% |
| `glob` | 209 | 1 | 0 | 0.5% |
| `merge_pr` | 202 | 1 | 0 | 0.5% |
| `request_close_issue` | 194 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 177 | 0 | 0 | 0% |
| `get_job_log` | 143 | 1 | 0 | 0.7% |
| `update_pr` | 115 | 8 | 0 | 7% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 69 | 0 | 0 | 0% |
| `merge_base_into_branch` | 66 | 6 | 3 | 9.1% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 59 | 0 | 0 | 0% |
| `get_workflow_run` | 46 | 11 | 0 | 23.9% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 35 | 0 | 0 | 0% |
| `publish_draft` | 29 | 0 | 0 | 0% |
| `delegate` | 27 | 1 | 0 | 3.7% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `create_root_issue` | 22 | 2 | 0 | 9.1% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 13 | 0 | 0 | 0% |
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
| `other` | 7,450 | 67.3% |
| `edit` | 1,330 | 12% |
| `verify` | 973 | 8.8% |
| `search` | 875 | 7.9% |
| `open` | 450 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 279 | 71.2% |
| `testing` | 39 | 9.9% |
| `object-design` | 32 | 8.2% |
| `web-search` | 18 | 4.6% |
| `invariant-shape` | 7 | 1.8% |
| `environment` | 5 | 1.3% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `screenshot` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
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
| `atomaton-github-mcp/check_merge_readiness` | 52 | 483 | 9.3 | `pr view` 59, `api graphql` 54, `api repos/:repo/actions/runs` 52, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 52, `api repos/:repo/issues/:n/comments` 52, `api repos/:repo/pulls/:n/files` 52, `api repos/:repo/rules/branches/main` 49, `api repos/:repo/collaborators/yuma-seno/permission` 6, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1 |
| `atomaton-github-mcp/get_issue_comments` | 84 | 284 | 3.4 | `api graphql` 200, `issue view` 84 |
| `atomaton-github-mcp/merge_pr` | 10 | 219 | 21.9 | `api repos/:repo/issues/:n/comments` 56, `api graphql` 32, `workflow run` 15, `api repos/:repo/issues/:n` 13, `pr view` 12, `api repos/:repo/actions/runs` 10, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10, `api repos/:repo/pulls/:n/files` 10, `api repos/:repo/rules/branches/main` 9, `api repos/:repo/pulls` 6, `pr merge` 6, `workflow view` 5, `api repos/:repo/collaborators/yuma-seno/permission` 4, `issue comment` 4, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/create_pr` | 14 | 164 | 11.7 | `api repos/:repo/issues/:n/comments` 40, `api graphql` 14, `api repos/:repo/issues/:n` 14, `api repos/:repo/issues/comments/:n` 14, `api repos/:repo/collaborators` 13, `api repos/:repo/pulls/:n/files` 13, `issue comment` 13, `pr create` 13, `run list` 13, `workflow run` 13, `api repos/:repo/actions/runs/:n/jobs` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-mcp/get_issue` | 41 | 162 | 4.0 | `api graphql` 121, `issue view` 41 |
| `atomaton-github-mcp/get_job_log` | 153 | 153 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 153 |
| `atomaton-search-mcp/search_issues` | 11 | 137 | 12.5 | `api repos/:repo/issues/:n/comments` 71, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues` 28, `api rate_limit` 3 |
| `atomaton-github-mcp/commit_and_push` | 30 | 135 | 4.5 | `pr list` 30, `api repos/:repo/issues/:n/comments` 18, `api repos/:repo/pulls/:n/files` 18, `run list` 18, `workflow run` 18, `api graphql` 14, `api repos/:repo/actions/runs/:n/jobs` 4, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/refs` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-mcp/update_pr` | 16 | 75 | 4.7 | `api repos/:repo/collaborators` 15, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `pr edit` 15, `pr view` 15 |
| `atomaton-github-mcp/request_close_issue` | 7 | 74 | 10.6 | `api graphql` 26, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 8, `issue comment` 8, `issue view` 7, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `issue close` 1, `workflow run` 1 |
| `atomaton-github-public-mcp/read_public_thread` | 34 | 72 | 2.1 | `api repos/:repo/issues/:n` 34, `api repos/:repo/issues/:n/comments` 34, `api repos/:repo/pulls/:n/reviews` 4 |
| `atomaton-github-mcp/get_pr` | 61 | 61 | 1.0 | `pr view` 61 |
| `atomaton-github-mcp/merge_base_into_branch` | 13 | 59 | 4.5 | `pr view` 12, `api repos/:repo/issues/:n/comments` 8, `api repos/:repo/pulls/:n/files` 8, `pr list` 8, `run list` 8, `workflow run` 8, `api repos/:repo/actions/runs/:n/jobs` 5, `api graphql` 2 |
| `atomaton-github-public-mcp/search_public_issues` | 23 | 46 | 2.0 | `api rate_limit` 23, `api search/issues` 23 |
| `atomaton-github-mcp/get_workflow_run` | 22 | 44 | 2.0 | `api repos/:repo/actions/runs/:n` 22, `api repos/:repo/actions/runs/:n/jobs` 22 |
| `atomaton-github-mcp/get_pr_diff` | 43 | 43 | 1.0 | `api repos/:repo/pulls/:n` 43 |
| `atomaton-github-mcp/get_pr_reviews` | 31 | 31 | 1.0 | `pr view` 31 |
| `atomaton-mcp-server/launch_sub_agent` | 2 | 27 | 13.5 | `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `issue comment` 1, `issue edit` 1, `label create` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/create_root_issue` | 1 | 15 | 15.0 | `api repos/:repo/issues/:n/comments` 5, `api graphql` 3, `api repos/:repo/issues/:n` 2, `issue list` 2, `api repos/:repo/collaborators` 1, `issue create` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_branch` | 13 | 13 | 1.0 | `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_workflow_runs` | 10 | 10 | 1.0 | `api repos/:repo/actions/runs` 9, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 1 |
| `atomaton-github-mcp/list_prs` | 7 | 10 | 1.4 | `pr list` 7, `api graphql` 3 |
| `atomaton-github-mcp/create_sub_issue` | 1 | 9 | 9.0 | `api graphql` 3, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/:n` 1, `api repos/:repo/issues/:n/comments` 1, `issue create` 1, `issue list` 1, `label create` 1 |
| `atomaton-github-mcp/get_check_runs` | 7 | 7 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 943 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 338 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 282 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 227 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 146 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 77 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 33 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 30 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 16 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 15 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 9 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 8 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 8 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 5 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 4 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 3 | 0 | 0.0 |  |
| `atomaton-attachments-mcp/publish_draft` | 1 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 1 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 824 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 194 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 109 |
| Atomaton Runner | `api graphql` | 106 |
| Atomaton Runner | `run list` | 105 |
| Atomaton Runner | `pr view` | 43 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 27 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 25 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 23 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 21 |
| Atomaton Runner | `workflow run` | 16 |
| Atomaton Runner | `api rate_limit` | 14 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 14 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 13 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 13 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 12 |
| Atomaton Runner | `api repos/:repo/collaborators` | 11 |
| Atomaton Runner | `pr list` | 11 |
| Atomaton Runner | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 9 |
| Atomaton Runner | `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` | 8 |
| Atomaton Runner | `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` | 5 |
| Atomaton Runner | `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` | 5 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 5 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 5 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 4 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` | 3 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` | 2 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 2 |
| Atomaton Runner | `issue comment` | 2 |
| Atomaton Runner | `label create` | 2 |
| Atomaton Runner | `pr create` | 2 |
| Atomaton Runner | `pr edit` | 2 |
| **Atomaton Validate PR** | (all) | 253 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 40 |
| Atomaton Validate PR | `run list` | 28 |
| Atomaton Validate PR | `pr view` | 23 |
| Atomaton Validate PR | `api graphql` | 21 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 18 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 16 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 14 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 13 |
| Atomaton Validate PR | `workflow run` | 11 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 10 |
| Atomaton Validate PR | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 10 |
| Atomaton Validate PR | `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` | 10 |
| Atomaton Validate PR | `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` | 8 |
| Atomaton Validate PR | `workflow view` | 8 |
| Atomaton Validate PR | `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` | 7 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 5 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` | 2 |
| Atomaton Validate PR | `issue comment` | 2 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 1 |
| **Atomaton Patrol** | (all) | 156 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 62 |
| Atomaton Patrol | `api graphql` | 32 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 23 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 3 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 3 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` | 1 |
| Atomaton Patrol | `pr view` | 1 |
| **Atomaton Entry** | (all) | 126 |
| Atomaton Entry | `api repos/:repo/issues/:n/comments` | 40 |
| Atomaton Entry | `api graphql` | 30 |
| Atomaton Entry | `api repos/:repo/issues/:n` | 21 |
| Atomaton Entry | `run list` | 12 |
| Atomaton Entry | `api repos/:repo/issues/comments/:n` | 3 |
| Atomaton Entry | `api rate_limit` | 2 |
| Atomaton Entry | `api repos/:repo/collaborators` | 2 |
| Atomaton Entry | `api repos/:repo/issues/:n/labels` | 2 |
| Atomaton Entry | `issue list` | 2 |
| Atomaton Entry | `issue view` | 2 |
| Atomaton Entry | `label create` | 2 |
| Atomaton Entry | `api repos/:repo/actions/runs/:n` | 1 |
| Atomaton Entry | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Entry | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |
| Atomaton Entry | `api repos/:repo/issues` | 1 |
| Atomaton Entry | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Entry | `issue create` | 1 |
| Atomaton Entry | `pr list` | 1 |
| Atomaton Entry | `workflow run` | 1 |
| **Atomaton Manual Comment** | (all) | 103 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 26 |
| Atomaton Manual Comment | `api graphql` | 22 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 17 |
| Atomaton Manual Comment | `run list` | 16 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 10 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 3 |
| Atomaton Manual Comment | `api rate_limit` | 2 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 1 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 1 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Manual Comment | `label create` | 1 |
| Atomaton Manual Comment | `pr list` | 1 |
| Atomaton Manual Comment | `workflow run` | 1 |
| **Atomaton Check** | (all) | 32 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 5 |
| Atomaton Check | `pr view` | 5 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 4 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 4 |
| Atomaton Check | `run list` | 4 |
| Atomaton Check | `workflow run` | 4 |
| Atomaton Check | `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` | 3 |
| Atomaton Check | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |

Total: 1496 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-26 08:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-26 09:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-26 10:00 | 3 | 65 | 0 | Atomaton Patrol: 63, Atomaton New Release: 2 |
| 2026-12-26 11:00 | 3 | 63 | 0 | Atomaton Patrol: 61, Atomaton New Release: 2 |
| 2026-12-26 12:00 | 9 | 327 | 66 | Atomaton Patrol: 62, Atomaton New Release: 2, Atomaton Entry: 1, Atomaton Manual Comment: 103, Atomaton Validate PR: 48, Atomaton Check: 7, Atomaton Runner: 104 |
| 2026-12-26 13:00 | 34 | 1233 | 269 | Atomaton Validate PR: 205, Atomaton Check: 25, Atomaton Patrol: 156, Atomaton Entry: 125, Atomaton Runner: 720, Atomaton New Release: 2 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-26 08:00 | 4989 / 5000 | 4994 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 09:00 | 4987 / 5000 | 4991 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 10:00 | 4990 / 5000 | 4996 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 11:00 | 4984 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 12:00 | 4928 / 5000 | 4968 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 13:00 | 4767 / 5000 | 4925 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51952197051#1** |  |  | 125 | 34 | 24 | 7 |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 24 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 16 |  |  |  |
| 51952197051 | Atomaton Runner / run | `run list` | 15 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api graphql` | 14 |  |  |  |
| 51952197051 | Atomaton Runner / run | `pr view` | 10 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 5 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 5 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 4 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` | 3 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51952197051 | Atomaton Runner / run | `workflow run` | 2 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 1 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51952197051 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51952197051 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **51952758890#1** |  |  | 8 | 1 |  |  |
| 51952758890 | Atomaton Validate PR / validate | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 2 |  |  |  |
| 51952758890 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51952758890 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51952758890 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51952758890 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51952758890 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51952758890 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51952858983#1** |  |  | 7 | 0 |  |  |
| 51952858983 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51952858983 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51952858983 | Atomaton Check / signal-validation | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 1 |  |  |  |
| 51952858983 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51952858983 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 51952858983 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 51952858983 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **51953150987#1** |  |  | 22 | 6 |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 2 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51953319453#1** |  |  | 8 | 1 |  |  |
| 51953319453 | Atomaton Validate PR / validate | `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` | 2 |  |  |  |
| 51953319453 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51953319453 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51953319453 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51953319453 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51953319453 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51953319453 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51953415544#1** |  |  | 0 | 0 |  |  |
| **51952583682#1** |  |  | 131 | 34 | 29 | 13 |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 35 |  |  |  |
| 51952583682 | Atomaton Runner / run | `run list` | 18 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 17 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api graphql` | 13 |  |  |  |
| 51952583682 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 4 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` | 3 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 51952583682 | Atomaton Runner / run | `workflow run` | 3 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` | 2 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51952583682 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 1 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51952583682 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51952583682 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| **51953654961#1** |  |  | 1 | 0 |  |  |
| 51953654961 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 1 |  |  |  |
| **51953645482#1** |  |  | 7 | 1 |  |  |
| 51953645482 | Atomaton Validate PR / validate | `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` | 2 |  |  |  |
| 51953645482 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51953645482 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51953645482 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51953645482 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51953645482 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **51953863465#1** |  |  | 124 | 19 | 51 | 25 |
| 51953863465 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51953863465 | Atomaton Entry / route | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51953863465 | Atomaton Entry / run | `api repos/:repo/issues/:n/comments` | 40 |  |  |  |
| 51953863465 | Atomaton Entry / run | `api graphql` | 30 |  |  |  |
| 51953863465 | Atomaton Entry / run | `api repos/:repo/issues/:n` | 17 |  |  |  |
| 51953863465 | Atomaton Entry / run | `run list` | 12 |  |  |  |
| 51953863465 | Atomaton Entry / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 51953863465 | Atomaton Entry / run | `api rate_limit` | 2 |  |  |  |
| 51953863465 | Atomaton Entry / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 51953863465 | Atomaton Entry / run | `api repos/:repo/issues/:n/labels` | 2 |  |  |  |
| 51953863465 | Atomaton Entry / run | `issue list` | 2 |  |  |  |
| 51953863465 | Atomaton Entry / run | `issue view` | 2 |  |  |  |
| 51953863465 | Atomaton Entry / run | `label create` | 2 |  |  |  |
| 51953863465 | Atomaton Entry / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51953863465 | Atomaton Entry / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 51953863465 | Atomaton Entry / run | `api repos/:repo/issues` | 1 |  |  |  |
| 51953863465 | Atomaton Entry / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 51953863465 | Atomaton Entry / run | `issue create` | 1 |  |  |  |
| 51953863465 | Atomaton Entry / run | `pr list` | 1 |  |  |  |
| 51953863465 | Atomaton Entry / run | `workflow run` | 1 |  |  |  |
| **51953900376#1** |  |  | 7 | 1 |  |  |
| 51953900376 | Atomaton Validate PR / validate | `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` | 2 |  |  |  |
| 51953900376 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51953900376 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51953900376 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51953900376 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51953900376 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **51953445583#1** |  |  | 127 | 35 | 27 | 5 |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 25 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api graphql` | 16 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 16 |  |  |  |
| 51953445583 | Atomaton Runner / run | `run list` | 16 |  |  |  |
| 51953445583 | Atomaton Runner / run | `pr view` | 9 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` | 5 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 5 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 3 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` | 3 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 51953445583 | Atomaton Runner / run | `workflow run` | 3 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51953445583 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51953445583 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **51954084615#1** |  |  | 7 | 1 |  |  |
| 51954084615 | Atomaton Validate PR / validate | `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` | 2 |  |  |  |
| 51954084615 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51954084615 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51954084615 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51954084615 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51954084615 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **51954780364#1** |  |  | 8 | 1 |  |  |
| 51954780364 | Atomaton Validate PR / validate | `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` | 2 |  |  |  |
| 51954780364 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51954780364 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51954780364 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51954780364 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51954780364 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51954780364 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51954463904#1** |  |  | 81 | 16 | 28 | 15 |
| 51954463904 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 19 |  |  |  |
| 51954463904 | Atomaton Runner / run | `api graphql` | 18 |  |  |  |
| 51954463904 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 13 |  |  |  |
| 51954463904 | Atomaton Runner / run | `run list` | 9 |  |  |  |
| 51954463904 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 5 |  |  |  |
| 51954463904 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51954463904 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51954463904 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 51954463904 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` | 2 |  |  |  |
| 51954463904 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 51954463904 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51954463904 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51954463904 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51954463904 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 51954463904 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 51954463904 | Atomaton Runner / run | `pr create` | 1 |  |  |  |
| 51954463904 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **51954891297#1** |  |  | 0 | 0 |  |  |
| **51954903341#1** |  |  | 56 | 0 | 50 | 6 |
| 51954903341 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51954903341 | Atomaton Patrol / prune-rescue | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51954903341 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 47 |  |  |  |
| 51954903341 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51954903341 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51954903341 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51954903341 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51955003962#1** |  |  | 39 | 9 |  |  |
| 51955003962 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 9 |  |  |  |
| 51955003962 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 51955003962 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 51955003962 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51955003962 | Atomaton Validate PR / validate | `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` | 3 |  |  |  |
| 51955003962 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 2 |  |  |  |
| 51955003962 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51955003962 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51955003962 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51955003962 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51955003962 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51955109863#1** |  |  | 36 | 9 |  |  |
| 51955109863 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 9 |  |  |  |
| 51955109863 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 51955109863 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 51955109863 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51955109863 | Atomaton Validate PR / validate | `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` | 2 |  |  |  |
| 51955109863 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51955109863 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51955109863 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51955109863 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51955109863 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51955269784#1** |  |  | 8 | 1 |  |  |
| 51955269784 | Atomaton Validate PR / validate | `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` | 2 |  |  |  |
| 51955269784 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51955269784 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51955269784 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51955269784 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51955269784 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51955269784 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |

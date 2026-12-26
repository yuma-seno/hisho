# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-26.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 541 | 0% | 28 | 3,705 | 4 | 5.4 |
| Last 30 days | 1,622 | 1.2% | 63 | 6,191 | 7 | 8.0 |
| Last year | 1,622 | 1.2% | 63 | 6,191 | 7 | 8.0 |
| All time | 1,622 | 1.2% | 63 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,603 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

152 sessions.

**Ran to an end without a report:** 37 of 152 sessions whose last run the core recorded as `completed` — 24.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**163,538,629 tokens** over 355 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.3% of that prompt was served from cache**, over the 352 of 355 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 126,301 | 935,656 | 3,814,774 | 20,816,851 | 163,538,629 |
| messages per session | 69 | 135 | 353 | 361 | 11,354 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 65 | 42.8% |
| `atomaton` | 41 | 27% |
| `engineer` | 36 | 23.7% |
| `architect` | 5 | 3.3% |
| `designer` | 5 | 3.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,107 | 31 | 4 | 2.8% |
| `bash` | 820 | 47 | 34 | 5.7% |
| `grep` | 547 | 26 | 0 | 4.8% |
| `edit` | 193 | 5 | 1 | 2.6% |
| `load_skill` | 170 | 3 | 0 | 1.8% |
| `get_job_log` | 167 | 1 | 0 | 0.6% |
| `check_merge_readiness` | 157 | 0 | 1 | 0% |
| `get_pr` | 94 | 0 | 0 | 0% |
| `get_issue_comments` | 83 | 0 | 0 | 0% |
| `commit_and_push` | 82 | 0 | 0 | 0% |
| `get_issue` | 69 | 1 | 0 | 1.4% |
| `get_pr_diff` | 66 | 0 | 0 | 0% |
| `fetch` | 65 | 5 | 0 | 7.7% |
| `create_pr` | 62 | 14 | 0 | 22.6% |
| `get_workflow_run` | 60 | 11 | 0 | 18.3% |
| `list_workflow_runs` | 47 | 0 | 0 | 0% |
| `read_public_thread` | 45 | 0 | 0 | 0% |
| `glob` | 40 | 1 | 0 | 2.5% |
| `merge_pr` | 38 | 1 | 0 | 2.6% |
| `get_check_runs` | 36 | 0 | 0 | 0% |
| `request_close_issue` | 36 | 2 | 0 | 5.6% |
| `get_branch` | 29 | 0 | 0 | 0% |
| `get_pr_reviews` | 29 | 0 | 0 | 0% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `list` | 26 | 1 | 0 | 3.8% |
| `merge_base_into_branch` | 25 | 0 | 3 | 0% |
| `write` | 25 | 1 | 0 | 4% |
| `update_pr` | 23 | 2 | 0 | 8.7% |
| `create_sub_issue` | 21 | 1 | 0 | 4.8% |
| `list_prs` | 20 | 0 | 0 | 0% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `search_issues` | 19 | 0 | 0 | 0% |
| `search_code` | 18 | 0 | 0 | 0% |
| `delegate_readonly` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 14 | 2 | 0 | 14.3% |
| `delegate` | 11 | 0 | 0 | 0% |
| `publish_draft` | 10 | 0 | 0 | 0% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `create_root_issue` | 4 | 0 | 0 | 0% |
| `sync_branch` | 4 | 1 | 0 | 25% |
| `search_remote_code` | 3 | 0 | 0 | 0% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 592 | 72.2% |
| `edit` | 165 | 20.1% |
| `open` | 33 | 4% |
| `search` | 17 | 2.1% |
| `verify` | 13 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 80 | 47.1% |
| `testing` | 45 | 26.5% |
| `object-design` | 34 | 20% |
| `screenshot` | 4 | 2.4% |
| `invariant-shape` | 3 | 1.8% |
| `visual-design` | 2 | 1.2% |
| `environment` | 1 | 0.6% |
| `reference-repos` | 1 | 0.6% |

## Last 30 days

608 sessions.

**Ran to an end without a report:** 153 of 602 sessions whose last run the core recorded as `completed` — 25.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**926,745,004 tokens** over 856 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 852 of 856 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 453,459 | 2,557,124 | 10,830,366 | 27,016,300 | 926,745,004 |
| messages per session | 78 | 206 | 350 | 1,458 | 60,840 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 229 | 37.7% |
| `engineer` | 182 | 29.9% |
| `atomaton` | 172 | 28.3% |
| `architect` | 16 | 2.6% |
| `designer` | 9 | 1.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,256 | 367 | 218 | 3.3% |
| `read` | 5,672 | 74 | 6 | 1.3% |
| `grep` | 3,200 | 47 | 1 | 1.5% |
| `edit` | 2,002 | 48 | 1 | 2.4% |
| `fetch` | 517 | 40 | 0 | 7.7% |
| `check_merge_readiness` | 480 | 1 | 1 | 0.2% |
| `get_issue_comments` | 470 | 1 | 1 | 0.2% |
| `get_pr` | 435 | 2 | 0 | 0.5% |
| `load_skill` | 416 | 3 | 0 | 0.7% |
| `commit_and_push` | 410 | 27 | 0 | 6.6% |
| `get_check_runs` | 385 | 7 | 0 | 1.8% |
| `get_issue` | 362 | 1 | 0 | 0.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `create_pr` | 299 | 38 | 0 | 12.7% |
| `write` | 295 | 14 | 0 | 4.7% |
| `get_pr_diff` | 246 | 1 | 0 | 0.4% |
| `get_branch` | 217 | 1 | 0 | 0.5% |
| `glob` | 210 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 197 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `get_job_log` | 168 | 1 | 0 | 0.6% |
| `update_pr` | 117 | 7 | 0 | 6% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 73 | 0 | 0 | 0% |
| `merge_base_into_branch` | 68 | 6 | 3 | 8.8% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 62 | 0 | 0 | 0% |
| `get_workflow_run` | 61 | 11 | 0 | 18% |
| `list_workflow_runs` | 47 | 0 | 0 | 0% |
| `read_public_thread` | 45 | 0 | 0 | 0% |
| `publish_draft` | 37 | 0 | 0 | 0% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate` | 28 | 1 | 0 | 3.6% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 23 | 8 | 0 | 34.8% |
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
| `other` | 7,567 | 67.2% |
| `edit` | 1,377 | 12.2% |
| `verify` | 975 | 8.7% |
| `search` | 877 | 7.8% |
| `open` | 460 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 291 | 70% |
| `testing` | 45 | 10.8% |
| `object-design` | 34 | 8.2% |
| `web-search` | 18 | 4.3% |
| `invariant-shape` | 7 | 1.7% |
| `environment` | 5 | 1.2% |
| `visual-design` | 5 | 1.2% |
| `screenshot` | 4 | 1% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

608 sessions.

**Ran to an end without a report:** 153 of 602 sessions whose last run the core recorded as `completed` — 25.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**926,745,004 tokens** over 856 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 852 of 856 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 453,459 | 2,557,124 | 10,830,366 | 27,016,300 | 926,745,004 |
| messages per session | 78 | 206 | 350 | 1,458 | 60,840 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 229 | 37.7% |
| `engineer` | 182 | 29.9% |
| `atomaton` | 172 | 28.3% |
| `architect` | 16 | 2.6% |
| `designer` | 9 | 1.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,256 | 367 | 218 | 3.3% |
| `read` | 5,672 | 74 | 6 | 1.3% |
| `grep` | 3,200 | 47 | 1 | 1.5% |
| `edit` | 2,002 | 48 | 1 | 2.4% |
| `fetch` | 517 | 40 | 0 | 7.7% |
| `check_merge_readiness` | 480 | 1 | 1 | 0.2% |
| `get_issue_comments` | 470 | 1 | 1 | 0.2% |
| `get_pr` | 435 | 2 | 0 | 0.5% |
| `load_skill` | 416 | 3 | 0 | 0.7% |
| `commit_and_push` | 410 | 27 | 0 | 6.6% |
| `get_check_runs` | 385 | 7 | 0 | 1.8% |
| `get_issue` | 362 | 1 | 0 | 0.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `create_pr` | 299 | 38 | 0 | 12.7% |
| `write` | 295 | 14 | 0 | 4.7% |
| `get_pr_diff` | 246 | 1 | 0 | 0.4% |
| `get_branch` | 217 | 1 | 0 | 0.5% |
| `glob` | 210 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 197 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `get_job_log` | 168 | 1 | 0 | 0.6% |
| `update_pr` | 117 | 7 | 0 | 6% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 73 | 0 | 0 | 0% |
| `merge_base_into_branch` | 68 | 6 | 3 | 8.8% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 62 | 0 | 0 | 0% |
| `get_workflow_run` | 61 | 11 | 0 | 18% |
| `list_workflow_runs` | 47 | 0 | 0 | 0% |
| `read_public_thread` | 45 | 0 | 0 | 0% |
| `publish_draft` | 37 | 0 | 0 | 0% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate` | 28 | 1 | 0 | 3.6% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 23 | 8 | 0 | 34.8% |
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
| `other` | 7,567 | 67.2% |
| `edit` | 1,377 | 12.2% |
| `verify` | 975 | 8.7% |
| `search` | 877 | 7.8% |
| `open` | 460 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 291 | 70% |
| `testing` | 45 | 10.8% |
| `object-design` | 34 | 8.2% |
| `web-search` | 18 | 4.3% |
| `invariant-shape` | 7 | 1.7% |
| `environment` | 5 | 1.2% |
| `visual-design` | 5 | 1.2% |
| `screenshot` | 4 | 1% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## All time

638 sessions.

**Ran to an end without a report:** 153 of 602 sessions whose last run the core recorded as `completed` — 25.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 30 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**926,745,004 tokens** over 856 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 852 of 856 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 453,459 | 2,557,124 | 10,830,366 | 27,016,300 | 926,745,004 |
| messages per session | 75 | 204 | 350 | 1,458 | 61,023 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 239 | 37.5% |
| `engineer` | 198 | 31% |
| `atomaton` | 173 | 27.1% |
| `architect` | 16 | 2.5% |
| `designer` | 10 | 1.6% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,256 | 367 | 218 | 3.3% |
| `read` | 5,672 | 74 | 6 | 1.3% |
| `grep` | 3,200 | 47 | 1 | 1.5% |
| `edit` | 2,002 | 48 | 1 | 2.4% |
| `fetch` | 517 | 40 | 0 | 7.7% |
| `check_merge_readiness` | 480 | 1 | 1 | 0.2% |
| `get_issue_comments` | 470 | 1 | 1 | 0.2% |
| `get_pr` | 435 | 2 | 0 | 0.5% |
| `load_skill` | 416 | 3 | 0 | 0.7% |
| `commit_and_push` | 410 | 27 | 0 | 6.6% |
| `get_check_runs` | 385 | 7 | 0 | 1.8% |
| `get_issue` | 362 | 1 | 0 | 0.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `create_pr` | 299 | 38 | 0 | 12.7% |
| `write` | 295 | 14 | 0 | 4.7% |
| `get_pr_diff` | 246 | 1 | 0 | 0.4% |
| `get_branch` | 217 | 1 | 0 | 0.5% |
| `glob` | 210 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 197 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `get_job_log` | 168 | 1 | 0 | 0.6% |
| `update_pr` | 117 | 7 | 0 | 6% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 73 | 0 | 0 | 0% |
| `merge_base_into_branch` | 68 | 6 | 3 | 8.8% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 62 | 0 | 0 | 0% |
| `get_workflow_run` | 61 | 11 | 0 | 18% |
| `list_workflow_runs` | 47 | 0 | 0 | 0% |
| `read_public_thread` | 45 | 0 | 0 | 0% |
| `publish_draft` | 37 | 0 | 0 | 0% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate` | 28 | 1 | 0 | 3.6% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 23 | 8 | 0 | 34.8% |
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
| `other` | 7,567 | 67.2% |
| `edit` | 1,377 | 12.2% |
| `verify` | 975 | 8.7% |
| `search` | 877 | 7.8% |
| `open` | 460 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 291 | 70% |
| `testing` | 45 | 10.8% |
| `object-design` | 34 | 8.2% |
| `web-search` | 18 | 4.3% |
| `invariant-shape` | 7 | 1.7% |
| `environment` | 5 | 1.2% |
| `visual-design` | 5 | 1.2% |
| `screenshot` | 4 | 1% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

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
| `atomaton-github-mcp/check_merge_readiness` | 65 | 599 | 9.2 | `pr view` 73, `api repos/:repo/actions/runs` 65, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 65, `api repos/:repo/issues/:n/comments` 65, `api repos/:repo/pulls/:n/files` 65, `api graphql` 63, `api repos/:repo/rules/branches/main` 62, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `run list` 1 |
| `atomaton-github-mcp/get_issue_comments` | 95 | 323 | 3.4 | `api graphql` 228, `issue view` 95 |
| `atomaton-github-mcp/merge_pr` | 14 | 297 | 21.2 | `api repos/:repo/issues/:n/comments` 76, `api graphql` 44, `workflow run` 21, `api repos/:repo/issues/:n` 19, `pr view` 15, `api repos/:repo/actions/runs` 13, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 13, `api repos/:repo/pulls/:n/files` 13, `api repos/:repo/rules/branches/main` 12, `api repos/:repo/pulls` 9, `pr merge` 9, `workflow view` 8, `api repos/:repo/collaborators/yuma-seno/permission` 5, `issue comment` 4, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/create_pr` | 19 | 215 | 11.3 | `api repos/:repo/issues/:n/comments` 52, `api graphql` 18, `api repos/:repo/issues/:n` 18, `api repos/:repo/issues/comments/:n` 18, `api repos/:repo/collaborators` 17, `api repos/:repo/pulls/:n/files` 17, `issue comment` 17, `pr create` 17, `run list` 17, `workflow run` 17, `api repos/:repo/actions/runs/:n/jobs` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-mcp/get_issue` | 46 | 180 | 3.9 | `api graphql` 134, `issue view` 46 |
| `atomaton-github-mcp/get_job_log` | 179 | 179 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 179 |
| `atomaton-github-mcp/commit_and_push` | 37 | 161 | 4.4 | `pr list` 37, `api repos/:repo/issues/:n/comments` 20, `api repos/:repo/pulls/:n/files` 20, `run list` 20, `workflow run` 20, `api graphql` 19, `api repos/:repo/actions/runs/:n/jobs` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs` 1, `api repos/:repo/pulls` 1 |
| `atomaton-search-mcp/search_issues` | 15 | 160 | 10.7 | `api repos/:repo/issues/:n/comments` 83, `api repos/:repo/issues` 38, `api repos/:repo/issues/comments` 35, `api rate_limit` 4 |
| `atomaton-github-mcp/request_close_issue` | 10 | 96 | 9.6 | `api graphql` 32, `api repos/:repo/issues/:n` 20, `issue comment` 11, `issue view` 10, `api repos/:repo/issues/:n/comments` 9, `issue close` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_workflow_run` | 43 | 86 | 2.0 | `api repos/:repo/actions/runs/:n` 43, `api repos/:repo/actions/runs/:n/jobs` 43 |
| `atomaton-github-public-mcp/read_public_thread` | 40 | 85 | 2.1 | `api repos/:repo/issues/:n` 40, `api repos/:repo/issues/:n/comments` 40, `api repos/:repo/pulls/:n/reviews` 5 |
| `atomaton-github-mcp/update_pr` | 18 | 85 | 4.7 | `api repos/:repo/collaborators` 17, `api repos/:repo/issues/:n` 17, `api repos/:repo/issues/:n/comments` 17, `pr edit` 17, `pr view` 17 |
| `atomaton-github-mcp/get_pr` | 68 | 68 | 1.0 | `pr view` 68 |
| `atomaton-github-mcp/merge_base_into_branch` | 14 | 66 | 4.7 | `pr view` 13, `api repos/:repo/issues/:n/comments` 9, `api repos/:repo/pulls/:n/files` 9, `pr list` 9, `run list` 9, `workflow run` 9, `api repos/:repo/actions/runs/:n/jobs` 6, `api graphql` 2 |
| `atomaton-github-public-mcp/search_public_issues` | 26 | 52 | 2.0 | `api rate_limit` 26, `api search/issues` 26 |
| `atomaton-github-mcp/get_pr_diff` | 47 | 47 | 1.0 | `api repos/:repo/pulls/:n` 47 |
| `atomaton-github-mcp/create_root_issue` | 3 | 45 | 15.0 | `api repos/:repo/issues/:n/comments` 15, `api graphql` 9, `api repos/:repo/issues/:n` 6, `issue list` 6, `api repos/:repo/collaborators` 3, `issue create` 3, `workflow run` 3 |
| `atomaton-github-mcp/get_pr_reviews` | 34 | 34 | 1.0 | `pr view` 34 |
| `atomaton-mcp-server/launch_sub_agent` | 2 | 27 | 13.5 | `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `issue comment` 1, `issue edit` 1, `label create` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_workflow_runs` | 22 | 22 | 1.0 | `api repos/:repo/actions/runs` 15, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 7 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/get_branch` | 14 | 14 | 1.0 | `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/list_prs` | 8 | 12 | 1.5 | `pr list` 8, `api graphql` 4 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_check_runs` | 9 | 9 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/create_sub_issue` | 1 | 9 | 9.0 | `api graphql` 3, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/:n` 1, `api repos/:repo/issues/:n/comments` 1, `issue create` 1, `issue list` 1, `label create` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 1007 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 424 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 366 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 235 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 152 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 77 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 52 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 34 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 16 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 15 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 11 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 10 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 8 | 0 | 0.0 |  |
| `atomaton-attachments-mcp/publish_draft` | 7 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 5 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 5 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 3 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 2 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Manual Comment** | (all) | 362 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 84 |
| Atomaton Manual Comment | `run list` | 61 |
| Atomaton Manual Comment | `api graphql` | 48 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 35 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 21 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 19 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 16 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n/jobs` | 11 |
| Atomaton Manual Comment | `api repos/:repo/issues` | 8 |
| Atomaton Manual Comment | `api repos/:repo/actions/jobs/:n/logs` | 7 |
| Atomaton Manual Comment | `api rate_limit` | 6 |
| Atomaton Manual Comment | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |
| Atomaton Manual Comment | `issue view` | 4 |
| Atomaton Manual Comment | `pr list` | 4 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 3 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 3 |
| Atomaton Manual Comment | `label create` | 3 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 2 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` | 2 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 2 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n` | 2 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/reviews` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/15cfb451101874b4c713204f974e9eb3f7a61337/images/:n/lanes.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/760c1c764744a73fa0fa8810d78ee6d7d7b47ccf/images/:n/nest.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-card-rich.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-screen.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/lanes.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/tree-page.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map-focus.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map.png` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/comments` | 1 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Manual Comment | `api search/issues` | 1 |
| Atomaton Manual Comment | `issue comment` | 1 |
| Atomaton Manual Comment | `pr create` | 1 |
| Atomaton Manual Comment | `workflow run` | 1 |
| **Atomaton Validate PR** | (all) | 257 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 40 |
| Atomaton Validate PR | `pr view` | 29 |
| Atomaton Validate PR | `run list` | 20 |
| Atomaton Validate PR | `api graphql` | 16 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 16 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 16 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 10 |
| Atomaton Validate PR | `workflow run` | 10 |
| Atomaton Validate PR | `release download` | 9 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 8 |
| Atomaton Validate PR | `workflow view` | 8 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 7 |
| Atomaton Validate PR | `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` | 7 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 6 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/26394a52f3ce81bdb80d4cd926e0e3d501edb208/check-runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/2d613866b17d628ab49e76747c012a15a670f869/check-runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/e56b7b2a7ebbf11edf3155ddf94a46061ebae9f6/check-runs` | 4 |
| Atomaton Validate PR | `issue comment` | 3 |
| Atomaton Validate PR | `api repos/:repo/actions/runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/26394a52f3ce81bdb80d4cd926e0e3d501edb208/statuses` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/2d613866b17d628ab49e76747c012a15a670f869/statuses` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/57a3b455cdc2f6b2e0121dfbbf52869ce33c0095/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/compare/76a183745dcd33e260191171ab90a5c810a87644...0474e75b78f17152be6e910d1835c97dda6b1e69` | 2 |
| Atomaton Validate PR | `api repos/:repo/compare/76a183745dcd33e260191171ab90a5c810a87644...2d613866b17d628ab49e76747c012a15a670f869` | 2 |
| Atomaton Validate PR | `api repos/:repo/pulls` | 2 |
| Atomaton Validate PR | `api repos/:repo/pulls/:n/files` | 2 |
| Atomaton Validate PR | `issue list` | 2 |
| Atomaton Validate PR | `pr merge` | 2 |
| Atomaton Validate PR | `api rate_limit` | 1 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Validate PR | `api repos/:repo/compare/faead8168dc4cfc3b20ce01e0c11ddfa2873b7a0...5364b6d9ce144bad3d99a34a4d6deae44d261af9` | 1 |
| Atomaton Validate PR | `api repos/:repo/compare/main...26394a52f3ce81bdb80d4cd926e0e3d501edb208` | 1 |
| Atomaton Validate PR | `api repos/:repo/compare/main...2d613866b17d628ab49e76747c012a15a670f869` | 1 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 1 |
| **Atomaton Runner** | (all) | 197 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 40 |
| Atomaton Runner | `api graphql` | 33 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 30 |
| Atomaton Runner | `run list` | 24 |
| Atomaton Runner | `pr view` | 10 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 5 |
| Atomaton Runner | `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 5 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 5 |
| Atomaton Runner | `api rate_limit` | 4 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 4 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` | 3 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 3 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 3 |
| Atomaton Runner | `label create` | 3 |
| Atomaton Runner | `api repos/:repo/collaborators` | 2 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 2 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 2 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 2 |
| Atomaton Runner | `pr list` | 2 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` | 1 |
| Atomaton Runner | `issue view` | 1 |
| **Atomaton Patrol** | (all) | 195 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 62 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 41 |
| Atomaton Patrol | `api graphql` | 40 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 8 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 6 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 3 |
| Atomaton Patrol | `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` | 2 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `pr view` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Patrol | `api repos/:repo/rules/branches/main` | 1 |
| Atomaton Patrol | `label create` | 1 |
| **Atomaton PR Closed** | (all) | 28 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/comments` | 9 |
| Atomaton PR Closed | `api repos/:repo/issues/:n` | 5 |
| Atomaton PR Closed | `api graphql` | 4 |
| Atomaton PR Closed | `pr view` | 4 |
| Atomaton PR Closed | `api repos/:repo/rules/branches/main` | 2 |
| Atomaton PR Closed | `api repos/:repo/commits/2d613866b17d628ab49e76747c012a15a670f869/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/commits/e56b7b2a7ebbf11edf3155ddf94a46061ebae9f6/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton PR Closed | `workflow run` | 1 |
| **Atomaton Check** | (all) | 15 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 2 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 2 |
| Atomaton Check | `pr view` | 2 |
| Atomaton Check | `run list` | 2 |
| Atomaton Check | `workflow run` | 2 |
| Atomaton Check | `api repos/:repo/commits/26394a52f3ce81bdb80d4cd926e0e3d501edb208/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/e56b7b2a7ebbf11edf3155ddf94a46061ebae9f6/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 1 |
| **Atomaton Deploy** | (all) | 11 |
| Atomaton Deploy | `api repos/:repo/git/matching-refs/tags` | 5 |
| Atomaton Deploy | `api repos/:repo/rules/branches/main` | 3 |
| Atomaton Deploy | `api repos/:repo/compare/faead8168dc4cfc3b20ce01e0c11ddfa2873b7a0...9f8d960ad4e4960f16f923b2e57892b66eff2864` | 1 |
| Atomaton Deploy | `api repos/:repo/compare/main...76a183745dcd33e260191171ab90a5c810a87644` | 1 |
| Atomaton Deploy | `workflow run` | 1 |
| **Atomaton PR Entry** | (all) | 5 |
| Atomaton PR Entry | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton PR Entry | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton PR Entry | `pr view` | 1 |
| Atomaton PR Entry | `run list` | 1 |
| Atomaton PR Entry | `workflow run` | 1 |
| **Atomaton Deploy Entry** | (all) | 1 |
| Atomaton Deploy Entry | `workflow run` | 1 |

Total: 1071 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-26 12:00 | 9 | 327 | 66 | Atomaton Patrol: 62, Atomaton New Release: 2, Atomaton Entry: 1, Atomaton Manual Comment: 103, Atomaton Validate PR: 48, Atomaton Check: 7, Atomaton Runner: 104 |
| 2026-12-26 13:00 | 51 | 2200 | 500 | Atomaton Validate PR: 230, Atomaton Check: 42, Atomaton Patrol: 279, Atomaton Entry: 125, Atomaton Runner: 1366, Atomaton New Release: 2, Atomaton Manual Comment: 140, Atomaton PR Closed: 13, Atomaton Deploy: 3 |
| 2026-12-26 14:00 | 12 | 594 | 137 | Atomaton Validate PR: 45, Atomaton Check: 7, Atomaton Patrol: 224, Atomaton New Release: 2, Atomaton Runner: 205, Atomaton Deploy: 3, Atomaton Manual Comment: 108 |
| 2026-12-26 15:00 | 43 | 1972 | 460 | Atomaton Manual Comment: 421, Atomaton Patrol: 245, Atomaton Validate PR: 249, Atomaton Check: 33, Atomaton Runner: 1000, Atomaton Deploy Entry: 0, Atomaton New Release: 4, Atomaton Update: 17, Atomaton Deploy: 3 |
| 2026-12-26 16:00 | 39 | 1702 | 376 | Atomaton Validate PR: 219, Atomaton Patrol: 295, Atomaton Check: 32, Atomaton Runner: 660, Atomaton PR Closed: 30, Atomaton Deploy: 22, Atomaton Manual Comment: 435, Atomaton Deploy Entry: 2, Atomaton New Release: 2, Atomaton PR Entry: 5 |
| 2026-12-26 17:00 | 13 | 249 | 27 | Atomaton Manual Comment: 20, Atomaton Validate PR: 158, Atomaton Patrol: 64, Atomaton PR Closed: 7 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-26 12:00 | 4928 / 5000 | 4968 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 13:00 | 4556 / 5000 | 4825 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 14:00 | 4491 / 5000 | 4809 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 15:00 | 4531 / 5000 | 4847 / 5000 | 30 / 30 | 10 / 10 | 4731 / 5000 | 4990 / 5000 |
| 2026-12-26 16:00 | 4423 / 5000 | 4808 / 5000 | 28 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 17:00 | 4642 / 5000 | 4866 / 5000 | 30 / 30 | 10 / 10 | 4999 / 5000 | 4897 / 5000 |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51977279803#1** |  |  | 9 | 1 |  |  |
| 51977279803 | Atomaton Validate PR / validate | `api repos/:repo/commits/26394a52f3ce81bdb80d4cd926e0e3d501edb208/check-runs` | 2 |  |  |  |
| 51977279803 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51977279803 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51977279803 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51977279803 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51977279803 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51977279803 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51977279803 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51977487559#1** |  |  | 7 | 0 |  |  |
| 51977487559 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51977487559 | Atomaton Check / signal-validation | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51977487559 | Atomaton Check / signal-validation | `api repos/:repo/commits/26394a52f3ce81bdb80d4cd926e0e3d501edb208/check-runs` | 1 |  |  |  |
| 51977487559 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51977487559 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 51977487559 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 51977487559 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **51977207256#1** |  |  | 91 | 21 | 24 | 19 |
| 51977207256 | Atomaton Runner / run | `api graphql` | 22 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 21 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 14 |  |  |  |
| 51977207256 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` | 1 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51977207256 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51977207256 | Atomaton Runner / run | `issue view` | 1 |  |  |  |
| 51977207256 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 51977207256 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 51977207256 | Atomaton Runner / run | `pr view` | 1 |  |  |  |
| **51977864305#1** |  |  | 178 | 23 | 50 | 29 |
| 51977864305 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51977864305 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51977864305 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51977864305 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51977864305 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/comments` | 36 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api graphql` | 28 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n` | 16 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/actions/runs/:n` | 12 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/actions/runs/:n/jobs` | 11 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `run list` | 9 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/issues` | 8 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/actions/jobs/:n/logs` | 7 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/collaborators/yuma-seno/permission` | 6 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api rate_limit` | 4 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/issues/comments/:n` | 4 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `issue view` | 4 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` | 2 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/pulls/:n/reviews` | 2 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `pr list` | 2 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `api search/issues` | 1 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `issue comment` | 1 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `label create` | 1 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `pr create` | 1 |  |  |  |
| 51977864305 | Atomaton Manual Comment / run | `workflow run` | 1 |  |  |  |
| **51978022116#1** |  |  | 28 | 3 |  |  |
| 51978022116 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 51978022116 | Atomaton Validate PR / validate | `api repos/:repo/commits/26394a52f3ce81bdb80d4cd926e0e3d501edb208/check-runs` | 2 |  |  |  |
| 51978022116 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51978022116 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51978022116 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / validate | `api repos/:repo/commits/26394a52f3ce81bdb80d4cd926e0e3d501edb208/statuses` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / auto-merge | `pr view` | 2 |  |  |  |
| 51978022116 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/26394a52f3ce81bdb80d4cd926e0e3d501edb208/check-runs` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/26394a52f3ce81bdb80d4cd926e0e3d501edb208/statuses` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / auto-merge | `api repos/:repo/compare/main...26394a52f3ce81bdb80d4cd926e0e3d501edb208` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / auto-merge | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / auto-merge | `api repos/:repo/pulls` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / auto-merge | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / auto-merge | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / auto-merge | `pr merge` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / auto-merge | `workflow run` | 1 |  |  |  |
| 51978022116 | Atomaton Validate PR / auto-merge | `workflow view` | 1 |  |  |  |
| **51978219496#1** |  |  | 4 | 0 |  |  |
| 51978219496 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51978219496 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51978219496 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51978219496 | Atomaton Deploy / dispatch-new-tags | `workflow run` | 1 |  |  |  |
| **51978401563#1** |  |  | 3 | 0 |  |  |
| 51978401563 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/main...76a183745dcd33e260191171ab90a5c810a87644` | 1 |  |  |  |
| 51978401563 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51978401563 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51979322749#1** |  |  | 10 | 2 |  |  |
| 51979322749 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51979322749 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51979322749 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51979322749 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51979322749 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **51979560381#1** |  |  | 64 | 0 | 50 | 8 |
| 51979560381 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 32 |  |  |  |
| 51979560381 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 3 |  |  |  |
| 51979560381 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51979560381 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51979560381 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51979560381 | Atomaton Patrol / dashboard | `api graphql` | 23 |  |  |  |
| 51979560381 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51979714550#1** |  |  | 8 | 1 |  |  |
| 51979714550 | Atomaton Validate PR / validate | `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` | 2 |  |  |  |
| 51979714550 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51979714550 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51979714550 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51979714550 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51979714550 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51979714550 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51978666442#1** |  |  | 36 | 6 |  |  |
| 51978666442 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 9 |  |  |  |
| 51978666442 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 51978666442 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 51978666442 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51978666442 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51978666442 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51978666442 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51978666442 | Atomaton Validate PR / validate | `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` | 1 |  |  |  |
| 51978666442 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51978666442 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51978666442 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51980510950#1** |  |  | 14 | 1 |  |  |
| 51980510950 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 51980510950 | Atomaton Validate PR / validate | `api repos/:repo/commits/2d613866b17d628ab49e76747c012a15a670f869/check-runs` | 2 |  |  |  |
| 51980510950 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51980510950 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51980510950 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51980510950 | Atomaton Validate PR / validate | `api repos/:repo/compare/76a183745dcd33e260191171ab90a5c810a87644...2d613866b17d628ab49e76747c012a15a670f869` | 1 |  |  |  |
| 51980510950 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51980510950 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 51980510950 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51980510950 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51980830575#1** |  |  | 26 | 6 |  |  |
| 51980830575 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 8 |  |  |  |
| 51980830575 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51980830575 | Atomaton Validate PR / validate | `api graphql` | 2 |  |  |  |
| 51980830575 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51980830575 | Atomaton Validate PR / validate | `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` | 2 |  |  |  |
| 51980830575 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51980830575 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51980830575 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51980830575 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51980830575 | Atomaton Validate PR / validate | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51980830575 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51981351248#1** |  |  | 8 | 1 |  |  |
| 51981351248 | Atomaton Validate PR / validate | `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` | 2 |  |  |  |
| 51981351248 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51981351248 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51981351248 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51981351248 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51981351248 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51981351248 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51981749507#1** |  |  | 8 | 1 |  |  |
| 51981749507 | Atomaton Validate PR / validate | `api repos/:repo/commits/57a3b455cdc2f6b2e0121dfbbf52869ce33c0095/check-runs` | 2 |  |  |  |
| 51981749507 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51981749507 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51981749507 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51981749507 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51981749507 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51981749507 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51981701610#1** |  |  | 36 | 5 |  |  |
| 51981701610 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 5 |  |  |  |
| 51981701610 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 51981701610 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 51981701610 | Atomaton Validate PR / validate | `api repos/:repo/commits/2d613866b17d628ab49e76747c012a15a670f869/check-runs` | 2 |  |  |  |
| 51981701610 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51981701610 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / validate | `api repos/:repo/commits/2d613866b17d628ab49e76747c012a15a670f869/statuses` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / validate | `api repos/:repo/compare/76a183745dcd33e260191171ab90a5c810a87644...2d613866b17d628ab49e76747c012a15a670f869` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / auto-merge | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51981701610 | Atomaton Validate PR / auto-merge | `pr view` | 2 |  |  |  |
| 51981701610 | Atomaton Validate PR / auto-merge | `api rate_limit` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/2d613866b17d628ab49e76747c012a15a670f869/check-runs` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/2d613866b17d628ab49e76747c012a15a670f869/statuses` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / auto-merge | `api repos/:repo/compare/main...2d613866b17d628ab49e76747c012a15a670f869` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / auto-merge | `api repos/:repo/pulls` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / auto-merge | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / auto-merge | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51981701610 | Atomaton Validate PR / auto-merge | `pr merge` | 1 |  |  |  |
| **51982216581#1** |  |  | 7 | 0 |  |  |
| 51982216581 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51982216581 | Atomaton PR Closed / reinvoke-origin-agent | `pr view` | 1 |  |  |  |
| 51982216581 | Atomaton PR Closed / stop-run | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51982216581 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/commits/2d613866b17d628ab49e76747c012a15a670f869/check-runs` | 1 |  |  |  |
| 51982216581 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51982216581 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51982216581 | Atomaton PR Closed / strip-turn-labels | `pr view` | 1 |  |  |  |
| **51982289876#1** |  |  | 10 | 2 |  |  |
| 51982289876 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51982289876 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51982289876 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51982289876 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51982289876 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **51982440937#1** |  |  | 12 | 1 |  |  |
| 51982440937 | Atomaton Validate PR / validate | `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` | 2 |  |  |  |
| 51982440937 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51982440937 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51982440937 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51982440937 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51982440937 | Atomaton Validate PR / validate | `api repos/:repo/compare/76a183745dcd33e260191171ab90a5c810a87644...0474e75b78f17152be6e910d1835c97dda6b1e69` | 1 |  |  |  |
| 51982440937 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51982440937 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| 51982440937 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51982440937 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51982516417#1** |  |  | 10 | 1 |  |  |
| 51982516417 | Atomaton Validate PR / validate | `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` | 2 |  |  |  |
| 51982516417 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51982516417 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51982516417 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51982516417 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51982516417 | Atomaton Validate PR / validate | `api repos/:repo/compare/76a183745dcd33e260191171ab90a5c810a87644...0474e75b78f17152be6e910d1835c97dda6b1e69` | 1 |  |  |  |
| 51982516417 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51982516417 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |

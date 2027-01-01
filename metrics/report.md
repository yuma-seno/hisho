# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2027-01-01.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 547 | 0.9% | 115 | 4,116 | 11 | 9.7 |
| Last 30 days | 1,907 | 1.2% | 72 | 6,191 | 8 | 8.3 |
| Last year | 1,959 | 1.2% | 74 | 6,191 | 8 | 8.3 |
| All time | 1,959 | 1.2% | 74 | 6,191 | 8 | 8.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,935 |
| `failed` | 18 |
| `stopped` | 5 |
| `context_limit` | 1 |

## Last 7 days

221 sessions.

**Ran to an end without a report:** 65 of 218 sessions whose last run the core recorded as `completed` — 29.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**245,854,158 tokens** over 207 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**86.2% of that prompt was served from cache**, over the 204 of 207 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 684,097 | 1,940,869 | 14,918,258 | 24,311,443 | 245,854,158 |
| messages per session | 73 | 135 | 210 | 361 | 17,421 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 91 | 41.2% |
| `engineer` | 84 | 38% |
| `atomaton` | 35 | 15.8% |
| `designer` | 7 | 3.2% |
| `architect` | 4 | 1.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 2,003 | 57 | 1 | 2.8% |
| `bash` | 1,736 | 114 | 14 | 6.6% |
| `grep` | 694 | 19 | 0 | 2.7% |
| `load_skill` | 387 | 3 | 0 | 0.8% |
| `get_job_log` | 271 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 206 | 0 | 0 | 0% |
| `get_issue_comments` | 182 | 0 | 0 | 0% |
| `commit_and_push` | 158 | 0 | 0 | 0% |
| `get_pr` | 137 | 0 | 0 | 0% |
| `write` | 122 | 0 | 0 | 0% |
| `fetch` | 111 | 10 | 0 | 9% |
| `get_pr_diff` | 98 | 1 | 0 | 1% |
| `edit` | 92 | 0 | 1 | 0% |
| `get_workflow_run` | 84 | 11 | 0 | 13.1% |
| `create_pr` | 78 | 1 | 0 | 1.3% |
| `update_pr` | 68 | 3 | 0 | 4.4% |
| `get_issue` | 67 | 0 | 0 | 0% |
| `list_workflow_runs` | 57 | 0 | 0 | 0% |
| `get_branch` | 49 | 0 | 0 | 0% |
| `read_public_thread` | 49 | 0 | 0 | 0% |
| `get_check_runs` | 43 | 0 | 0 | 0% |
| `glob` | 42 | 1 | 0 | 2.4% |
| `get_pr_reviews` | 40 | 1 | 0 | 2.5% |
| `merge_pr` | 38 | 5 | 0 | 13.2% |
| `search_public_issues` | 35 | 0 | 0 | 0% |
| `request_close_issue` | 33 | 0 | 0 | 0% |
| `search_issues` | 32 | 0 | 0 | 0% |
| `delegate` | 29 | 0 | 0 | 0% |
| `publish_draft` | 26 | 0 | 0 | 0% |
| `merge_base_into_branch` | 22 | 0 | 2 | 0% |
| `list` | 19 | 1 | 0 | 5.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `delegate_large` | 17 | 0 | 0 | 0% |
| `delegate_readonly` | 17 | 2 | 0 | 11.8% |
| `hand_off_after_ci` | 17 | 0 | 0 | 0% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `get_issue_family` | 16 | 0 | 0 | 0% |
| `search_code` | 12 | 0 | 0 | 0% |
| `launch_sub_agent` | 11 | 0 | 0 | 0% |
| `create_sub_issue` | 10 | 0 | 0 | 0% |
| `create_root_issue` | 8 | 1 | 0 | 12.5% |
| `sync_branch` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `search_remote_code` | 3 | 1 | 0 | 33.3% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,141 | 65.7% |
| `edit` | 393 | 22.6% |
| `open` | 121 | 7% |
| `search` | 61 | 3.5% |
| `verify` | 20 | 1.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 157 | 40.6% |
| `testing` | 122 | 31.5% |
| `object-design` | 82 | 21.2% |
| `screenshot` | 11 | 2.8% |
| `invariant-shape` | 10 | 2.6% |
| `environment` | 2 | 0.5% |
| `visual-design` | 2 | 0.5% |
| `reference-repos` | 1 | 0.3% |

## Last 30 days

721 sessions.

**Ran to an end without a report:** 199 of 712 sessions whose last run the core recorded as `completed` — 27.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,018,726,048 tokens** over 933 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.2% of that prompt was served from cache**, over the 927 of 933 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 475,584 | 2,518,510 | 12,102,898 | 27,016,300 | 1,018,726,048 |
| messages per session | 74 | 193 | 326 | 1,458 | 68,289 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 271 | 37.6% |
| `engineer` | 240 | 33.3% |
| `atomaton` | 180 | 25% |
| `architect` | 18 | 2.5% |
| `designer` | 12 | 1.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,030 | 422 | 202 | 3.5% |
| `read` | 6,458 | 100 | 5 | 1.5% |
| `grep` | 3,314 | 51 | 0 | 1.5% |
| `edit` | 1,919 | 45 | 1 | 2.3% |
| `load_skill` | 634 | 3 | 0 | 0.5% |
| `check_merge_readiness` | 567 | 1 | 1 | 0.2% |
| `get_issue_comments` | 560 | 1 | 1 | 0.2% |
| `fetch` | 518 | 39 | 0 | 7.5% |
| `commit_and_push` | 507 | 26 | 0 | 5.1% |
| `get_pr` | 471 | 1 | 0 | 0.2% |
| `get_issue` | 384 | 1 | 0 | 0.3% |
| `write` | 379 | 10 | 0 | 2.6% |
| `get_check_runs` | 373 | 5 | 0 | 1.3% |
| `create_pr` | 345 | 38 | 0 | 11% |
| `get_job_log` | 288 | 1 | 0 | 0.3% |
| `get_pr_diff` | 287 | 2 | 0 | 0.7% |
| `list` | 258 | 2 | 0 | 0.8% |
| `get_branch` | 234 | 1 | 0 | 0.4% |
| `merge_pr` | 227 | 6 | 0 | 2.6% |
| `request_close_issue` | 213 | 7 | 0 | 3.3% |
| `glob` | 203 | 1 | 0 | 0.5% |
| `get_pr_reviews` | 180 | 1 | 0 | 0.6% |
| `update_pr` | 155 | 5 | 0 | 3.2% |
| `create_sub_issue` | 114 | 9 | 0 | 7.9% |
| `search_code` | 109 | 0 | 0 | 0% |
| `list_pr_review_comments` | 103 | 0 | 0 | 0% |
| `get_workflow_run` | 94 | 11 | 0 | 11.7% |
| `search_issues` | 86 | 0 | 0 | 0% |
| `merge_base_into_branch` | 74 | 6 | 3 | 8.1% |
| `launch_sub_agent` | 71 | 3 | 0 | 4.2% |
| `list_workflow_runs` | 64 | 0 | 0 | 0% |
| `list_prs` | 63 | 0 | 0 | 0% |
| `publish_draft` | 54 | 0 | 0 | 0% |
| `delegate` | 50 | 1 | 0 | 2% |
| `read_public_thread` | 50 | 0 | 0 | 0% |
| `search_public_issues` | 35 | 0 | 0 | 0% |
| `delegate_readonly` | 28 | 2 | 0 | 7.1% |
| `sync_branch` | 28 | 8 | 0 | 28.6% |
| `delegate_large` | 26 | 0 | 0 | 0% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `hand_off_after_ci` | 17 | 0 | 0 | 0% |
| `get_issue_family` | 16 | 0 | 0 | 0% |
| `search_remote_code` | 16 | 6 | 0 | 37.5% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,006 | 66.6% |
| `edit` | 1,626 | 13.5% |
| `verify` | 970 | 8.1% |
| `search` | 896 | 7.4% |
| `open` | 532 | 4.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 363 | 57.3% |
| `testing` | 127 | 20% |
| `object-design` | 85 | 13.4% |
| `web-search` | 18 | 2.8% |
| `invariant-shape` | 14 | 2.2% |
| `screenshot` | 12 | 1.9% |
| `visual-design` | 5 | 0.8% |
| `environment` | 3 | 0.5% |
| `reference-repos` | 2 | 0.3% |
| `vector-design` | 2 | 0.3% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

748 sessions.

**Ran to an end without a report:** 202 of 739 sessions whose last run the core recorded as `completed` — 27.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,060,837,416 tokens** over 960 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.1% of that prompt was served from cache**, over the 954 of 960 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 495,893 | 2,536,952 | 12,102,898 | 27,016,300 | 1,060,837,416 |
| messages per session | 74 | 193 | 326 | 1,458 | 70,860 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 282 | 37.7% |
| `engineer` | 245 | 32.8% |
| `atomaton` | 191 | 25.5% |
| `architect` | 18 | 2.4% |
| `designer` | 12 | 1.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,524 | 449 | 221 | 3.6% |
| `read` | 6,726 | 103 | 6 | 1.5% |
| `grep` | 3,507 | 55 | 1 | 1.6% |
| `edit` | 2,016 | 48 | 1 | 2.4% |
| `load_skill` | 656 | 3 | 0 | 0.5% |
| `check_merge_readiness` | 580 | 1 | 1 | 0.2% |
| `get_issue_comments` | 580 | 1 | 1 | 0.2% |
| `fetch` | 567 | 45 | 0 | 7.9% |
| `commit_and_push` | 524 | 27 | 0 | 5.2% |
| `get_pr` | 500 | 2 | 0 | 0.4% |
| `write` | 403 | 14 | 0 | 3.5% |
| `get_check_runs` | 399 | 7 | 0 | 1.8% |
| `get_issue` | 398 | 1 | 0 | 0.3% |
| `create_pr` | 355 | 38 | 0 | 10.7% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 291 | 2 | 0 | 0.7% |
| `get_job_log` | 288 | 1 | 0 | 0.3% |
| `get_branch` | 245 | 1 | 0 | 0.4% |
| `merge_pr` | 230 | 6 | 0 | 2.6% |
| `glob` | 222 | 1 | 0 | 0.5% |
| `request_close_issue` | 220 | 8 | 0 | 3.6% |
| `get_pr_reviews` | 191 | 1 | 0 | 0.5% |
| `update_pr` | 164 | 8 | 0 | 4.9% |
| `create_sub_issue` | 114 | 9 | 0 | 7.9% |
| `search_code` | 112 | 0 | 0 | 0% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `get_workflow_run` | 94 | 11 | 0 | 11.7% |
| `search_issues` | 89 | 0 | 0 | 0% |
| `merge_base_into_branch` | 75 | 6 | 3 | 8% |
| `launch_sub_agent` | 71 | 3 | 0 | 4.2% |
| `list_prs` | 67 | 0 | 0 | 0% |
| `list_workflow_runs` | 64 | 0 | 0 | 0% |
| `publish_draft` | 54 | 0 | 0 | 0% |
| `delegate` | 51 | 1 | 0 | 2% |
| `read_public_thread` | 50 | 0 | 0 | 0% |
| `search_public_issues` | 35 | 0 | 0 | 0% |
| `create_root_issue` | 29 | 3 | 0 | 10.3% |
| `delegate_readonly` | 29 | 2 | 0 | 6.9% |
| `sync_branch` | 29 | 8 | 0 | 27.6% |
| `delegate_large` | 27 | 0 | 0 | 0% |
| `search_remote_code` | 18 | 7 | 0 | 38.9% |
| `hand_off_after_ci` | 17 | 0 | 0 | 0% |
| `get_issue_family` | 16 | 0 | 0 | 0% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,399 | 67.1% |
| `edit` | 1,670 | 13.3% |
| `verify` | 982 | 7.8% |
| `search` | 922 | 7.4% |
| `open` | 551 | 4.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 382 | 58.2% |
| `testing` | 127 | 19.4% |
| `object-design` | 85 | 13% |
| `web-search` | 18 | 2.7% |
| `invariant-shape` | 14 | 2.1% |
| `screenshot` | 12 | 1.8% |
| `environment` | 6 | 0.9% |
| `visual-design` | 5 | 0.8% |
| `reference-repos` | 2 | 0.3% |
| `vector-design` | 2 | 0.3% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## All time

815 sessions.

**Ran to an end without a report:** 202 of 739 sessions whose last run the core recorded as `completed` — 27.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 67 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**1,060,837,416 tokens** over 960 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.1% of that prompt was served from cache**, over the 954 of 960 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 495,893 | 2,536,952 | 12,102,898 | 27,016,300 | 1,060,837,416 |
| messages per session | 72 | 189 | 321 | 1,458 | 71,610 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 319 | 39.1% |
| `engineer` | 271 | 33.3% |
| `atomaton` | 192 | 23.6% |
| `architect` | 18 | 2.2% |
| `designer` | 13 | 1.6% |
| `automaton` | 1 | 0.1% |
| `engineerr` | 1 | 0.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,524 | 449 | 221 | 3.6% |
| `read` | 6,726 | 103 | 6 | 1.5% |
| `grep` | 3,507 | 55 | 1 | 1.6% |
| `edit` | 2,016 | 48 | 1 | 2.4% |
| `load_skill` | 656 | 3 | 0 | 0.5% |
| `check_merge_readiness` | 580 | 1 | 1 | 0.2% |
| `get_issue_comments` | 580 | 1 | 1 | 0.2% |
| `fetch` | 567 | 45 | 0 | 7.9% |
| `commit_and_push` | 524 | 27 | 0 | 5.2% |
| `get_pr` | 500 | 2 | 0 | 0.4% |
| `write` | 403 | 14 | 0 | 3.5% |
| `get_check_runs` | 399 | 7 | 0 | 1.8% |
| `get_issue` | 398 | 1 | 0 | 0.3% |
| `create_pr` | 355 | 38 | 0 | 10.7% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 291 | 2 | 0 | 0.7% |
| `get_job_log` | 288 | 1 | 0 | 0.3% |
| `get_branch` | 245 | 1 | 0 | 0.4% |
| `merge_pr` | 230 | 6 | 0 | 2.6% |
| `glob` | 222 | 1 | 0 | 0.5% |
| `request_close_issue` | 220 | 8 | 0 | 3.6% |
| `get_pr_reviews` | 191 | 1 | 0 | 0.5% |
| `update_pr` | 164 | 8 | 0 | 4.9% |
| `create_sub_issue` | 114 | 9 | 0 | 7.9% |
| `search_code` | 112 | 0 | 0 | 0% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `get_workflow_run` | 94 | 11 | 0 | 11.7% |
| `search_issues` | 89 | 0 | 0 | 0% |
| `merge_base_into_branch` | 75 | 6 | 3 | 8% |
| `launch_sub_agent` | 71 | 3 | 0 | 4.2% |
| `list_prs` | 67 | 0 | 0 | 0% |
| `list_workflow_runs` | 64 | 0 | 0 | 0% |
| `publish_draft` | 54 | 0 | 0 | 0% |
| `delegate` | 51 | 1 | 0 | 2% |
| `read_public_thread` | 50 | 0 | 0 | 0% |
| `search_public_issues` | 35 | 0 | 0 | 0% |
| `create_root_issue` | 29 | 3 | 0 | 10.3% |
| `delegate_readonly` | 29 | 2 | 0 | 6.9% |
| `sync_branch` | 29 | 8 | 0 | 27.6% |
| `delegate_large` | 27 | 0 | 0 | 0% |
| `search_remote_code` | 18 | 7 | 0 | 38.9% |
| `hand_off_after_ci` | 17 | 0 | 0 | 0% |
| `get_issue_family` | 16 | 0 | 0 | 0% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,399 | 67.1% |
| `edit` | 1,670 | 13.3% |
| `verify` | 982 | 7.8% |
| `search` | 922 | 7.4% |
| `open` | 551 | 4.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 382 | 58.2% |
| `testing` | 127 | 19.4% |
| `object-design` | 85 | 13% |
| `web-search` | 18 | 2.7% |
| `invariant-shape` | 14 | 2.1% |
| `screenshot` | 12 | 1.8% |
| `environment` | 6 | 0.9% |
| `visual-design` | 5 | 0.8% |
| `reference-repos` | 2 | 0.3% |
| `vector-design` | 2 | 0.3% |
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
| `atomaton-github-mcp/check_merge_readiness` | 156 | 1480 | 9.5 | `api graphql` 203, `pr view` 165, `api repos/:repo/pulls/:n/files` 163, `api repos/:repo/actions/runs` 156, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 156, `api repos/:repo/issues/:n/comments` 156, `api repos/:repo/rules/branches/main` 98, `api repos/:repo/rules/branches/atomaton/issue-543` 46, `api repos/:repo/collaborators/yuma-seno/permission` 12, `api repos/:repo/rules/branches/atomaton/issue-595` 9, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` 4, `api repos/:repo/compare/atomaton/issue-543...980542d20a3395ee4f1de93c93f8693ace63489a` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 3, `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` 3, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` 3, `api repos/:repo/compare/atomaton/issue-543...49df04e88606aa4c1589cd7c0721f42efa253771` 3, `api repos/:repo/compare/atomaton/issue-543...6447ce738f95345af1ce40fd556599ce34dd3f62` 3, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 3, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/compare/main...b782e592325d5e0e923de6b1fc1aee7ae6329c91` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/1d104842cb064b41ff04c8bee59d5430132913ce/check-runs` 2, `api repos/:repo/commits/1fead6811114f0c3b9e3e7a58e2449d44cb2a352/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` 2, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 2, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 2, `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/7d11a86f0b9cb0ffdd023ba784ace0c5dc162f14/check-runs` 2, `api repos/:repo/commits/80eb2749de54cf4b0776614e4ef3e69dae014045/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` 2, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 2, `api repos/:repo/commits/c99d530faea9b7cf26b2cfac9215a9d376439d02/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` 2, `api repos/:repo/commits/d96ff166c1b76c76b1eba515f7287374fda1e0d8/check-runs` 2, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/atomaton/issue-543...1fead6811114f0c3b9e3e7a58e2449d44cb2a352` 2, `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` 2, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 2, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 2, `api repos/:repo/compare/atomaton/issue-543...80eb2749de54cf4b0776614e4ef3e69dae014045` 2, `api repos/:repo/compare/atomaton/issue-543...9e9d97adf5567f3d19fc8902b4849759011b1d2f` 2, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 2, `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` 2, `api repos/:repo/compare/atomaton/issue-543...c99d530faea9b7cf26b2cfac9215a9d376439d02` 2, `api repos/:repo/compare/atomaton/issue-543...d906d5e07a71b43bd43c86fbb99be8567d1f5e3d` 2, `api repos/:repo/compare/atomaton/issue-543...d96ff166c1b76c76b1eba515f7287374fda1e0d8` 2, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 2, `api repos/:repo/compare/atomaton/issue-595...7d11a86f0b9cb0ffdd023ba784ace0c5dc162f14` 2, `api repos/:repo/compare/main...1d104842cb064b41ff04c8bee59d5430132913ce` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/05a3df2d574a3014e62aa38258661804e33375db/check-runs` 1, `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/18ce6ad231b9caba1509c8400d78818453b2caee/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/2a9b58beab9c0d251bada9361b24c2e03f44a141/check-runs` 1, `api repos/:repo/commits/2b2b343c0e51b4d4f469184217e36a4a6d42c7c2/check-runs` 1, `api repos/:repo/commits/2f0c3f65c2c3f8563209ad725147c9a4a09bc6f8/check-runs` 1, `api repos/:repo/commits/333a7acd2a101da3d26252208cdaeedd523eec0e/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/450f9c54bb90bd886c0dff40387e07c184b1bb36/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/4f7ed5ef12f40b9ac5b9461d9359d06fd9b2218a/check-runs` 1, `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/69f14554aed591a19bf3a6b8bf4cdc441bc58558/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/6a92e857cb02c076c23d4a08566f974ab38eb707/check-runs` 1, `api repos/:repo/commits/6b65cb32927bb378cde1c493817e74f4668f96f0/check-runs` 1, `api repos/:repo/commits/6d5a88a110e3066a7e5c5fab2484c513a350dcf2/check-runs` 1, `api repos/:repo/commits/7298bd55930ab455dcf26d99aa2b73fdff8a712d/check-runs` 1, `api repos/:repo/commits/74c1a4b4def7cd8f9d55d49c93f03df98ff3539e/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/7928f5a655e676a4b1a4c6cab6b71711f0686f2c/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/88da4faa44a55287861d4353a9fcaf0880db9475/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/8c33e60a4fbe7061b3acc637ad65f7749f1275db/check-runs` 1, `api repos/:repo/commits/8e1d99207c1b22caa8bab0f7511679e59e1f909e/check-runs` 1, `api repos/:repo/commits/9685ef78f22c9b6144a3c63a6b0d012abbb482a5/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/9d354c190eef163620183ea1781dd93bb6acc43b/check-runs` 1, `api repos/:repo/commits/9f4f0460e0a86fd66216955d9d77f2d03b25b660/check-runs` 1, `api repos/:repo/commits/a0ed245a1f8a7b8ac2420c86e893d80c232f34a8/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/ae6819d2ac9d349a9a3a7f39723fb6a1fd105545/check-runs` 1, `api repos/:repo/commits/b094fbb6fefcaaf8ac5450568a99ad783fc42d85/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c2d93476a08e6bf5c696983402a3295714826949/check-runs` 1, `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cbe7b74beb4fd93d3803d59f196cd8de4be2557c/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db753ad58e932c287ca3de9d00b0795a64d29c27/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/decbde6a4d587e92e8e60f570f200fedc2934669/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/eebfb753f76225557b577dec879886e53c5f97f4/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/faf3a3cdf6631ea72038d3e83cca678f5d32376f/check-runs` 1, `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` 1, `api repos/:repo/commits/fe35b03be1f8cd1da46086e1b2c3b53f4d183b99/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/atomaton/issue-543...115b3c5244e0a69696b8574b5aedc223014c384e` 1, `api repos/:repo/compare/atomaton/issue-543...2b2b343c0e51b4d4f469184217e36a4a6d42c7c2` 1, `api repos/:repo/compare/atomaton/issue-543...333a7acd2a101da3d26252208cdaeedd523eec0e` 1, `api repos/:repo/compare/atomaton/issue-543...494e0b0d8941f4d33f38380587ae98dd79b61f34` 1, `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` 1, `api repos/:repo/compare/atomaton/issue-543...decbde6a4d587e92e8e60f570f200fedc2934669` 1, `api repos/:repo/compare/atomaton/issue-595...05a3df2d574a3014e62aa38258661804e33375db` 1, `api repos/:repo/compare/atomaton/issue-595...2a9b58beab9c0d251bada9361b24c2e03f44a141` 1, `api repos/:repo/compare/atomaton/issue-595...4f7ed5ef12f40b9ac5b9461d9359d06fd9b2218a` 1, `api repos/:repo/compare/atomaton/issue-595...6a92e857cb02c076c23d4a08566f974ab38eb707` 1, `api repos/:repo/compare/atomaton/issue-595...6b65cb32927bb378cde1c493817e74f4668f96f0` 1, `api repos/:repo/compare/atomaton/issue-595...74c1a4b4def7cd8f9d55d49c93f03df98ff3539e` 1, `api repos/:repo/compare/atomaton/issue-595...9685ef78f22c9b6144a3c63a6b0d012abbb482a5` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...18ce6ad231b9caba1509c8400d78818453b2caee` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...2f0c3f65c2c3f8563209ad725147c9a4a09bc6f8` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...450f9c54bb90bd886c0dff40387e07c184b1bb36` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50b142f0272d90847e43a7f96f86a1c23f3949c3` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...69f14554aed591a19bf3a6b8bf4cdc441bc58558` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...6d5a88a110e3066a7e5c5fab2484c513a350dcf2` 1, `api repos/:repo/compare/main...7298bd55930ab455dcf26d99aa2b73fdff8a712d` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...7928f5a655e676a4b1a4c6cab6b71711f0686f2c` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...88da4faa44a55287861d4353a9fcaf0880db9475` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...8c33e60a4fbe7061b3acc637ad65f7749f1275db` 1, `api repos/:repo/compare/main...8e1d99207c1b22caa8bab0f7511679e59e1f909e` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...9d354c190eef163620183ea1781dd93bb6acc43b` 1, `api repos/:repo/compare/main...9f4f0460e0a86fd66216955d9d77f2d03b25b660` 1, `api repos/:repo/compare/main...a0ed245a1f8a7b8ac2420c86e893d80c232f34a8` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...ae6819d2ac9d349a9a3a7f39723fb6a1fd105545` 1, `api repos/:repo/compare/main...b094fbb6fefcaaf8ac5450568a99ad783fc42d85` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c2d93476a08e6bf5c696983402a3295714826949` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cbe7b74beb4fd93d3803d59f196cd8de4be2557c` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db753ad58e932c287ca3de9d00b0795a64d29c27` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...eebfb753f76225557b577dec879886e53c5f97f4` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/compare/main...faf3a3cdf6631ea72038d3e83cca678f5d32376f` 1, `api repos/:repo/compare/main...fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf` 1, `api repos/:repo/compare/main...fe35b03be1f8cd1da46086e1b2c3b53f4d183b99` 1, `run list` 1 |
| `atomaton-github-mcp/commit_and_push` | 102 | 1234 | 12.1 | `api repos/:repo/issues/:n` 302, `api repos/:repo/issues/:n/comments` 288, `api graphql` 258, `pr list` 102, `api repos/:repo/pulls/:n/files` 63, `run list` 60, `workflow run` 60, `api repos/:repo/collaborators/yuma-seno/permission` 30, `api repos/:repo/actions/runs/:n/jobs` 12, `api repos/:repo/pulls` 10, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 8, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-603` 2, `api repos/:repo/git/refs` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-582` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-583` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-585` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-589` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-591` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-596` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-597` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-599` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-602` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-606` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-611` 1 |
| `atomaton-github-mcp/merge_pr` | 38 | 1135 | 29.9 | `api repos/:repo/issues/:n/comments` 295, `api graphql` 231, `api repos/:repo/issues/:n` 230, `workflow run` 45, `pr view` 35, `api repos/:repo/actions/runs` 33, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 33, `api repos/:repo/pulls/:n/files` 33, `api repos/:repo/rules/branches/main` 23, `api repos/:repo/pulls` 21, `pr merge` 21, `api repos/:repo/collaborators/yuma-seno/permission` 14, `issue comment` 12, `workflow view` 12, `api repos/:repo/rules/branches/atomaton/issue-543` 7, `api repos/:repo/rules/branches/atomaton/issue-595` 2, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/18ce6ad231b9caba1509c8400d78818453b2caee/check-runs` 1, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 1, `api repos/:repo/commits/333a7acd2a101da3d26252208cdaeedd523eec0e/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 1, `api repos/:repo/commits/450f9c54bb90bd886c0dff40387e07c184b1bb36/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/6a92e857cb02c076c23d4a08566f974ab38eb707/check-runs` 1, `api repos/:repo/commits/6b65cb32927bb378cde1c493817e74f4668f96f0/check-runs` 1, `api repos/:repo/commits/6d5a88a110e3066a7e5c5fab2484c513a350dcf2/check-runs` 1, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9d354c190eef163620183ea1781dd93bb6acc43b/check-runs` 1, `api repos/:repo/commits/9f4f0460e0a86fd66216955d9d77f2d03b25b660/check-runs` 1, `api repos/:repo/commits/a0ed245a1f8a7b8ac2420c86e893d80c232f34a8/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 1, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/ae6819d2ac9d349a9a3a7f39723fb6a1fd105545/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cbe7b74beb4fd93d3803d59f196cd8de4be2557c/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/db753ad58e932c287ca3de9d00b0795a64d29c27/check-runs` 1, `api repos/:repo/commits/eebfb753f76225557b577dec879886e53c5f97f4/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 1, `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 1, `api repos/:repo/compare/atomaton/issue-543...333a7acd2a101da3d26252208cdaeedd523eec0e` 1, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 1, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 1, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 1, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 1, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 1, `api repos/:repo/compare/atomaton/issue-595...6a92e857cb02c076c23d4a08566f974ab38eb707` 1, `api repos/:repo/compare/atomaton/issue-595...6b65cb32927bb378cde1c493817e74f4668f96f0` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...18ce6ad231b9caba1509c8400d78818453b2caee` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...450f9c54bb90bd886c0dff40387e07c184b1bb36` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...6d5a88a110e3066a7e5c5fab2484c513a350dcf2` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9d354c190eef163620183ea1781dd93bb6acc43b` 1, `api repos/:repo/compare/main...9f4f0460e0a86fd66216955d9d77f2d03b25b660` 1, `api repos/:repo/compare/main...a0ed245a1f8a7b8ac2420c86e893d80c232f34a8` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...ae6819d2ac9d349a9a3a7f39723fb6a1fd105545` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cbe7b74beb4fd93d3803d59f196cd8de4be2557c` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...db753ad58e932c287ca3de9d00b0795a64d29c27` 1, `api repos/:repo/compare/main...eebfb753f76225557b577dec879886e53c5f97f4` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/compare/main...fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/refs/heads/atomaton/issue-582` 1, `api repos/:repo/git/refs/heads/atomaton/issue-583` 1, `api repos/:repo/git/refs/heads/atomaton/issue-589` 1, `api repos/:repo/git/refs/heads/atomaton/issue-596` 1, `api repos/:repo/git/refs/heads/atomaton/issue-597` 1, `api repos/:repo/git/refs/heads/atomaton/issue-603` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/create_pr` | 42 | 854 | 20.3 | `api repos/:repo/issues/:n/comments` 206, `api graphql` 185, `api repos/:repo/issues/:n` 148, `api repos/:repo/issues/comments/:n` 42, `api repos/:repo/pulls/:n/files` 41, `api repos/:repo/collaborators` 40, `issue comment` 40, `pr create` 40, `run list` 40, `workflow run` 40, `api repos/:repo/actions/runs/:n/jobs` 12, `api repos/:repo/pulls` 10, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1 |
| `atomaton-github-mcp/get_issue_comments` | 201 | 806 | 4.0 | `api graphql` 605, `issue view` 201 |
| `atomaton-github-mcp/request_close_issue` | 32 | 743 | 23.2 | `api graphql` 284, `api repos/:repo/issues/:n/comments` 199, `api repos/:repo/issues/:n` 102, `issue comment` 42, `issue view` 32, `run list` 20, `issue close` 14, `api repos/:repo/collaborators/yuma-seno/permission` 11, `workflow run` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-582` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-583` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-585` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-589` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-591` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-596` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-597` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-599` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-602` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-606` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-611` 1 |
| `atomaton-github-mcp/update_pr` | 48 | 473 | 9.9 | `api repos/:repo/issues/:n` 150, `api repos/:repo/issues/:n/comments` 121, `api graphql` 64, `api repos/:repo/collaborators` 46, `pr edit` 46, `pr view` 46 |
| `atomaton-search-mcp/search_issues` | 30 | 343 | 11.4 | `api repos/:repo/issues/:n/comments` 177, `api repos/:repo/issues` 65, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues/:n` 30, `api graphql` 23, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api rate_limit` 6 |
| `atomaton-github-mcp/get_issue` | 82 | 341 | 4.2 | `api graphql` 259, `issue view` 82 |
| `atomaton-github-mcp/get_job_log` | 272 | 272 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 272 |
| `atomaton-github-mcp/get_workflow_run` | 84 | 168 | 2.0 | `api repos/:repo/actions/runs/:n` 84, `api repos/:repo/actions/runs/:n/jobs` 84 |
| `atomaton-mcp-server/launch_sub_agent` | 9 | 159 | 17.7 | `api graphql` 38, `api repos/:repo/issues/:n/comments` 33, `api repos/:repo/issues/:n` 28, `issue comment` 14, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 12, `workflow run` 8, `api repos/:repo/collaborators/yuma-seno/permission` 6, `workflow view` 6, `api repos/:repo/git/ref/heads/atomaton/issue-543` 5, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/git/ref/heads/atomaton/issue-595` 2, `issue edit` 2, `label create` 2, `run list` 1 |
| `atomaton-github-mcp/hand_off_after_ci` | 15 | 141 | 9.4 | `api repos/:repo/issues/:n` 50, `api repos/:repo/issues/:n/comments` 35, `api graphql` 26, `issue comment` 15, `pr view` 15 |
| `atomaton-github-mcp/get_pr` | 128 | 128 | 1.0 | `pr view` 128 |
| `atomaton-github-mcp/create_sub_issue` | 10 | 118 | 11.8 | `api graphql` 39, `api repos/:repo/issues/:n` 19, `api repos/:repo/issues/:n/comments` 19, `api repos/:repo/collaborators` 10, `issue create` 10, `issue list` 10, `label create` 10, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-mcp/merge_base_into_branch` | 20 | 102 | 5.1 | `api repos/:repo/issues/:n/comments` 15, `pr view` 15, `api graphql` 14, `pr list` 13, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/issues/:n` 6, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-mcp/get_pr_diff` | 101 | 101 | 1.0 | `api repos/:repo/pulls/:n` 101 |
| `atomaton-github-public-mcp/read_public_thread` | 45 | 97 | 2.2 | `api repos/:repo/issues/:n` 45, `api repos/:repo/issues/:n/comments` 45, `api repos/:repo/pulls/:n/reviews` 7 |
| `atomaton-github-mcp/create_root_issue` | 6 | 97 | 16.2 | `api repos/:repo/issues/:n/comments` 30, `api graphql` 20, `api repos/:repo/issues/:n` 17, `issue list` 10, `api repos/:repo/collaborators` 6, `issue create` 5, `workflow run` 5, `api repos/:repo/issues/:n/labels` 1, `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` 1, `issue comment` 1, `label create` 1 |
| `atomaton-github-public-mcp/search_public_issues` | 32 | 64 | 2.0 | `api rate_limit` 32, `api search/issues` 32 |
| `atomaton-attachments-mcp/publish_draft` | 21 | 56 | 2.7 | `api repos/:repo/issues/:n` 20, `api repos/:repo/issues/:n/comments` 16, `api graphql` 15, `api repos/:repo/collaborators/yuma-seno/permission` 5 |
| `atomaton-github-mcp/edit_sub_issue_body` | 3 | 56 | 18.7 | `api graphql` 18, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 3, `issue edit` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-mcp/get_pr_reviews` | 52 | 52 | 1.0 | `pr view` 52 |
| `atomaton-github-mcp/list_workflow_runs` | 40 | 40 | 1.0 | `api repos/:repo/actions/runs` 28, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 11, `api repos/:repo/actions/workflows/atomaton-sub-issue-closed.yml/runs` 1 |
| `atomaton-github-mcp/get_branch` | 36 | 36 | 1.0 | `api repos/:repo/branches/atomaton/issue-565` 7, `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/atomaton/issue-543` 5, `api repos/:repo/branches/atomaton/issue-568` 4, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-596` 2, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/atomaton/issue-566` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/get_check_runs` | 22 | 22 | 1.0 | `api repos/:repo/commits/atomaton/issue-543/check-runs` 3, `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 2, `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/atomaton/issue-566/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/issue-568/check-runs` 1, `api repos/:repo/commits/atomaton/issue-597/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.56/check-runs` 1, `api repos/:repo/commits/b1fd1ff43f2373e064463039c677963b4e95f84c/check-runs` 1, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/list_prs` | 14 | 21 | 1.5 | `pr list` 14, `api graphql` 7 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/search_remote_code` | 2 | 12 | 6.0 | `api rate_limit` 7, `search code` 5 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 2608 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 1889 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 720 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 719 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 520 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 103 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 92 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit@untrusted` | 54 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 52 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 52 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 49 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 43 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 23 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 19 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 19 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 18 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 17 | 0 | 0.0 |  |
| `atomaton-files-mcp/write@untrusted` | 14 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 10 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 6 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 2739 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 662 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 557 |
| Atomaton Runner | `api graphql` | 478 |
| Atomaton Runner | `run list` | 229 |
| Atomaton Runner | `pr view` | 129 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 62 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 56 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 52 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 52 |
| Atomaton Runner | `api rate_limit` | 42 |
| Atomaton Runner | `workflow run` | 36 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 33 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 33 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 30 |
| Atomaton Runner | `api repos/:repo/collaborators` | 28 |
| Atomaton Runner | `pr list` | 28 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 25 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 25 |
| Atomaton Runner | `issue comment` | 18 |
| Atomaton Runner | `api repos/:repo/rules/branches/atomaton/issue-595` | 10 |
| Atomaton Runner | `api repos/:repo/commits/6a92e857cb02c076c23d4a08566f974ab38eb707/check-runs` | 9 |
| Atomaton Runner | `api repos/:repo/commits/69f14554aed591a19bf3a6b8bf4cdc441bc58558/check-runs` | 8 |
| Atomaton Runner | `issue view` | 7 |
| Atomaton Runner | `api repos/:repo/commits/88da4faa44a55287861d4353a9fcaf0880db9475/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/commits/8c33e60a4fbe7061b3acc637ad65f7749f1275db/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/commits/a0ed245a1f8a7b8ac2420c86e893d80c232f34a8/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 6 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 6 |
| Atomaton Runner | `label create` | 6 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 5 |
| Atomaton Runner | `api repos/:repo/commits/ae6819d2ac9d349a9a3a7f39723fb6a1fd105545/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/commits/cbe7b74beb4fd93d3803d59f196cd8de4be2557c/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-595...6a92e857cb02c076c23d4a08566f974ab38eb707` | 5 |
| Atomaton Runner | `pr edit` | 5 |
| Atomaton Runner | `api repos/:repo/compare/main...69f14554aed591a19bf3a6b8bf4cdc441bc58558` | 4 |
| Atomaton Runner | `api repos/:repo/compare/main...a0ed245a1f8a7b8ac2420c86e893d80c232f34a8` | 4 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` | 4 |
| Atomaton Runner | `api repos/:repo/commits/9d354c190eef163620183ea1781dd93bb6acc43b/check-runs` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...88da4faa44a55287861d4353a9fcaf0880db9475` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...8c33e60a4fbe7061b3acc637ad65f7749f1275db` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...ae6819d2ac9d349a9a3a7f39723fb6a1fd105545` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...cbe7b74beb4fd93d3803d59f196cd8de4be2557c` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf` | 3 |
| Atomaton Runner | `api repos/:repo/pulls` | 3 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 2 |
| Atomaton Runner | `api repos/:repo/commits/dcd980a8edf09e6e721beb02e391de8d676e1ef9/check-runs` | 2 |
| Atomaton Runner | `api repos/:repo/commits/ecfa343055b99fe1613ef7a5873df9c579092665/check-runs` | 2 |
| Atomaton Runner | `api repos/:repo/commits/f0fdb1bb9ea6a38ff443506a50389c225038e347/check-runs` | 2 |
| Atomaton Runner | `api repos/:repo/compare/main...9d354c190eef163620183ea1781dd93bb6acc43b` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-597` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-602` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-603` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-606` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-611` | 2 |
| Atomaton Runner | `pr create` | 2 |
| Atomaton Runner | `api repos/:repo/commits/2a9b58beab9c0d251bada9361b24c2e03f44a141/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/7928f5a655e676a4b1a4c6cab6b71711f0686f2c/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/9ec784c216012ae56cb7701e17bc5f595691147a/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/compare/main...dcd980a8edf09e6e721beb02e391de8d676e1ef9` | 1 |
| Atomaton Runner | `api repos/:repo/compare/main...ecfa343055b99fe1613ef7a5873df9c579092665` | 1 |
| Atomaton Runner | `api repos/:repo/compare/main...f0fdb1bb9ea6a38ff443506a50389c225038e347` | 1 |
| Atomaton Runner | `api repos/:repo/git/refs/heads/atomaton/issue-597` | 1 |
| Atomaton Runner | `issue close` | 1 |
| Atomaton Runner | `pr merge` | 1 |
| **Atomaton Sub-Issue Closed** | (all) | 1805 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/comments` | 1684 |
| Atomaton Sub-Issue Closed | `api graphql` | 62 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n` | 31 |
| Atomaton Sub-Issue Closed | `pr list` | 12 |
| Atomaton Sub-Issue Closed | `api repos/:repo/collaborators/yuma-seno/permission` | 5 |
| Atomaton Sub-Issue Closed | `issue comment` | 4 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 3 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-602` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-606` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-611` | 1 |
| **Atomaton Validate PR** | (all) | 1030 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 220 |
| Atomaton Validate PR | `run list` | 112 |
| Atomaton Validate PR | `pr view` | 91 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 84 |
| Atomaton Validate PR | `api graphql` | 80 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 53 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 40 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 40 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 39 |
| Atomaton Validate PR | `workflow run` | 38 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 35 |
| Atomaton Validate PR | `release download` | 22 |
| Atomaton Validate PR | `workflow view` | 20 |
| Atomaton Validate PR | `api repos/:repo/commits/8c33e60a4fbe7061b3acc637ad65f7749f1275db/check-runs` | 15 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 14 |
| Atomaton Validate PR | `api repos/:repo/commits/88da4faa44a55287861d4353a9fcaf0880db9475/check-runs` | 12 |
| Atomaton Validate PR | `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` | 9 |
| Atomaton Validate PR | `api repos/:repo/commits/69f14554aed591a19bf3a6b8bf4cdc441bc58558/check-runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/commits/a0ed245a1f8a7b8ac2420c86e893d80c232f34a8/check-runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/commits/ae6819d2ac9d349a9a3a7f39723fb6a1fd105545/check-runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/commits/dcd980a8edf09e6e721beb02e391de8d676e1ef9/check-runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/commits/ecfa343055b99fe1613ef7a5873df9c579092665/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/f0fdb1bb9ea6a38ff443506a50389c225038e347/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/0fb632665d208e23713f54bef7d67f81c35dc21f/check-runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/1b7f9513a802cebe90e4e1068f6363ab3617c14f/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/6a92e857cb02c076c23d4a08566f974ab38eb707/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/9d354c190eef163620183ea1781dd93bb6acc43b/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/9ec784c216012ae56cb7701e17bc5f595691147a/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/cbe7b74beb4fd93d3803d59f196cd8de4be2557c/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/e7dc15dded873cf0466240dd724202bb24560585/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/013d57d5f53c27acd04ede51d1806f515522b62f...0fb632665d208e23713f54bef7d67f81c35dc21f` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/6d3be22218f41941e96691ade31bb0ca68b8f209...6a92e857cb02c076c23d4a08566f974ab38eb707` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/7848231c4af3a2cf4a6c11665aa4c4085ccf2208...e7dc15dded873cf0466240dd724202bb24560585` | 4 |
| Atomaton Validate PR | `issue list` | 4 |
| Atomaton Validate PR | `issue comment` | 3 |
| Atomaton Validate PR | `api repos/:repo/commits/0fb632665d208e23713f54bef7d67f81c35dc21f/statuses` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/7928f5a655e676a4b1a4c6cab6b71711f0686f2c/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/atomaton/issue-595` | 2 |
| Atomaton Validate PR | `api repos/:repo/actions/runs` | 1 |
| Atomaton Validate PR | `api repos/:repo/compare/main...0fb632665d208e23713f54bef7d67f81c35dc21f` | 1 |
| Atomaton Validate PR | `api repos/:repo/pulls/:n/files` | 1 |
| **Atomaton Patrol** | (all) | 549 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 248 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 119 |
| Atomaton Patrol | `api graphql` | 74 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 29 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 24 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 9 |
| Atomaton Patrol | `pr view` | 6 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/rules/branches/main` | 3 |
| Atomaton Patrol | `api repos/:repo/commits/cbe7b74beb4fd93d3803d59f196cd8de4be2557c/check-runs` | 2 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/8c33e60a4fbe7061b3acc637ad65f7749f1275db/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/9ec784c216012ae56cb7701e17bc5f595691147a/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/ae6819d2ac9d349a9a3a7f39723fb6a1fd105545/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/f0fdb1bb9ea6a38ff443506a50389c225038e347/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Patrol | `label create` | 1 |
| **Atomaton Merge Queue** | (all) | 537 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n/comments` | 156 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n` | 107 |
| Atomaton Merge Queue | `api graphql` | 63 |
| Atomaton Merge Queue | `pr view` | 35 |
| Atomaton Merge Queue | `api repos/:repo/pulls/:n/files` | 20 |
| Atomaton Merge Queue | `api repos/:repo/pulls` | 19 |
| Atomaton Merge Queue | `workflow run` | 16 |
| Atomaton Merge Queue | `api repos/:repo/actions/runs` | 14 |
| Atomaton Merge Queue | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 14 |
| Atomaton Merge Queue | `api repos/:repo/rules/branches/main` | 14 |
| Atomaton Merge Queue | `issue comment` | 12 |
| Atomaton Merge Queue | `api repos/:repo/merges` | 6 |
| Atomaton Merge Queue | `pr merge` | 6 |
| Atomaton Merge Queue | `run list` | 6 |
| Atomaton Merge Queue | `workflow view` | 5 |
| Atomaton Merge Queue | `api repos/:repo/actions/runs/:n/jobs` | 3 |
| Atomaton Merge Queue | `api repos/:repo/commits/0fb632665d208e23713f54bef7d67f81c35dc21f/statuses` | 2 |
| Atomaton Merge Queue | `api repos/:repo/commits/1b7f9513a802cebe90e4e1068f6363ab3617c14f/check-runs` | 2 |
| Atomaton Merge Queue | `api repos/:repo/commits/e7dc15dded873cf0466240dd724202bb24560585/statuses` | 2 |
| Atomaton Merge Queue | `api repos/:repo/commits/ecfa343055b99fe1613ef7a5873df9c579092665/check-runs` | 2 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...1b7f9513a802cebe90e4e1068f6363ab3617c14f` | 2 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...e7dc15dded873cf0466240dd724202bb24560585` | 2 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...ecfa343055b99fe1613ef7a5873df9c579092665` | 2 |
| Atomaton Merge Queue | `api rate_limit` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/0fb632665d208e23713f54bef7d67f81c35dc21f/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/9d354c190eef163620183ea1781dd93bb6acc43b/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/9ec784c216012ae56cb7701e17bc5f595691147a/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/a0ed245a1f8a7b8ac2420c86e893d80c232f34a8/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/ae6819d2ac9d349a9a3a7f39723fb6a1fd105545/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/cbe7b74beb4fd93d3803d59f196cd8de4be2557c/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/dcd980a8edf09e6e721beb02e391de8d676e1ef9/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/e7dc15dded873cf0466240dd724202bb24560585/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/f0fdb1bb9ea6a38ff443506a50389c225038e347/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/0fb632665d208e23713f54bef7d67f81c35dc21f...e7dc15dded873cf0466240dd724202bb24560585` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...0fb632665d208e23713f54bef7d67f81c35dc21f` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...9d354c190eef163620183ea1781dd93bb6acc43b` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...9ec784c216012ae56cb7701e17bc5f595691147a` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...a0ed245a1f8a7b8ac2420c86e893d80c232f34a8` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...ae6819d2ac9d349a9a3a7f39723fb6a1fd105545` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...cbe7b74beb4fd93d3803d59f196cd8de4be2557c` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...dcd980a8edf09e6e721beb02e391de8d676e1ef9` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...f0fdb1bb9ea6a38ff443506a50389c225038e347` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf` | 1 |
| Atomaton Merge Queue | `api repos/:repo/git/refs/heads/atomaton/issue-595` | 1 |
| Atomaton Merge Queue | `api repos/:repo/git/refs/heads/atomaton/issue-602` | 1 |
| Atomaton Merge Queue | `api repos/:repo/git/refs/heads/atomaton/issue-603` | 1 |
| Atomaton Merge Queue | `api repos/:repo/git/refs/heads/atomaton/issue-606` | 1 |
| Atomaton Merge Queue | `api repos/:repo/git/refs/heads/atomaton/issue-611` | 1 |
| Atomaton Merge Queue | `api repos/:repo/statuses/e7dc15dded873cf0466240dd724202bb24560585` | 1 |
| **Atomaton Check** | (all) | 256 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 57 |
| Atomaton Check | `api repos/:repo/issues/:n` | 56 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 21 |
| Atomaton Check | `pr view` | 20 |
| Atomaton Check | `api graphql` | 19 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 19 |
| Atomaton Check | `run list` | 19 |
| Atomaton Check | `workflow run` | 19 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 5 |
| Atomaton Check | `api repos/:repo/commits/88da4faa44a55287861d4353a9fcaf0880db9475/check-runs` | 3 |
| Atomaton Check | `api repos/:repo/commits/8c33e60a4fbe7061b3acc637ad65f7749f1275db/check-runs` | 3 |
| Atomaton Check | `api repos/:repo/commits/0fb632665d208e23713f54bef7d67f81c35dc21f/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/1b7f9513a802cebe90e4e1068f6363ab3617c14f/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/69f14554aed591a19bf3a6b8bf4cdc441bc58558/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/6a92e857cb02c076c23d4a08566f974ab38eb707/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/7928f5a655e676a4b1a4c6cab6b71711f0686f2c/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/9d354c190eef163620183ea1781dd93bb6acc43b/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/9ec784c216012ae56cb7701e17bc5f595691147a/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/a0ed245a1f8a7b8ac2420c86e893d80c232f34a8/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/ae6819d2ac9d349a9a3a7f39723fb6a1fd105545/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/cbe7b74beb4fd93d3803d59f196cd8de4be2557c/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/dcd980a8edf09e6e721beb02e391de8d676e1ef9/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/e7dc15dded873cf0466240dd724202bb24560585/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/ecfa343055b99fe1613ef7a5873df9c579092665/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/f0fdb1bb9ea6a38ff443506a50389c225038e347/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` | 1 |
| **Atomaton Entry** | (all) | 219 |
| Atomaton Entry | `api repos/:repo/issues/:n/comments` | 64 |
| Atomaton Entry | `api graphql` | 52 |
| Atomaton Entry | `api repos/:repo/issues/:n` | 43 |
| Atomaton Entry | `run list` | 21 |
| Atomaton Entry | `api repos/:repo/issues/comments/:n` | 6 |
| Atomaton Entry | `api rate_limit` | 4 |
| Atomaton Entry | `api repos/:repo/actions/runs/:n` | 3 |
| Atomaton Entry | `api repos/:repo/collaborators` | 3 |
| Atomaton Entry | `api repos/:repo/issues/:n/labels` | 3 |
| Atomaton Entry | `label create` | 3 |
| Atomaton Entry | `pr list` | 3 |
| Atomaton Entry | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Entry | `api repos/:repo/git/matching-refs/heads/atomaton/issue-611` | 2 |
| Atomaton Entry | `issue view` | 2 |
| Atomaton Entry | `api repos/:repo/git/matching-refs/heads/atomaton/issue-612` | 1 |
| Atomaton Entry | `api repos/:repo/issues` | 1 |
| Atomaton Entry | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Entry | `api repos/:repo/pulls/:n` | 1 |
| Atomaton Entry | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Entry | `issue comment` | 1 |
| Atomaton Entry | `pr create` | 1 |
| Atomaton Entry | `workflow run` | 1 |
| **Atomaton Update** | (all) | 23 |
| Atomaton Update | `api repos/:repo/issues/:n/comments` | 3 |
| Atomaton Update | `pr list` | 3 |
| Atomaton Update | `api repos/:repo/issues/:n` | 2 |
| Atomaton Update | `release download` | 2 |
| Atomaton Update | `api rate_limit` | 1 |
| Atomaton Update | `api repos/:repo` | 1 |
| Atomaton Update | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Update | `api repos/:repo/contents/.github/workflows/atomaton-pr-entry.yml` | 1 |
| Atomaton Update | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Update | `api repos/:repo/releases/latest` | 1 |
| Atomaton Update | `api repos/:repo/statuses/0fb632665d208e23713f54bef7d67f81c35dc21f` | 1 |
| Atomaton Update | `issue comment` | 1 |
| Atomaton Update | `issue list` | 1 |
| Atomaton Update | `pr create` | 1 |
| Atomaton Update | `pr view` | 1 |
| Atomaton Update | `run list` | 1 |
| Atomaton Update | `workflow run` | 1 |
| **Atomaton Deploy** | (all) | 16 |
| Atomaton Deploy | `api repos/:repo/git/matching-refs/tags` | 10 |
| Atomaton Deploy | `api repos/:repo/rules/branches/main` | 5 |
| Atomaton Deploy | `api repos/:repo/compare/7848231c4af3a2cf4a6c11665aa4c4085ccf2208...2a6c014fec40d0666628cdb735e3e9896afb9886` | 1 |
| **Atomaton PR Closed** | (all) | 14 |
| Atomaton PR Closed | `api repos/:repo/issues/:n` | 5 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/comments` | 4 |
| Atomaton PR Closed | `pr view` | 2 |
| Atomaton PR Closed | `api repos/:repo/commits/e7dc15dded873cf0466240dd724202bb24560585/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/pulls/:n` | 1 |
| Atomaton PR Closed | `api repos/:repo/rules/branches/main` | 1 |
| **Atomaton Manual Comment** | (all) | 8 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 4 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 4 |
| **Atomaton New Release** | (all) | 4 |
| Atomaton New Release | `api rate_limit` | 1 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `pr list` | 1 |
| Atomaton New Release | `workflow run` | 1 |
| **Atomaton Deploy Entry** | (all) | 1 |
| Atomaton Deploy Entry | `workflow run` | 1 |

Total: 7201 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2027-01-01 10:00 | 27 | 1020 | 280 | Atomaton Validate PR: 133, Atomaton Check: 41, Atomaton Patrol: 210, Atomaton Manual Comment: 112, Atomaton Sub-Issue Closed: 113, Atomaton PR Closed: 14, Atomaton Deploy Entry: 1, Atomaton Deploy: 11, Atomaton PR Entry: 8, Atomaton New Release: 2, Atomaton Runner: 375 |
| 2027-01-01 11:00 | 66 | 2680 | 603 | Atomaton Validate PR: 371, Atomaton Check: 118, Atomaton Runner: 1282, Atomaton Patrol: 309, Atomaton Entry: 216, Atomaton Sub-Issue Closed: 172, Atomaton Manual Comment: 7, Atomaton Merge Queue: 164, Atomaton Deploy: 17, Atomaton New Release: 2, Atomaton PR Closed: 14, Atomaton Deploy Entry: 1, Atomaton PR Entry: 7 |
| 2027-01-01 12:00 | 31 | 1638 | 332 | Atomaton Patrol: 296, Atomaton Validate PR: 284, Atomaton Entry: 149, Atomaton Check: 57, Atomaton Update: 22, Atomaton Deploy Entry: 1, Atomaton Runner: 805, Atomaton New Release: 4, Atomaton PR Closed: 16, Atomaton Deploy: 4 |
| 2027-01-01 13:00 | 35 | 2322 | 494 | Atomaton Validate PR: 300, Atomaton Check: 103, Atomaton Runner: 1583, Atomaton Patrol: 258, Atomaton Manual Comment: 36, Atomaton New Release: 2, Atomaton PR Closed: 35, Atomaton Deploy: 4, Atomaton Deploy Entry: 1 |
| 2027-01-01 14:00 | 97 | 5661 | 1812 | Atomaton Validate PR: 797, Atomaton Patrol: 492, Atomaton Check: 229, Atomaton Runner: 2526, Atomaton Entry: 744, Atomaton Manual Comment: 30, Atomaton Sub-Issue Closed: 709, Atomaton Deploy: 6, Atomaton New Release: 2, Atomaton Merge Queue: 126 |
| 2027-01-01 15:00 | 77 | 4957 | 2312 | Atomaton Validate PR: 544, Atomaton Sub-Issue Closed: 1805, Atomaton Manual Comment: 8, Atomaton Merge Queue: 411, Atomaton Runner: 1470, Atomaton Check: 115, Atomaton Deploy: 13, Atomaton Patrol: 549, Atomaton PR Closed: 14, Atomaton Deploy Entry: 1, Atomaton New Release: 4, Atomaton Update: 23 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2027-01-01 10:00 | 4726 / 5000 | 4890 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 11:00 | 4470 / 5000 | 4777 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 12:00 | 4636 / 5000 | 4755 / 5000 | 29 / 30 | 10 / 10 | 4975 / 5000 | 4956 / 5000 |
| 2027-01-01 13:00 | 4546 / 5000 | 4808 / 5000 | 29 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 14:00 | 4394 / 5000 | 4567 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 15:00 | 3758 / 5000 | 4383 / 5000 | 30 / 30 | 10 / 10 | 4877 / 5000 | 4943 / 5000 |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **53157128909#1** |  |  | 152 | 31 | 101 | -562 |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 40 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 37 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api graphql` | 17 |  |  |  |
| 53157128909 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 53157128909 | Atomaton Runner / run | `pr view` | 9 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 4 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 3 |  |  |  |
| 53157128909 | Atomaton Runner / run | `workflow run` | 3 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` | 2 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 2 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 2 |  |  |  |
| 53157128909 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/commits/69f14554aed591a19bf3a6b8bf4cdc441bc58558/check-runs` | 1 |  |  |  |
| 53157128909 | Atomaton Runner / run | `api repos/:repo/compare/main...fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf` | 1 |  |  |  |
| 53157128909 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 53157128909 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| **53158221646#1** |  |  | 39 | 11 |  |  |
| 53158221646 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 53158221646 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 53158221646 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 53158221646 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53158221646 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 53158221646 | Atomaton Validate PR / validate | `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` | 2 |  |  |  |
| 53158221646 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53158221646 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53158221646 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53158221646 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53158330282#1** |  |  | 28 | 7 |  |  |
| 53158330282 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53158330282 | Atomaton Validate PR / machinery | `api repos/:repo/compare/7848231c4af3a2cf4a6c11665aa4c4085ccf2208...e7dc15dded873cf0466240dd724202bb24560585` | 1 |  |  |  |
| 53158330282 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 53158330282 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53158330282 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53158330282 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 53158330282 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53158330282 | Atomaton Validate PR / validate | `api repos/:repo/commits/e7dc15dded873cf0466240dd724202bb24560585/check-runs` | 2 |  |  |  |
| 53158330282 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53158330282 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53158330282 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53158330282 | Atomaton Validate PR / validate | `api repos/:repo/compare/7848231c4af3a2cf4a6c11665aa4c4085ccf2208...e7dc15dded873cf0466240dd724202bb24560585` | 1 |  |  |  |
| 53158330282 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53158330282 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 53158330282 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53158408899#1** |  |  | 205 | 149 |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / branch-guard | `api graphql` | 1 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / branch-guard | `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` | 1 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / branch-guard | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / branch-guard | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / check | `api graphql` | 1 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / dashboard | `api graphql` | 2 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / stop-run | `api graphql` | 21 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n/comments` | 13 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / stop-run | `pr list` | 6 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / stop-run | `issue comment` | 1 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/issues/:n/comments` | 147 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / prune | `api graphql` | 1 |  |  |  |
| 53158408899 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| **53158408822#1** |  |  | 2 | 0 |  |  |
| 53158408822 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53158408822 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **53157692693#1** |  |  | 91 | 15 | 80 | 53 |
| 53157692693 | Atomaton Runner / run | `api graphql` | 30 |  |  |  |
| 53157692693 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 20 |  |  |  |
| 53157692693 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 16 |  |  |  |
| 53157692693 | Atomaton Runner / run | `run list` | 8 |  |  |  |
| 53157692693 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 53157692693 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53157692693 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` | 2 |  |  |  |
| 53157692693 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 53157692693 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53157692693 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 53157692693 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53157692693 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53157692693 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 53157692693 | Atomaton Runner / run | `issue view` | 1 |  |  |  |
| 53157692693 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 53157692693 | Atomaton Runner / run | `pr view` | 1 |  |  |  |
| **53158492512#1** |  |  | 26 | 8 |  |  |
| 53158492512 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n/comments` | 7 |  |  |  |
| 53158492512 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53158492512 | Atomaton Merge Queue / advance | `pr view` | 3 |  |  |  |
| 53158492512 | Atomaton Merge Queue / advance | `api repos/:repo/commits/e7dc15dded873cf0466240dd724202bb24560585/statuses` | 2 |  |  |  |
| 53158492512 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 2 |  |  |  |
| 53158492512 | Atomaton Merge Queue / advance | `api rate_limit` | 1 |  |  |  |
| 53158492512 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53158492512 | Atomaton Merge Queue / advance | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53158492512 | Atomaton Merge Queue / advance | `api repos/:repo/commits/e7dc15dded873cf0466240dd724202bb24560585/check-runs` | 1 |  |  |  |
| 53158492512 | Atomaton Merge Queue / advance | `api repos/:repo/compare/main...e7dc15dded873cf0466240dd724202bb24560585` | 1 |  |  |  |
| 53158492512 | Atomaton Merge Queue / advance | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53158492512 | Atomaton Merge Queue / advance | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53158492512 | Atomaton Merge Queue / advance | `pr merge` | 1 |  |  |  |
| **53158537790#1** |  |  | 1 | 0 |  |  |
| 53158537790 | Atomaton Deploy Entry / hand-off | `workflow run` | 1 |  |  |  |
| **53158538358#1** |  |  | 14 | 1 |  |  |
| 53158538358 | Atomaton PR Closed / freeze-guard | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53158538358 | Atomaton PR Closed / freeze-guard | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53158538358 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/commits/e7dc15dded873cf0466240dd724202bb24560585/check-runs` | 1 |  |  |  |
| 53158538358 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53158538358 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53158538358 | Atomaton PR Closed / strip-turn-labels | `pr view` | 1 |  |  |  |
| 53158538358 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53158538358 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53158538358 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/pulls/:n` | 1 |  |  |  |
| 53158538358 | Atomaton PR Closed / reinvoke-origin-agent | `pr view` | 1 |  |  |  |
| 53158538358 | Atomaton PR Closed / stop-run | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| **53158552491#1** |  |  | 4 | 0 |  |  |
| 53158552491 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/7848231c4af3a2cf4a6c11665aa4c4085ccf2208...2a6c014fec40d0666628cdb735e3e9896afb9886` | 1 |  |  |  |
| 53158552491 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 53158552491 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53158552491 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| **53158762383#1** |  |  | 36 | 9 |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n` | 9 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n/comments` | 8 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `api graphql` | 4 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `issue comment` | 2 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `pr view` | 2 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` | 1 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `api repos/:repo/compare/main...fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf` | 1 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `api repos/:repo/merges` | 1 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 1 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `run list` | 1 |  |  |  |
| 53158762383 | Atomaton Merge Queue / advance | `workflow run` | 1 |  |  |  |
| **53158816661#1** |  |  | 9 | 1 |  |  |
| 53158816661 | Atomaton Validate PR / validate | `api repos/:repo/commits/dcd980a8edf09e6e721beb02e391de8d676e1ef9/check-runs` | 2 |  |  |  |
| 53158816661 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53158816661 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53158816661 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53158816661 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53158816661 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 53158816661 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53158816661 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53158888822#1** |  |  | 14 | 0 |  |  |
| 53158888822 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53158888822 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53158888822 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53158888822 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53158888822 | Atomaton Check / signal-validation | `api graphql` | 1 |  |  |  |
| 53158888822 | Atomaton Check / signal-validation | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53158888822 | Atomaton Check / signal-validation | `api repos/:repo/commits/dcd980a8edf09e6e721beb02e391de8d676e1ef9/check-runs` | 1 |  |  |  |
| 53158888822 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53158888822 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53158888822 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53158888822 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53158896081#1** |  |  | 8 | 1 |  |  |
| 53158896081 | Atomaton Validate PR / validate | `api repos/:repo/commits/dcd980a8edf09e6e721beb02e391de8d676e1ef9/check-runs` | 2 |  |  |  |
| 53158896081 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53158896081 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53158896081 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53158896081 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53158896081 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53158896081 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **53158262896#1** |  |  | 146 | 31 | 67 | 32 |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 33 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 31 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api graphql` | 17 |  |  |  |
| 53158262896 | Atomaton Runner / run | `run list` | 11 |  |  |  |
| 53158262896 | Atomaton Runner / run | `pr view` | 9 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 5 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 5 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 3 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` | 3 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/commits/dcd980a8edf09e6e721beb02e391de8d676e1ef9/check-runs` | 2 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/compare/main...fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf` | 2 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 2 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 2 |  |  |  |
| 53158262896 | Atomaton Runner / run | `workflow run` | 2 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53158262896 | Atomaton Runner / run | `api repos/:repo/compare/main...dcd980a8edf09e6e721beb02e391de8d676e1ef9` | 1 |  |  |  |
| 53158262896 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 53158262896 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **53159256665#1** |  |  | 25 | 6 |  |  |
| 53159256665 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53159256665 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53159256665 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 53159256665 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53159256665 | Atomaton Validate PR / validate | `api repos/:repo/commits/dcd980a8edf09e6e721beb02e391de8d676e1ef9/check-runs` | 2 |  |  |  |
| 53159256665 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53159256665 | Atomaton Validate PR / validate | `api graphql` | 1 |  |  |  |
| 53159256665 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53159256665 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53159256665 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53159256665 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53159312215#1** |  |  | 109 | 0 | 137 | 22 |
| 53159312215 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53159312215 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| 53159312215 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 98 |  |  |  |
| 53159312215 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 5 |  |  |  |
| 53159312215 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53159312215 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| **53159257880#1** |  |  | 23 | 5 |  |  |
| 53159257880 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53159257880 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53159257880 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 53159257880 | Atomaton Validate PR / validate | `api repos/:repo/commits/dcd980a8edf09e6e721beb02e391de8d676e1ef9/check-runs` | 2 |  |  |  |
| 53159257880 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53159257880 | Atomaton Validate PR / validate | `api graphql` | 1 |  |  |  |
| 53159257880 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53159257880 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53159257880 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53159257880 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53159358970#1** |  |  | 42 | 13 |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n/comments` | 12 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n` | 8 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `api graphql` | 6 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `pr view` | 3 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 2 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `workflow run` | 2 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `api repos/:repo/commits/dcd980a8edf09e6e721beb02e391de8d676e1ef9/check-runs` | 1 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `api repos/:repo/compare/main...dcd980a8edf09e6e721beb02e391de8d676e1ef9` | 1 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `api repos/:repo/git/refs/heads/atomaton/issue-603` | 1 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `pr merge` | 1 |  |  |  |
| 53159358970 | Atomaton Merge Queue / advance | `workflow view` | 1 |  |  |  |
| **53159410367#1** |  |  | 1 | 0 |  |  |
| 53159410367 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 1 |  |  |  |

# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2027-01-01.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 418 | 1.2% | 117 | 4,116 | 10 | 10.7 |
| Last 30 days | 1,926 | 1.2% | 72 | 6,191 | 8 | 8.3 |
| Last year | 1,978 | 1.2% | 74 | 6,191 | 8 | 8.3 |
| All time | 1,978 | 1.2% | 74 | 6,191 | 8 | 8.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,954 |
| `failed` | 18 |
| `stopped` | 5 |
| `context_limit` | 1 |

## Last 7 days

178 sessions.

**Ran to an end without a report:** 60 of 175 sessions whose last run the core recorded as `completed` — 34.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**163,087,520 tokens** over 148 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**84.4% of that prompt was served from cache**, over the 146 of 148 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 653,009 | 1,940,869 | 14,918,258 | 24,311,443 | 163,087,520 |
| messages per session | 73 | 111 | 210 | 361 | 13,336 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 75 | 42.1% |
| `reviewer` | 65 | 36.5% |
| `atomaton` | 29 | 16.3% |
| `designer` | 7 | 3.9% |
| `architect` | 2 | 1.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,667 | 113 | 6 | 6.8% |
| `read` | 1,421 | 41 | 0 | 2.9% |
| `grep` | 425 | 12 | 0 | 2.8% |
| `load_skill` | 307 | 1 | 0 | 0.3% |
| `get_job_log` | 155 | 0 | 0 | 0% |
| `commit_and_push` | 144 | 0 | 0 | 0% |
| `get_issue_comments` | 141 | 0 | 0 | 0% |
| `check_merge_readiness` | 127 | 0 | 0 | 0% |
| `write` | 118 | 0 | 0 | 0% |
| `get_pr` | 91 | 0 | 0 | 0% |
| `edit` | 86 | 0 | 0 | 0% |
| `fetch` | 80 | 8 | 0 | 10% |
| `create_pr` | 70 | 1 | 0 | 1.4% |
| `update_pr` | 60 | 2 | 0 | 3.3% |
| `get_pr_diff` | 59 | 1 | 0 | 1.7% |
| `get_workflow_run` | 56 | 0 | 0 | 0% |
| `get_issue` | 48 | 0 | 0 | 0% |
| `get_branch` | 33 | 0 | 0 | 0% |
| `list_workflow_runs` | 32 | 0 | 0 | 0% |
| `merge_pr` | 32 | 5 | 0 | 15.6% |
| `request_close_issue` | 30 | 0 | 0 | 0% |
| `publish_draft` | 29 | 0 | 0 | 0% |
| `delegate` | 26 | 0 | 0 | 0% |
| `get_pr_reviews` | 23 | 1 | 0 | 4.3% |
| `search_issues` | 22 | 0 | 0 | 0% |
| `hand_off_after_ci` | 20 | 0 | 0 | 0% |
| `glob` | 19 | 0 | 0 | 0% |
| `delegate_large` | 16 | 0 | 0 | 0% |
| `get_check_runs` | 16 | 0 | 0 | 0% |
| `merge_base_into_branch` | 14 | 0 | 0 | 0% |
| `get_issue_family` | 13 | 0 | 0 | 0% |
| `list_prs` | 12 | 0 | 0 | 0% |
| `read_public_thread` | 11 | 0 | 0 | 0% |
| `delegate_readonly` | 10 | 1 | 0 | 10% |
| `create_sub_issue` | 9 | 0 | 0 | 0% |
| `launch_sub_agent` | 9 | 0 | 0 | 0% |
| `search_public_issues` | 9 | 0 | 0 | 0% |
| `create_root_issue` | 8 | 1 | 0 | 12.5% |
| `sync_branch` | 7 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `list_pr_review_comments` | 4 | 0 | 0 | 0% |
| `search_code` | 4 | 0 | 0 | 0% |
| `list` | 2 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,095 | 65.7% |
| `edit` | 383 | 23% |
| `open` | 116 | 7% |
| `search` | 57 | 3.4% |
| `verify` | 16 | 1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 122 | 39.7% |
| `testing` | 99 | 32.2% |
| `object-design` | 62 | 20.2% |
| `screenshot` | 12 | 3.9% |
| `invariant-shape` | 8 | 2.6% |
| `environment` | 2 | 0.7% |
| `visual-design` | 2 | 0.7% |

## Last 30 days

730 sessions.

**Ran to an end without a report:** 202 of 721 sessions whose last run the core recorded as `completed` — 28%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,025,146,750 tokens** over 944 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.2% of that prompt was served from cache**, over the 938 of 944 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 475,584 | 2,485,298 | 12,102,898 | 27,016,300 | 1,025,146,750 |
| messages per session | 74 | 193 | 326 | 1,458 | 68,990 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 274 | 37.5% |
| `engineer` | 243 | 33.3% |
| `atomaton` | 183 | 25.1% |
| `architect` | 18 | 2.5% |
| `designer` | 12 | 1.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,163 | 430 | 202 | 3.5% |
| `read` | 6,526 | 101 | 5 | 1.5% |
| `grep` | 3,348 | 54 | 0 | 1.6% |
| `edit` | 1,919 | 45 | 1 | 2.3% |
| `load_skill` | 652 | 3 | 0 | 0.5% |
| `check_merge_readiness` | 572 | 1 | 1 | 0.2% |
| `get_issue_comments` | 562 | 1 | 1 | 0.2% |
| `fetch` | 519 | 39 | 0 | 7.5% |
| `commit_and_push` | 513 | 26 | 0 | 5.1% |
| `get_pr` | 472 | 1 | 0 | 0.2% |
| `get_issue` | 384 | 1 | 0 | 0.3% |
| `write` | 383 | 10 | 0 | 2.6% |
| `get_check_runs` | 373 | 5 | 0 | 1.3% |
| `create_pr` | 348 | 38 | 0 | 10.9% |
| `get_job_log` | 292 | 1 | 0 | 0.3% |
| `get_pr_diff` | 289 | 2 | 0 | 0.7% |
| `list` | 258 | 2 | 0 | 0.8% |
| `get_branch` | 234 | 1 | 0 | 0.4% |
| `merge_pr` | 228 | 6 | 0 | 2.6% |
| `request_close_issue` | 214 | 7 | 0 | 3.3% |
| `glob` | 205 | 1 | 0 | 0.5% |
| `get_pr_reviews` | 182 | 1 | 0 | 0.5% |
| `update_pr` | 158 | 5 | 0 | 3.2% |
| `create_sub_issue` | 114 | 9 | 0 | 7.9% |
| `search_code` | 109 | 0 | 0 | 0% |
| `list_pr_review_comments` | 103 | 0 | 0 | 0% |
| `get_workflow_run` | 98 | 11 | 0 | 11.2% |
| `search_issues` | 86 | 0 | 0 | 0% |
| `merge_base_into_branch` | 74 | 6 | 3 | 8.1% |
| `launch_sub_agent` | 71 | 3 | 0 | 4.2% |
| `list_prs` | 64 | 0 | 0 | 0% |
| `list_workflow_runs` | 64 | 0 | 0 | 0% |
| `publish_draft` | 57 | 0 | 0 | 0% |
| `delegate` | 51 | 1 | 0 | 2% |
| `read_public_thread` | 50 | 0 | 0 | 0% |
| `search_public_issues` | 35 | 0 | 0 | 0% |
| `delegate_readonly` | 28 | 2 | 0 | 7.1% |
| `sync_branch` | 28 | 8 | 0 | 28.6% |
| `delegate_large` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `hand_off_after_ci` | 20 | 0 | 0 | 0% |
| `get_issue_family` | 19 | 0 | 0 | 0% |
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
| `other` | 8,096 | 66.6% |
| `edit` | 1,647 | 13.5% |
| `verify` | 970 | 8% |
| `search` | 905 | 7.4% |
| `open` | 545 | 4.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 370 | 56.7% |
| `testing` | 133 | 20.4% |
| `object-design` | 89 | 13.7% |
| `web-search` | 18 | 2.8% |
| `invariant-shape` | 14 | 2.1% |
| `screenshot` | 13 | 2% |
| `visual-design` | 5 | 0.8% |
| `environment` | 3 | 0.5% |
| `reference-repos` | 2 | 0.3% |
| `vector-design` | 2 | 0.3% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

757 sessions.

**Ran to an end without a report:** 205 of 748 sessions whose last run the core recorded as `completed` — 27.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,067,258,118 tokens** over 971 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.1% of that prompt was served from cache**, over the 965 of 971 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 495,423 | 2,518,510 | 12,102,898 | 27,016,300 | 1,067,258,118 |
| messages per session | 74 | 193 | 326 | 1,458 | 71,561 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 285 | 37.6% |
| `engineer` | 248 | 32.8% |
| `atomaton` | 194 | 25.6% |
| `architect` | 18 | 2.4% |
| `designer` | 12 | 1.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,657 | 457 | 221 | 3.6% |
| `read` | 6,794 | 104 | 6 | 1.5% |
| `grep` | 3,541 | 58 | 1 | 1.6% |
| `edit` | 2,016 | 48 | 1 | 2.4% |
| `load_skill` | 674 | 3 | 0 | 0.4% |
| `check_merge_readiness` | 585 | 1 | 1 | 0.2% |
| `get_issue_comments` | 582 | 1 | 1 | 0.2% |
| `fetch` | 568 | 45 | 0 | 7.9% |
| `commit_and_push` | 530 | 27 | 0 | 5.1% |
| `get_pr` | 501 | 2 | 0 | 0.4% |
| `write` | 407 | 14 | 0 | 3.4% |
| `get_check_runs` | 399 | 7 | 0 | 1.8% |
| `get_issue` | 398 | 1 | 0 | 0.3% |
| `create_pr` | 358 | 38 | 0 | 10.6% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 293 | 2 | 0 | 0.7% |
| `get_job_log` | 292 | 1 | 0 | 0.3% |
| `get_branch` | 245 | 1 | 0 | 0.4% |
| `merge_pr` | 231 | 6 | 0 | 2.6% |
| `glob` | 224 | 1 | 0 | 0.4% |
| `request_close_issue` | 221 | 8 | 0 | 3.6% |
| `get_pr_reviews` | 193 | 1 | 0 | 0.5% |
| `update_pr` | 167 | 8 | 0 | 4.8% |
| `create_sub_issue` | 114 | 9 | 0 | 7.9% |
| `search_code` | 112 | 0 | 0 | 0% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `get_workflow_run` | 98 | 11 | 0 | 11.2% |
| `search_issues` | 89 | 0 | 0 | 0% |
| `merge_base_into_branch` | 75 | 6 | 3 | 8% |
| `launch_sub_agent` | 71 | 3 | 0 | 4.2% |
| `list_prs` | 68 | 0 | 0 | 0% |
| `list_workflow_runs` | 64 | 0 | 0 | 0% |
| `publish_draft` | 57 | 0 | 0 | 0% |
| `delegate` | 52 | 1 | 0 | 1.9% |
| `read_public_thread` | 50 | 0 | 0 | 0% |
| `search_public_issues` | 35 | 0 | 0 | 0% |
| `create_root_issue` | 29 | 3 | 0 | 10.3% |
| `delegate_readonly` | 29 | 2 | 0 | 6.9% |
| `sync_branch` | 29 | 8 | 0 | 27.6% |
| `delegate_large` | 28 | 0 | 0 | 0% |
| `hand_off_after_ci` | 20 | 0 | 0 | 0% |
| `get_issue_family` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 18 | 7 | 0 | 38.9% |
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
| `other` | 8,489 | 67.1% |
| `edit` | 1,691 | 13.4% |
| `verify` | 982 | 7.8% |
| `search` | 931 | 7.4% |
| `open` | 564 | 4.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 389 | 57.7% |
| `testing` | 133 | 19.7% |
| `object-design` | 89 | 13.2% |
| `web-search` | 18 | 2.7% |
| `invariant-shape` | 14 | 2.1% |
| `screenshot` | 13 | 1.9% |
| `environment` | 6 | 0.9% |
| `visual-design` | 5 | 0.7% |
| `reference-repos` | 2 | 0.3% |
| `vector-design` | 2 | 0.3% |
| `agent-prompt-surface` | 1 | 0.1% |
| `pipeline-setup` | 1 | 0.1% |
| `secrets-in-a-check` | 1 | 0.1% |

## All time

826 sessions.

**Ran to an end without a report:** 205 of 748 sessions whose last run the core recorded as `completed` — 27.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 69 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**1,067,258,118 tokens** over 971 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.1% of that prompt was served from cache**, over the 965 of 971 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 495,423 | 2,518,510 | 12,102,898 | 27,016,300 | 1,067,258,118 |
| messages per session | 72 | 189 | 321 | 1,458 | 72,321 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 322 | 39% |
| `engineer` | 276 | 33.4% |
| `atomaton` | 195 | 23.6% |
| `architect` | 18 | 2.2% |
| `designer` | 13 | 1.6% |
| `automaton` | 1 | 0.1% |
| `engineerr` | 1 | 0.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,657 | 457 | 221 | 3.6% |
| `read` | 6,794 | 104 | 6 | 1.5% |
| `grep` | 3,541 | 58 | 1 | 1.6% |
| `edit` | 2,016 | 48 | 1 | 2.4% |
| `load_skill` | 674 | 3 | 0 | 0.4% |
| `check_merge_readiness` | 585 | 1 | 1 | 0.2% |
| `get_issue_comments` | 582 | 1 | 1 | 0.2% |
| `fetch` | 568 | 45 | 0 | 7.9% |
| `commit_and_push` | 530 | 27 | 0 | 5.1% |
| `get_pr` | 501 | 2 | 0 | 0.4% |
| `write` | 407 | 14 | 0 | 3.4% |
| `get_check_runs` | 399 | 7 | 0 | 1.8% |
| `get_issue` | 398 | 1 | 0 | 0.3% |
| `create_pr` | 358 | 38 | 0 | 10.6% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 293 | 2 | 0 | 0.7% |
| `get_job_log` | 292 | 1 | 0 | 0.3% |
| `get_branch` | 245 | 1 | 0 | 0.4% |
| `merge_pr` | 231 | 6 | 0 | 2.6% |
| `glob` | 224 | 1 | 0 | 0.4% |
| `request_close_issue` | 221 | 8 | 0 | 3.6% |
| `get_pr_reviews` | 193 | 1 | 0 | 0.5% |
| `update_pr` | 167 | 8 | 0 | 4.8% |
| `create_sub_issue` | 114 | 9 | 0 | 7.9% |
| `search_code` | 112 | 0 | 0 | 0% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `get_workflow_run` | 98 | 11 | 0 | 11.2% |
| `search_issues` | 89 | 0 | 0 | 0% |
| `merge_base_into_branch` | 75 | 6 | 3 | 8% |
| `launch_sub_agent` | 71 | 3 | 0 | 4.2% |
| `list_prs` | 68 | 0 | 0 | 0% |
| `list_workflow_runs` | 64 | 0 | 0 | 0% |
| `publish_draft` | 57 | 0 | 0 | 0% |
| `delegate` | 52 | 1 | 0 | 1.9% |
| `read_public_thread` | 50 | 0 | 0 | 0% |
| `search_public_issues` | 35 | 0 | 0 | 0% |
| `create_root_issue` | 29 | 3 | 0 | 10.3% |
| `delegate_readonly` | 29 | 2 | 0 | 6.9% |
| `sync_branch` | 29 | 8 | 0 | 27.6% |
| `delegate_large` | 28 | 0 | 0 | 0% |
| `hand_off_after_ci` | 20 | 0 | 0 | 0% |
| `get_issue_family` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 18 | 7 | 0 | 38.9% |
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
| `other` | 8,489 | 67.1% |
| `edit` | 1,691 | 13.4% |
| `verify` | 982 | 7.8% |
| `search` | 931 | 7.4% |
| `open` | 564 | 4.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 389 | 57.7% |
| `testing` | 133 | 19.7% |
| `object-design` | 89 | 13.2% |
| `web-search` | 18 | 2.7% |
| `invariant-shape` | 14 | 2.1% |
| `screenshot` | 13 | 1.9% |
| `environment` | 6 | 0.9% |
| `visual-design` | 5 | 0.7% |
| `reference-repos` | 2 | 0.3% |
| `vector-design` | 2 | 0.3% |
| `agent-prompt-surface` | 1 | 0.1% |
| `pipeline-setup` | 1 | 0.1% |
| `secrets-in-a-check` | 1 | 0.1% |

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
| `atomaton-github-mcp/check_merge_readiness` | 159 | 1507 | 9.5 | `api graphql` 206, `pr view` 168, `api repos/:repo/pulls/:n/files` 166, `api repos/:repo/actions/runs` 159, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 159, `api repos/:repo/issues/:n/comments` 159, `api repos/:repo/rules/branches/main` 101, `api repos/:repo/rules/branches/atomaton/issue-543` 46, `api repos/:repo/collaborators/yuma-seno/permission` 12, `api repos/:repo/rules/branches/atomaton/issue-595` 9, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` 4, `api repos/:repo/compare/atomaton/issue-543...980542d20a3395ee4f1de93c93f8693ace63489a` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 3, `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` 3, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` 3, `api repos/:repo/compare/atomaton/issue-543...49df04e88606aa4c1589cd7c0721f42efa253771` 3, `api repos/:repo/compare/atomaton/issue-543...6447ce738f95345af1ce40fd556599ce34dd3f62` 3, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 3, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/compare/main...b782e592325d5e0e923de6b1fc1aee7ae6329c91` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/1d104842cb064b41ff04c8bee59d5430132913ce/check-runs` 2, `api repos/:repo/commits/1fead6811114f0c3b9e3e7a58e2449d44cb2a352/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` 2, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 2, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 2, `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/7d11a86f0b9cb0ffdd023ba784ace0c5dc162f14/check-runs` 2, `api repos/:repo/commits/80eb2749de54cf4b0776614e4ef3e69dae014045/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` 2, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 2, `api repos/:repo/commits/c99d530faea9b7cf26b2cfac9215a9d376439d02/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` 2, `api repos/:repo/commits/d96ff166c1b76c76b1eba515f7287374fda1e0d8/check-runs` 2, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/atomaton/issue-543...1fead6811114f0c3b9e3e7a58e2449d44cb2a352` 2, `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` 2, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 2, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 2, `api repos/:repo/compare/atomaton/issue-543...80eb2749de54cf4b0776614e4ef3e69dae014045` 2, `api repos/:repo/compare/atomaton/issue-543...9e9d97adf5567f3d19fc8902b4849759011b1d2f` 2, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 2, `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` 2, `api repos/:repo/compare/atomaton/issue-543...c99d530faea9b7cf26b2cfac9215a9d376439d02` 2, `api repos/:repo/compare/atomaton/issue-543...d906d5e07a71b43bd43c86fbb99be8567d1f5e3d` 2, `api repos/:repo/compare/atomaton/issue-543...d96ff166c1b76c76b1eba515f7287374fda1e0d8` 2, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 2, `api repos/:repo/compare/atomaton/issue-595...7d11a86f0b9cb0ffdd023ba784ace0c5dc162f14` 2, `api repos/:repo/compare/main...1d104842cb064b41ff04c8bee59d5430132913ce` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/05a3df2d574a3014e62aa38258661804e33375db/check-runs` 1, `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/18ce6ad231b9caba1509c8400d78818453b2caee/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/2a9b58beab9c0d251bada9361b24c2e03f44a141/check-runs` 1, `api repos/:repo/commits/2b2b343c0e51b4d4f469184217e36a4a6d42c7c2/check-runs` 1, `api repos/:repo/commits/2f0c3f65c2c3f8563209ad725147c9a4a09bc6f8/check-runs` 1, `api repos/:repo/commits/333a7acd2a101da3d26252208cdaeedd523eec0e/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/450f9c54bb90bd886c0dff40387e07c184b1bb36/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/4f7ed5ef12f40b9ac5b9461d9359d06fd9b2218a/check-runs` 1, `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/62310fc903967214ce6bde1501048d9f714c5954/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/69f14554aed591a19bf3a6b8bf4cdc441bc58558/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/6a92e857cb02c076c23d4a08566f974ab38eb707/check-runs` 1, `api repos/:repo/commits/6b65cb32927bb378cde1c493817e74f4668f96f0/check-runs` 1, `api repos/:repo/commits/6c62840e04fd57dbb98073e121c4969aef82c9ac/check-runs` 1, `api repos/:repo/commits/6d5a88a110e3066a7e5c5fab2484c513a350dcf2/check-runs` 1, `api repos/:repo/commits/7298bd55930ab455dcf26d99aa2b73fdff8a712d/check-runs` 1, `api repos/:repo/commits/74c1a4b4def7cd8f9d55d49c93f03df98ff3539e/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/7928f5a655e676a4b1a4c6cab6b71711f0686f2c/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/88da4faa44a55287861d4353a9fcaf0880db9475/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/8c33e60a4fbe7061b3acc637ad65f7749f1275db/check-runs` 1, `api repos/:repo/commits/8e1d99207c1b22caa8bab0f7511679e59e1f909e/check-runs` 1, `api repos/:repo/commits/9685ef78f22c9b6144a3c63a6b0d012abbb482a5/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/9d354c190eef163620183ea1781dd93bb6acc43b/check-runs` 1, `api repos/:repo/commits/9f4f0460e0a86fd66216955d9d77f2d03b25b660/check-runs` 1, `api repos/:repo/commits/a0ed245a1f8a7b8ac2420c86e893d80c232f34a8/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/ae6819d2ac9d349a9a3a7f39723fb6a1fd105545/check-runs` 1, `api repos/:repo/commits/b094fbb6fefcaaf8ac5450568a99ad783fc42d85/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c186a96b036586c9833dd2c41f1e9ded23e4e990/check-runs` 1, `api repos/:repo/commits/c2d93476a08e6bf5c696983402a3295714826949/check-runs` 1, `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cbe7b74beb4fd93d3803d59f196cd8de4be2557c/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db753ad58e932c287ca3de9d00b0795a64d29c27/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/decbde6a4d587e92e8e60f570f200fedc2934669/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/eebfb753f76225557b577dec879886e53c5f97f4/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/faf3a3cdf6631ea72038d3e83cca678f5d32376f/check-runs` 1, `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` 1, `api repos/:repo/commits/fe35b03be1f8cd1da46086e1b2c3b53f4d183b99/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/atomaton/issue-543...115b3c5244e0a69696b8574b5aedc223014c384e` 1, `api repos/:repo/compare/atomaton/issue-543...2b2b343c0e51b4d4f469184217e36a4a6d42c7c2` 1, `api repos/:repo/compare/atomaton/issue-543...333a7acd2a101da3d26252208cdaeedd523eec0e` 1, `api repos/:repo/compare/atomaton/issue-543...494e0b0d8941f4d33f38380587ae98dd79b61f34` 1, `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` 1, `api repos/:repo/compare/atomaton/issue-543...decbde6a4d587e92e8e60f570f200fedc2934669` 1, `api repos/:repo/compare/atomaton/issue-595...05a3df2d574a3014e62aa38258661804e33375db` 1, `api repos/:repo/compare/atomaton/issue-595...2a9b58beab9c0d251bada9361b24c2e03f44a141` 1, `api repos/:repo/compare/atomaton/issue-595...4f7ed5ef12f40b9ac5b9461d9359d06fd9b2218a` 1, `api repos/:repo/compare/atomaton/issue-595...6a92e857cb02c076c23d4a08566f974ab38eb707` 1, `api repos/:repo/compare/atomaton/issue-595...6b65cb32927bb378cde1c493817e74f4668f96f0` 1, `api repos/:repo/compare/atomaton/issue-595...74c1a4b4def7cd8f9d55d49c93f03df98ff3539e` 1, `api repos/:repo/compare/atomaton/issue-595...9685ef78f22c9b6144a3c63a6b0d012abbb482a5` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...18ce6ad231b9caba1509c8400d78818453b2caee` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...2f0c3f65c2c3f8563209ad725147c9a4a09bc6f8` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...450f9c54bb90bd886c0dff40387e07c184b1bb36` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50b142f0272d90847e43a7f96f86a1c23f3949c3` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...62310fc903967214ce6bde1501048d9f714c5954` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...69f14554aed591a19bf3a6b8bf4cdc441bc58558` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...6c62840e04fd57dbb98073e121c4969aef82c9ac` 1, `api repos/:repo/compare/main...6d5a88a110e3066a7e5c5fab2484c513a350dcf2` 1, `api repos/:repo/compare/main...7298bd55930ab455dcf26d99aa2b73fdff8a712d` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...7928f5a655e676a4b1a4c6cab6b71711f0686f2c` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...88da4faa44a55287861d4353a9fcaf0880db9475` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...8c33e60a4fbe7061b3acc637ad65f7749f1275db` 1, `api repos/:repo/compare/main...8e1d99207c1b22caa8bab0f7511679e59e1f909e` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...9d354c190eef163620183ea1781dd93bb6acc43b` 1, `api repos/:repo/compare/main...9f4f0460e0a86fd66216955d9d77f2d03b25b660` 1, `api repos/:repo/compare/main...a0ed245a1f8a7b8ac2420c86e893d80c232f34a8` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...ae6819d2ac9d349a9a3a7f39723fb6a1fd105545` 1, `api repos/:repo/compare/main...b094fbb6fefcaaf8ac5450568a99ad783fc42d85` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c186a96b036586c9833dd2c41f1e9ded23e4e990` 1, `api repos/:repo/compare/main...c2d93476a08e6bf5c696983402a3295714826949` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cbe7b74beb4fd93d3803d59f196cd8de4be2557c` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db753ad58e932c287ca3de9d00b0795a64d29c27` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...eebfb753f76225557b577dec879886e53c5f97f4` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/compare/main...faf3a3cdf6631ea72038d3e83cca678f5d32376f` 1, `api repos/:repo/compare/main...fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf` 1, `api repos/:repo/compare/main...fe35b03be1f8cd1da46086e1b2c3b53f4d183b99` 1, `run list` 1 |
| `atomaton-github-mcp/commit_and_push` | 107 | 1290 | 12.1 | `api repos/:repo/issues/:n` 317, `api repos/:repo/issues/:n/comments` 301, `api graphql` 268, `pr list` 107, `api repos/:repo/pulls/:n/files` 65, `run list` 62, `workflow run` 62, `api repos/:repo/collaborators/yuma-seno/permission` 33, `api repos/:repo/actions/runs/:n/jobs` 13, `api repos/:repo/pulls` 10, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 8, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-603` 2, `api repos/:repo/git/refs` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-582` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-583` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-585` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-589` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-591` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-596` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-597` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-599` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-602` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-606` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-611` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-612` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-618` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-619` 1 |
| `atomaton-github-mcp/merge_pr` | 38 | 1135 | 29.9 | `api repos/:repo/issues/:n/comments` 295, `api graphql` 231, `api repos/:repo/issues/:n` 230, `workflow run` 45, `pr view` 35, `api repos/:repo/actions/runs` 33, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 33, `api repos/:repo/pulls/:n/files` 33, `api repos/:repo/rules/branches/main` 23, `api repos/:repo/pulls` 21, `pr merge` 21, `api repos/:repo/collaborators/yuma-seno/permission` 14, `issue comment` 12, `workflow view` 12, `api repos/:repo/rules/branches/atomaton/issue-543` 7, `api repos/:repo/rules/branches/atomaton/issue-595` 2, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/18ce6ad231b9caba1509c8400d78818453b2caee/check-runs` 1, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 1, `api repos/:repo/commits/333a7acd2a101da3d26252208cdaeedd523eec0e/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 1, `api repos/:repo/commits/450f9c54bb90bd886c0dff40387e07c184b1bb36/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/6a92e857cb02c076c23d4a08566f974ab38eb707/check-runs` 1, `api repos/:repo/commits/6b65cb32927bb378cde1c493817e74f4668f96f0/check-runs` 1, `api repos/:repo/commits/6d5a88a110e3066a7e5c5fab2484c513a350dcf2/check-runs` 1, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9d354c190eef163620183ea1781dd93bb6acc43b/check-runs` 1, `api repos/:repo/commits/9f4f0460e0a86fd66216955d9d77f2d03b25b660/check-runs` 1, `api repos/:repo/commits/a0ed245a1f8a7b8ac2420c86e893d80c232f34a8/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 1, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/ae6819d2ac9d349a9a3a7f39723fb6a1fd105545/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cbe7b74beb4fd93d3803d59f196cd8de4be2557c/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/db753ad58e932c287ca3de9d00b0795a64d29c27/check-runs` 1, `api repos/:repo/commits/eebfb753f76225557b577dec879886e53c5f97f4/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 1, `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 1, `api repos/:repo/compare/atomaton/issue-543...333a7acd2a101da3d26252208cdaeedd523eec0e` 1, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 1, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 1, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 1, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 1, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 1, `api repos/:repo/compare/atomaton/issue-595...6a92e857cb02c076c23d4a08566f974ab38eb707` 1, `api repos/:repo/compare/atomaton/issue-595...6b65cb32927bb378cde1c493817e74f4668f96f0` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...18ce6ad231b9caba1509c8400d78818453b2caee` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...450f9c54bb90bd886c0dff40387e07c184b1bb36` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...6d5a88a110e3066a7e5c5fab2484c513a350dcf2` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9d354c190eef163620183ea1781dd93bb6acc43b` 1, `api repos/:repo/compare/main...9f4f0460e0a86fd66216955d9d77f2d03b25b660` 1, `api repos/:repo/compare/main...a0ed245a1f8a7b8ac2420c86e893d80c232f34a8` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...ae6819d2ac9d349a9a3a7f39723fb6a1fd105545` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cbe7b74beb4fd93d3803d59f196cd8de4be2557c` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...db753ad58e932c287ca3de9d00b0795a64d29c27` 1, `api repos/:repo/compare/main...eebfb753f76225557b577dec879886e53c5f97f4` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/compare/main...fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/refs/heads/atomaton/issue-582` 1, `api repos/:repo/git/refs/heads/atomaton/issue-583` 1, `api repos/:repo/git/refs/heads/atomaton/issue-589` 1, `api repos/:repo/git/refs/heads/atomaton/issue-596` 1, `api repos/:repo/git/refs/heads/atomaton/issue-597` 1, `api repos/:repo/git/refs/heads/atomaton/issue-603` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/create_pr` | 45 | 923 | 20.5 | `api repos/:repo/issues/:n/comments` 224, `api graphql` 200, `api repos/:repo/issues/:n` 163, `api repos/:repo/issues/comments/:n` 45, `api repos/:repo/pulls/:n/files` 44, `api repos/:repo/collaborators` 43, `issue comment` 43, `pr create` 43, `run list` 43, `workflow run` 43, `api repos/:repo/actions/runs/:n/jobs` 12, `api repos/:repo/pulls` 10, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1 |
| `atomaton-github-mcp/get_issue_comments` | 203 | 814 | 4.0 | `api graphql` 611, `issue view` 203 |
| `atomaton-github-mcp/request_close_issue` | 33 | 753 | 22.8 | `api graphql` 287, `api repos/:repo/issues/:n/comments` 200, `api repos/:repo/issues/:n` 105, `issue comment` 43, `issue view` 33, `run list` 20, `issue close` 14, `api repos/:repo/collaborators/yuma-seno/permission` 11, `workflow run` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-582` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-583` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-585` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-589` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-591` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-596` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-597` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-599` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-602` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-603` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-606` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-611` 1 |
| `atomaton-github-mcp/update_pr` | 50 | 495 | 9.9 | `api repos/:repo/issues/:n` 158, `api repos/:repo/issues/:n/comments` 127, `api graphql` 66, `api repos/:repo/collaborators` 48, `pr edit` 48, `pr view` 48 |
| `atomaton-search-mcp/search_issues` | 30 | 343 | 11.4 | `api repos/:repo/issues/:n/comments` 177, `api repos/:repo/issues` 65, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues/:n` 30, `api graphql` 23, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api rate_limit` 6 |
| `atomaton-github-mcp/get_issue` | 82 | 341 | 4.2 | `api graphql` 259, `issue view` 82 |
| `atomaton-github-mcp/get_job_log` | 275 | 275 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 275 |
| `atomaton-github-mcp/get_workflow_run` | 87 | 174 | 2.0 | `api repos/:repo/actions/runs/:n` 87, `api repos/:repo/actions/runs/:n/jobs` 87 |
| `atomaton-mcp-server/launch_sub_agent` | 9 | 159 | 17.7 | `api graphql` 38, `api repos/:repo/issues/:n/comments` 33, `api repos/:repo/issues/:n` 28, `issue comment` 14, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 12, `workflow run` 8, `api repos/:repo/collaborators/yuma-seno/permission` 6, `workflow view` 6, `api repos/:repo/git/ref/heads/atomaton/issue-543` 5, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/git/ref/heads/atomaton/issue-595` 2, `issue edit` 2, `label create` 2, `run list` 1 |
| `atomaton-github-mcp/hand_off_after_ci` | 17 | 157 | 9.2 | `api repos/:repo/issues/:n` 56, `api repos/:repo/issues/:n/comments` 39, `api graphql` 28, `issue comment` 17, `pr view` 17 |
| `atomaton-github-mcp/get_pr` | 128 | 128 | 1.0 | `pr view` 128 |
| `atomaton-github-mcp/create_sub_issue` | 10 | 118 | 11.8 | `api graphql` 39, `api repos/:repo/issues/:n` 19, `api repos/:repo/issues/:n/comments` 19, `api repos/:repo/collaborators` 10, `issue create` 10, `issue list` 10, `label create` 10, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-mcp/get_pr_diff` | 102 | 102 | 1.0 | `api repos/:repo/pulls/:n` 102 |
| `atomaton-github-mcp/merge_base_into_branch` | 20 | 102 | 5.1 | `api repos/:repo/issues/:n/comments` 15, `pr view` 15, `api graphql` 14, `pr list` 13, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/issues/:n` 6, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-public-mcp/read_public_thread` | 45 | 97 | 2.2 | `api repos/:repo/issues/:n` 45, `api repos/:repo/issues/:n/comments` 45, `api repos/:repo/pulls/:n/reviews` 7 |
| `atomaton-github-mcp/create_root_issue` | 6 | 97 | 16.2 | `api repos/:repo/issues/:n/comments` 30, `api graphql` 20, `api repos/:repo/issues/:n` 17, `issue list` 10, `api repos/:repo/collaborators` 6, `issue create` 5, `workflow run` 5, `api repos/:repo/issues/:n/labels` 1, `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` 1, `issue comment` 1, `label create` 1 |
| `atomaton-attachments-mcp/publish_draft` | 24 | 67 | 2.8 | `api repos/:repo/issues/:n` 23, `api repos/:repo/issues/:n/comments` 19, `api graphql` 18, `api repos/:repo/collaborators/yuma-seno/permission` 7 |
| `atomaton-github-public-mcp/search_public_issues` | 32 | 64 | 2.0 | `api rate_limit` 32, `api search/issues` 32 |
| `atomaton-github-mcp/edit_sub_issue_body` | 3 | 56 | 18.7 | `api graphql` 18, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 3, `issue edit` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-mcp/get_pr_reviews` | 53 | 53 | 1.0 | `pr view` 53 |
| `atomaton-github-mcp/list_workflow_runs` | 40 | 40 | 1.0 | `api repos/:repo/actions/runs` 28, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 11, `api repos/:repo/actions/workflows/atomaton-sub-issue-closed.yml/runs` 1 |
| `atomaton-github-mcp/get_branch` | 36 | 36 | 1.0 | `api repos/:repo/branches/atomaton/issue-565` 7, `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/atomaton/issue-543` 5, `api repos/:repo/branches/atomaton/issue-568` 4, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-596` 2, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/atomaton/issue-566` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/get_check_runs` | 22 | 22 | 1.0 | `api repos/:repo/commits/atomaton/issue-543/check-runs` 3, `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 2, `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/atomaton/issue-566/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/issue-568/check-runs` 1, `api repos/:repo/commits/atomaton/issue-597/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.56/check-runs` 1, `api repos/:repo/commits/b1fd1ff43f2373e064463039c677963b4e95f84c/check-runs` 1, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/list_prs` | 15 | 22 | 1.5 | `pr list` 15, `api graphql` 7 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/search_remote_code` | 2 | 12 | 6.0 | `api rate_limit` 7, `search code` 5 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 2673 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 2062 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 751 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 744 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 558 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 104 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 92 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit@untrusted` | 54 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 54 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 53 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 50 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 49 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 23 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 22 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 20 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 18 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 18 | 0 | 0.0 |  |
| `atomaton-files-mcp/write@untrusted` | 14 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 10 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 6 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 1084 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 278 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 208 |
| Atomaton Runner | `api graphql` | 159 |
| Atomaton Runner | `run list` | 109 |
| Atomaton Runner | `pr view` | 41 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 31 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 28 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 23 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 21 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 18 |
| Atomaton Runner | `workflow run` | 17 |
| Atomaton Runner | `api rate_limit` | 16 |
| Atomaton Runner | `api repos/:repo/collaborators` | 13 |
| Atomaton Runner | `pr list` | 13 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 11 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 11 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 11 |
| Atomaton Runner | `api repos/:repo/commits/c186a96b036586c9833dd2c41f1e9ded23e4e990/check-runs` | 7 |
| Atomaton Runner | `api repos/:repo/commits/62310fc903967214ce6bde1501048d9f714c5954/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/commits/6c62840e04fd57dbb98073e121c4969aef82c9ac/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 5 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 5 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 5 |
| Atomaton Runner | `issue comment` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/others-work.png` | 4 |
| Atomaton Runner | `api repos/:repo/compare/main...c186a96b036586c9833dd2c41f1e9ded23e4e990` | 4 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...62310fc903967214ce6bde1501048d9f714c5954` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...6c62840e04fd57dbb98073e121c4969aef82c9ac` | 3 |
| Atomaton Runner | `pr create` | 3 |
| Atomaton Runner | `api repos/:repo/commits/5460134316efdbb2b5a4eae6e349061118464cdb/check-runs` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-612` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-618` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-619` | 2 |
| Atomaton Runner | `pr edit` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/now-pc.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/plan-A.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/plan-B.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/plan-C.png` | 1 |
| Atomaton Runner | `api repos/:repo/compare/main...5460134316efdbb2b5a4eae6e349061118464cdb` | 1 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Runner | `label create` | 1 |
| **Atomaton Validate PR** | (all) | 430 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 93 |
| Atomaton Validate PR | `run list` | 48 |
| Atomaton Validate PR | `api graphql` | 35 |
| Atomaton Validate PR | `pr view` | 34 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 26 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 26 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 23 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 20 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 18 |
| Atomaton Validate PR | `workflow run` | 15 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 14 |
| Atomaton Validate PR | `api repos/:repo/commits/c186a96b036586c9833dd2c41f1e9ded23e4e990/check-runs` | 14 |
| Atomaton Validate PR | `api repos/:repo/commits/6c62840e04fd57dbb98073e121c4969aef82c9ac/check-runs` | 12 |
| Atomaton Validate PR | `api repos/:repo/commits/62310fc903967214ce6bde1501048d9f714c5954/check-runs` | 10 |
| Atomaton Validate PR | `workflow view` | 10 |
| Atomaton Validate PR | `api repos/:repo/commits/5460134316efdbb2b5a4eae6e349061118464cdb/check-runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/2803ff09342349bae1fa7e82e75092d0691f67e3/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/f1f49118c6d826f48c1d6796199f0491d16591ac/check-runs` | 4 |
| Atomaton Validate PR | `issue comment` | 4 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 3 |
| **Atomaton Manual Comment** | (all) | 421 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 104 |
| Atomaton Manual Comment | `api graphql` | 93 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 74 |
| Atomaton Manual Comment | `run list` | 60 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 41 |
| Atomaton Manual Comment | `api rate_limit` | 8 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 7 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 5 |
| Atomaton Manual Comment | `label create` | 5 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 4 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 4 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 4 |
| Atomaton Manual Comment | `pr list` | 4 |
| Atomaton Manual Comment | `workflow run` | 3 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-608` | 2 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-612` | 1 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-618` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| **Atomaton Entry** | (all) | 293 |
| Atomaton Entry | `api repos/:repo/issues/:n/comments` | 83 |
| Atomaton Entry | `api graphql` | 73 |
| Atomaton Entry | `api repos/:repo/issues/:n` | 60 |
| Atomaton Entry | `run list` | 36 |
| Atomaton Entry | `api rate_limit` | 6 |
| Atomaton Entry | `api repos/:repo/issues/comments/:n` | 6 |
| Atomaton Entry | `api repos/:repo/issues/:n/labels` | 4 |
| Atomaton Entry | `label create` | 4 |
| Atomaton Entry | `pr list` | 4 |
| Atomaton Entry | `api repos/:repo/actions/runs/:n` | 3 |
| Atomaton Entry | `api repos/:repo/collaborators` | 3 |
| Atomaton Entry | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |
| Atomaton Entry | `issue view` | 2 |
| Atomaton Entry | `workflow run` | 2 |
| Atomaton Entry | `api repos/:repo/git/matching-refs/heads/atomaton/issue-618` | 1 |
| Atomaton Entry | `api repos/:repo/git/matching-refs/heads/atomaton/issue-619` | 1 |
| Atomaton Entry | `api repos/:repo/git/matching-refs/heads/atomaton/issue-622` | 1 |
| Atomaton Entry | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| **Atomaton Patrol** | (all) | 283 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 94 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 65 |
| Atomaton Patrol | `api graphql` | 49 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 18 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 12 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `run list` | 6 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 5 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `api repos/:repo/commits/6c62840e04fd57dbb98073e121c4969aef82c9ac/check-runs` | 2 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `pr view` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Patrol | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Patrol | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Patrol | `api repos/:repo/rules/branches/main` | 1 |
| Atomaton Patrol | `label create` | 1 |
| Atomaton Patrol | `workflow run` | 1 |
| **Atomaton Check** | (all) | 111 |
| Atomaton Check | `api repos/:repo/issues/:n` | 24 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 24 |
| Atomaton Check | `api graphql` | 8 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 8 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 8 |
| Atomaton Check | `pr view` | 8 |
| Atomaton Check | `run list` | 8 |
| Atomaton Check | `workflow run` | 8 |
| Atomaton Check | `api repos/:repo/collaborators/yuma-seno/permission` | 5 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| Atomaton Check | `api repos/:repo/commits/62310fc903967214ce6bde1501048d9f714c5954/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/6c62840e04fd57dbb98073e121c4969aef82c9ac/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/c186a96b036586c9833dd2c41f1e9ded23e4e990/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/5460134316efdbb2b5a4eae6e349061118464cdb/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/f1f49118c6d826f48c1d6796199f0491d16591ac/check-runs` | 1 |
| **Atomaton Deploy** | (all) | 2 |
| Atomaton Deploy | `api repos/:repo/git/matching-refs/tags` | 1 |
| Atomaton Deploy | `api repos/:repo/rules/branches/main` | 1 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |

Total: 2626 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2027-01-01 15:00 | 87 | 5403 | 2466 | Atomaton Validate PR: 586, Atomaton Sub-Issue Closed: 1910, Atomaton Manual Comment: 10, Atomaton Merge Queue: 411, Atomaton Runner: 1644, Atomaton Check: 124, Atomaton Deploy: 23, Atomaton Patrol: 653, Atomaton PR Closed: 14, Atomaton Deploy Entry: 1, Atomaton New Release: 4, Atomaton Update: 23 |
| 2027-01-01 16:00 | 11 | 271 | 34 | Atomaton Patrol: 157, Atomaton Validate PR: 62, Atomaton PR Closed: 14, Atomaton Deploy: 4, Atomaton Check: 9, Atomaton Deploy Entry: 1, Atomaton New Release: 4, Atomaton Update: 20 |
| 2027-01-01 17:00 | 3 | 120 | 24 | Atomaton Patrol: 118, Atomaton New Release: 2 |
| 2027-01-01 18:00 | 3 | 119 | 24 | Atomaton Patrol: 117, Atomaton New Release: 2 |
| 2027-01-01 19:00 | 48 | 2506 | 676 | Atomaton Patrol: 231, Atomaton Manual Comment: 435, Atomaton Entry: 293, Atomaton Validate PR: 362, Atomaton Check: 99, Atomaton Runner: 1084, Atomaton New Release: 2 |
| 2027-01-01 20:00 | 8 | 205 | 12 | Atomaton Validate PR: 68, Atomaton Check: 12, Atomaton Deploy: 2, Atomaton Patrol: 123 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2027-01-01 15:00 | 3757 / 5000 | 4383 / 5000 | 30 / 30 | 10 / 10 | 4877 / 5000 | 4943 / 5000 |
| 2027-01-01 16:00 | 4846 / 5000 | 4868 / 5000 | 30 / 30 | 10 / 10 | 4968 / 5000 | 4942 / 5000 |
| 2027-01-01 17:00 | 4987 / 5000 | 4982 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 18:00 | 4988 / 5000 | 4993 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 19:00 | 4521 / 5000 | 4847 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 20:00 | 4349 / 5000 | 4781 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **53190997874#1** |  |  | 9 | 1 |  |  |
| 53190997874 | Atomaton Validate PR / validate | `api repos/:repo/commits/c186a96b036586c9833dd2c41f1e9ded23e4e990/check-runs` | 2 |  |  |  |
| 53190997874 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53190997874 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53190997874 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53190997874 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53190997874 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 53190997874 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53190997874 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53191077777#1** |  |  | 13 | 0 |  |  |
| 53191077777 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53191077777 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53191077777 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53191077777 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53191077777 | Atomaton Check / signal-validation | `api graphql` | 1 |  |  |  |
| 53191077777 | Atomaton Check / signal-validation | `api repos/:repo/commits/5460134316efdbb2b5a4eae6e349061118464cdb/check-runs` | 1 |  |  |  |
| 53191077777 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53191077777 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53191077777 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53191077777 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53191096363#1** |  |  | 14 | 0 |  |  |
| 53191096363 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53191096363 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53191096363 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53191096363 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53191096363 | Atomaton Check / signal-validation | `api graphql` | 1 |  |  |  |
| 53191096363 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53191096363 | Atomaton Check / signal-validation | `api repos/:repo/commits/c186a96b036586c9833dd2c41f1e9ded23e4e990/check-runs` | 1 |  |  |  |
| 53191096363 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53191096363 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53191096363 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53191096363 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53191126144#1** |  |  | 9 | 1 |  |  |
| 53191126144 | Atomaton Validate PR / validate | `api repos/:repo/commits/f1f49118c6d826f48c1d6796199f0491d16591ac/check-runs` | 2 |  |  |  |
| 53191126144 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53191126144 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53191126144 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53191126144 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53191126144 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 53191126144 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53191126144 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53191151439#1** |  |  | 8 | 1 |  |  |
| 53191151439 | Atomaton Validate PR / validate | `api repos/:repo/commits/5460134316efdbb2b5a4eae6e349061118464cdb/check-runs` | 2 |  |  |  |
| 53191151439 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53191151439 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53191151439 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53191151439 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53191151439 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53191151439 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **53191191912#1** |  |  | 8 | 1 |  |  |
| 53191191912 | Atomaton Validate PR / validate | `api repos/:repo/commits/5460134316efdbb2b5a4eae6e349061118464cdb/check-runs` | 2 |  |  |  |
| 53191191912 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53191191912 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53191191912 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53191191912 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53191191912 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53191191912 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **53191222368#1** |  |  | 14 | 0 |  |  |
| 53191222368 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53191222368 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53191222368 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53191222368 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53191222368 | Atomaton Check / signal-validation | `api graphql` | 1 |  |  |  |
| 53191222368 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53191222368 | Atomaton Check / signal-validation | `api repos/:repo/commits/f1f49118c6d826f48c1d6796199f0491d16591ac/check-runs` | 1 |  |  |  |
| 53191222368 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53191222368 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53191222368 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53191222368 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53190043933#1** |  |  | 152 | 37 | 124 | 69 |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 43 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 37 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api graphql` | 17 |  |  |  |
| 53190043933 | Atomaton Runner / run | `run list` | 13 |  |  |  |
| 53190043933 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 3 |  |  |  |
| 53190043933 | Atomaton Runner / run | `workflow run` | 3 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/commits/5460134316efdbb2b5a4eae6e349061118464cdb/check-runs` | 2 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 53190043933 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/commits/62310fc903967214ce6bde1501048d9f714c5954/check-runs` | 1 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/compare/main...5460134316efdbb2b5a4eae6e349061118464cdb` | 1 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53190043933 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53190043933 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 53190043933 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| **53190436043#1** |  |  | 113 | 25 | 84 | 53 |
| 53190436043 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 27 |  |  |  |
| 53190436043 | Atomaton Runner / run | `api graphql` | 24 |  |  |  |
| 53190436043 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 18 |  |  |  |
| 53190436043 | Atomaton Runner / run | `run list` | 13 |  |  |  |
| 53190436043 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |  |  |  |
| 53190436043 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 5 |  |  |  |
| 53190436043 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 53190436043 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53190436043 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 53190436043 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-618` | 2 |  |  |  |
| 53190436043 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 53190436043 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/now-pc.png` | 1 |  |  |  |
| 53190436043 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/plan-A.png` | 1 |  |  |  |
| 53190436043 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/plan-B.png` | 1 |  |  |  |
| 53190436043 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/plan-C.png` | 1 |  |  |  |
| 53190436043 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53190436043 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 53190436043 | Atomaton Runner / run | `pr create` | 1 |  |  |  |
| 53190436043 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **53191326290#1** |  |  | 8 | 1 |  |  |
| 53191326290 | Atomaton Validate PR / validate | `api repos/:repo/commits/c186a96b036586c9833dd2c41f1e9ded23e4e990/check-runs` | 2 |  |  |  |
| 53191326290 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53191326290 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53191326290 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53191326290 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53191326290 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53191326290 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **53190717260#1** |  |  | 145 | 49 | 80 | 41 |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 31 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 26 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api graphql` | 17 |  |  |  |
| 53190717260 | Atomaton Runner / run | `run list` | 16 |  |  |  |
| 53190717260 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 5 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/commits/c186a96b036586c9833dd2c41f1e9ded23e4e990/check-runs` | 5 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 5 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 3 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/compare/main...c186a96b036586c9833dd2c41f1e9ded23e4e990` | 3 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 53190717260 | Atomaton Runner / run | `workflow run` | 3 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/others-work.png` | 1 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 1 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53190717260 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53190717260 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **53191450335#1** |  |  | 40 | 11 |  |  |
| 53191450335 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 53191450335 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 53191450335 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 53191450335 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53191450335 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 53191450335 | Atomaton Validate PR / validate | `api repos/:repo/commits/5460134316efdbb2b5a4eae6e349061118464cdb/check-runs` | 2 |  |  |  |
| 53191450335 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53191450335 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53191450335 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53191450335 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53191450335 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53191508154#1** |  |  | 19 | 7 |  |  |
| 53191508154 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 7 |  |  |  |
| 53191508154 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 53191508154 | Atomaton Validate PR / validate | `api repos/:repo/commits/c186a96b036586c9833dd2c41f1e9ded23e4e990/check-runs` | 2 |  |  |  |
| 53191508154 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53191508154 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53191508154 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53191508154 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53191508154 | Atomaton Validate PR / validate | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 53191508154 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **53191696237#1** |  |  | 42 | 9 |  |  |
| 53191696237 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 53191696237 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 53191696237 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 53191696237 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53191696237 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 53191696237 | Atomaton Validate PR / validate | `api repos/:repo/commits/f1f49118c6d826f48c1d6796199f0491d16591ac/check-runs` | 2 |  |  |  |
| 53191696237 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53191696237 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53191696237 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53191696237 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53191696237 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53191696237 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 53191696237 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53191706922#1** |  |  | 9 | 1 |  |  |
| 53191706922 | Atomaton Validate PR / validate | `api repos/:repo/commits/c186a96b036586c9833dd2c41f1e9ded23e4e990/check-runs` | 2 |  |  |  |
| 53191706922 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53191706922 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53191706922 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53191706922 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53191706922 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 53191706922 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53191706922 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53191820108#1** |  |  | 0 | 0 |  |  |
| **53192053650#1** |  |  | 2 | 0 |  |  |
| 53192053650 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 53192053650 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **53192105996#1** |  |  | 123 | 0 | 117 | 17 |
| 53192105996 | Atomaton Patrol / prune-rescue | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53192105996 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53192105996 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 83 |  |  |  |
| 53192105996 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 3 |  |  |  |
| 53192105996 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53192105996 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53192105996 | Atomaton Patrol / dashboard | `api graphql` | 28 |  |  |  |
| 53192105996 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53192183640#1** |  |  | 9 | 1 |  |  |
| 53192183640 | Atomaton Validate PR / validate | `api repos/:repo/commits/2803ff09342349bae1fa7e82e75092d0691f67e3/check-runs` | 2 |  |  |  |
| 53192183640 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53192183640 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53192183640 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53192183640 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53192183640 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 53192183640 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53192183640 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53192335242#1** |  |  | 8 | 1 |  |  |
| 53192335242 | Atomaton Validate PR / validate | `api repos/:repo/commits/2803ff09342349bae1fa7e82e75092d0691f67e3/check-runs` | 2 |  |  |  |
| 53192335242 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53192335242 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53192335242 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53192335242 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53192335242 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53192335242 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |

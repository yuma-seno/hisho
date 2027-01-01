# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2027-01-01.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 482 | 0.8% | 122 | 4,116 | 12 | 10.1 |
| Last 30 days | 1,842 | 1.2% | 73 | 6,191 | 8 | 8.3 |
| Last year | 1,894 | 1.2% | 76 | 6,191 | 8 | 8.4 |
| All time | 1,894 | 1.2% | 76 | 6,191 | 8 | 8.4 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,871 |
| `failed` | 18 |
| `stopped` | 4 |
| `context_limit` | 1 |

## Last 7 days

196 sessions.

**Ran to an end without a report:** 53 of 194 sessions whose last run the core recorded as `completed` — 27.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**233,774,936 tokens** over 186 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**86.5% of that prompt was served from cache**, over the 183 of 186 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 756,907 | 2,164,045 | 20,816,851 | 24,311,443 | 233,774,936 |
| messages per session | 73 | 135 | 217 | 361 | 15,703 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 80 | 40.8% |
| `engineer` | 78 | 39.8% |
| `atomaton` | 27 | 13.8% |
| `designer` | 7 | 3.6% |
| `architect` | 4 | 2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,775 | 56 | 1 | 3.2% |
| `bash` | 1,569 | 109 | 14 | 6.9% |
| `grep` | 615 | 17 | 0 | 2.8% |
| `load_skill` | 339 | 3 | 0 | 0.9% |
| `get_job_log` | 263 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 183 | 0 | 0 | 0% |
| `get_issue_comments` | 175 | 0 | 0 | 0% |
| `commit_and_push` | 137 | 0 | 0 | 0% |
| `get_pr` | 125 | 0 | 0 | 0% |
| `write` | 117 | 0 | 0 | 0% |
| `fetch` | 109 | 10 | 0 | 9.2% |
| `get_pr_diff` | 85 | 1 | 0 | 1.2% |
| `edit` | 84 | 0 | 1 | 0% |
| `get_workflow_run` | 77 | 11 | 0 | 14.3% |
| `create_pr` | 69 | 1 | 0 | 1.4% |
| `get_issue` | 60 | 0 | 0 | 0% |
| `update_pr` | 57 | 2 | 0 | 3.5% |
| `list_workflow_runs` | 54 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `get_branch` | 46 | 0 | 0 | 0% |
| `get_check_runs` | 42 | 0 | 0 | 0% |
| `glob` | 39 | 1 | 0 | 2.6% |
| `get_pr_reviews` | 36 | 1 | 0 | 2.8% |
| `search_public_issues` | 33 | 0 | 0 | 0% |
| `merge_pr` | 30 | 5 | 0 | 16.7% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 0 | 0 | 0% |
| `request_close_issue` | 25 | 0 | 0 | 0% |
| `publish_draft` | 24 | 0 | 0 | 0% |
| `merge_base_into_branch` | 20 | 0 | 2 | 0% |
| `list` | 19 | 1 | 0 | 5.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `delegate_readonly` | 17 | 2 | 0 | 11.8% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `delegate_large` | 16 | 0 | 0 | 0% |
| `get_issue_family` | 11 | 0 | 0 | 0% |
| `create_sub_issue` | 10 | 0 | 0 | 0% |
| `launch_sub_agent` | 10 | 0 | 0 | 0% |
| `search_code` | 10 | 0 | 0 | 0% |
| `sync_branch` | 8 | 0 | 0 | 0% |
| `create_root_issue` | 6 | 1 | 0 | 16.7% |
| `hand_off_after_ci` | 5 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `search_remote_code` | 3 | 1 | 0 | 33.3% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,057 | 67.4% |
| `edit` | 365 | 23.3% |
| `open` | 88 | 5.6% |
| `search` | 43 | 2.7% |
| `verify` | 16 | 1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 137 | 40.4% |
| `testing` | 109 | 32.2% |
| `object-design` | 71 | 20.9% |
| `invariant-shape` | 10 | 2.9% |
| `screenshot` | 8 | 2.4% |
| `visual-design` | 2 | 0.6% |
| `environment` | 1 | 0.3% |
| `reference-repos` | 1 | 0.3% |

## Last 30 days

696 sessions.

**Ran to an end without a report:** 187 of 688 sessions whose last run the core recorded as `completed` — 27.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,006,646,826 tokens** over 912 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.3% of that prompt was served from cache**, over the 906 of 912 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 475,584 | 2,536,952 | 12,102,898 | 27,016,300 | 1,006,646,826 |
| messages per session | 74 | 195 | 350 | 1,458 | 66,571 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 260 | 37.4% |
| `engineer` | 234 | 33.6% |
| `atomaton` | 172 | 24.7% |
| `architect` | 18 | 2.6% |
| `designer` | 12 | 1.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,863 | 417 | 202 | 3.5% |
| `read` | 6,230 | 99 | 5 | 1.6% |
| `grep` | 3,235 | 49 | 0 | 1.5% |
| `edit` | 1,911 | 45 | 1 | 2.4% |
| `load_skill` | 586 | 3 | 0 | 0.5% |
| `get_issue_comments` | 553 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 544 | 1 | 1 | 0.2% |
| `fetch` | 516 | 39 | 0 | 7.6% |
| `commit_and_push` | 486 | 26 | 0 | 5.3% |
| `get_pr` | 459 | 1 | 0 | 0.2% |
| `get_issue` | 377 | 1 | 0 | 0.3% |
| `write` | 374 | 10 | 0 | 2.7% |
| `get_check_runs` | 372 | 5 | 0 | 1.3% |
| `create_pr` | 336 | 38 | 0 | 11.3% |
| `get_job_log` | 280 | 1 | 0 | 0.4% |
| `get_pr_diff` | 274 | 2 | 0 | 0.7% |
| `list` | 258 | 2 | 0 | 0.8% |
| `get_branch` | 231 | 1 | 0 | 0.4% |
| `merge_pr` | 219 | 6 | 0 | 2.7% |
| `request_close_issue` | 205 | 7 | 0 | 3.4% |
| `glob` | 200 | 1 | 0 | 0.5% |
| `get_pr_reviews` | 176 | 1 | 0 | 0.6% |
| `update_pr` | 144 | 4 | 0 | 2.8% |
| `create_sub_issue` | 114 | 9 | 0 | 7.9% |
| `search_code` | 107 | 0 | 0 | 0% |
| `list_pr_review_comments` | 103 | 0 | 0 | 0% |
| `get_workflow_run` | 87 | 11 | 0 | 12.6% |
| `search_issues` | 82 | 0 | 0 | 0% |
| `merge_base_into_branch` | 72 | 6 | 3 | 8.3% |
| `launch_sub_agent` | 70 | 3 | 0 | 4.3% |
| `list_prs` | 63 | 0 | 0 | 0% |
| `list_workflow_runs` | 61 | 0 | 0 | 0% |
| `publish_draft` | 52 | 0 | 0 | 0% |
| `read_public_thread` | 49 | 0 | 0 | 0% |
| `delegate` | 47 | 1 | 0 | 2.1% |
| `search_public_issues` | 33 | 0 | 0 | 0% |
| `delegate_readonly` | 28 | 2 | 0 | 7.1% |
| `sync_branch` | 28 | 8 | 0 | 28.6% |
| `delegate_large` | 25 | 0 | 0 | 0% |
| `create_root_issue` | 22 | 2 | 0 | 9.1% |
| `search_remote_code` | 16 | 6 | 0 | 37.5% |
| `get_issue_family` | 11 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `hand_off_after_ci` | 5 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,922 | 66.8% |
| `edit` | 1,598 | 13.5% |
| `verify` | 966 | 8.1% |
| `search` | 878 | 7.4% |
| `open` | 499 | 4.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 343 | 58.5% |
| `testing` | 114 | 19.5% |
| `object-design` | 74 | 12.6% |
| `web-search` | 18 | 3.1% |
| `invariant-shape` | 14 | 2.4% |
| `screenshot` | 9 | 1.5% |
| `visual-design` | 5 | 0.9% |
| `environment` | 2 | 0.3% |
| `reference-repos` | 2 | 0.3% |
| `vector-design` | 2 | 0.3% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

723 sessions.

**Ran to an end without a report:** 190 of 715 sessions whose last run the core recorded as `completed` — 26.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,048,758,194 tokens** over 939 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.2% of that prompt was served from cache**, over the 933 of 939 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 495,893 | 2,548,673 | 12,102,898 | 27,016,300 | 1,048,758,194 |
| messages per session | 74 | 195 | 326 | 1,458 | 69,142 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 271 | 37.5% |
| `engineer` | 239 | 33.1% |
| `atomaton` | 183 | 25.3% |
| `architect` | 18 | 2.5% |
| `designer` | 12 | 1.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,357 | 444 | 221 | 3.6% |
| `read` | 6,498 | 102 | 6 | 1.6% |
| `grep` | 3,428 | 53 | 1 | 1.5% |
| `edit` | 2,008 | 48 | 1 | 2.4% |
| `load_skill` | 608 | 3 | 0 | 0.5% |
| `get_issue_comments` | 573 | 1 | 1 | 0.2% |
| `fetch` | 565 | 45 | 0 | 8% |
| `check_merge_readiness` | 557 | 1 | 1 | 0.2% |
| `commit_and_push` | 503 | 27 | 0 | 5.4% |
| `get_pr` | 488 | 2 | 0 | 0.4% |
| `get_check_runs` | 398 | 7 | 0 | 1.8% |
| `write` | 398 | 14 | 0 | 3.5% |
| `get_issue` | 391 | 1 | 0 | 0.3% |
| `create_pr` | 346 | 38 | 0 | 11% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_job_log` | 280 | 1 | 0 | 0.4% |
| `get_pr_diff` | 278 | 2 | 0 | 0.7% |
| `get_branch` | 242 | 1 | 0 | 0.4% |
| `merge_pr` | 222 | 6 | 0 | 2.7% |
| `glob` | 219 | 1 | 0 | 0.5% |
| `request_close_issue` | 212 | 8 | 0 | 3.8% |
| `get_pr_reviews` | 187 | 1 | 0 | 0.5% |
| `update_pr` | 153 | 7 | 0 | 4.6% |
| `create_sub_issue` | 114 | 9 | 0 | 7.9% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 110 | 0 | 0 | 0% |
| `get_workflow_run` | 87 | 11 | 0 | 12.6% |
| `search_issues` | 85 | 0 | 0 | 0% |
| `merge_base_into_branch` | 73 | 6 | 3 | 8.2% |
| `launch_sub_agent` | 70 | 3 | 0 | 4.3% |
| `list_prs` | 67 | 0 | 0 | 0% |
| `list_workflow_runs` | 61 | 0 | 0 | 0% |
| `publish_draft` | 52 | 0 | 0 | 0% |
| `read_public_thread` | 49 | 0 | 0 | 0% |
| `delegate` | 48 | 1 | 0 | 2.1% |
| `search_public_issues` | 33 | 0 | 0 | 0% |
| `delegate_readonly` | 29 | 2 | 0 | 6.9% |
| `sync_branch` | 29 | 8 | 0 | 27.6% |
| `create_root_issue` | 27 | 3 | 0 | 11.1% |
| `delegate_large` | 26 | 0 | 0 | 0% |
| `search_remote_code` | 18 | 7 | 0 | 38.9% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `hand_off_after_ci` | 5 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,315 | 67.3% |
| `edit` | 1,642 | 13.3% |
| `verify` | 978 | 7.9% |
| `search` | 904 | 7.3% |
| `open` | 518 | 4.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 362 | 59.5% |
| `testing` | 114 | 18.8% |
| `object-design` | 74 | 12.2% |
| `web-search` | 18 | 3% |
| `invariant-shape` | 14 | 2.3% |
| `screenshot` | 9 | 1.5% |
| `environment` | 5 | 0.8% |
| `visual-design` | 5 | 0.8% |
| `reference-repos` | 2 | 0.3% |
| `vector-design` | 2 | 0.3% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## All time

790 sessions.

**Ran to an end without a report:** 190 of 715 sessions whose last run the core recorded as `completed` — 26.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 67 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**1,048,758,194 tokens** over 939 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.2% of that prompt was served from cache**, over the 933 of 939 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 495,893 | 2,548,673 | 12,102,898 | 27,016,300 | 1,048,758,194 |
| messages per session | 72 | 191 | 326 | 1,458 | 69,892 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 308 | 39% |
| `engineer` | 265 | 33.5% |
| `atomaton` | 184 | 23.3% |
| `architect` | 18 | 2.3% |
| `designer` | 13 | 1.6% |
| `automaton` | 1 | 0.1% |
| `engineerr` | 1 | 0.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,357 | 444 | 221 | 3.6% |
| `read` | 6,498 | 102 | 6 | 1.6% |
| `grep` | 3,428 | 53 | 1 | 1.5% |
| `edit` | 2,008 | 48 | 1 | 2.4% |
| `load_skill` | 608 | 3 | 0 | 0.5% |
| `get_issue_comments` | 573 | 1 | 1 | 0.2% |
| `fetch` | 565 | 45 | 0 | 8% |
| `check_merge_readiness` | 557 | 1 | 1 | 0.2% |
| `commit_and_push` | 503 | 27 | 0 | 5.4% |
| `get_pr` | 488 | 2 | 0 | 0.4% |
| `get_check_runs` | 398 | 7 | 0 | 1.8% |
| `write` | 398 | 14 | 0 | 3.5% |
| `get_issue` | 391 | 1 | 0 | 0.3% |
| `create_pr` | 346 | 38 | 0 | 11% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_job_log` | 280 | 1 | 0 | 0.4% |
| `get_pr_diff` | 278 | 2 | 0 | 0.7% |
| `get_branch` | 242 | 1 | 0 | 0.4% |
| `merge_pr` | 222 | 6 | 0 | 2.7% |
| `glob` | 219 | 1 | 0 | 0.5% |
| `request_close_issue` | 212 | 8 | 0 | 3.8% |
| `get_pr_reviews` | 187 | 1 | 0 | 0.5% |
| `update_pr` | 153 | 7 | 0 | 4.6% |
| `create_sub_issue` | 114 | 9 | 0 | 7.9% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 110 | 0 | 0 | 0% |
| `get_workflow_run` | 87 | 11 | 0 | 12.6% |
| `search_issues` | 85 | 0 | 0 | 0% |
| `merge_base_into_branch` | 73 | 6 | 3 | 8.2% |
| `launch_sub_agent` | 70 | 3 | 0 | 4.3% |
| `list_prs` | 67 | 0 | 0 | 0% |
| `list_workflow_runs` | 61 | 0 | 0 | 0% |
| `publish_draft` | 52 | 0 | 0 | 0% |
| `read_public_thread` | 49 | 0 | 0 | 0% |
| `delegate` | 48 | 1 | 0 | 2.1% |
| `search_public_issues` | 33 | 0 | 0 | 0% |
| `delegate_readonly` | 29 | 2 | 0 | 6.9% |
| `sync_branch` | 29 | 8 | 0 | 27.6% |
| `create_root_issue` | 27 | 3 | 0 | 11.1% |
| `delegate_large` | 26 | 0 | 0 | 0% |
| `search_remote_code` | 18 | 7 | 0 | 38.9% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `hand_off_after_ci` | 5 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,315 | 67.3% |
| `edit` | 1,642 | 13.3% |
| `verify` | 978 | 7.9% |
| `search` | 904 | 7.3% |
| `open` | 518 | 4.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 362 | 59.5% |
| `testing` | 114 | 18.8% |
| `object-design` | 74 | 12.2% |
| `web-search` | 18 | 3% |
| `invariant-shape` | 14 | 2.3% |
| `screenshot` | 9 | 1.5% |
| `environment` | 5 | 0.8% |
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
| `atomaton-github-mcp/check_merge_readiness` | 134 | 1270 | 9.5 | `api graphql` 174, `pr view` 142, `api repos/:repo/pulls/:n/files` 139, `api repos/:repo/actions/runs` 134, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 134, `api repos/:repo/issues/:n/comments` 134, `api repos/:repo/rules/branches/main` 85, `api repos/:repo/rules/branches/atomaton/issue-543` 46, `api repos/:repo/collaborators/yuma-seno/permission` 10, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` 4, `api repos/:repo/compare/atomaton/issue-543...980542d20a3395ee4f1de93c93f8693ace63489a` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 3, `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` 3, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` 3, `api repos/:repo/compare/atomaton/issue-543...49df04e88606aa4c1589cd7c0721f42efa253771` 3, `api repos/:repo/compare/atomaton/issue-543...6447ce738f95345af1ce40fd556599ce34dd3f62` 3, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 3, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/compare/main...b782e592325d5e0e923de6b1fc1aee7ae6329c91` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/1fead6811114f0c3b9e3e7a58e2449d44cb2a352/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` 2, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 2, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 2, `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/80eb2749de54cf4b0776614e4ef3e69dae014045/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` 2, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 2, `api repos/:repo/commits/c99d530faea9b7cf26b2cfac9215a9d376439d02/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` 2, `api repos/:repo/commits/d96ff166c1b76c76b1eba515f7287374fda1e0d8/check-runs` 2, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/atomaton/issue-543...1fead6811114f0c3b9e3e7a58e2449d44cb2a352` 2, `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` 2, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 2, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 2, `api repos/:repo/compare/atomaton/issue-543...80eb2749de54cf4b0776614e4ef3e69dae014045` 2, `api repos/:repo/compare/atomaton/issue-543...9e9d97adf5567f3d19fc8902b4849759011b1d2f` 2, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 2, `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` 2, `api repos/:repo/compare/atomaton/issue-543...c99d530faea9b7cf26b2cfac9215a9d376439d02` 2, `api repos/:repo/compare/atomaton/issue-543...d906d5e07a71b43bd43c86fbb99be8567d1f5e3d` 2, `api repos/:repo/compare/atomaton/issue-543...d96ff166c1b76c76b1eba515f7287374fda1e0d8` 2, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/2b2b343c0e51b4d4f469184217e36a4a6d42c7c2/check-runs` 1, `api repos/:repo/commits/2f0c3f65c2c3f8563209ad725147c9a4a09bc6f8/check-runs` 1, `api repos/:repo/commits/333a7acd2a101da3d26252208cdaeedd523eec0e/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/450f9c54bb90bd886c0dff40387e07c184b1bb36/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/6d5a88a110e3066a7e5c5fab2484c513a350dcf2/check-runs` 1, `api repos/:repo/commits/7298bd55930ab455dcf26d99aa2b73fdff8a712d/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/8e1d99207c1b22caa8bab0f7511679e59e1f909e/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/9f4f0460e0a86fd66216955d9d77f2d03b25b660/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/b094fbb6fefcaaf8ac5450568a99ad783fc42d85/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c2d93476a08e6bf5c696983402a3295714826949/check-runs` 1, `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db753ad58e932c287ca3de9d00b0795a64d29c27/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/decbde6a4d587e92e8e60f570f200fedc2934669/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/eebfb753f76225557b577dec879886e53c5f97f4/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/faf3a3cdf6631ea72038d3e83cca678f5d32376f/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/atomaton/issue-543...115b3c5244e0a69696b8574b5aedc223014c384e` 1, `api repos/:repo/compare/atomaton/issue-543...2b2b343c0e51b4d4f469184217e36a4a6d42c7c2` 1, `api repos/:repo/compare/atomaton/issue-543...333a7acd2a101da3d26252208cdaeedd523eec0e` 1, `api repos/:repo/compare/atomaton/issue-543...494e0b0d8941f4d33f38380587ae98dd79b61f34` 1, `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` 1, `api repos/:repo/compare/atomaton/issue-543...decbde6a4d587e92e8e60f570f200fedc2934669` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...2f0c3f65c2c3f8563209ad725147c9a4a09bc6f8` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...450f9c54bb90bd886c0dff40387e07c184b1bb36` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50b142f0272d90847e43a7f96f86a1c23f3949c3` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...6d5a88a110e3066a7e5c5fab2484c513a350dcf2` 1, `api repos/:repo/compare/main...7298bd55930ab455dcf26d99aa2b73fdff8a712d` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...8e1d99207c1b22caa8bab0f7511679e59e1f909e` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...9f4f0460e0a86fd66216955d9d77f2d03b25b660` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...b094fbb6fefcaaf8ac5450568a99ad783fc42d85` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c2d93476a08e6bf5c696983402a3295714826949` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db753ad58e932c287ca3de9d00b0795a64d29c27` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...eebfb753f76225557b577dec879886e53c5f97f4` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/compare/main...faf3a3cdf6631ea72038d3e83cca678f5d32376f` 1, `run list` 1 |
| `atomaton-github-mcp/commit_and_push` | 84 | 961 | 11.4 | `api repos/:repo/issues/:n` 221, `api repos/:repo/issues/:n/comments` 217, `api graphql` 196, `pr list` 84, `api repos/:repo/pulls/:n/files` 53, `run list` 50, `workflow run` 50, `api repos/:repo/collaborators/yuma-seno/permission` 29, `api repos/:repo/actions/runs/:n/jobs` 11, `api repos/:repo/pulls` 9, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 8, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/refs` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-582` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-583` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-585` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-589` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-591` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-596` 1 |
| `atomaton-github-mcp/merge_pr` | 30 | 854 | 28.5 | `api repos/:repo/issues/:n/comments` 223, `api graphql` 177, `api repos/:repo/issues/:n` 155, `workflow run` 36, `pr view` 27, `api repos/:repo/actions/runs` 25, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 25, `api repos/:repo/pulls/:n/files` 25, `api repos/:repo/pulls` 18, `pr merge` 18, `api repos/:repo/rules/branches/main` 17, `api repos/:repo/collaborators/yuma-seno/permission` 14, `workflow view` 11, `api repos/:repo/rules/branches/atomaton/issue-543` 7, `issue comment` 7, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 1, `api repos/:repo/commits/333a7acd2a101da3d26252208cdaeedd523eec0e/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 1, `api repos/:repo/commits/450f9c54bb90bd886c0dff40387e07c184b1bb36/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/6d5a88a110e3066a7e5c5fab2484c513a350dcf2/check-runs` 1, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9f4f0460e0a86fd66216955d9d77f2d03b25b660/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 1, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/db753ad58e932c287ca3de9d00b0795a64d29c27/check-runs` 1, `api repos/:repo/commits/eebfb753f76225557b577dec879886e53c5f97f4/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 1, `api repos/:repo/compare/atomaton/issue-543...333a7acd2a101da3d26252208cdaeedd523eec0e` 1, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 1, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 1, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 1, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 1, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...450f9c54bb90bd886c0dff40387e07c184b1bb36` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...6d5a88a110e3066a7e5c5fab2484c513a350dcf2` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9f4f0460e0a86fd66216955d9d77f2d03b25b660` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...db753ad58e932c287ca3de9d00b0795a64d29c27` 1, `api repos/:repo/compare/main...eebfb753f76225557b577dec879886e53c5f97f4` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/refs/heads/atomaton/issue-582` 1, `api repos/:repo/git/refs/heads/atomaton/issue-583` 1, `api repos/:repo/git/refs/heads/atomaton/issue-589` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/get_issue_comments` | 195 | 782 | 4.0 | `api graphql` 587, `issue view` 195 |
| `atomaton-github-mcp/create_pr` | 34 | 656 | 19.3 | `api repos/:repo/issues/:n/comments` 156, `api graphql` 138, `api repos/:repo/issues/:n` 106, `api repos/:repo/issues/comments/:n` 34, `api repos/:repo/pulls/:n/files` 33, `api repos/:repo/collaborators` 32, `issue comment` 32, `pr create` 32, `run list` 32, `workflow run` 32, `api repos/:repo/actions/runs/:n/jobs` 11, `api repos/:repo/pulls` 9, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` 1 |
| `atomaton-github-mcp/request_close_issue` | 25 | 593 | 23.7 | `api graphql` 226, `api repos/:repo/issues/:n/comments` 165, `api repos/:repo/issues/:n` 76, `issue comment` 33, `issue view` 25, `run list` 16, `api repos/:repo/collaborators/yuma-seno/permission` 11, `issue close` 11, `workflow run` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-582` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-583` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-585` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-589` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-591` 1 |
| `atomaton-github-mcp/update_pr` | 38 | 344 | 9.1 | `api repos/:repo/issues/:n` 105, `api repos/:repo/issues/:n/comments` 86, `api graphql` 42, `api repos/:repo/collaborators` 37, `pr edit` 37, `pr view` 37 |
| `atomaton-search-mcp/search_issues` | 27 | 312 | 11.6 | `api repos/:repo/issues/:n/comments` 158, `api repos/:repo/issues` 62, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues/:n` 26, `api graphql` 18, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api rate_limit` 6 |
| `atomaton-github-mcp/get_issue` | 75 | 311 | 4.1 | `api graphql` 236, `issue view` 75 |
| `atomaton-github-mcp/get_job_log` | 264 | 264 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 264 |
| `atomaton-github-mcp/get_workflow_run` | 76 | 152 | 2.0 | `api repos/:repo/actions/runs/:n` 76, `api repos/:repo/actions/runs/:n/jobs` 76 |
| `atomaton-mcp-server/launch_sub_agent` | 8 | 143 | 17.9 | `api graphql` 35, `api repos/:repo/issues/:n/comments` 30, `api repos/:repo/issues/:n` 25, `issue comment` 12, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10, `workflow run` 7, `api repos/:repo/collaborators/yuma-seno/permission` 6, `api repos/:repo/git/ref/heads/atomaton/issue-543` 5, `workflow view` 5, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `issue edit` 2, `label create` 2, `api repos/:repo/git/ref/heads/atomaton/issue-595` 1, `run list` 1 |
| `atomaton-github-mcp/create_sub_issue` | 10 | 118 | 11.8 | `api graphql` 39, `api repos/:repo/issues/:n` 19, `api repos/:repo/issues/:n/comments` 19, `api repos/:repo/collaborators` 10, `issue create` 10, `issue list` 10, `label create` 10, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-mcp/get_pr` | 114 | 114 | 1.0 | `pr view` 114 |
| `atomaton-github-public-mcp/read_public_thread` | 44 | 94 | 2.1 | `api repos/:repo/issues/:n` 44, `api repos/:repo/issues/:n/comments` 44, `api repos/:repo/pulls/:n/reviews` 6 |
| `atomaton-github-mcp/merge_base_into_branch` | 18 | 90 | 5.0 | `pr view` 14, `pr list` 13, `api repos/:repo/issues/:n/comments` 12, `api graphql` 10, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/collaborators/yuma-seno/permission` 2, `api repos/:repo/issues/:n` 2 |
| `atomaton-github-mcp/get_pr_diff` | 87 | 87 | 1.0 | `api repos/:repo/pulls/:n` 87 |
| `atomaton-github-mcp/create_root_issue` | 5 | 75 | 15.0 | `api repos/:repo/issues/:n/comments` 23, `api graphql` 14, `api repos/:repo/issues/:n` 13, `issue list` 8, `api repos/:repo/collaborators` 5, `issue create` 4, `workflow run` 4, `api repos/:repo/issues/:n/labels` 1, `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` 1, `issue comment` 1, `label create` 1 |
| `atomaton-github-public-mcp/search_public_issues` | 30 | 60 | 2.0 | `api rate_limit` 30, `api search/issues` 30 |
| `atomaton-github-mcp/edit_sub_issue_body` | 3 | 56 | 18.7 | `api graphql` 18, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 3, `issue edit` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-attachments-mcp/publish_draft` | 19 | 50 | 2.6 | `api repos/:repo/issues/:n` 18, `api repos/:repo/issues/:n/comments` 14, `api graphql` 13, `api repos/:repo/collaborators/yuma-seno/permission` 5 |
| `atomaton-github-mcp/get_pr_reviews` | 46 | 46 | 1.0 | `pr view` 46 |
| `atomaton-github-mcp/list_workflow_runs` | 37 | 37 | 1.0 | `api repos/:repo/actions/runs` 26, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10, `api repos/:repo/actions/workflows/atomaton-sub-issue-closed.yml/runs` 1 |
| `atomaton-github-mcp/hand_off_after_ci` | 5 | 37 | 7.4 | `api repos/:repo/issues/:n` 14, `api repos/:repo/issues/:n/comments` 9, `issue comment` 5, `pr view` 5, `api graphql` 4 |
| `atomaton-github-mcp/get_branch` | 34 | 34 | 1.0 | `api repos/:repo/branches/atomaton/issue-565` 7, `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/atomaton/issue-543` 5, `api repos/:repo/branches/atomaton/issue-568` 4, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/atomaton/issue-566` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/get_check_runs` | 21 | 21 | 1.0 | `api repos/:repo/commits/atomaton/issue-543/check-runs` 3, `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 2, `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/atomaton/issue-566/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/issue-568/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.56/check-runs` 1, `api repos/:repo/commits/b1fd1ff43f2373e064463039c677963b4e95f84c/check-runs` 1, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/list_prs` | 14 | 21 | 1.5 | `pr list` 14, `api graphql` 7 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/search_remote_code` | 2 | 12 | 6.0 | `api rate_limit` 7, `search code` 5 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 2250 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 1705 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 638 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 636 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 459 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 101 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 84 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit@untrusted` | 53 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 48 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 48 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 44 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 39 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 23 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 17 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 16 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 14 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 14 | 0 | 0.0 |  |
| `atomaton-files-mcp/write@untrusted` | 11 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 10 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 6 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 337 |
| Atomaton Runner | `api graphql` | 78 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 76 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 64 |
| Atomaton Runner | `run list` | 29 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 9 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 9 |
| Atomaton Runner | `pr view` | 9 |
| Atomaton Runner | `api rate_limit` | 6 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 4 |
| Atomaton Runner | `api repos/:repo/collaborators` | 4 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 4 |
| Atomaton Runner | `pr list` | 4 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` | 3 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 3 |
| Atomaton Runner | `api repos/:repo/pulls` | 3 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 3 |
| Atomaton Runner | `issue comment` | 3 |
| Atomaton Runner | `issue view` | 3 |
| Atomaton Runner | `label create` | 3 |
| Atomaton Runner | `workflow run` | 3 |
| Atomaton Runner | `api repos/:repo/commits/1d104842cb064b41ff04c8bee59d5430132913ce/check-runs` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-591` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-596` | 2 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 2 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 2 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 1 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/fdbfd050a811eaa993133e901e5909a68b8a0618/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/compare/main...1d104842cb064b41ff04c8bee59d5430132913ce` | 1 |
| Atomaton Runner | `api repos/:repo/git/refs` | 1 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Runner | `pr create` | 1 |
| **Atomaton Validate PR** | (all) | 250 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 49 |
| Atomaton Validate PR | `pr view` | 26 |
| Atomaton Validate PR | `release download` | 25 |
| Atomaton Validate PR | `run list` | 20 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 17 |
| Atomaton Validate PR | `api graphql` | 15 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 9 |
| Atomaton Validate PR | `workflow run` | 9 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 8 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 7 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/1d104842cb064b41ff04c8bee59d5430132913ce/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/compare/1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a...1d104842cb064b41ff04c8bee59d5430132913ce` | 6 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 5 |
| Atomaton Validate PR | `issue list` | 5 |
| Atomaton Validate PR | `workflow view` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/4f7ed5ef12f40b9ac5b9461d9359d06fd9b2218a/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/afaa8d26aa30ea1b0e10d2b2a6079c024807cf6d/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/b9f22739e93907c27b42951cd9a298a0dc359643/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/fdbfd050a811eaa993133e901e5909a68b8a0618/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a...fdbfd050a811eaa993133e901e5909a68b8a0618` | 4 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/atomaton/issue-595` | 2 |
| Atomaton Validate PR | `issue comment` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/1d104842cb064b41ff04c8bee59d5430132913ce/statuses` | 1 |
| Atomaton Validate PR | `api repos/:repo/commits/fdbfd050a811eaa993133e901e5909a68b8a0618/statuses` | 1 |
| **Atomaton Entry** | (all) | 149 |
| Atomaton Entry | `api graphql` | 43 |
| Atomaton Entry | `api repos/:repo/issues/:n/comments` | 42 |
| Atomaton Entry | `api repos/:repo/issues/:n` | 26 |
| Atomaton Entry | `run list` | 9 |
| Atomaton Entry | `label create` | 4 |
| Atomaton Entry | `api repos/:repo/collaborators` | 3 |
| Atomaton Entry | `api repos/:repo/issues/comments/:n` | 3 |
| Atomaton Entry | `api rate_limit` | 2 |
| Atomaton Entry | `api repos/:repo/actions/runs/:n` | 2 |
| Atomaton Entry | `issue create` | 2 |
| Atomaton Entry | `issue list` | 2 |
| Atomaton Entry | `issue view` | 2 |
| Atomaton Entry | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Entry | `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` | 1 |
| Atomaton Entry | `api repos/:repo/git/ref/heads/atomaton/issue-595` | 1 |
| Atomaton Entry | `api repos/:repo/issues` | 1 |
| Atomaton Entry | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Entry | `issue comment` | 1 |
| Atomaton Entry | `issue edit` | 1 |
| Atomaton Entry | `pr list` | 1 |
| Atomaton Entry | `workflow run` | 1 |
| **Atomaton Patrol** | (all) | 144 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 73 |
| Atomaton Patrol | `api graphql` | 26 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 8 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 6 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 5 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/b9f22739e93907c27b42951cd9a298a0dc359643/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Patrol | `api repos/:repo/rules/branches/main` | 1 |
| Atomaton Patrol | `pr view` | 1 |
| **Atomaton Merge Queue** | (all) | 80 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n/comments` | 20 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n` | 17 |
| Atomaton Merge Queue | `api graphql` | 10 |
| Atomaton Merge Queue | `pr view` | 6 |
| Atomaton Merge Queue | `api repos/:repo/pulls` | 3 |
| Atomaton Merge Queue | `api repos/:repo/pulls/:n/files` | 3 |
| Atomaton Merge Queue | `workflow run` | 3 |
| Atomaton Merge Queue | `api repos/:repo/actions/runs` | 2 |
| Atomaton Merge Queue | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |
| Atomaton Merge Queue | `api repos/:repo/rules/branches/main` | 2 |
| Atomaton Merge Queue | `issue comment` | 2 |
| Atomaton Merge Queue | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/450f9c54bb90bd886c0dff40387e07c184b1bb36/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/b9f22739e93907c27b42951cd9a298a0dc359643/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...450f9c54bb90bd886c0dff40387e07c184b1bb36` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...b9f22739e93907c27b42951cd9a298a0dc359643` | 1 |
| Atomaton Merge Queue | `api repos/:repo/git/refs/heads/atomaton/issue-591` | 1 |
| Atomaton Merge Queue | `api repos/:repo/merges` | 1 |
| Atomaton Merge Queue | `pr merge` | 1 |
| Atomaton Merge Queue | `run list` | 1 |
| Atomaton Merge Queue | `workflow view` | 1 |
| **Atomaton Check** | (all) | 61 |
| Atomaton Check | `api repos/:repo/issues/:n` | 13 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 12 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 7 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 5 |
| Atomaton Check | `pr view` | 5 |
| Atomaton Check | `run list` | 5 |
| Atomaton Check | `workflow run` | 5 |
| Atomaton Check | `api graphql` | 4 |
| Atomaton Check | `api repos/:repo/commits/1d104842cb064b41ff04c8bee59d5430132913ce/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/4f7ed5ef12f40b9ac5b9461d9359d06fd9b2218a/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/afaa8d26aa30ea1b0e10d2b2a6079c024807cf6d/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/b9f22739e93907c27b42951cd9a298a0dc359643/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/fdbfd050a811eaa993133e901e5909a68b8a0618/check-runs` | 1 |
| **Atomaton Sub-Issue Closed** | (all) | 45 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/comments` | 19 |
| Atomaton Sub-Issue Closed | `api graphql` | 12 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n` | 8 |
| Atomaton Sub-Issue Closed | `pr list` | 2 |
| Atomaton Sub-Issue Closed | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-591` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Sub-Issue Closed | `issue comment` | 1 |
| **Atomaton Update** | (all) | 22 |
| Atomaton Update | `api repos/:repo/issues/:n/comments` | 3 |
| Atomaton Update | `pr list` | 3 |
| Atomaton Update | `api repos/:repo/issues/:n` | 2 |
| Atomaton Update | `api repos/:repo/pulls/:n/files` | 2 |
| Atomaton Update | `release download` | 2 |
| Atomaton Update | `api rate_limit` | 1 |
| Atomaton Update | `api repos/:repo` | 1 |
| Atomaton Update | `api repos/:repo/contents/.github/workflows/atomaton-pr-entry.yml` | 1 |
| Atomaton Update | `api repos/:repo/releases/latest` | 1 |
| Atomaton Update | `issue comment` | 1 |
| Atomaton Update | `issue list` | 1 |
| Atomaton Update | `pr create` | 1 |
| Atomaton Update | `pr view` | 1 |
| Atomaton Update | `run list` | 1 |
| Atomaton Update | `workflow run` | 1 |
| **Atomaton PR Closed** | (all) | 14 |
| Atomaton PR Closed | `api repos/:repo/issues/:n` | 5 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/comments` | 4 |
| Atomaton PR Closed | `pr view` | 2 |
| Atomaton PR Closed | `api repos/:repo/commits/afaa8d26aa30ea1b0e10d2b2a6079c024807cf6d/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/pulls/:n` | 1 |
| Atomaton PR Closed | `api repos/:repo/rules/branches/main` | 1 |
| **Atomaton Deploy** | (all) | 11 |
| Atomaton Deploy | `api repos/:repo/git/matching-refs/tags` | 5 |
| Atomaton Deploy | `api repos/:repo/rules/branches/main` | 3 |
| Atomaton Deploy | `api repos/:repo/compare/344a7f51a602efc4469c7d0b1c89f69cfa6e568b...1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a` | 1 |
| Atomaton Deploy | `api repos/:repo/compare/main...1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a` | 1 |
| Atomaton Deploy | `workflow run` | 1 |
| **Atomaton PR Entry** | (all) | 7 |
| Atomaton PR Entry | `api repos/:repo/issues/:n` | 2 |
| Atomaton PR Entry | `api repos/:repo/issues/:n/comments` | 1 |
| Atomaton PR Entry | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton PR Entry | `pr view` | 1 |
| Atomaton PR Entry | `run list` | 1 |
| Atomaton PR Entry | `workflow run` | 1 |
| **Atomaton New Release** | (all) | 4 |
| Atomaton New Release | `api rate_limit` | 1 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `pr list` | 1 |
| Atomaton New Release | `workflow run` | 1 |
| **Atomaton Manual Comment** | (all) | 2 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 1 |
| **Atomaton Deploy Entry** | (all) | 1 |
| Atomaton Deploy Entry | `workflow run` | 1 |

Total: 1127 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2027-01-01 07:00 | 3 | 118 | 16 | Atomaton Patrol: 116, Atomaton New Release: 2 |
| 2027-01-01 08:00 | 3 | 102 | 16 | Atomaton Patrol: 100, Atomaton New Release: 2 |
| 2027-01-01 09:00 | 19 | 906 | 221 | Atomaton Patrol: 112, Atomaton Manual Comment: 110, Atomaton Entry: 102, Atomaton New Release: 2, Atomaton Validate PR: 109, Atomaton Check: 28, Atomaton Runner: 443 |
| 2027-01-01 10:00 | 27 | 1020 | 280 | Atomaton Validate PR: 133, Atomaton Check: 41, Atomaton Patrol: 210, Atomaton Manual Comment: 112, Atomaton Sub-Issue Closed: 113, Atomaton PR Closed: 14, Atomaton Deploy Entry: 1, Atomaton Deploy: 11, Atomaton PR Entry: 8, Atomaton New Release: 2, Atomaton Runner: 375 |
| 2027-01-01 11:00 | 66 | 2680 | 603 | Atomaton Validate PR: 371, Atomaton Check: 118, Atomaton Runner: 1282, Atomaton Patrol: 309, Atomaton Entry: 216, Atomaton Sub-Issue Closed: 172, Atomaton Manual Comment: 7, Atomaton Merge Queue: 164, Atomaton Deploy: 17, Atomaton New Release: 2, Atomaton PR Closed: 14, Atomaton Deploy Entry: 1, Atomaton PR Entry: 7 |
| 2027-01-01 12:00 | 18 | 807 | 105 | Atomaton Patrol: 144, Atomaton Validate PR: 192, Atomaton Entry: 149, Atomaton Check: 39, Atomaton Update: 22, Atomaton Deploy Entry: 0, Atomaton Runner: 257, Atomaton New Release: 4 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2027-01-01 07:00 | 4704 / 5000 | 4855 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 08:00 | 4993 / 5000 | 4988 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 09:00 | 4865 / 5000 | 4913 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 10:00 | 4726 / 5000 | 4890 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 11:00 | 4470 / 5000 | 4777 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 12:00 | 4636 / 5000 | 4755 / 5000 | 30 / 30 | 10 / 10 | 4975 / 5000 | 4956 / 5000 |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **53134456286#1** |  |  | 5 | 0 |  |  |
| 53134456286 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/344a7f51a602efc4469c7d0b1c89f69cfa6e568b...1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a` | 1 |  |  |  |
| 53134456286 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 53134456286 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53134456286 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 53134456286 | Atomaton Deploy / dispatch-new-tags | `workflow run` | 1 |  |  |  |
| **53134521909#1** |  |  | 3 | 0 |  |  |
| 53134521909 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/main...1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a` | 1 |  |  |  |
| 53134521909 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 53134521909 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **53135905564#1** |  |  | 98 | 5 | 57 | 11 |
| 53135905564 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53135905564 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 8 |  |  |  |
| 53135905564 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 53135905564 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53135905564 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53135905564 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53135905564 | Atomaton Patrol / patrol | `api graphql` | 1 |  |  |  |
| 53135905564 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53135905564 | Atomaton Patrol / patrol | `api repos/:repo/commits/b9f22739e93907c27b42951cd9a298a0dc359643/check-runs` | 1 |  |  |  |
| 53135905564 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 53135905564 | Atomaton Patrol / patrol | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53135905564 | Atomaton Patrol / patrol | `pr view` | 1 |  |  |  |
| 53135905564 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 36 |  |  |  |
| 53135905564 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 3 |  |  |  |
| 53135905564 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53135905564 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53135905564 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 53135905564 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53137069246#1** |  |  | 4 | 0 |  |  |
| 53137069246 | Atomaton New Release / notify | `api rate_limit` | 1 |  |  |  |
| 53137069246 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 53137069246 | Atomaton New Release / notify | `pr list` | 1 |  |  |  |
| 53137069246 | Atomaton New Release / notify | `workflow run` | 1 |  |  |  |
| **53137085960#1** |  |  | 22 | 1 |  |  |
| 53137085960 | Atomaton Update / update | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 53137085960 | Atomaton Update / update | `pr list` | 3 |  |  |  |
| 53137085960 | Atomaton Update / update | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53137085960 | Atomaton Update / update | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 53137085960 | Atomaton Update / update | `release download` | 2 |  |  |  |
| 53137085960 | Atomaton Update / update | `api rate_limit` | 1 |  |  |  |
| 53137085960 | Atomaton Update / update | `api repos/:repo` | 1 |  |  |  |
| 53137085960 | Atomaton Update / update | `api repos/:repo/contents/.github/workflows/atomaton-pr-entry.yml` | 1 |  |  |  |
| 53137085960 | Atomaton Update / update | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 53137085960 | Atomaton Update / update | `issue comment` | 1 |  |  |  |
| 53137085960 | Atomaton Update / update | `issue list` | 1 |  |  |  |
| 53137085960 | Atomaton Update / update | `pr create` | 1 |  |  |  |
| 53137085960 | Atomaton Update / update | `pr view` | 1 |  |  |  |
| 53137085960 | Atomaton Update / update | `run list` | 1 |  |  |  |
| 53137085960 | Atomaton Update / update | `workflow run` | 1 |  |  |  |
| **53137145606#1** |  |  | 0 | 0 |  |  |
| **53137155320#1** |  |  | 19 | 1 |  |  |
| 53137155320 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53137155320 | Atomaton Validate PR / machinery | `api repos/:repo/compare/1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a...fdbfd050a811eaa993133e901e5909a68b8a0618` | 1 |  |  |  |
| 53137155320 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 53137155320 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53137155320 | Atomaton Validate PR / validate | `api repos/:repo/commits/fdbfd050a811eaa993133e901e5909a68b8a0618/check-runs` | 2 |  |  |  |
| 53137155320 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53137155320 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53137155320 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53137155320 | Atomaton Validate PR / validate | `api repos/:repo/compare/1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a...fdbfd050a811eaa993133e901e5909a68b8a0618` | 1 |  |  |  |
| 53137155320 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53137155320 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53137155320 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 53137155320 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53137155320 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53137285743#1** |  |  | 11 | 1 |  |  |
| 53137285743 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53137285743 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53137285743 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53137285743 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 53137285743 | Atomaton Check / signal-validation | `api repos/:repo/commits/fdbfd050a811eaa993133e901e5909a68b8a0618/check-runs` | 1 |  |  |  |
| 53137285743 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53137285743 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53137285743 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53137414107#1** |  |  | 149 | 17 | 86 | 38 |
| 53137414107 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53137414107 | Atomaton Entry / route | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53137414107 | Atomaton Entry / run | `api graphql` | 43 |  |  |  |
| 53137414107 | Atomaton Entry / run | `api repos/:repo/issues/:n/comments` | 42 |  |  |  |
| 53137414107 | Atomaton Entry / run | `api repos/:repo/issues/:n` | 24 |  |  |  |
| 53137414107 | Atomaton Entry / run | `run list` | 9 |  |  |  |
| 53137414107 | Atomaton Entry / run | `label create` | 4 |  |  |  |
| 53137414107 | Atomaton Entry / run | `api repos/:repo/collaborators` | 3 |  |  |  |
| 53137414107 | Atomaton Entry / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 53137414107 | Atomaton Entry / run | `api rate_limit` | 2 |  |  |  |
| 53137414107 | Atomaton Entry / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53137414107 | Atomaton Entry / run | `issue create` | 2 |  |  |  |
| 53137414107 | Atomaton Entry / run | `issue list` | 2 |  |  |  |
| 53137414107 | Atomaton Entry / run | `issue view` | 2 |  |  |  |
| 53137414107 | Atomaton Entry / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` | 1 |  |  |  |
| 53137414107 | Atomaton Entry / run | `api repos/:repo/git/ref/heads/atomaton/issue-595` | 1 |  |  |  |
| 53137414107 | Atomaton Entry / run | `api repos/:repo/issues` | 1 |  |  |  |
| 53137414107 | Atomaton Entry / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 53137414107 | Atomaton Entry / run | `issue comment` | 1 |  |  |  |
| 53137414107 | Atomaton Entry / run | `issue edit` | 1 |  |  |  |
| 53137414107 | Atomaton Entry / run | `pr list` | 1 |  |  |  |
| 53137414107 | Atomaton Entry / run | `workflow run` | 1 |  |  |  |
| **53137576142#1** |  |  | 33 | 8 |  |  |
| 53137576142 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53137576142 | Atomaton Validate PR / machinery | `api repos/:repo/compare/1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a...fdbfd050a811eaa993133e901e5909a68b8a0618` | 1 |  |  |  |
| 53137576142 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 53137576142 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 53137576142 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53137576142 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 53137576142 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53137576142 | Atomaton Validate PR / validate | `api repos/:repo/commits/fdbfd050a811eaa993133e901e5909a68b8a0618/check-runs` | 2 |  |  |  |
| 53137576142 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53137576142 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53137576142 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53137576142 | Atomaton Validate PR / validate | `api repos/:repo/commits/fdbfd050a811eaa993133e901e5909a68b8a0618/statuses` | 1 |  |  |  |
| 53137576142 | Atomaton Validate PR / validate | `api repos/:repo/compare/1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a...fdbfd050a811eaa993133e901e5909a68b8a0618` | 1 |  |  |  |
| 53137576142 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53137576142 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 53137576142 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53138080682#1** |  |  | 19 | 1 |  |  |
| 53138080682 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53138080682 | Atomaton Validate PR / machinery | `api repos/:repo/compare/1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a...1d104842cb064b41ff04c8bee59d5430132913ce` | 1 |  |  |  |
| 53138080682 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 53138080682 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53138080682 | Atomaton Validate PR / validate | `api repos/:repo/commits/1d104842cb064b41ff04c8bee59d5430132913ce/check-runs` | 2 |  |  |  |
| 53138080682 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53138080682 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53138080682 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53138080682 | Atomaton Validate PR / validate | `api repos/:repo/compare/1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a...1d104842cb064b41ff04c8bee59d5430132913ce` | 1 |  |  |  |
| 53138080682 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53138080682 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53138080682 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 53138080682 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53138080682 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53137763021#1** |  |  | 111 | 26 | 59 | 27 |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 27 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 24 |  |  |  |
| 53137763021 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 8 |  |  |  |
| 53137763021 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api graphql` | 5 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 3 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/commits/1d104842cb064b41ff04c8bee59d5430132913ce/check-runs` | 2 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 53137763021 | Atomaton Runner / run | `workflow run` | 2 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/commits/fdbfd050a811eaa993133e901e5909a68b8a0618/check-runs` | 1 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/compare/main...1d104842cb064b41ff04c8bee59d5430132913ce` | 1 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53137763021 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53137763021 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 53137763021 | Atomaton Runner / run | `issue view` | 1 |  |  |  |
| 53137763021 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 53137763021 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **53138200006#1** |  |  | 18 | 1 |  |  |
| 53138200006 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53138200006 | Atomaton Validate PR / machinery | `api repos/:repo/compare/1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a...1d104842cb064b41ff04c8bee59d5430132913ce` | 1 |  |  |  |
| 53138200006 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 53138200006 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53138200006 | Atomaton Validate PR / validate | `api repos/:repo/commits/1d104842cb064b41ff04c8bee59d5430132913ce/check-runs` | 2 |  |  |  |
| 53138200006 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53138200006 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53138200006 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53138200006 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53138200006 | Atomaton Validate PR / validate | `api repos/:repo/compare/1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a...1d104842cb064b41ff04c8bee59d5430132913ce` | 1 |  |  |  |
| 53138200006 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53138200006 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53138200006 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| **53138230206#1** |  |  | 11 | 1 |  |  |
| 53138230206 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53138230206 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53138230206 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53138230206 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 53138230206 | Atomaton Check / signal-validation | `api repos/:repo/commits/1d104842cb064b41ff04c8bee59d5430132913ce/check-runs` | 1 |  |  |  |
| 53138230206 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53138230206 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53138230206 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53138459202#1** |  |  | 48 | 13 |  |  |
| 53138459202 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53138459202 | Atomaton Validate PR / machinery | `api repos/:repo/compare/1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a...1d104842cb064b41ff04c8bee59d5430132913ce` | 1 |  |  |  |
| 53138459202 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `api graphql` | 4 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `api repos/:repo/commits/1d104842cb064b41ff04c8bee59d5430132913ce/check-runs` | 2 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `api repos/:repo/commits/1d104842cb064b41ff04c8bee59d5430132913ce/statuses` | 1 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `api repos/:repo/compare/1098c67d06d3cd4ad86c2ef1c7eb1509e1920b1a...1d104842cb064b41ff04c8bee59d5430132913ce` | 1 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 53138459202 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53138606198#1** |  |  | 9 | 1 |  |  |
| 53138606198 | Atomaton Validate PR / validate | `api repos/:repo/commits/4f7ed5ef12f40b9ac5b9461d9359d06fd9b2218a/check-runs` | 2 |  |  |  |
| 53138606198 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53138606198 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53138606198 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53138606198 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-595` | 1 |  |  |  |
| 53138606198 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 53138606198 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53138606198 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53138692139#1** |  |  | 17 | 0 |  |  |
| 53138692139 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53138692139 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53138692139 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53138692139 | Atomaton Check / signal-validation | `api graphql` | 3 |  |  |  |
| 53138692139 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 53138692139 | Atomaton Check / signal-validation | `api repos/:repo/commits/4f7ed5ef12f40b9ac5b9461d9359d06fd9b2218a/check-runs` | 1 |  |  |  |
| 53138692139 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53138692139 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53138692139 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53138692139 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53138129112#1** |  |  | 146 | 20 | 67 | 28 |
| 53138129112 | Atomaton Runner / run | `api graphql` | 53 |  |  |  |
| 53138129112 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 32 |  |  |  |
| 53138129112 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 24 |  |  |  |
| 53138129112 | Atomaton Runner / run | `run list` | 9 |  |  |  |
| 53138129112 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 4 |  |  |  |
| 53138129112 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` | 3 |  |  |  |
| 53138129112 | Atomaton Runner / run | `api repos/:repo/pulls` | 3 |  |  |  |
| 53138129112 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53138129112 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53138129112 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 53138129112 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-596` | 2 |  |  |  |
| 53138129112 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 53138129112 | Atomaton Runner / run | `api repos/:repo/git/refs` | 1 |  |  |  |
| 53138129112 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 53138129112 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53138129112 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 53138129112 | Atomaton Runner / run | `issue view` | 1 |  |  |  |
| 53138129112 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 53138129112 | Atomaton Runner / run | `pr create` | 1 |  |  |  |
| 53138129112 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **53138909041#1** |  |  | 46 | 9 |  |  |
| 53138909041 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 12 |  |  |  |
| 53138909041 | Atomaton Validate PR / validate | `api graphql` | 10 |  |  |  |
| 53138909041 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 53138909041 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 53138909041 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 53138909041 | Atomaton Validate PR / validate | `api repos/:repo/commits/4f7ed5ef12f40b9ac5b9461d9359d06fd9b2218a/check-runs` | 2 |  |  |  |
| 53138909041 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53138909041 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53138909041 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53138909041 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-595` | 1 |  |  |  |
| 53138909041 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 53138909041 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53139226451#1** |  |  | 46 | 0 | 42 | 7 |
| 53139226451 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53139226451 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 37 |  |  |  |
| 53139226451 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 3 |  |  |  |
| 53139226451 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53139226451 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53139226451 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |

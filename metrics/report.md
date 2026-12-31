# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-31.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 362 | 1.1% | 118 | 3,705 | 11 | 10.3 |
| Last 30 days | 1,767 | 1.3% | 72 | 6,191 | 8 | 8.3 |
| Last year | 1,774 | 1.3% | 72 | 6,191 | 8 | 8.3 |
| All time | 1,774 | 1.3% | 72 | 6,191 | 8 | 8.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,751 |
| `failed` | 18 |
| `stopped` | 4 |
| `context_limit` | 1 |

## Last 7 days

136 sessions.

**Ran to an end without a report:** 26 of 134 sessions whose last run the core recorded as `completed` — 19.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**172,517,583 tokens** over 149 runs that reported them, **98.8% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**87.6% of that prompt was served from cache**, over the 147 of 149 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 692,332 | 1,908,178 | 14,918,258 | 20,816,851 | 172,517,583 |
| messages per session | 73 | 135 | 217 | 361 | 11,101 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 58 | 42.6% |
| `engineer` | 49 | 36% |
| `atomaton` | 18 | 13.2% |
| `designer` | 7 | 5.1% |
| `architect` | 4 | 2.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,202 | 37 | 1 | 3.1% |
| `bash` | 906 | 48 | 12 | 5.3% |
| `grep` | 465 | 15 | 0 | 3.2% |
| `load_skill` | 225 | 3 | 0 | 1.3% |
| `get_job_log` | 223 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 152 | 0 | 0 | 0% |
| `get_issue_comments` | 142 | 0 | 0 | 0% |
| `commit_and_push` | 100 | 0 | 0 | 0% |
| `get_pr` | 98 | 0 | 0 | 0% |
| `write` | 98 | 0 | 0 | 0% |
| `fetch` | 94 | 10 | 0 | 10.6% |
| `edit` | 80 | 0 | 1 | 0% |
| `get_pr_diff` | 70 | 1 | 0 | 1.4% |
| `get_workflow_run` | 69 | 11 | 0 | 15.9% |
| `list_workflow_runs` | 50 | 0 | 0 | 0% |
| `read_public_thread` | 47 | 0 | 0 | 0% |
| `update_pr` | 46 | 2 | 0 | 4.3% |
| `create_pr` | 45 | 1 | 0 | 2.2% |
| `get_branch` | 41 | 0 | 0 | 0% |
| `get_issue` | 41 | 0 | 0 | 0% |
| `get_check_runs` | 34 | 0 | 0 | 0% |
| `glob` | 33 | 1 | 0 | 3% |
| `get_pr_reviews` | 31 | 1 | 0 | 3.2% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `merge_pr` | 23 | 5 | 0 | 21.7% |
| `search_issues` | 23 | 0 | 0 | 0% |
| `list` | 19 | 1 | 0 | 5.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `merge_base_into_branch` | 18 | 0 | 2 | 0% |
| `request_close_issue` | 17 | 0 | 0 | 0% |
| `list_prs` | 16 | 0 | 0 | 0% |
| `publish_draft` | 16 | 0 | 0 | 0% |
| `delegate_readonly` | 15 | 2 | 0 | 13.3% |
| `delegate_large` | 9 | 0 | 0 | 0% |
| `get_issue_family` | 9 | 0 | 0 | 0% |
| `search_code` | 9 | 0 | 0 | 0% |
| `create_sub_issue` | 8 | 0 | 0 | 0% |
| `delegate` | 8 | 0 | 0 | 0% |
| `launch_sub_agent` | 7 | 0 | 0 | 0% |
| `sync_branch` | 5 | 0 | 0 | 0% |
| `create_root_issue` | 3 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 564 | 62.3% |
| `edit` | 243 | 26.8% |
| `open` | 51 | 5.6% |
| `search` | 33 | 3.6% |
| `verify` | 15 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 100 | 44.4% |
| `testing` | 67 | 29.8% |
| `object-design` | 42 | 18.7% |
| `invariant-shape` | 7 | 3.1% |
| `screenshot` | 5 | 2.2% |
| `visual-design` | 2 | 0.9% |
| `environment` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |

## Last 30 days

658 sessions.

**Ran to an end without a report:** 163 of 650 sessions whose last run the core recorded as `completed` — 25.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**980,451,862 tokens** over 897 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.8% of that prompt was served from cache**, over the 892 of 897 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 478,771 | 2,557,124 | 12,102,898 | 27,016,300 | 980,451,862 |
| messages per session | 75 | 202 | 350 | 1,458 | 64,135 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 247 | 37.5% |
| `engineer` | 209 | 31.8% |
| `atomaton` | 172 | 26.1% |
| `architect` | 18 | 2.7% |
| `designer` | 12 | 1.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,617 | 378 | 216 | 3.3% |
| `read` | 5,880 | 83 | 6 | 1.4% |
| `grep` | 3,262 | 51 | 1 | 1.6% |
| `edit` | 1,996 | 47 | 1 | 2.4% |
| `get_issue_comments` | 538 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 524 | 1 | 1 | 0.2% |
| `fetch` | 522 | 41 | 0 | 7.9% |
| `load_skill` | 490 | 3 | 0 | 0.6% |
| `commit_and_push` | 465 | 27 | 0 | 5.8% |
| `get_pr` | 457 | 2 | 0 | 0.4% |
| `get_check_runs` | 380 | 6 | 0 | 1.6% |
| `get_issue` | 372 | 1 | 0 | 0.3% |
| `write` | 370 | 10 | 0 | 2.7% |
| `create_pr` | 321 | 38 | 0 | 11.8% |
| `list` | 292 | 2 | 0 | 0.7% |
| `get_pr_diff` | 262 | 2 | 0 | 0.8% |
| `get_job_log` | 240 | 1 | 0 | 0.4% |
| `get_branch` | 236 | 1 | 0 | 0.4% |
| `merge_pr` | 215 | 6 | 0 | 2.8% |
| `glob` | 211 | 1 | 0 | 0.5% |
| `request_close_issue` | 204 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 180 | 1 | 0 | 0.6% |
| `update_pr` | 142 | 7 | 0 | 4.9% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 109 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `search_issues` | 80 | 0 | 0 | 0% |
| `get_workflow_run` | 79 | 11 | 0 | 13.9% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 67 | 3 | 0 | 4.5% |
| `list_prs` | 64 | 0 | 0 | 0% |
| `list_workflow_runs` | 57 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `delegate` | 30 | 1 | 0 | 3.3% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 26 | 2 | 0 | 7.7% |
| `sync_branch` | 26 | 8 | 0 | 30.8% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,757 | 66.8% |
| `edit` | 1,516 | 13% |
| `verify` | 977 | 8.4% |
| `search` | 890 | 7.7% |
| `open` | 477 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 321 | 65.5% |
| `testing` | 72 | 14.7% |
| `object-design` | 45 | 9.2% |
| `web-search` | 18 | 3.7% |
| `invariant-shape` | 11 | 2.2% |
| `screenshot` | 6 | 1.2% |
| `environment` | 5 | 1% |
| `visual-design` | 5 | 1% |
| `reference-repos` | 2 | 0.4% |
| `vector-design` | 2 | 0.4% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

663 sessions.

**Ran to an end without a report:** 163 of 655 sessions whose last run the core recorded as `completed` — 24.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**987,500,841 tokens** over 902 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.7% of that prompt was served from cache**, over the 897 of 902 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 484,782 | 2,548,673 | 10,830,366 | 27,016,300 | 987,500,841 |
| messages per session | 75 | 202 | 350 | 1,458 | 64,540 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 249 | 37.6% |
| `engineer` | 210 | 31.7% |
| `atomaton` | 174 | 26.2% |
| `architect` | 18 | 2.7% |
| `designer` | 12 | 1.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,694 | 383 | 219 | 3.3% |
| `read` | 5,925 | 83 | 6 | 1.4% |
| `grep` | 3,278 | 51 | 1 | 1.6% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 550 | 45 | 0 | 8.2% |
| `get_issue_comments` | 540 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 526 | 1 | 1 | 0.2% |
| `load_skill` | 494 | 3 | 0 | 0.6% |
| `commit_and_push` | 466 | 27 | 0 | 5.8% |
| `get_pr` | 461 | 2 | 0 | 0.4% |
| `get_check_runs` | 390 | 7 | 0 | 1.8% |
| `write` | 379 | 14 | 0 | 3.7% |
| `get_issue` | 372 | 1 | 0 | 0.3% |
| `create_pr` | 322 | 38 | 0 | 11.8% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 263 | 2 | 0 | 0.8% |
| `get_job_log` | 240 | 1 | 0 | 0.4% |
| `get_branch` | 237 | 1 | 0 | 0.4% |
| `merge_pr` | 215 | 6 | 0 | 2.8% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `request_close_issue` | 204 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 182 | 1 | 0 | 0.5% |
| `update_pr` | 142 | 7 | 0 | 4.9% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `search_issues` | 80 | 0 | 0 | 0% |
| `get_workflow_run` | 79 | 11 | 0 | 13.9% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 67 | 3 | 0 | 4.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 57 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `delegate` | 30 | 1 | 0 | 3.3% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 27 | 2 | 0 | 7.4% |
| `sync_branch` | 26 | 8 | 0 | 30.8% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,822 | 66.9% |
| `edit` | 1,520 | 13% |
| `verify` | 977 | 8.4% |
| `search` | 894 | 7.6% |
| `open` | 481 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 325 | 65.8% |
| `testing` | 72 | 14.6% |
| `object-design` | 45 | 9.1% |
| `web-search` | 18 | 3.6% |
| `invariant-shape` | 11 | 2.2% |
| `screenshot` | 6 | 1.2% |
| `environment` | 5 | 1% |
| `visual-design` | 5 | 1% |
| `reference-repos` | 2 | 0.4% |
| `vector-design` | 2 | 0.4% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## All time

706 sessions.

**Ran to an end without a report:** 163 of 655 sessions whose last run the core recorded as `completed` — 24.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 43 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**987,500,841 tokens** over 902 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.7% of that prompt was served from cache**, over the 897 of 902 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 484,782 | 2,548,673 | 10,830,366 | 27,016,300 | 987,500,841 |
| messages per session | 72 | 197 | 326 | 1,458 | 64,775 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 266 | 37.7% |
| `engineer` | 232 | 32.9% |
| `atomaton` | 175 | 24.8% |
| `architect` | 18 | 2.5% |
| `designer` | 13 | 1.8% |
| `automaton` | 1 | 0.1% |
| `engineerr` | 1 | 0.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,694 | 383 | 219 | 3.3% |
| `read` | 5,925 | 83 | 6 | 1.4% |
| `grep` | 3,278 | 51 | 1 | 1.6% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 550 | 45 | 0 | 8.2% |
| `get_issue_comments` | 540 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 526 | 1 | 1 | 0.2% |
| `load_skill` | 494 | 3 | 0 | 0.6% |
| `commit_and_push` | 466 | 27 | 0 | 5.8% |
| `get_pr` | 461 | 2 | 0 | 0.4% |
| `get_check_runs` | 390 | 7 | 0 | 1.8% |
| `write` | 379 | 14 | 0 | 3.7% |
| `get_issue` | 372 | 1 | 0 | 0.3% |
| `create_pr` | 322 | 38 | 0 | 11.8% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 263 | 2 | 0 | 0.8% |
| `get_job_log` | 240 | 1 | 0 | 0.4% |
| `get_branch` | 237 | 1 | 0 | 0.4% |
| `merge_pr` | 215 | 6 | 0 | 2.8% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `request_close_issue` | 204 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 182 | 1 | 0 | 0.5% |
| `update_pr` | 142 | 7 | 0 | 4.9% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `search_issues` | 80 | 0 | 0 | 0% |
| `get_workflow_run` | 79 | 11 | 0 | 13.9% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 67 | 3 | 0 | 4.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 57 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `delegate` | 30 | 1 | 0 | 3.3% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 27 | 2 | 0 | 7.4% |
| `sync_branch` | 26 | 8 | 0 | 30.8% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,822 | 66.9% |
| `edit` | 1,520 | 13% |
| `verify` | 977 | 8.4% |
| `search` | 894 | 7.6% |
| `open` | 481 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 325 | 65.8% |
| `testing` | 72 | 14.6% |
| `object-design` | 45 | 9.1% |
| `web-search` | 18 | 3.6% |
| `invariant-shape` | 11 | 2.2% |
| `screenshot` | 6 | 1.2% |
| `environment` | 5 | 1% |
| `visual-design` | 5 | 1% |
| `reference-repos` | 2 | 0.4% |
| `vector-design` | 2 | 0.4% |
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
| `atomaton-github-mcp/check_merge_readiness` | 103 | 972 | 9.4 | `api graphql` 132, `pr view` 111, `api repos/:repo/actions/runs` 103, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 103, `api repos/:repo/issues/:n/comments` 103, `api repos/:repo/pulls/:n/files` 103, `api repos/:repo/rules/branches/main` 68, `api repos/:repo/rules/branches/atomaton/issue-543` 32, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` 4, `api repos/:repo/compare/atomaton/issue-543...980542d20a3395ee4f1de93c93f8693ace63489a` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/atomaton/issue-543...6447ce738f95345af1ce40fd556599ce34dd3f62` 3, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` 2, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 2, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/80eb2749de54cf4b0776614e4ef3e69dae014045/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` 2, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/commits/d96ff166c1b76c76b1eba515f7287374fda1e0d8/check-runs` 2, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` 2, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 2, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 2, `api repos/:repo/compare/atomaton/issue-543...80eb2749de54cf4b0776614e4ef3e69dae014045` 2, `api repos/:repo/compare/atomaton/issue-543...9e9d97adf5567f3d19fc8902b4849759011b1d2f` 2, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 2, `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` 2, `api repos/:repo/compare/atomaton/issue-543...d96ff166c1b76c76b1eba515f7287374fda1e0d8` 2, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/2b2b343c0e51b4d4f469184217e36a4a6d42c7c2/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/decbde6a4d587e92e8e60f570f200fedc2934669/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/atomaton/issue-543...2b2b343c0e51b4d4f469184217e36a4a6d42c7c2` 1, `api repos/:repo/compare/atomaton/issue-543...494e0b0d8941f4d33f38380587ae98dd79b61f34` 1, `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` 1, `api repos/:repo/compare/atomaton/issue-543...decbde6a4d587e92e8e60f570f200fedc2934669` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `run list` 1 |
| `atomaton-github-mcp/merge_pr` | 23 | 581 | 25.3 | `api repos/:repo/issues/:n/comments` 151, `api graphql` 123, `api repos/:repo/issues/:n` 91, `workflow run` 26, `pr view` 20, `api repos/:repo/actions/runs` 18, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 18, `api repos/:repo/pulls/:n/files` 18, `api repos/:repo/pulls` 13, `pr merge` 13, `api repos/:repo/rules/branches/main` 12, `api repos/:repo/collaborators/yuma-seno/permission` 10, `workflow view` 8, `api repos/:repo/rules/branches/atomaton/issue-543` 5, `issue comment` 5, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 1, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 1, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 1, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 1, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 1, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/refs/heads/atomaton/issue-569` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/get_issue_comments` | 151 | 579 | 3.8 | `api graphql` 428, `issue view` 151 |
| `atomaton-github-mcp/commit_and_push` | 60 | 558 | 9.3 | `api graphql` 116, `api repos/:repo/issues/:n/comments` 116, `api repos/:repo/issues/:n` 106, `pr list` 60, `api repos/:repo/pulls/:n/files` 34, `run list` 34, `workflow run` 34, `api repos/:repo/collaborators/yuma-seno/permission` 16, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 6, `api repos/:repo/pulls` 6, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/refs` 1 |
| `atomaton-github-mcp/request_close_issue` | 17 | 485 | 28.5 | `api graphql` 193, `api repos/:repo/issues/:n/comments` 149, `api repos/:repo/issues/:n` 50, `issue comment` 23, `issue view` 17, `run list` 16, `issue close` 9, `api repos/:repo/collaborators/yuma-seno/permission` 6, `workflow run` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1 |
| `atomaton-github-mcp/create_pr` | 25 | 406 | 16.2 | `api repos/:repo/issues/:n/comments` 95, `api graphql` 74, `api repos/:repo/issues/:n` 54, `api repos/:repo/issues/comments/:n` 24, `api repos/:repo/collaborators` 23, `api repos/:repo/pulls/:n/files` 23, `issue comment` 23, `pr create` 23, `run list` 23, `workflow run` 23, `api repos/:repo/actions/runs/:n/jobs` 9, `api repos/:repo/pulls` 6, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1 |
| `atomaton-search-mcp/search_issues` | 22 | 252 | 11.5 | `api repos/:repo/issues/:n/comments` 129, `api repos/:repo/issues` 51, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues/:n` 15, `api graphql` 12, `api rate_limit` 5, `api repos/:repo/collaborators/yuma-seno/permission` 5 |
| `atomaton-github-mcp/get_job_log` | 247 | 247 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 247 |
| `atomaton-github-mcp/get_issue` | 58 | 234 | 4.0 | `api graphql` 176, `issue view` 58 |
| `atomaton-github-mcp/update_pr` | 28 | 225 | 8.0 | `api repos/:repo/issues/:n` 63, `api repos/:repo/issues/:n/comments` 54, `api graphql` 27, `api repos/:repo/collaborators` 27, `pr edit` 27, `pr view` 27 |
| `atomaton-github-mcp/get_workflow_run` | 65 | 130 | 2.0 | `api repos/:repo/actions/runs/:n` 65, `api repos/:repo/actions/runs/:n/jobs` 65 |
| `atomaton-mcp-server/launch_sub_agent` | 7 | 115 | 16.4 | `api graphql` 26, `api repos/:repo/issues/:n/comments` 22, `api repos/:repo/issues/:n` 20, `issue comment` 11, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10, `api repos/:repo/collaborators/yuma-seno/permission` 6, `workflow run` 6, `api repos/:repo/git/ref/heads/atomaton/issue-543` 5, `workflow view` 5, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `issue edit` 1, `label create` 1 |
| `atomaton-github-mcp/create_sub_issue` | 8 | 94 | 11.8 | `api graphql` 31, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 8, `issue create` 8, `issue list` 8, `label create` 8, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-public-mcp/read_public_thread` | 43 | 91 | 2.1 | `api repos/:repo/issues/:n` 43, `api repos/:repo/issues/:n/comments` 43, `api repos/:repo/pulls/:n/reviews` 5 |
| `atomaton-github-mcp/get_pr` | 90 | 90 | 1.0 | `pr view` 90 |
| `atomaton-github-mcp/merge_base_into_branch` | 17 | 83 | 4.9 | `pr view` 14, `pr list` 12, `api repos/:repo/issues/:n/comments` 11, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api graphql` 7, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/issues/:n` 1 |
| `atomaton-github-mcp/get_pr_diff` | 63 | 63 | 1.0 | `api repos/:repo/pulls/:n` 63 |
| `atomaton-github-mcp/edit_sub_issue_body` | 3 | 56 | 18.7 | `api graphql` 18, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 3, `issue edit` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-public-mcp/search_public_issues` | 26 | 52 | 2.0 | `api rate_limit` 26, `api search/issues` 26 |
| `atomaton-github-mcp/create_root_issue` | 3 | 45 | 15.0 | `api repos/:repo/issues/:n/comments` 15, `api graphql` 9, `api repos/:repo/issues/:n` 6, `issue list` 6, `api repos/:repo/collaborators` 3, `issue create` 3, `workflow run` 3 |
| `atomaton-github-mcp/get_pr_reviews` | 38 | 38 | 1.0 | `pr view` 38 |
| `atomaton-github-mcp/list_workflow_runs` | 32 | 32 | 1.0 | `api repos/:repo/actions/runs` 22, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10 |
| `atomaton-github-mcp/get_branch` | 29 | 29 | 1.0 | `api repos/:repo/branches/atomaton/issue-565` 7, `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/atomaton/issue-543` 4, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/atomaton/issue-566` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/list_prs` | 12 | 17 | 1.4 | `pr list` 12, `api graphql` 5 |
| `atomaton-github-mcp/get_check_runs` | 15 | 15 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/atomaton/issue-566/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/issue-543/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/b1fd1ff43f2373e064463039c677963b4e95f84c/check-runs` 1, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 1519 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 975 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 457 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 341 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 216 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 84 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 79 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 40 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 29 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 20 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 18 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit@untrusted` | 15 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 14 | 0 | 0.0 |  |
| `atomaton-attachments-mcp/publish_draft` | 12 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 10 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 9 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 8 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 6 | 0 | 0.0 |  |
| `atomaton-files-mcp/write@untrusted` | 5 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 5 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Manual Comment** | (all) | 244 |
| Atomaton Manual Comment | `api graphql` | 81 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 57 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 30 |
| Atomaton Manual Comment | `run list` | 28 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 16 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 7 |
| Atomaton Manual Comment | `issue comment` | 3 |
| Atomaton Manual Comment | `api rate_limit` | 2 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 2 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` | 2 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n` | 2 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 1 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Manual Comment | `api repos/:repo/pulls` | 1 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/comments` | 1 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/reviews` | 1 |
| Atomaton Manual Comment | `issue close` | 1 |
| Atomaton Manual Comment | `issue view` | 1 |
| Atomaton Manual Comment | `label create` | 1 |
| Atomaton Manual Comment | `pr list` | 1 |
| Atomaton Manual Comment | `pr view` | 1 |
| Atomaton Manual Comment | `workflow run` | 1 |
| **Atomaton Runner** | (all) | 172 |
| Atomaton Runner | `api graphql` | 48 |
| Atomaton Runner | `run list` | 36 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 30 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 14 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 8 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 7 |
| Atomaton Runner | `api rate_limit` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |
| Atomaton Runner | `api repos/:repo/collaborators` | 1 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |
| Atomaton Runner | `api repos/:repo/pulls` | 1 |
| Atomaton Runner | `issue view` | 1 |
| Atomaton Runner | `pr list` | 1 |
| **Atomaton Patrol** | (all) | 108 |
| Atomaton Patrol | `api graphql` | 37 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 29 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 5 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 5 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 1 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |

Total: 526 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-31 10:00 | 22 | 2287 | 517 | Atomaton Patrol: 387, Atomaton Validate PR: 85, Atomaton Check: 118, Atomaton Runner: 1695, Atomaton New Release: 2 |
| 2026-12-31 11:00 | 45 | 3719 | 788 | Atomaton Validate PR: 256, Atomaton Check: 129, Atomaton Runner: 2711, Atomaton Patrol: 479, Atomaton New Release: 2, Atomaton Merge Queue: 105, Atomaton Manual Comment: 3, Atomaton Sub-Issue Closed: 34 |
| 2026-12-31 12:00 | 23 | 1922 | 433 | Atomaton Check: 91, Atomaton Patrol: 310, Atomaton Validate PR: 174, Atomaton New Release: 2, Atomaton Runner: 1345 |
| 2026-12-31 13:00 | 3 | 220 | 68 | Atomaton Patrol: 218, Atomaton New Release: 2 |
| 2026-12-31 14:00 | 6 | 587 | 145 | Atomaton Patrol: 187, Atomaton Manual Comment: 226, Atomaton Runner: 172, Atomaton New Release: 2 |
| 2026-12-31 15:00 | 2 | 27 | 5 | Atomaton Manual Comment: 18, Atomaton Patrol: 9 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-31 10:00 | 4723 / 5000 | 4823 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 11:00 | 4468 / 5000 | 4723 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 12:00 | 4651 / 5000 | 4690 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 13:00 | 4974 / 5000 | 4851 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 14:00 | 4930 / 5000 | 4930 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 15:00 | 4899 / 5000 | 4969 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **52966111391#1** |  |  | 8 | 1 |  |  |
| 52966111391 | Atomaton Validate PR / validate | `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` | 2 |  |  |  |
| 52966111391 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52966111391 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 52966111391 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52966111391 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 52966111391 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 52966111391 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **52966214091#1** |  |  | 18 | 0 |  |  |
| 52966214091 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 52966214091 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52966214091 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 52966214091 | Atomaton Check / signal-validation | `api graphql` | 3 |  |  |  |
| 52966214091 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 52966214091 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52966214091 | Atomaton Check / signal-validation | `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` | 1 |  |  |  |
| 52966214091 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 52966214091 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 52966214091 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 52966214091 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **52965649223#1** |  |  | 169 | 37 | 24 | 16 |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 40 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api graphql` | 36 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 35 |  |  |  |
| 52965649223 | Atomaton Runner / run | `run list` | 14 |  |  |  |
| 52965649223 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 4 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` | 3 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 3 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` | 2 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52965649223 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 52965649223 | Atomaton Runner / run | `workflow run` | 2 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/commits/decbde6a4d587e92e8e60f570f200fedc2934669/check-runs` | 1 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52965649223 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52965649223 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| **52966628036#1** |  |  | 45 | 9 |  |  |
| 52966628036 | Atomaton Validate PR / validate | `api graphql` | 10 |  |  |  |
| 52966628036 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 52966628036 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 52966628036 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 52966628036 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 52966628036 | Atomaton Validate PR / validate | `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` | 2 |  |  |  |
| 52966628036 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52966628036 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52966628036 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 52966628036 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52966628036 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52966628036 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **52966266400#1** |  |  | 133 | 41 | 22 | 15 |
| 52966266400 | Atomaton Runner / run | `api graphql` | 26 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 24 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 22 |  |  |  |
| 52966266400 | Atomaton Runner / run | `run list` | 13 |  |  |  |
| 52966266400 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` | 5 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 5 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 3 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` | 3 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52966266400 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52966266400 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52966266400 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52966725597#1** |  |  | 43 | 10 |  |  |
| 52966725597 | Atomaton Validate PR / validate | `api graphql` | 10 |  |  |  |
| 52966725597 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 52966725597 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 52966725597 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 52966725597 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52966725597 | Atomaton Validate PR / validate | `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` | 2 |  |  |  |
| 52966725597 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52966725597 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52966725597 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52966725597 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52966725597 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **52966812171#1** |  |  | 182 | 31 | 33 | 28 |
| 52966812171 | Atomaton Runner / run | `api graphql` | 40 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 38 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 35 |  |  |  |
| 52966812171 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 52966812171 | Atomaton Runner / run | `pr view` | 10 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` | 7 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 7 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 4 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` | 4 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/git/refs/heads/atomaton/issue-569` | 1 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52966812171 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52966812171 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52966812171 | Atomaton Runner / run | `pr merge` | 1 |  |  |  |
| 52966812171 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52967219876#1** |  |  | 108 | 27 | 35 | 20 |
| 52967219876 | Atomaton Runner / run | `api graphql` | 38 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 21 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 18 |  |  |  |
| 52967219876 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` | 1 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52967219876 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52967219876 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 52967219876 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **52966939510#1** |  |  | 79 | 14 | 31 | 17 |
| 52966939510 | Atomaton Runner / run | `api graphql` | 15 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 14 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 12 |  |  |  |
| 52966939510 | Atomaton Runner / run | `run list` | 8 |  |  |  |
| 52966939510 | Atomaton Runner / run | `pr view` | 7 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` | 4 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 4 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` | 1 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 52966939510 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52966939510 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **52969542017#1** |  |  | 104 | 34 | 40 | 3 |
| 52969542017 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52969542017 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 16 |  |  |  |
| 52969542017 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 3 |  |  |  |
| 52969542017 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52969542017 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52969542017 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 36 |  |  |  |
| 52969542017 | Atomaton Patrol / patrol | `api graphql` | 21 |  |  |  |
| 52969542017 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 52969542017 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52969542017 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52969542017 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52969542017 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52969542017 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52969542017 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52969542017 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52969542017 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52970546773#1** |  |  | 2 | 0 |  |  |
| 52970546773 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 52970546773 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **52973765420#1** |  |  | 114 | 34 | 10 | 12 |
| 52973765420 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52973765420 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52973765420 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52973765420 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 52973765420 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52973765420 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 36 |  |  |  |
| 52973765420 | Atomaton Patrol / patrol | `api graphql` | 21 |  |  |  |
| 52973765420 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 52973765420 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52973765420 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52973765420 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52973765420 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52973765420 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52973765420 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52973765420 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52973765420 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 52973765420 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52978151006#1** |  |  | 88 | 34 | 7 | 7 |
| 52978151006 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52978151006 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52978151006 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52978151006 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 52978151006 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52978151006 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 36 |  |  |  |
| 52978151006 | Atomaton Patrol / patrol | `api graphql` | 21 |  |  |  |
| 52978151006 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 52978151006 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52978151006 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52978151006 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52978151006 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52978151006 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52978151006 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52978151006 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52978151006 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52978747733#1** |  |  | 193 | 29 | 33 | 37 |
| 52978747733 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 52978747733 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 52978747733 | Atomaton Manual Comment / parse | `api graphql` | 3 |  |  |  |
| 52978747733 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 52978747733 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52978747733 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api graphql` | 67 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/comments` | 43 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n` | 22 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `run list` | 12 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api rate_limit` | 2 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` | 2 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `issue comment` | 2 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `issue close` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `issue view` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `label create` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `pr list` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `pr view` | 1 |  |  |  |
| 52978747733 | Atomaton Manual Comment / run | `workflow run` | 1 |  |  |  |
| **52979254923#1** |  |  | 2 | 0 |  |  |
| 52979254923 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 52979254923 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **52979334499#1** |  |  | 172 | 46 | 23 | 19 |
| 52979334499 | Atomaton Runner / run | `api graphql` | 48 |  |  |  |
| 52979334499 | Atomaton Runner / run | `run list` | 36 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 30 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 14 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 8 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 7 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `issue view` | 1 |  |  |  |
| 52979334499 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **52982427134#1** |  |  | 99 | 28 | 11 | -58 |
| 52982427134 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52982427134 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 4 |  |  |  |
| 52982427134 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52982427134 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52982427134 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52982427134 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 29 |  |  |  |
| 52982427134 | Atomaton Patrol / patrol | `api graphql` | 12 |  |  |  |
| 52982427134 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 52982427134 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52982427134 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52982427134 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52982427134 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52982427134 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52982427134 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52982427134 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 52982427134 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 52982427134 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52986226189#1** |  |  | 33 | 8 |  |  |
| 52986226189 | Atomaton Manual Comment / parse | `api graphql` | 8 |  |  |  |
| 52986226189 | Atomaton Manual Comment / parse | `run list` | 8 |  |  |  |
| 52986226189 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 52986226189 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 52986226189 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 52986226189 | Atomaton Manual Comment / parse | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52986226189 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52986226189 | Atomaton Manual Comment / parse | `issue comment` | 1 |  |  |  |
| **52986478473#1** |  |  | 18 | 5 |  |  |
| 52986478473 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 52986478473 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 52986478473 | Atomaton Manual Comment / parse | `api graphql` | 3 |  |  |  |
| 52986478473 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 52986478473 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52986478473 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **52986933255#1** |  |  | 9 | 0 | 3 | 0 |
| 52986933255 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52986933255 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52986933255 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52986933255 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 52986933255 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52986933255 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |

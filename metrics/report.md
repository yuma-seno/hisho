# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2027-01-01.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 447 | 0.9% | 124 | 4,116 | 12 | 10.6 |
| Last 30 days | 1,823 | 1.3% | 74 | 6,191 | 8 | 8.4 |
| Last year | 1,859 | 1.2% | 77 | 6,191 | 8 | 8.5 |
| All time | 1,859 | 1.2% | 77 | 6,191 | 8 | 8.5 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,836 |
| `failed` | 18 |
| `stopped` | 4 |
| `context_limit` | 1 |

## Last 7 days

177 sessions.

**Ran to an end without a report:** 43 of 175 sessions whose last run the core recorded as `completed` — 24.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**225,666,152 tokens** over 172 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**86.6% of that prompt was served from cache**, over the 170 of 172 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 763,925 | 2,201,180 | 20,816,851 | 24,311,443 | 225,666,152 |
| messages per session | 73 | 135 | 217 | 361 | 14,453 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 73 | 41.2% |
| `engineer` | 72 | 40.7% |
| `atomaton` | 21 | 11.9% |
| `designer` | 7 | 4% |
| `architect` | 4 | 2.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,628 | 46 | 1 | 2.8% |
| `bash` | 1,368 | 98 | 14 | 7.2% |
| `grep` | 571 | 16 | 0 | 2.8% |
| `load_skill` | 307 | 3 | 0 | 1% |
| `get_job_log` | 259 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 173 | 0 | 0 | 0% |
| `get_issue_comments` | 169 | 0 | 0 | 0% |
| `commit_and_push` | 125 | 0 | 0 | 0% |
| `get_pr` | 117 | 0 | 0 | 0% |
| `write` | 112 | 0 | 0 | 0% |
| `fetch` | 99 | 10 | 0 | 10.1% |
| `edit` | 84 | 0 | 1 | 0% |
| `get_pr_diff` | 80 | 1 | 0 | 1.3% |
| `get_workflow_run` | 73 | 11 | 0 | 15.1% |
| `create_pr` | 62 | 1 | 0 | 1.6% |
| `list_workflow_runs` | 54 | 0 | 0 | 0% |
| `get_issue` | 53 | 0 | 0 | 0% |
| `update_pr` | 53 | 2 | 0 | 3.8% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `get_branch` | 46 | 0 | 0 | 0% |
| `get_check_runs` | 42 | 0 | 0 | 0% |
| `glob` | 37 | 1 | 0 | 2.7% |
| `search_public_issues` | 33 | 0 | 0 | 0% |
| `get_pr_reviews` | 31 | 1 | 0 | 3.2% |
| `search_issues` | 26 | 0 | 0 | 0% |
| `merge_pr` | 25 | 5 | 0 | 20% |
| `delegate` | 23 | 0 | 0 | 0% |
| `merge_base_into_branch` | 20 | 0 | 2 | 0% |
| `publish_draft` | 20 | 0 | 0 | 0% |
| `request_close_issue` | 20 | 0 | 0 | 0% |
| `list` | 19 | 1 | 0 | 5.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `delegate_readonly` | 17 | 2 | 0 | 11.8% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 10 | 0 | 0 | 0% |
| `launch_sub_agent` | 9 | 0 | 0 | 0% |
| `search_code` | 9 | 0 | 0 | 0% |
| `create_sub_issue` | 8 | 0 | 0 | 0% |
| `sync_branch` | 8 | 0 | 0 | 0% |
| `create_root_issue` | 6 | 1 | 0 | 16.7% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `search_remote_code` | 3 | 1 | 0 | 33.3% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 916 | 67% |
| `edit` | 336 | 24.6% |
| `open` | 63 | 4.6% |
| `search` | 38 | 2.8% |
| `verify` | 15 | 1.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 122 | 39.7% |
| `testing` | 100 | 32.6% |
| `object-design` | 65 | 21.2% |
| `invariant-shape` | 10 | 3.3% |
| `screenshot` | 6 | 2% |
| `visual-design` | 2 | 0.7% |
| `environment` | 1 | 0.3% |
| `reference-repos` | 1 | 0.3% |

## Last 30 days

687 sessions.

**Ran to an end without a report:** 178 of 679 sessions whose last run the core recorded as `completed` — 26.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,014,140,500 tokens** over 906 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.3% of that prompt was served from cache**, over the 901 of 906 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 486,266 | 2,557,124 | 12,102,898 | 27,016,300 | 1,014,140,500 |
| messages per session | 75 | 199 | 350 | 1,458 | 66,455 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 256 | 37.3% |
| `engineer` | 229 | 33.3% |
| `atomaton` | 172 | 25% |
| `architect` | 18 | 2.6% |
| `designer` | 12 | 1.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,881 | 417 | 214 | 3.5% |
| `read` | 6,199 | 91 | 6 | 1.5% |
| `grep` | 3,306 | 52 | 1 | 1.6% |
| `edit` | 1,942 | 46 | 1 | 2.4% |
| `load_skill` | 561 | 3 | 0 | 0.5% |
| `get_issue_comments` | 554 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 538 | 1 | 1 | 0.2% |
| `fetch` | 511 | 41 | 0 | 8% |
| `commit_and_push` | 482 | 26 | 0 | 5.4% |
| `get_pr` | 464 | 1 | 0 | 0.2% |
| `get_check_runs` | 378 | 5 | 0 | 1.3% |
| `get_issue` | 376 | 1 | 0 | 0.3% |
| `write` | 376 | 10 | 0 | 2.7% |
| `create_pr` | 334 | 38 | 0 | 11.4% |
| `list` | 283 | 2 | 0 | 0.7% |
| `get_job_log` | 276 | 1 | 0 | 0.4% |
| `get_pr_diff` | 271 | 2 | 0 | 0.7% |
| `get_branch` | 237 | 1 | 0 | 0.4% |
| `merge_pr` | 215 | 6 | 0 | 2.8% |
| `glob` | 204 | 1 | 0 | 0.5% |
| `request_close_issue` | 204 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 175 | 1 | 0 | 0.6% |
| `update_pr` | 145 | 6 | 0 | 4.1% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `search_code` | 109 | 0 | 0 | 0% |
| `list_pr_review_comments` | 104 | 0 | 0 | 0% |
| `get_workflow_run` | 83 | 11 | 0 | 13.3% |
| `search_issues` | 83 | 0 | 0 | 0% |
| `merge_base_into_branch` | 73 | 6 | 3 | 8.2% |
| `launch_sub_agent` | 69 | 3 | 0 | 4.3% |
| `list_prs` | 64 | 0 | 0 | 0% |
| `list_workflow_runs` | 61 | 0 | 0 | 0% |
| `read_public_thread` | 49 | 0 | 0 | 0% |
| `publish_draft` | 48 | 0 | 0 | 0% |
| `delegate` | 44 | 1 | 0 | 2.3% |
| `search_public_issues` | 33 | 0 | 0 | 0% |
| `sync_branch` | 29 | 8 | 0 | 27.6% |
| `delegate_readonly` | 28 | 2 | 0 | 7.1% |
| `create_root_issue` | 25 | 2 | 0 | 8% |
| `delegate_large` | 21 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,955 | 67% |
| `edit` | 1,589 | 13.4% |
| `verify` | 968 | 8.1% |
| `search` | 886 | 7.5% |
| `open` | 483 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 333 | 59.4% |
| `testing` | 105 | 18.7% |
| `object-design` | 68 | 12.1% |
| `web-search` | 18 | 3.2% |
| `invariant-shape` | 14 | 2.5% |
| `screenshot` | 7 | 1.2% |
| `visual-design` | 5 | 0.9% |
| `environment` | 4 | 0.7% |
| `reference-repos` | 2 | 0.4% |
| `vector-design` | 2 | 0.4% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

704 sessions.

**Ran to an end without a report:** 180 of 696 sessions whose last run the core recorded as `completed` — 25.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,040,649,410 tokens** over 925 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.3% of that prompt was served from cache**, over the 920 of 925 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 505,952 | 2,557,124 | 12,102,898 | 27,016,300 | 1,040,649,410 |
| messages per session | 75 | 197 | 326 | 1,458 | 67,892 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 264 | 37.5% |
| `engineer` | 233 | 33.1% |
| `atomaton` | 177 | 25.1% |
| `architect` | 18 | 2.6% |
| `designer` | 12 | 1.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,156 | 433 | 221 | 3.6% |
| `read` | 6,351 | 92 | 6 | 1.4% |
| `grep` | 3,384 | 52 | 1 | 1.5% |
| `edit` | 2,008 | 48 | 1 | 2.4% |
| `load_skill` | 576 | 3 | 0 | 0.5% |
| `get_issue_comments` | 567 | 1 | 1 | 0.2% |
| `fetch` | 555 | 45 | 0 | 8.1% |
| `check_merge_readiness` | 547 | 1 | 1 | 0.2% |
| `commit_and_push` | 491 | 27 | 0 | 5.5% |
| `get_pr` | 480 | 2 | 0 | 0.4% |
| `get_check_runs` | 398 | 7 | 0 | 1.8% |
| `write` | 393 | 14 | 0 | 3.6% |
| `get_issue` | 384 | 1 | 0 | 0.3% |
| `create_pr` | 339 | 38 | 0 | 11.2% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_job_log` | 276 | 1 | 0 | 0.4% |
| `get_pr_diff` | 273 | 2 | 0 | 0.7% |
| `get_branch` | 242 | 1 | 0 | 0.4% |
| `glob` | 217 | 1 | 0 | 0.5% |
| `merge_pr` | 217 | 6 | 0 | 2.8% |
| `request_close_issue` | 207 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 182 | 1 | 0 | 0.5% |
| `update_pr` | 149 | 7 | 0 | 4.7% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `get_workflow_run` | 83 | 11 | 0 | 13.3% |
| `search_issues` | 83 | 0 | 0 | 0% |
| `merge_base_into_branch` | 73 | 6 | 3 | 8.2% |
| `launch_sub_agent` | 69 | 3 | 0 | 4.3% |
| `list_prs` | 67 | 0 | 0 | 0% |
| `list_workflow_runs` | 61 | 0 | 0 | 0% |
| `read_public_thread` | 49 | 0 | 0 | 0% |
| `publish_draft` | 48 | 0 | 0 | 0% |
| `delegate` | 45 | 1 | 0 | 2.2% |
| `search_public_issues` | 33 | 0 | 0 | 0% |
| `delegate_readonly` | 29 | 2 | 0 | 6.9% |
| `sync_branch` | 29 | 8 | 0 | 27.6% |
| `create_root_issue` | 27 | 3 | 0 | 11.1% |
| `delegate_large` | 22 | 0 | 0 | 0% |
| `search_remote_code` | 18 | 7 | 0 | 38.9% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,174 | 67.2% |
| `edit` | 1,613 | 13.3% |
| `verify` | 977 | 8% |
| `search` | 899 | 7.4% |
| `open` | 493 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 347 | 60.2% |
| `testing` | 105 | 18.2% |
| `object-design` | 68 | 11.8% |
| `web-search` | 18 | 3.1% |
| `invariant-shape` | 14 | 2.4% |
| `screenshot` | 7 | 1.2% |
| `environment` | 5 | 0.9% |
| `visual-design` | 5 | 0.9% |
| `reference-repos` | 2 | 0.3% |
| `vector-design` | 2 | 0.3% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## All time

765 sessions.

**Ran to an end without a report:** 180 of 696 sessions whose last run the core recorded as `completed` — 25.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 61 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**1,040,649,410 tokens** over 925 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.3% of that prompt was served from cache**, over the 920 of 925 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 505,952 | 2,557,124 | 12,102,898 | 27,016,300 | 1,040,649,410 |
| messages per session | 72 | 192 | 326 | 1,458 | 68,612 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 295 | 38.6% |
| `engineer` | 259 | 33.9% |
| `atomaton` | 178 | 23.3% |
| `architect` | 18 | 2.4% |
| `designer` | 13 | 1.7% |
| `automaton` | 1 | 0.1% |
| `engineerr` | 1 | 0.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,156 | 433 | 221 | 3.6% |
| `read` | 6,351 | 92 | 6 | 1.4% |
| `grep` | 3,384 | 52 | 1 | 1.5% |
| `edit` | 2,008 | 48 | 1 | 2.4% |
| `load_skill` | 576 | 3 | 0 | 0.5% |
| `get_issue_comments` | 567 | 1 | 1 | 0.2% |
| `fetch` | 555 | 45 | 0 | 8.1% |
| `check_merge_readiness` | 547 | 1 | 1 | 0.2% |
| `commit_and_push` | 491 | 27 | 0 | 5.5% |
| `get_pr` | 480 | 2 | 0 | 0.4% |
| `get_check_runs` | 398 | 7 | 0 | 1.8% |
| `write` | 393 | 14 | 0 | 3.6% |
| `get_issue` | 384 | 1 | 0 | 0.3% |
| `create_pr` | 339 | 38 | 0 | 11.2% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_job_log` | 276 | 1 | 0 | 0.4% |
| `get_pr_diff` | 273 | 2 | 0 | 0.7% |
| `get_branch` | 242 | 1 | 0 | 0.4% |
| `glob` | 217 | 1 | 0 | 0.5% |
| `merge_pr` | 217 | 6 | 0 | 2.8% |
| `request_close_issue` | 207 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 182 | 1 | 0 | 0.5% |
| `update_pr` | 149 | 7 | 0 | 4.7% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `get_workflow_run` | 83 | 11 | 0 | 13.3% |
| `search_issues` | 83 | 0 | 0 | 0% |
| `merge_base_into_branch` | 73 | 6 | 3 | 8.2% |
| `launch_sub_agent` | 69 | 3 | 0 | 4.3% |
| `list_prs` | 67 | 0 | 0 | 0% |
| `list_workflow_runs` | 61 | 0 | 0 | 0% |
| `read_public_thread` | 49 | 0 | 0 | 0% |
| `publish_draft` | 48 | 0 | 0 | 0% |
| `delegate` | 45 | 1 | 0 | 2.2% |
| `search_public_issues` | 33 | 0 | 0 | 0% |
| `delegate_readonly` | 29 | 2 | 0 | 6.9% |
| `sync_branch` | 29 | 8 | 0 | 27.6% |
| `create_root_issue` | 27 | 3 | 0 | 11.1% |
| `delegate_large` | 22 | 0 | 0 | 0% |
| `search_remote_code` | 18 | 7 | 0 | 38.9% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,174 | 67.2% |
| `edit` | 1,613 | 13.3% |
| `verify` | 977 | 8% |
| `search` | 899 | 7.4% |
| `open` | 493 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 347 | 60.2% |
| `testing` | 105 | 18.2% |
| `object-design` | 68 | 11.8% |
| `web-search` | 18 | 3.1% |
| `invariant-shape` | 14 | 2.4% |
| `screenshot` | 7 | 1.2% |
| `environment` | 5 | 0.9% |
| `visual-design` | 5 | 0.9% |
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
| `atomaton-github-mcp/check_merge_readiness` | 124 | 1181 | 9.5 | `api graphql` 165, `pr view` 132, `api repos/:repo/pulls/:n/files` 129, `api repos/:repo/actions/runs` 124, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 124, `api repos/:repo/issues/:n/comments` 124, `api repos/:repo/rules/branches/main` 75, `api repos/:repo/rules/branches/atomaton/issue-543` 46, `api repos/:repo/collaborators/yuma-seno/permission` 10, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` 4, `api repos/:repo/compare/atomaton/issue-543...980542d20a3395ee4f1de93c93f8693ace63489a` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 3, `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` 3, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` 3, `api repos/:repo/compare/atomaton/issue-543...49df04e88606aa4c1589cd7c0721f42efa253771` 3, `api repos/:repo/compare/atomaton/issue-543...6447ce738f95345af1ce40fd556599ce34dd3f62` 3, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 3, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/compare/main...b782e592325d5e0e923de6b1fc1aee7ae6329c91` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/1fead6811114f0c3b9e3e7a58e2449d44cb2a352/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` 2, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 2, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 2, `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/80eb2749de54cf4b0776614e4ef3e69dae014045/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` 2, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 2, `api repos/:repo/commits/c99d530faea9b7cf26b2cfac9215a9d376439d02/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` 2, `api repos/:repo/commits/d96ff166c1b76c76b1eba515f7287374fda1e0d8/check-runs` 2, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/atomaton/issue-543...1fead6811114f0c3b9e3e7a58e2449d44cb2a352` 2, `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` 2, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 2, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 2, `api repos/:repo/compare/atomaton/issue-543...80eb2749de54cf4b0776614e4ef3e69dae014045` 2, `api repos/:repo/compare/atomaton/issue-543...9e9d97adf5567f3d19fc8902b4849759011b1d2f` 2, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 2, `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` 2, `api repos/:repo/compare/atomaton/issue-543...c99d530faea9b7cf26b2cfac9215a9d376439d02` 2, `api repos/:repo/compare/atomaton/issue-543...d906d5e07a71b43bd43c86fbb99be8567d1f5e3d` 2, `api repos/:repo/compare/atomaton/issue-543...d96ff166c1b76c76b1eba515f7287374fda1e0d8` 2, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/2b2b343c0e51b4d4f469184217e36a4a6d42c7c2/check-runs` 1, `api repos/:repo/commits/333a7acd2a101da3d26252208cdaeedd523eec0e/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/decbde6a4d587e92e8e60f570f200fedc2934669/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/faf3a3cdf6631ea72038d3e83cca678f5d32376f/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/atomaton/issue-543...115b3c5244e0a69696b8574b5aedc223014c384e` 1, `api repos/:repo/compare/atomaton/issue-543...2b2b343c0e51b4d4f469184217e36a4a6d42c7c2` 1, `api repos/:repo/compare/atomaton/issue-543...333a7acd2a101da3d26252208cdaeedd523eec0e` 1, `api repos/:repo/compare/atomaton/issue-543...494e0b0d8941f4d33f38380587ae98dd79b61f34` 1, `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` 1, `api repos/:repo/compare/atomaton/issue-543...decbde6a4d587e92e8e60f570f200fedc2934669` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50b142f0272d90847e43a7f96f86a1c23f3949c3` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/compare/main...faf3a3cdf6631ea72038d3e83cca678f5d32376f` 1, `run list` 1 |
| `atomaton-github-mcp/commit_and_push` | 72 | 820 | 11.4 | `api repos/:repo/issues/:n/comments` 183, `api repos/:repo/issues/:n` 182, `api graphql` 172, `pr list` 72, `api repos/:repo/pulls/:n/files` 46, `run list` 44, `workflow run` 44, `api repos/:repo/collaborators/yuma-seno/permission` 25, `api repos/:repo/actions/runs/:n/jobs` 11, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 8, `api repos/:repo/pulls` 8, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/refs` 1 |
| `atomaton-github-mcp/get_issue_comments` | 188 | 757 | 4.0 | `api graphql` 569, `issue view` 188 |
| `atomaton-github-mcp/merge_pr` | 25 | 681 | 27.2 | `api repos/:repo/issues/:n/comments` 177, `api graphql` 151, `api repos/:repo/issues/:n` 113, `workflow run` 28, `pr view` 22, `api repos/:repo/actions/runs` 20, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 20, `api repos/:repo/pulls/:n/files` 20, `api repos/:repo/pulls` 15, `pr merge` 15, `api repos/:repo/collaborators/yuma-seno/permission` 12, `api repos/:repo/rules/branches/main` 12, `workflow view` 8, `api repos/:repo/rules/branches/atomaton/issue-543` 7, `issue comment` 5, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 1, `api repos/:repo/commits/333a7acd2a101da3d26252208cdaeedd523eec0e/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 1, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 1, `api repos/:repo/compare/atomaton/issue-543...333a7acd2a101da3d26252208cdaeedd523eec0e` 1, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 1, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 1, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 1, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 1, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/refs/heads/atomaton/issue-570` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/request_close_issue` | 20 | 541 | 27.1 | `api graphql` 211, `api repos/:repo/issues/:n/comments` 160, `api repos/:repo/issues/:n` 61, `issue comment` 28, `issue view` 20, `run list` 16, `issue close` 11, `api repos/:repo/collaborators/yuma-seno/permission` 9, `workflow run` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` 1 |
| `atomaton-github-mcp/create_pr` | 28 | 504 | 18.0 | `api repos/:repo/issues/:n/comments` 118, `api graphql` 102, `api repos/:repo/issues/:n` 74, `api repos/:repo/issues/comments/:n` 28, `api repos/:repo/pulls/:n/files` 27, `api repos/:repo/collaborators` 26, `issue comment` 26, `pr create` 26, `run list` 26, `workflow run` 26, `api repos/:repo/actions/runs/:n/jobs` 9, `api repos/:repo/pulls` 8, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1 |
| `atomaton-github-mcp/update_pr` | 34 | 300 | 8.8 | `api repos/:repo/issues/:n` 89, `api repos/:repo/issues/:n/comments` 74, `api graphql` 38, `api repos/:repo/collaborators` 33, `pr edit` 33, `pr view` 33 |
| `atomaton-search-mcp/search_issues` | 24 | 286 | 11.9 | `api repos/:repo/issues/:n/comments` 144, `api repos/:repo/issues` 59, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues/:n` 20, `api graphql` 16, `api rate_limit` 6, `api repos/:repo/collaborators/yuma-seno/permission` 6 |
| `atomaton-github-mcp/get_issue` | 68 | 283 | 4.2 | `api graphql` 215, `issue view` 68 |
| `atomaton-github-mcp/get_job_log` | 261 | 261 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 261 |
| `atomaton-github-mcp/get_workflow_run` | 73 | 146 | 2.0 | `api repos/:repo/actions/runs/:n` 73, `api repos/:repo/actions/runs/:n/jobs` 73 |
| `atomaton-mcp-server/launch_sub_agent` | 7 | 115 | 16.4 | `api graphql` 26, `api repos/:repo/issues/:n/comments` 22, `api repos/:repo/issues/:n` 20, `issue comment` 11, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10, `api repos/:repo/collaborators/yuma-seno/permission` 6, `workflow run` 6, `api repos/:repo/git/ref/heads/atomaton/issue-543` 5, `workflow view` 5, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `issue edit` 1, `label create` 1 |
| `atomaton-github-mcp/get_pr` | 105 | 105 | 1.0 | `pr view` 105 |
| `atomaton-github-public-mcp/read_public_thread` | 44 | 94 | 2.1 | `api repos/:repo/issues/:n` 44, `api repos/:repo/issues/:n/comments` 44, `api repos/:repo/pulls/:n/reviews` 6 |
| `atomaton-github-mcp/create_sub_issue` | 8 | 94 | 11.8 | `api graphql` 31, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 8, `issue create` 8, `issue list` 8, `label create` 8, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-mcp/merge_base_into_branch` | 18 | 90 | 5.0 | `pr view` 14, `pr list` 13, `api repos/:repo/issues/:n/comments` 12, `api graphql` 10, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/collaborators/yuma-seno/permission` 2, `api repos/:repo/issues/:n` 2 |
| `atomaton-github-mcp/get_pr_diff` | 81 | 81 | 1.0 | `api repos/:repo/pulls/:n` 81 |
| `atomaton-github-mcp/create_root_issue` | 5 | 75 | 15.0 | `api repos/:repo/issues/:n/comments` 23, `api graphql` 14, `api repos/:repo/issues/:n` 13, `issue list` 8, `api repos/:repo/collaborators` 5, `issue create` 4, `workflow run` 4, `api repos/:repo/issues/:n/labels` 1, `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` 1, `issue comment` 1, `label create` 1 |
| `atomaton-github-public-mcp/search_public_issues` | 30 | 60 | 2.0 | `api rate_limit` 30, `api search/issues` 30 |
| `atomaton-github-mcp/edit_sub_issue_body` | 3 | 56 | 18.7 | `api graphql` 18, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 3, `issue edit` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-mcp/get_pr_reviews` | 41 | 41 | 1.0 | `pr view` 41 |
| `atomaton-github-mcp/list_workflow_runs` | 37 | 37 | 1.0 | `api repos/:repo/actions/runs` 26, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10, `api repos/:repo/actions/workflows/atomaton-sub-issue-closed.yml/runs` 1 |
| `atomaton-github-mcp/get_branch` | 34 | 34 | 1.0 | `api repos/:repo/branches/atomaton/issue-565` 7, `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/atomaton/issue-543` 5, `api repos/:repo/branches/atomaton/issue-568` 4, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/atomaton/issue-566` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-attachments-mcp/publish_draft` | 15 | 30 | 2.0 | `api repos/:repo/issues/:n` 10, `api graphql` 9, `api repos/:repo/issues/:n/comments` 8, `api repos/:repo/collaborators/yuma-seno/permission` 3 |
| `atomaton-github-mcp/get_check_runs` | 20 | 20 | 1.0 | `api repos/:repo/commits/atomaton/issue-543/check-runs` 3, `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 2, `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/atomaton/issue-566/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/issue-568/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/b1fd1ff43f2373e064463039c677963b4e95f84c/check-runs` 1, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/list_prs` | 13 | 19 | 1.5 | `pr list` 13, `api graphql` 6 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 2056 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 1496 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 590 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 516 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 358 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 89 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 84 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit@untrusted` | 52 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 46 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 36 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 35 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 23 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 22 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 13 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 13 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 11 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 10 | 0 | 0.0 |  |
| `atomaton-files-mcp/write@untrusted` | 7 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 6 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Validate PR** | (all) | 110 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 21 |
| Atomaton Validate PR | `release download` | 15 |
| Atomaton Validate PR | `pr view` | 13 |
| Atomaton Validate PR | `run list` | 8 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 7 |
| Atomaton Validate PR | `api repos/:repo/commits/b094fbb6fefcaaf8ac5450568a99ad783fc42d85/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 5 |
| Atomaton Validate PR | `issue list` | 5 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/63f0f705e5f1b4d3ecaf0c8e7c35453e52c8f1f3/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |
| Atomaton Validate PR | `api repos/:repo/compare/d860aeb3801b1942e542bd44ac6bc1c251b46ec9...b094fbb6fefcaaf8ac5450568a99ad783fc42d85` | 3 |
| Atomaton Validate PR | `workflow run` | 3 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/b094fbb6fefcaaf8ac5450568a99ad783fc42d85/statuses` | 2 |
| Atomaton Validate PR | `api repos/:repo/compare/d860aeb3801b1942e542bd44ac6bc1c251b46ec9...63f0f705e5f1b4d3ecaf0c8e7c35453e52c8f1f3` | 2 |
| Atomaton Validate PR | `workflow view` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/63f0f705e5f1b4d3ecaf0c8e7c35453e52c8f1f3/statuses` | 1 |
| **Atomaton Patrol** | (all) | 74 |
| Atomaton Patrol | `api graphql` | 28 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 3 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 1 |

Total: 184 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2027-01-01 00:00 | 3 | 201 | 58 | Atomaton Patrol: 199, Atomaton New Release: 2 |
| 2027-01-01 01:00 | 8 | 404 | 95 | Atomaton Patrol: 163, Atomaton New Release: 2, Atomaton PR Closed: 60, Atomaton Deploy: 8, Atomaton Deploy Entry: 1, Atomaton Runner: 170 |
| 2027-01-01 02:00 | 3 | 113 | 16 | Atomaton Patrol: 111, Atomaton New Release: 2 |
| 2027-01-01 03:00 | 3 | 106 | 16 | Atomaton Patrol: 104, Atomaton New Release: 2 |
| 2027-01-01 04:00 | 3 | 106 | 16 | Atomaton Patrol: 104, Atomaton New Release: 2 |
| 2027-01-01 05:00 | 6 | 144 | 21 | Atomaton Patrol: 34, Atomaton Validate PR: 110 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2027-01-01 00:00 | 4931 / 5000 | 4982 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 01:00 | 4966 / 5000 | 4958 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 02:00 | 4960 / 5000 | 4949 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 03:00 | 4984 / 5000 | 4988 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 04:00 | 4979 / 5000 | 4985 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-01 05:00 | 4986 / 5000 | 4991 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **53071237151#1** |  |  | 1 | 0 |  |  |
| 53071237151 | Atomaton Deploy Entry / hand-off | `workflow run` | 1 |  |  |  |
| **53071234614#1** |  |  | 60 | 6 |  |  |
| 53071234614 | Atomaton PR Closed / freeze-guard | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53071234614 | Atomaton PR Closed / freeze-guard | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53071234614 | Atomaton PR Closed / freeze-guard | `api graphql` | 1 |  |  |  |
| 53071234614 | Atomaton PR Closed / freeze-guard | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53071234614 | Atomaton PR Closed / stop-run | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53071234614 | Atomaton PR Closed / stop-run | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53071234614 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53071234614 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/commits/faf3a3cdf6631ea72038d3e83cca678f5d32376f/check-runs` | 1 |  |  |  |
| 53071234614 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 53071234614 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53071234614 | Atomaton PR Closed / strip-turn-labels | `pr view` | 1 |  |  |  |
| 53071234614 | Atomaton PR Closed / resolve-parent | `api graphql` | 1 |  |  |  |
| 53071234614 | Atomaton PR Closed / reinvoke-origin-agent | `api graphql` | 26 |  |  |  |
| 53071234614 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n/comments` | 8 |  |  |  |
| 53071234614 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 53071234614 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53071234614 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 53071234614 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/pulls/:n` | 1 |  |  |  |
| 53071234614 | Atomaton PR Closed / reinvoke-origin-agent | `pr view` | 1 |  |  |  |
| 53071234614 | Atomaton PR Closed / reinvoke-origin-agent | `workflow run` | 1 |  |  |  |
| **53071251957#1** |  |  | 5 | 0 |  |  |
| 53071251957 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/4a731ce23f393c4efbe02eeb69e2baa2a60b9d69...d860aeb3801b1942e542bd44ac6bc1c251b46ec9` | 1 |  |  |  |
| 53071251957 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 53071251957 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53071251957 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 53071251957 | Atomaton Deploy / dispatch-new-tags | `workflow run` | 1 |  |  |  |
| **53071369784#1** |  |  | 3 | 0 |  |  |
| 53071369784 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/main...d860aeb3801b1942e542bd44ac6bc1c251b46ec9` | 1 |  |  |  |
| 53071369784 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 53071369784 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **53071309967#1** |  |  | 170 | 31 | -18 | 21 |
| 53071309967 | Atomaton Runner / run | `api graphql` | 49 |  |  |  |
| 53071309967 | Atomaton Runner / run | `run list` | 28 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 22 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 16 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 8 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 2 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 53071309967 | Atomaton Runner / run | `issue view` | 2 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/09-timeline.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/11-source.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 53071309967 | Atomaton Runner / run | `pr view` | 1 |  |  |  |
| **53073324578#1** |  |  | 71 | 8 | 21 | 11 |
| 53073324578 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53073324578 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 53073324578 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53073324578 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53073324578 | Atomaton Patrol / patrol | `api graphql` | 3 |  |  |  |
| 53073324578 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53073324578 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53073324578 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53073324578 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53073324578 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53073324578 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 8 |  |  |  |
| 53073324578 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53073324578 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53073324578 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53073324578 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 53073324578 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53074563409#1** |  |  | 2 | 0 |  |  |
| 53074563409 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 53074563409 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **53076503934#1** |  |  | 40 | 8 | 5 | 3 |
| 53076503934 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53076503934 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53076503934 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53076503934 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 53076503934 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53076503934 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 53076503934 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53076503934 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53076503934 | Atomaton Patrol / patrol | `api graphql` | 3 |  |  |  |
| 53076503934 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53076503934 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53076503934 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53076503934 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53076503934 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53076503934 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53079774378#1** |  |  | 64 | 8 | 8 | 9 |
| 53079774378 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53079774378 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53079774378 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53079774378 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 53079774378 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53079774378 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 53079774378 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53079774378 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53079774378 | Atomaton Patrol / patrol | `api graphql` | 3 |  |  |  |
| 53079774378 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53079774378 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53079774378 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53079774378 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53079774378 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53079774378 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 53079774378 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53080782713#1** |  |  | 2 | 0 |  |  |
| 53080782713 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 53080782713 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **53082959466#1** |  |  | 40 | 8 | 5 | 2 |
| 53082959466 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53082959466 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53082959466 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53082959466 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 53082959466 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53082959466 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 53082959466 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53082959466 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53082959466 | Atomaton Patrol / patrol | `api graphql` | 3 |  |  |  |
| 53082959466 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53082959466 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53082959466 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53082959466 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53082959466 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53082959466 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53085988394#1** |  |  | 64 | 8 | 7 | 9 |
| 53085988394 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53085988394 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53085988394 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53085988394 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 53085988394 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53085988394 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 53085988394 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53085988394 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53085988394 | Atomaton Patrol / patrol | `api graphql` | 3 |  |  |  |
| 53085988394 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53085988394 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53085988394 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53085988394 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53085988394 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53085988394 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 53085988394 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53086890826#1** |  |  | 2 | 0 |  |  |
| 53086890826 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 53086890826 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **53088949239#1** |  |  | 40 | 8 | 10 | 2 |
| 53088949239 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53088949239 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53088949239 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53088949239 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 53088949239 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53088949239 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 53088949239 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53088949239 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53088949239 | Atomaton Patrol / patrol | `api graphql` | 3 |  |  |  |
| 53088949239 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53088949239 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53088949239 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53088949239 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53088949239 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53088949239 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53092034020#1** |  |  | 34 | 0 | 4 | 7 |
| 53092034020 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53092034020 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53092034020 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53092034020 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 53092034020 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53092034020 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 53092034020 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53092914154#1** |  |  | 14 | 1 |  |  |
| 53092914154 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53092914154 | Atomaton Validate PR / validate | `api repos/:repo/commits/63f0f705e5f1b4d3ecaf0c8e7c35453e52c8f1f3/check-runs` | 2 |  |  |  |
| 53092914154 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53092914154 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53092914154 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53092914154 | Atomaton Validate PR / validate | `api repos/:repo/compare/d860aeb3801b1942e542bd44ac6bc1c251b46ec9...63f0f705e5f1b4d3ecaf0c8e7c35453e52c8f1f3` | 1 |  |  |  |
| 53092914154 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53092914154 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 53092914154 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53092914154 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53093256713#1** |  |  | 28 | 7 |  |  |
| 53093256713 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 9 |  |  |  |
| 53093256713 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53093256713 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 53093256713 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53093256713 | Atomaton Validate PR / validate | `api repos/:repo/commits/63f0f705e5f1b4d3ecaf0c8e7c35453e52c8f1f3/check-runs` | 2 |  |  |  |
| 53093256713 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53093256713 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53093256713 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53093256713 | Atomaton Validate PR / validate | `api repos/:repo/commits/63f0f705e5f1b4d3ecaf0c8e7c35453e52c8f1f3/statuses` | 1 |  |  |  |
| 53093256713 | Atomaton Validate PR / validate | `api repos/:repo/compare/d860aeb3801b1942e542bd44ac6bc1c251b46ec9...63f0f705e5f1b4d3ecaf0c8e7c35453e52c8f1f3` | 1 |  |  |  |
| 53093256713 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53093256713 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 53093256713 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53093984795#1** |  |  | 14 | 1 |  |  |
| 53093984795 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53093984795 | Atomaton Validate PR / validate | `api repos/:repo/commits/b094fbb6fefcaaf8ac5450568a99ad783fc42d85/check-runs` | 2 |  |  |  |
| 53093984795 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53093984795 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53093984795 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53093984795 | Atomaton Validate PR / validate | `api repos/:repo/compare/d860aeb3801b1942e542bd44ac6bc1c251b46ec9...b094fbb6fefcaaf8ac5450568a99ad783fc42d85` | 1 |  |  |  |
| 53093984795 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53093984795 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 53093984795 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53093984795 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53094257215#1** |  |  | 27 | 6 |  |  |
| 53094257215 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53094257215 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 53094257215 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 53094257215 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53094257215 | Atomaton Validate PR / validate | `api repos/:repo/commits/b094fbb6fefcaaf8ac5450568a99ad783fc42d85/check-runs` | 2 |  |  |  |
| 53094257215 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53094257215 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53094257215 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53094257215 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53094257215 | Atomaton Validate PR / validate | `api repos/:repo/commits/b094fbb6fefcaaf8ac5450568a99ad783fc42d85/statuses` | 1 |  |  |  |
| 53094257215 | Atomaton Validate PR / validate | `api repos/:repo/compare/d860aeb3801b1942e542bd44ac6bc1c251b46ec9...b094fbb6fefcaaf8ac5450568a99ad783fc42d85` | 1 |  |  |  |
| 53094257215 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53094257215 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| **53094344963#1** |  |  | 27 | 6 |  |  |
| 53094344963 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53094344963 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 53094344963 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 53094344963 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53094344963 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53094344963 | Atomaton Validate PR / validate | `api repos/:repo/commits/b094fbb6fefcaaf8ac5450568a99ad783fc42d85/check-runs` | 2 |  |  |  |
| 53094344963 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53094344963 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53094344963 | Atomaton Validate PR / validate | `api repos/:repo/commits/b094fbb6fefcaaf8ac5450568a99ad783fc42d85/statuses` | 1 |  |  |  |
| 53094344963 | Atomaton Validate PR / validate | `api repos/:repo/compare/d860aeb3801b1942e542bd44ac6bc1c251b46ec9...b094fbb6fefcaaf8ac5450568a99ad783fc42d85` | 1 |  |  |  |
| 53094344963 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53094344963 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |

# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-30.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 247 | 0% | 99 | 3,705 | 11 | 8.3 |
| Last 30 days | 1,658 | 1.1% | 65 | 6,191 | 7 | 8.0 |
| Last year | 1,658 | 1.1% | 65 | 6,191 | 7 | 8.0 |
| All time | 1,658 | 1.1% | 65 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,639 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

91 sessions.

**Ran to an end without a report:** 16 of 91 sessions whose last run the core recorded as `completed` — 17.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**125,978,182 tokens** over 114 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.8% of that prompt was served from cache**, over the 113 of 114 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 640,623 | 1,807,411 | 12,102,898 | 20,816,851 | 125,978,182 |
| messages per session | 82 | 135 | 361 | 361 | 8,203 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 41 | 45.1% |
| `engineer` | 24 | 26.4% |
| `atomaton` | 17 | 18.7% |
| `designer` | 7 | 7.7% |
| `architect` | 2 | 2.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,038 | 35 | 1 | 3.4% |
| `bash` | 551 | 37 | 11 | 6.7% |
| `grep` | 391 | 11 | 0 | 2.8% |
| `load_skill` | 162 | 3 | 0 | 1.9% |
| `get_job_log` | 157 | 1 | 0 | 0.6% |
| `check_merge_readiness` | 112 | 0 | 0 | 0% |
| `fetch` | 95 | 10 | 0 | 10.5% |
| `edit` | 80 | 0 | 1 | 0% |
| `get_pr` | 77 | 0 | 0 | 0% |
| `get_issue_comments` | 75 | 0 | 0 | 0% |
| `get_workflow_run` | 60 | 11 | 0 | 18.3% |
| `get_pr_diff` | 54 | 0 | 0 | 0% |
| `commit_and_push` | 51 | 0 | 0 | 0% |
| `read_public_thread` | 46 | 0 | 0 | 0% |
| `list_workflow_runs` | 43 | 0 | 0 | 0% |
| `get_issue` | 33 | 0 | 0 | 0% |
| `glob` | 32 | 1 | 0 | 3.1% |
| `get_check_runs` | 30 | 0 | 0 | 0% |
| `get_pr_reviews` | 29 | 0 | 0 | 0% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `create_pr` | 24 | 1 | 0 | 4.2% |
| `get_branch` | 23 | 0 | 0 | 0% |
| `update_pr` | 22 | 2 | 0 | 9.1% |
| `list` | 19 | 1 | 0 | 5.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `write` | 18 | 0 | 0 | 0% |
| `merge_base_into_branch` | 17 | 0 | 2 | 0% |
| `search_issues` | 17 | 0 | 0 | 0% |
| `list_prs` | 16 | 0 | 0 | 0% |
| `publish_draft` | 16 | 0 | 0 | 0% |
| `merge_pr` | 14 | 1 | 0 | 7.1% |
| `delegate_readonly` | 12 | 2 | 0 | 16.7% |
| `request_close_issue` | 12 | 0 | 0 | 0% |
| `search_code` | 9 | 0 | 0 | 0% |
| `delegate` | 6 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `create_root_issue` | 3 | 0 | 0 | 0% |
| `launch_sub_agent` | 2 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 0 | 0 | 0% |
| `sync_branch` | 2 | 0 | 0 | 0% |
| `create_sub_issue` | 1 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 365 | 66.2% |
| `edit` | 125 | 22.7% |
| `open` | 31 | 5.6% |
| `search` | 17 | 3.1% |
| `verify` | 13 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 74 | 45.7% |
| `testing` | 43 | 26.5% |
| `object-design` | 33 | 20.4% |
| `screenshot` | 5 | 3.1% |
| `invariant-shape` | 3 | 1.9% |
| `visual-design` | 2 | 1.2% |
| `environment` | 1 | 0.6% |
| `reference-repos` | 1 | 0.6% |

## Last 30 days

617 sessions.

**Ran to an end without a report:** 153 of 611 sessions whose last run the core recorded as `completed` — 25%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**940,674,692 tokens** over 866 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.2% of that prompt was served from cache**, over the 862 of 866 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 462,011 | 2,557,124 | 10,830,366 | 27,016,300 | 940,674,692 |
| messages per session | 78 | 205 | 350 | 1,458 | 61,618 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 231 | 37.4% |
| `engineer` | 185 | 30% |
| `atomaton` | 173 | 28% |
| `architect` | 16 | 2.6% |
| `designer` | 12 | 1.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,339 | 372 | 218 | 3.3% |
| `read` | 5,760 | 81 | 6 | 1.4% |
| `grep` | 3,202 | 47 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 548 | 45 | 0 | 8.2% |
| `check_merge_readiness` | 485 | 1 | 1 | 0.2% |
| `get_issue_comments` | 473 | 1 | 1 | 0.2% |
| `get_pr` | 440 | 2 | 0 | 0.5% |
| `load_skill` | 430 | 3 | 0 | 0.7% |
| `commit_and_push` | 417 | 27 | 0 | 6.5% |
| `get_check_runs` | 386 | 7 | 0 | 1.8% |
| `get_issue` | 364 | 1 | 0 | 0.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `create_pr` | 301 | 38 | 0 | 12.6% |
| `write` | 299 | 14 | 0 | 4.7% |
| `get_pr_diff` | 247 | 1 | 0 | 0.4% |
| `get_branch` | 219 | 1 | 0 | 0.5% |
| `glob` | 211 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 199 | 8 | 0 | 4% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `get_job_log` | 174 | 1 | 0 | 0.6% |
| `update_pr` | 118 | 7 | 0 | 5.9% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 74 | 0 | 0 | 0% |
| `get_workflow_run` | 70 | 11 | 0 | 15.7% |
| `merge_base_into_branch` | 70 | 6 | 3 | 8.6% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_workflow_runs` | 50 | 0 | 0 | 0% |
| `read_public_thread` | 47 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate` | 28 | 1 | 0 | 3.6% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 23 | 8 | 0 | 34.8% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 14 | 0 | 0 | 0% |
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
| `other` | 7,623 | 67.2% |
| `edit` | 1,402 | 12.4% |
| `verify` | 975 | 8.6% |
| `search` | 878 | 7.7% |
| `open` | 461 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 298 | 69.3% |
| `testing` | 48 | 11.2% |
| `object-design` | 36 | 8.4% |
| `web-search` | 18 | 4.2% |
| `invariant-shape` | 7 | 1.6% |
| `screenshot` | 6 | 1.4% |
| `environment` | 5 | 1.2% |
| `visual-design` | 5 | 1.2% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

617 sessions.

**Ran to an end without a report:** 153 of 611 sessions whose last run the core recorded as `completed` — 25%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**940,674,692 tokens** over 866 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.2% of that prompt was served from cache**, over the 862 of 866 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 462,011 | 2,557,124 | 10,830,366 | 27,016,300 | 940,674,692 |
| messages per session | 78 | 205 | 350 | 1,458 | 61,618 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 231 | 37.4% |
| `engineer` | 185 | 30% |
| `atomaton` | 173 | 28% |
| `architect` | 16 | 2.6% |
| `designer` | 12 | 1.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,339 | 372 | 218 | 3.3% |
| `read` | 5,760 | 81 | 6 | 1.4% |
| `grep` | 3,202 | 47 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 548 | 45 | 0 | 8.2% |
| `check_merge_readiness` | 485 | 1 | 1 | 0.2% |
| `get_issue_comments` | 473 | 1 | 1 | 0.2% |
| `get_pr` | 440 | 2 | 0 | 0.5% |
| `load_skill` | 430 | 3 | 0 | 0.7% |
| `commit_and_push` | 417 | 27 | 0 | 6.5% |
| `get_check_runs` | 386 | 7 | 0 | 1.8% |
| `get_issue` | 364 | 1 | 0 | 0.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `create_pr` | 301 | 38 | 0 | 12.6% |
| `write` | 299 | 14 | 0 | 4.7% |
| `get_pr_diff` | 247 | 1 | 0 | 0.4% |
| `get_branch` | 219 | 1 | 0 | 0.5% |
| `glob` | 211 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 199 | 8 | 0 | 4% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `get_job_log` | 174 | 1 | 0 | 0.6% |
| `update_pr` | 118 | 7 | 0 | 5.9% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 74 | 0 | 0 | 0% |
| `get_workflow_run` | 70 | 11 | 0 | 15.7% |
| `merge_base_into_branch` | 70 | 6 | 3 | 8.6% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_workflow_runs` | 50 | 0 | 0 | 0% |
| `read_public_thread` | 47 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate` | 28 | 1 | 0 | 3.6% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 23 | 8 | 0 | 34.8% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 14 | 0 | 0 | 0% |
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
| `other` | 7,623 | 67.2% |
| `edit` | 1,402 | 12.4% |
| `verify` | 975 | 8.6% |
| `search` | 878 | 7.7% |
| `open` | 461 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 298 | 69.3% |
| `testing` | 48 | 11.2% |
| `object-design` | 36 | 8.4% |
| `web-search` | 18 | 4.2% |
| `invariant-shape` | 7 | 1.6% |
| `screenshot` | 6 | 1.4% |
| `environment` | 5 | 1.2% |
| `visual-design` | 5 | 1.2% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## All time

650 sessions.

**Ran to an end without a report:** 153 of 611 sessions whose last run the core recorded as `completed` — 25%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 33 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**940,674,692 tokens** over 866 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.2% of that prompt was served from cache**, over the 862 of 866 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 462,011 | 2,557,124 | 10,830,366 | 27,016,300 | 940,674,692 |
| messages per session | 75 | 203 | 350 | 1,458 | 61,816 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 244 | 37.5% |
| `engineer` | 201 | 30.9% |
| `atomaton` | 174 | 26.8% |
| `architect` | 16 | 2.5% |
| `designer` | 13 | 2% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,339 | 372 | 218 | 3.3% |
| `read` | 5,760 | 81 | 6 | 1.4% |
| `grep` | 3,202 | 47 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 548 | 45 | 0 | 8.2% |
| `check_merge_readiness` | 485 | 1 | 1 | 0.2% |
| `get_issue_comments` | 473 | 1 | 1 | 0.2% |
| `get_pr` | 440 | 2 | 0 | 0.5% |
| `load_skill` | 430 | 3 | 0 | 0.7% |
| `commit_and_push` | 417 | 27 | 0 | 6.5% |
| `get_check_runs` | 386 | 7 | 0 | 1.8% |
| `get_issue` | 364 | 1 | 0 | 0.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `create_pr` | 301 | 38 | 0 | 12.6% |
| `write` | 299 | 14 | 0 | 4.7% |
| `get_pr_diff` | 247 | 1 | 0 | 0.4% |
| `get_branch` | 219 | 1 | 0 | 0.5% |
| `glob` | 211 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 199 | 8 | 0 | 4% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `get_job_log` | 174 | 1 | 0 | 0.6% |
| `update_pr` | 118 | 7 | 0 | 5.9% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 74 | 0 | 0 | 0% |
| `get_workflow_run` | 70 | 11 | 0 | 15.7% |
| `merge_base_into_branch` | 70 | 6 | 3 | 8.6% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_workflow_runs` | 50 | 0 | 0 | 0% |
| `read_public_thread` | 47 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate` | 28 | 1 | 0 | 3.6% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 23 | 8 | 0 | 34.8% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 14 | 0 | 0 | 0% |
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
| `other` | 7,623 | 67.2% |
| `edit` | 1,402 | 12.4% |
| `verify` | 975 | 8.6% |
| `search` | 878 | 7.7% |
| `open` | 461 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 298 | 69.3% |
| `testing` | 48 | 11.2% |
| `object-design` | 36 | 8.4% |
| `web-search` | 18 | 4.2% |
| `invariant-shape` | 7 | 1.6% |
| `screenshot` | 6 | 1.4% |
| `environment` | 5 | 1.2% |
| `visual-design` | 5 | 1.2% |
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
| `atomaton-github-mcp/check_merge_readiness` | 70 | 644 | 9.2 | `pr view` 78, `api repos/:repo/actions/runs` 70, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 70, `api repos/:repo/issues/:n/comments` 70, `api repos/:repo/pulls/:n/files` 70, `api graphql` 68, `api repos/:repo/rules/branches/main` 67, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `run list` 1 |
| `atomaton-github-mcp/get_issue_comments` | 98 | 332 | 3.4 | `api graphql` 234, `issue view` 98 |
| `atomaton-github-mcp/merge_pr` | 14 | 297 | 21.2 | `api repos/:repo/issues/:n/comments` 76, `api graphql` 44, `workflow run` 21, `api repos/:repo/issues/:n` 19, `pr view` 15, `api repos/:repo/actions/runs` 13, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 13, `api repos/:repo/pulls/:n/files` 13, `api repos/:repo/rules/branches/main` 12, `api repos/:repo/pulls` 9, `pr merge` 9, `workflow view` 8, `api repos/:repo/collaborators/yuma-seno/permission` 5, `issue comment` 4, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/create_pr` | 20 | 228 | 11.4 | `api repos/:repo/issues/:n/comments` 55, `api graphql` 19, `api repos/:repo/issues/:n` 19, `api repos/:repo/issues/comments/:n` 19, `api repos/:repo/collaborators` 18, `api repos/:repo/pulls/:n/files` 18, `issue comment` 18, `pr create` 18, `run list` 18, `workflow run` 18, `api repos/:repo/actions/runs/:n/jobs` 6, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-mcp/get_job_log` | 186 | 186 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 186 |
| `atomaton-github-mcp/get_issue` | 47 | 183 | 3.9 | `api graphql` 136, `issue view` 47 |
| `atomaton-github-mcp/commit_and_push` | 42 | 170 | 4.0 | `pr list` 42, `api repos/:repo/issues/:n/comments` 21, `api repos/:repo/pulls/:n/files` 21, `run list` 21, `workflow run` 21, `api graphql` 19, `api repos/:repo/actions/runs/:n/jobs` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs` 1, `api repos/:repo/pulls` 1 |
| `atomaton-search-mcp/search_issues` | 15 | 160 | 10.7 | `api repos/:repo/issues/:n/comments` 83, `api repos/:repo/issues` 38, `api repos/:repo/issues/comments` 35, `api rate_limit` 4 |
| `atomaton-github-mcp/request_close_issue` | 12 | 112 | 9.3 | `api graphql` 36, `api repos/:repo/issues/:n` 22, `issue comment` 13, `issue view` 12, `api repos/:repo/issues/:n/comments` 11, `issue close` 4, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_workflow_run` | 55 | 110 | 2.0 | `api repos/:repo/actions/runs/:n` 55, `api repos/:repo/actions/runs/:n/jobs` 55 |
| `atomaton-github-mcp/update_pr` | 19 | 90 | 4.7 | `api repos/:repo/collaborators` 18, `api repos/:repo/issues/:n` 18, `api repos/:repo/issues/:n/comments` 18, `pr edit` 18, `pr view` 18 |
| `atomaton-github-public-mcp/read_public_thread` | 42 | 89 | 2.1 | `api repos/:repo/issues/:n` 42, `api repos/:repo/issues/:n/comments` 42, `api repos/:repo/pulls/:n/reviews` 5 |
| `atomaton-github-mcp/merge_base_into_branch` | 16 | 76 | 4.8 | `pr view` 14, `pr list` 11, `api repos/:repo/issues/:n/comments` 10, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api repos/:repo/actions/runs/:n/jobs` 7, `api graphql` 4 |
| `atomaton-github-mcp/get_pr` | 74 | 74 | 1.0 | `pr view` 74 |
| `atomaton-github-public-mcp/search_public_issues` | 26 | 52 | 2.0 | `api rate_limit` 26, `api search/issues` 26 |
| `atomaton-github-mcp/get_pr_diff` | 48 | 48 | 1.0 | `api repos/:repo/pulls/:n` 48 |
| `atomaton-github-mcp/create_root_issue` | 3 | 45 | 15.0 | `api repos/:repo/issues/:n/comments` 15, `api graphql` 9, `api repos/:repo/issues/:n` 6, `issue list` 6, `api repos/:repo/collaborators` 3, `issue create` 3, `workflow run` 3 |
| `atomaton-github-mcp/get_pr_reviews` | 34 | 34 | 1.0 | `pr view` 34 |
| `atomaton-mcp-server/launch_sub_agent` | 2 | 27 | 13.5 | `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `issue comment` 1, `issue edit` 1, `label create` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_workflow_runs` | 26 | 26 | 1.0 | `api repos/:repo/actions/runs` 16, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/get_branch` | 17 | 17 | 1.0 | `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/list_prs` | 11 | 15 | 1.4 | `pr list` 11, `api graphql` 4 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_check_runs` | 9 | 9 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/create_sub_issue` | 1 | 9 | 9.0 | `api graphql` 3, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/:n` 1, `api repos/:repo/issues/:n/comments` 1, `issue create` 1, `issue list` 1, `label create` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 1069 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 516 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 369 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 239 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 158 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 79 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 73 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 36 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 16 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 15 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 15 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-attachments-mcp/publish_draft` | 12 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 10 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 8 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 5 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 5 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 4 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 2 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Validate PR** | (all) | 113 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 21 |
| Atomaton Validate PR | `release download` | 15 |
| Atomaton Validate PR | `pr view` | 13 |
| Atomaton Validate PR | `run list` | 8 |
| Atomaton Validate PR | `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` | 7 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 7 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 5 |
| Atomaton Validate PR | `issue list` | 5 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/dfad1bf51cc31ca0f041f75bfb03b073cf7f3284/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 3 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 3 |
| Atomaton Validate PR | `api repos/:repo/compare/9458b1a47872146aee4aaa902ab78acf72422ce2...37166af51b875363cfe678b7b29179c135ea71fa` | 3 |
| Atomaton Validate PR | `workflow run` | 3 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/statuses` | 2 |
| Atomaton Validate PR | `api repos/:repo/compare/9458b1a47872146aee4aaa902ab78acf72422ce2...dfad1bf51cc31ca0f041f75bfb03b073cf7f3284` | 2 |
| Atomaton Validate PR | `workflow view` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/dfad1bf51cc31ca0f041f75bfb03b073cf7f3284/statuses` | 1 |
| **Atomaton Patrol** | (all) | 82 |
| Atomaton Patrol | `api graphql` | 30 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 15 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 3 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 3 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |

Total: 195 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-30 13:00 | 3 | 123 | 24 | Atomaton Patrol: 121, Atomaton New Release: 2 |
| 2026-12-30 14:00 | 3 | 123 | 24 | Atomaton Patrol: 121, Atomaton New Release: 2 |
| 2026-12-30 15:00 | 3 | 123 | 24 | Atomaton Patrol: 121, Atomaton New Release: 2 |
| 2026-12-30 16:00 | 3 | 123 | 24 | Atomaton Patrol: 121, Atomaton New Release: 2 |
| 2026-12-30 17:00 | 3 | 123 | 24 | Atomaton Patrol: 121, Atomaton New Release: 2 |
| 2026-12-30 18:00 | 6 | 122 | 21 | Atomaton Patrol: 9, Atomaton Validate PR: 113 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-30 13:00 | 4965 / 5000 | 4980 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-30 14:00 | 4989 / 5000 | 4988 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-30 15:00 | 4981 / 5000 | 4986 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-30 16:00 | 4985 / 5000 | 4985 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-30 17:00 | 4985 / 5000 | 4987 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-30 18:00 | 4987 / 5000 | 4990 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **52756861025#1** |  |  | 2 | 0 |  |  |
| 52756861025 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 52756861025 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **52760596010#1** |  |  | 73 | 12 | 10 | 7 |
| 52760596010 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52760596010 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52760596010 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 52760596010 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52760596010 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52760596010 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 15 |  |  |  |
| 52760596010 | Atomaton Patrol / patrol | `api graphql` | 6 |  |  |  |
| 52760596010 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52760596010 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52760596010 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52760596010 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52760596010 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52760596010 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52760596010 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52760596010 | Atomaton Patrol / dashboard | `api graphql` | 24 |  |  |  |
| 52760596010 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52765737938#1** |  |  | 48 | 12 | 6 | 3 |
| 52765737938 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52765737938 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52765737938 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52765737938 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 52765737938 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52765737938 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 15 |  |  |  |
| 52765737938 | Atomaton Patrol / patrol | `api graphql` | 6 |  |  |  |
| 52765737938 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52765737938 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52765737938 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52765737938 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52765737938 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52765737938 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52765737938 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52765737938 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52767201894#1** |  |  | 2 | 0 |  |  |
| 52767201894 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 52767201894 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **52770788949#1** |  |  | 73 | 12 | 11 | 8 |
| 52770788949 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52770788949 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52770788949 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52770788949 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 52770788949 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52770788949 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 15 |  |  |  |
| 52770788949 | Atomaton Patrol / patrol | `api graphql` | 6 |  |  |  |
| 52770788949 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52770788949 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52770788949 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52770788949 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52770788949 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52770788949 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52770788949 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52770788949 | Atomaton Patrol / dashboard | `api graphql` | 24 |  |  |  |
| 52770788949 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52776292866#1** |  |  | 48 | 12 | -13 | 2 |
| 52776292866 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52776292866 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52776292866 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52776292866 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 52776292866 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52776292866 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 15 |  |  |  |
| 52776292866 | Atomaton Patrol / patrol | `api graphql` | 6 |  |  |  |
| 52776292866 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52776292866 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52776292866 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52776292866 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52776292866 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52776292866 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52776292866 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52776292866 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52777606641#1** |  |  | 2 | 0 |  |  |
| 52777606641 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 52777606641 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **52781667116#1** |  |  | 73 | 12 | 10 | 11 |
| 52781667116 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52781667116 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52781667116 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52781667116 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 52781667116 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52781667116 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 15 |  |  |  |
| 52781667116 | Atomaton Patrol / patrol | `api graphql` | 6 |  |  |  |
| 52781667116 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52781667116 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52781667116 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52781667116 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52781667116 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52781667116 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52781667116 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52781667116 | Atomaton Patrol / dashboard | `api graphql` | 24 |  |  |  |
| 52781667116 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52787223838#1** |  |  | 48 | 12 | 10 | 4 |
| 52787223838 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52787223838 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52787223838 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52787223838 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 52787223838 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52787223838 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 15 |  |  |  |
| 52787223838 | Atomaton Patrol / patrol | `api graphql` | 6 |  |  |  |
| 52787223838 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52787223838 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52787223838 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52787223838 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52787223838 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52787223838 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52787223838 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52787223838 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52788808127#1** |  |  | 2 | 0 |  |  |
| 52788808127 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 52788808127 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **52792577397#1** |  |  | 73 | 12 | 5 | 9 |
| 52792577397 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52792577397 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52792577397 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52792577397 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 52792577397 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52792577397 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 15 |  |  |  |
| 52792577397 | Atomaton Patrol / patrol | `api graphql` | 6 |  |  |  |
| 52792577397 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52792577397 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52792577397 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52792577397 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52792577397 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52792577397 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52792577397 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52792577397 | Atomaton Patrol / dashboard | `api graphql` | 24 |  |  |  |
| 52792577397 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52798047022#1** |  |  | 48 | 12 | 8 | 4 |
| 52798047022 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52798047022 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52798047022 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52798047022 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 52798047022 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52798047022 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 15 |  |  |  |
| 52798047022 | Atomaton Patrol / patrol | `api graphql` | 6 |  |  |  |
| 52798047022 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52798047022 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52798047022 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52798047022 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52798047022 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52798047022 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52798047022 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52798047022 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52799263752#1** |  |  | 2 | 0 |  |  |
| 52799263752 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 52799263752 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **52803368714#1** |  |  | 73 | 12 | 5 | -5 |
| 52803368714 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52803368714 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52803368714 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 52803368714 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52803368714 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52803368714 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 15 |  |  |  |
| 52803368714 | Atomaton Patrol / patrol | `api graphql` | 6 |  |  |  |
| 52803368714 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52803368714 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52803368714 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52803368714 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52803368714 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52803368714 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52803368714 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52803368714 | Atomaton Patrol / dashboard | `api graphql` | 24 |  |  |  |
| 52803368714 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52808944365#1** |  |  | 9 | 0 | 3 | 0 |
| 52808944365 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52808944365 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52808944365 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52808944365 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 52808944365 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52808944365 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52810566392#1** |  |  | 14 | 1 |  |  |
| 52810566392 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 52810566392 | Atomaton Validate PR / validate | `api repos/:repo/commits/dfad1bf51cc31ca0f041f75bfb03b073cf7f3284/check-runs` | 2 |  |  |  |
| 52810566392 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52810566392 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52810566392 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 52810566392 | Atomaton Validate PR / validate | `api repos/:repo/compare/9458b1a47872146aee4aaa902ab78acf72422ce2...dfad1bf51cc31ca0f041f75bfb03b073cf7f3284` | 1 |  |  |  |
| 52810566392 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 52810566392 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 52810566392 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 52810566392 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **52811237774#1** |  |  | 28 | 7 |  |  |
| 52811237774 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 9 |  |  |  |
| 52811237774 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52811237774 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 52811237774 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 52811237774 | Atomaton Validate PR / validate | `api repos/:repo/commits/dfad1bf51cc31ca0f041f75bfb03b073cf7f3284/check-runs` | 2 |  |  |  |
| 52811237774 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52811237774 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52811237774 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 52811237774 | Atomaton Validate PR / validate | `api repos/:repo/commits/dfad1bf51cc31ca0f041f75bfb03b073cf7f3284/statuses` | 1 |  |  |  |
| 52811237774 | Atomaton Validate PR / validate | `api repos/:repo/compare/9458b1a47872146aee4aaa902ab78acf72422ce2...dfad1bf51cc31ca0f041f75bfb03b073cf7f3284` | 1 |  |  |  |
| 52811237774 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 52811237774 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 52811237774 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **52812203271#1** |  |  | 14 | 1 |  |  |
| 52812203271 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 52812203271 | Atomaton Validate PR / validate | `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` | 2 |  |  |  |
| 52812203271 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52812203271 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52812203271 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 52812203271 | Atomaton Validate PR / validate | `api repos/:repo/compare/9458b1a47872146aee4aaa902ab78acf72422ce2...37166af51b875363cfe678b7b29179c135ea71fa` | 1 |  |  |  |
| 52812203271 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 52812203271 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 52812203271 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 52812203271 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **52812775237#1** |  |  | 30 | 6 |  |  |
| 52812775237 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 52812775237 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 52812775237 | Atomaton Validate PR / validate | `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` | 3 |  |  |  |
| 52812775237 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 52812775237 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 52812775237 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 2 |  |  |  |
| 52812775237 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52812775237 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52812775237 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52812775237 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52812775237 | Atomaton Validate PR / validate | `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/statuses` | 1 |  |  |  |
| 52812775237 | Atomaton Validate PR / validate | `api repos/:repo/compare/9458b1a47872146aee4aaa902ab78acf72422ce2...37166af51b875363cfe678b7b29179c135ea71fa` | 1 |  |  |  |
| 52812775237 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 52812775237 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| **52813052008#1** |  |  | 27 | 6 |  |  |
| 52813052008 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 52813052008 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 52813052008 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 52813052008 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 52813052008 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52813052008 | Atomaton Validate PR / validate | `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` | 2 |  |  |  |
| 52813052008 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52813052008 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52813052008 | Atomaton Validate PR / validate | `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/statuses` | 1 |  |  |  |
| 52813052008 | Atomaton Validate PR / validate | `api repos/:repo/compare/9458b1a47872146aee4aaa902ab78acf72422ce2...37166af51b875363cfe678b7b29179c135ea71fa` | 1 |  |  |  |
| 52813052008 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 52813052008 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |

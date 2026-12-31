# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-31.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 255 | 0.8% | 99 | 3,705 | 11 | 8.3 |
| Last 30 days | 1,666 | 1.3% | 65 | 6,191 | 7 | 8.0 |
| Last year | 1,666 | 1.3% | 65 | 6,191 | 7 | 8.0 |
| All time | 1,666 | 1.3% | 65 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,645 |
| `failed` | 16 |
| `stopped` | 4 |
| `context_limit` | 1 |

## Last 7 days

93 sessions.

**Ran to an end without a report:** 17 of 92 sessions whose last run the core recorded as `completed` — 18.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**131,031,106 tokens** over 121 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.3% of that prompt was served from cache**, over the 119 of 121 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 637,097 | 1,697,371 | 12,102,898 | 20,816,851 | 131,031,106 |
| messages per session | 82 | 135 | 361 | 361 | 8,415 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 41 | 44.1% |
| `engineer` | 24 | 25.8% |
| `atomaton` | 17 | 18.3% |
| `designer` | 7 | 7.5% |
| `architect` | 4 | 4.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,059 | 35 | 1 | 3.3% |
| `bash` | 554 | 37 | 11 | 6.7% |
| `grep` | 402 | 11 | 0 | 2.7% |
| `load_skill` | 166 | 3 | 0 | 1.8% |
| `get_job_log` | 157 | 1 | 0 | 0.6% |
| `check_merge_readiness` | 112 | 0 | 0 | 0% |
| `fetch` | 95 | 10 | 0 | 10.5% |
| `edit` | 80 | 0 | 1 | 0% |
| `get_issue_comments` | 79 | 0 | 0 | 0% |
| `get_pr` | 77 | 0 | 0 | 0% |
| `get_workflow_run` | 60 | 11 | 0 | 18.3% |
| `get_pr_diff` | 54 | 0 | 0 | 0% |
| `commit_and_push` | 51 | 0 | 0 | 0% |
| `read_public_thread` | 47 | 0 | 0 | 0% |
| `list_workflow_runs` | 43 | 0 | 0 | 0% |
| `get_issue` | 35 | 0 | 0 | 0% |
| `glob` | 34 | 1 | 0 | 2.9% |
| `get_check_runs` | 30 | 0 | 0 | 0% |
| `get_pr_reviews` | 29 | 0 | 0 | 0% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `create_pr` | 24 | 1 | 0 | 4.2% |
| `get_branch` | 23 | 0 | 0 | 0% |
| `update_pr` | 22 | 2 | 0 | 9.1% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `list` | 19 | 1 | 0 | 5.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `write` | 18 | 0 | 0 | 0% |
| `merge_base_into_branch` | 17 | 0 | 2 | 0% |
| `list_prs` | 16 | 0 | 0 | 0% |
| `publish_draft` | 16 | 0 | 0 | 0% |
| `merge_pr` | 14 | 1 | 0 | 7.1% |
| `delegate_readonly` | 12 | 2 | 0 | 16.7% |
| `request_close_issue` | 12 | 0 | 0 | 0% |
| `search_code` | 9 | 0 | 0 | 0% |
| `create_sub_issue` | 8 | 0 | 0 | 0% |
| `delegate` | 7 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `create_root_issue` | 3 | 0 | 0 | 0% |
| `launch_sub_agent` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 0 | 0 | 0% |
| `sync_branch` | 2 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 367 | 66.2% |
| `edit` | 125 | 22.6% |
| `open` | 32 | 5.8% |
| `search` | 17 | 3.1% |
| `verify` | 13 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 76 | 45.8% |
| `testing` | 43 | 25.9% |
| `object-design` | 33 | 19.9% |
| `invariant-shape` | 5 | 3% |
| `screenshot` | 5 | 3% |
| `visual-design` | 2 | 1.2% |
| `environment` | 1 | 0.6% |
| `reference-repos` | 1 | 0.6% |

## Last 30 days

619 sessions.

**Ran to an end without a report:** 154 of 612 sessions whose last run the core recorded as `completed` — 25.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**945,727,616 tokens** over 873 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.1% of that prompt was served from cache**, over the 868 of 873 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 462,011 | 2,548,673 | 10,830,366 | 27,016,300 | 945,727,616 |
| messages per session | 78 | 205 | 350 | 1,458 | 61,830 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 231 | 37.3% |
| `engineer` | 185 | 29.9% |
| `atomaton` | 173 | 27.9% |
| `architect` | 18 | 2.9% |
| `designer` | 12 | 1.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,342 | 372 | 218 | 3.3% |
| `read` | 5,781 | 81 | 6 | 1.4% |
| `grep` | 3,213 | 47 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 548 | 45 | 0 | 8.2% |
| `check_merge_readiness` | 485 | 1 | 1 | 0.2% |
| `get_issue_comments` | 477 | 1 | 1 | 0.2% |
| `get_pr` | 440 | 2 | 0 | 0.5% |
| `load_skill` | 434 | 3 | 0 | 0.7% |
| `commit_and_push` | 417 | 27 | 0 | 6.5% |
| `get_check_runs` | 386 | 7 | 0 | 1.8% |
| `get_issue` | 366 | 1 | 0 | 0.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `create_pr` | 301 | 38 | 0 | 12.6% |
| `write` | 299 | 14 | 0 | 4.7% |
| `get_pr_diff` | 247 | 1 | 0 | 0.4% |
| `get_branch` | 219 | 1 | 0 | 0.5% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 199 | 8 | 0 | 4% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `get_job_log` | 174 | 1 | 0 | 0.6% |
| `update_pr` | 118 | 7 | 0 | 5.9% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `search_issues` | 77 | 0 | 0 | 0% |
| `get_workflow_run` | 70 | 11 | 0 | 15.7% |
| `merge_base_into_branch` | 70 | 6 | 3 | 8.6% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `launch_sub_agent` | 63 | 3 | 0 | 4.8% |
| `list_workflow_runs` | 50 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `delegate` | 29 | 1 | 0 | 3.4% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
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
| `other` | 7,625 | 67.2% |
| `edit` | 1,402 | 12.4% |
| `verify` | 975 | 8.6% |
| `search` | 878 | 7.7% |
| `open` | 462 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 300 | 69.1% |
| `testing` | 48 | 11.1% |
| `object-design` | 36 | 8.3% |
| `web-search` | 18 | 4.1% |
| `invariant-shape` | 9 | 2.1% |
| `screenshot` | 6 | 1.4% |
| `environment` | 5 | 1.2% |
| `visual-design` | 5 | 1.2% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

619 sessions.

**Ran to an end without a report:** 154 of 612 sessions whose last run the core recorded as `completed` — 25.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**945,727,616 tokens** over 873 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.1% of that prompt was served from cache**, over the 868 of 873 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 462,011 | 2,548,673 | 10,830,366 | 27,016,300 | 945,727,616 |
| messages per session | 78 | 205 | 350 | 1,458 | 61,830 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 231 | 37.3% |
| `engineer` | 185 | 29.9% |
| `atomaton` | 173 | 27.9% |
| `architect` | 18 | 2.9% |
| `designer` | 12 | 1.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,342 | 372 | 218 | 3.3% |
| `read` | 5,781 | 81 | 6 | 1.4% |
| `grep` | 3,213 | 47 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 548 | 45 | 0 | 8.2% |
| `check_merge_readiness` | 485 | 1 | 1 | 0.2% |
| `get_issue_comments` | 477 | 1 | 1 | 0.2% |
| `get_pr` | 440 | 2 | 0 | 0.5% |
| `load_skill` | 434 | 3 | 0 | 0.7% |
| `commit_and_push` | 417 | 27 | 0 | 6.5% |
| `get_check_runs` | 386 | 7 | 0 | 1.8% |
| `get_issue` | 366 | 1 | 0 | 0.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `create_pr` | 301 | 38 | 0 | 12.6% |
| `write` | 299 | 14 | 0 | 4.7% |
| `get_pr_diff` | 247 | 1 | 0 | 0.4% |
| `get_branch` | 219 | 1 | 0 | 0.5% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 199 | 8 | 0 | 4% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `get_job_log` | 174 | 1 | 0 | 0.6% |
| `update_pr` | 118 | 7 | 0 | 5.9% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `search_issues` | 77 | 0 | 0 | 0% |
| `get_workflow_run` | 70 | 11 | 0 | 15.7% |
| `merge_base_into_branch` | 70 | 6 | 3 | 8.6% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `launch_sub_agent` | 63 | 3 | 0 | 4.8% |
| `list_workflow_runs` | 50 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `delegate` | 29 | 1 | 0 | 3.4% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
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
| `other` | 7,625 | 67.2% |
| `edit` | 1,402 | 12.4% |
| `verify` | 975 | 8.6% |
| `search` | 878 | 7.7% |
| `open` | 462 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 300 | 69.1% |
| `testing` | 48 | 11.1% |
| `object-design` | 36 | 8.3% |
| `web-search` | 18 | 4.1% |
| `invariant-shape` | 9 | 2.1% |
| `screenshot` | 6 | 1.4% |
| `environment` | 5 | 1.2% |
| `visual-design` | 5 | 1.2% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## All time

652 sessions.

**Ran to an end without a report:** 154 of 612 sessions whose last run the core recorded as `completed` — 25.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 33 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**945,727,616 tokens** over 873 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.1% of that prompt was served from cache**, over the 868 of 873 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 462,011 | 2,548,673 | 10,830,366 | 27,016,300 | 945,727,616 |
| messages per session | 75 | 202 | 350 | 1,458 | 62,028 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 244 | 37.4% |
| `engineer` | 201 | 30.8% |
| `atomaton` | 174 | 26.7% |
| `architect` | 18 | 2.8% |
| `designer` | 13 | 2% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,342 | 372 | 218 | 3.3% |
| `read` | 5,781 | 81 | 6 | 1.4% |
| `grep` | 3,213 | 47 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 548 | 45 | 0 | 8.2% |
| `check_merge_readiness` | 485 | 1 | 1 | 0.2% |
| `get_issue_comments` | 477 | 1 | 1 | 0.2% |
| `get_pr` | 440 | 2 | 0 | 0.5% |
| `load_skill` | 434 | 3 | 0 | 0.7% |
| `commit_and_push` | 417 | 27 | 0 | 6.5% |
| `get_check_runs` | 386 | 7 | 0 | 1.8% |
| `get_issue` | 366 | 1 | 0 | 0.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `create_pr` | 301 | 38 | 0 | 12.6% |
| `write` | 299 | 14 | 0 | 4.7% |
| `get_pr_diff` | 247 | 1 | 0 | 0.4% |
| `get_branch` | 219 | 1 | 0 | 0.5% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 199 | 8 | 0 | 4% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `get_job_log` | 174 | 1 | 0 | 0.6% |
| `update_pr` | 118 | 7 | 0 | 5.9% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `search_issues` | 77 | 0 | 0 | 0% |
| `get_workflow_run` | 70 | 11 | 0 | 15.7% |
| `merge_base_into_branch` | 70 | 6 | 3 | 8.6% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `launch_sub_agent` | 63 | 3 | 0 | 4.8% |
| `list_workflow_runs` | 50 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `delegate` | 29 | 1 | 0 | 3.4% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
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
| `other` | 7,625 | 67.2% |
| `edit` | 1,402 | 12.4% |
| `verify` | 975 | 8.6% |
| `search` | 878 | 7.7% |
| `open` | 462 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 300 | 69.1% |
| `testing` | 48 | 11.1% |
| `object-design` | 36 | 8.3% |
| `web-search` | 18 | 4.1% |
| `invariant-shape` | 9 | 2.1% |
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
| `atomaton-github-mcp/check_merge_readiness` | 71 | 652 | 9.2 | `pr view` 79, `api repos/:repo/actions/runs` 71, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 71, `api repos/:repo/issues/:n/comments` 71, `api repos/:repo/pulls/:n/files` 71, `api graphql` 68, `api repos/:repo/rules/branches/main` 68, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `run list` 1 |
| `atomaton-github-mcp/get_issue_comments` | 104 | 354 | 3.4 | `api graphql` 250, `issue view` 104 |
| `atomaton-github-mcp/merge_pr` | 14 | 297 | 21.2 | `api repos/:repo/issues/:n/comments` 76, `api graphql` 44, `workflow run` 21, `api repos/:repo/issues/:n` 19, `pr view` 15, `api repos/:repo/actions/runs` 13, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 13, `api repos/:repo/pulls/:n/files` 13, `api repos/:repo/rules/branches/main` 12, `api repos/:repo/pulls` 9, `pr merge` 9, `workflow view` 8, `api repos/:repo/collaborators/yuma-seno/permission` 5, `issue comment` 4, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/create_pr` | 20 | 228 | 11.4 | `api repos/:repo/issues/:n/comments` 55, `api graphql` 19, `api repos/:repo/issues/:n` 19, `api repos/:repo/issues/comments/:n` 19, `api repos/:repo/collaborators` 18, `api repos/:repo/pulls/:n/files` 18, `issue comment` 18, `pr create` 18, `run list` 18, `workflow run` 18, `api repos/:repo/actions/runs/:n/jobs` 6, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/pulls` 1 |
| `atomaton-search-mcp/search_issues` | 19 | 197 | 10.4 | `api repos/:repo/issues/:n/comments` 101, `api repos/:repo/issues` 48, `api repos/:repo/issues/comments` 35, `api rate_limit` 5, `api graphql` 3, `api repos/:repo/issues/:n` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-mcp/get_issue` | 50 | 194 | 3.9 | `api graphql` 144, `issue view` 50 |
| `atomaton-github-mcp/get_job_log` | 186 | 186 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 186 |
| `atomaton-github-mcp/commit_and_push` | 43 | 175 | 4.1 | `pr list` 43, `api repos/:repo/issues/:n/comments` 22, `api repos/:repo/pulls/:n/files` 22, `run list` 22, `workflow run` 22, `api graphql` 19, `api repos/:repo/actions/runs/:n/jobs` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-mcp/request_close_issue` | 12 | 112 | 9.3 | `api graphql` 36, `api repos/:repo/issues/:n` 22, `issue comment` 13, `issue view` 12, `api repos/:repo/issues/:n/comments` 11, `issue close` 4, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_workflow_run` | 55 | 110 | 2.0 | `api repos/:repo/actions/runs/:n` 55, `api repos/:repo/actions/runs/:n/jobs` 55 |
| `atomaton-github-public-mcp/read_public_thread` | 43 | 91 | 2.1 | `api repos/:repo/issues/:n` 43, `api repos/:repo/issues/:n/comments` 43, `api repos/:repo/pulls/:n/reviews` 5 |
| `atomaton-github-mcp/update_pr` | 19 | 90 | 4.7 | `api repos/:repo/collaborators` 18, `api repos/:repo/issues/:n` 18, `api repos/:repo/issues/:n/comments` 18, `pr edit` 18, `pr view` 18 |
| `atomaton-github-mcp/merge_base_into_branch` | 16 | 76 | 4.8 | `pr view` 14, `pr list` 11, `api repos/:repo/issues/:n/comments` 10, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api repos/:repo/actions/runs/:n/jobs` 7, `api graphql` 4 |
| `atomaton-github-mcp/get_pr` | 75 | 75 | 1.0 | `pr view` 75 |
| `atomaton-github-public-mcp/search_public_issues` | 26 | 52 | 2.0 | `api rate_limit` 26, `api search/issues` 26 |
| `atomaton-github-mcp/get_pr_diff` | 49 | 49 | 1.0 | `api repos/:repo/pulls/:n` 49 |
| `atomaton-github-mcp/create_root_issue` | 3 | 45 | 15.0 | `api repos/:repo/issues/:n/comments` 15, `api graphql` 9, `api repos/:repo/issues/:n` 6, `issue list` 6, `api repos/:repo/collaborators` 3, `issue create` 3, `workflow run` 3 |
| `atomaton-github-mcp/get_pr_reviews` | 35 | 35 | 1.0 | `pr view` 35 |
| `atomaton-mcp-server/launch_sub_agent` | 2 | 27 | 13.5 | `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `issue comment` 1, `issue edit` 1, `label create` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_workflow_runs` | 26 | 26 | 1.0 | `api repos/:repo/actions/runs` 16, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/get_branch` | 17 | 17 | 1.0 | `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/list_prs` | 12 | 17 | 1.4 | `pr list` 12, `api graphql` 5 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_check_runs` | 10 | 10 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/create_sub_issue` | 1 | 9 | 9.0 | `api graphql` 3, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/:n` 1, `api repos/:repo/issues/:n/comments` 1, `issue create` 1, `issue list` 1, `label create` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 1184 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 529 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 383 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 261 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 176 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 82 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 79 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 38 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 16 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 16 | 0 | 0.0 |  |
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
| **Atomaton Runner** | (all) | 816 |
| Atomaton Runner | `run list` | 228 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 161 |
| Atomaton Runner | `api graphql` | 112 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 72 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 53 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 49 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 33 |
| Atomaton Runner | `api rate_limit` | 8 |
| Atomaton Runner | `issue view` | 6 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 4 |
| Atomaton Runner | `api repos/:repo/collaborators` | 4 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 4 |
| Atomaton Runner | `api repos/:repo/pulls` | 4 |
| Atomaton Runner | `pr list` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 3 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 3 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 3 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 3 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 3 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 3 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 3 |
| Atomaton Runner | `api repos/:repo/issues` | 3 |
| Atomaton Runner | `workflow run` | 3 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/15cfb451101874b4c713204f974e9eb3f7a61337/images/:n/lanes.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/760c1c764744a73fa0fa8810d78ee6d7d7b47ccf/images/:n/nest.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-card-rich.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-screen.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/lanes.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/tree-page.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map-focus.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map.png` | 2 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Runner | `label create` | 1 |
| **Atomaton Manual Comment** | (all) | 362 |
| Atomaton Manual Comment | `run list` | 84 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 73 |
| Atomaton Manual Comment | `api graphql` | 52 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 42 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 26 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 18 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 14 |
| Atomaton Manual Comment | `api rate_limit` | 4 |
| Atomaton Manual Comment | `pr list` | 3 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 2 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 2 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 2 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 2 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 2 |
| Atomaton Manual Comment | `api repos/:repo/pulls` | 2 |
| Atomaton Manual Comment | `issue comment` | 2 |
| Atomaton Manual Comment | `label create` | 2 |
| Atomaton Manual Comment | `workflow run` | 2 |
| **Atomaton Patrol** | (all) | 107 |
| Atomaton Patrol | `api graphql` | 32 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 24 |
| Atomaton Patrol | `api rate_limit` | 9 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 9 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 8 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| **Atomaton Sub-Issue Closed** | (all) | 55 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/comments` | 38 |
| Atomaton Sub-Issue Closed | `api graphql` | 8 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n` | 4 |
| Atomaton Sub-Issue Closed | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` | 1 |
| Atomaton Sub-Issue Closed | `pr list` | 1 |
| **Atomaton Entry** | (all) | 2 |
| Atomaton Entry | `api repos/:repo/issues/:n` | 2 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |

Total: 1344 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-31 03:00 | 3 | 123 | 24 | Atomaton Patrol: 121, Atomaton New Release: 2 |
| 2026-12-31 04:00 | 3 | 123 | 24 | Atomaton Patrol: 121, Atomaton New Release: 2 |
| 2026-12-31 05:00 | 3 | 123 | 24 | Atomaton Patrol: 121, Atomaton New Release: 2 |
| 2026-12-31 06:00 | 11 | 242 | 31 | Atomaton Patrol: 137, Atomaton Validate PR: 57, Atomaton PR Closed: 13, Atomaton Check: 7, Atomaton Update: 19, Atomaton Deploy: 4, Atomaton Deploy Entry: 1, Atomaton New Release: 4 |
| 2026-12-31 07:00 | 13 | 1151 | 335 | Atomaton Patrol: 143, Atomaton Manual Comment: 362, Atomaton New Release: 2, Atomaton Entry: 2, Atomaton Sub-Issue Closed: 55, Atomaton Runner: 587 |
| 2026-12-31 08:00 | 2 | 241 | 63 | Atomaton Runner: 229, Atomaton Patrol: 12 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-31 03:00 | 4986 / 5000 | 4988 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 04:00 | 4981 / 5000 | 4984 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 05:00 | 4986 / 5000 | 4987 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 06:00 | 4979 / 5000 | 4973 / 5000 | 30 / 30 | 10 / 10 | 4972 / 5000 | 4917 / 5000 |
| 2026-12-31 07:00 | 4881 / 5000 | 4910 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 08:00 | 4854 / 5000 | 4866 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **52915452948#1** |  |  | 39 | 5 |  |  |
| 52915452948 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 52915452948 | Atomaton Validate PR / machinery | `api repos/:repo/compare/4e08adac2ebabf8b05e60d047fb533bf1985a675...fe39e7871794fd1629e204c643d42935d06db2cb` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 5 |  |  |  |
| 52915452948 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 52915452948 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 52915452948 | Atomaton Validate PR / validate | `api repos/:repo/commits/fe39e7871794fd1629e204c643d42935d06db2cb/check-runs` | 2 |  |  |  |
| 52915452948 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52915452948 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / validate | `api repos/:repo/commits/fe39e7871794fd1629e204c643d42935d06db2cb/statuses` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / validate | `api repos/:repo/compare/4e08adac2ebabf8b05e60d047fb533bf1985a675...fe39e7871794fd1629e204c643d42935d06db2cb` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / auto-merge | `pr view` | 2 |  |  |  |
| 52915452948 | Atomaton Validate PR / auto-merge | `api rate_limit` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/fe39e7871794fd1629e204c643d42935d06db2cb/check-runs` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/fe39e7871794fd1629e204c643d42935d06db2cb/statuses` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / auto-merge | `api repos/:repo/compare/main...fe39e7871794fd1629e204c643d42935d06db2cb` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / auto-merge | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / auto-merge | `api repos/:repo/pulls` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / auto-merge | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / auto-merge | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 52915452948 | Atomaton Validate PR / auto-merge | `pr merge` | 1 |  |  |  |
| **52915691974#1** |  |  | 13 | 1 |  |  |
| 52915691974 | Atomaton PR Closed / freeze-guard | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52915691974 | Atomaton PR Closed / freeze-guard | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52915691974 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52915691974 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 52915691974 | Atomaton PR Closed / reinvoke-origin-agent | `pr view` | 1 |  |  |  |
| 52915691974 | Atomaton PR Closed / stop-run | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52915691974 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/commits/fe39e7871794fd1629e204c643d42935d06db2cb/check-runs` | 1 |  |  |  |
| 52915691974 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 52915691974 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 52915691974 | Atomaton PR Closed / strip-turn-labels | `pr view` | 1 |  |  |  |
| **52915692053#1** |  |  | 1 | 0 |  |  |
| 52915692053 | Atomaton Deploy Entry / hand-off | `workflow run` | 1 |  |  |  |
| **52915715117#1** |  |  | 4 | 0 |  |  |
| 52915715117 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/4e08adac2ebabf8b05e60d047fb533bf1985a675...16805f2d0acd0babe18f4d07d1082afd5b47a445` | 1 |  |  |  |
| 52915715117 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 52915715117 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 52915715117 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| **52917571927#1** |  |  | 89 | 12 | 41 | 10 |
| 52917571927 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52917571927 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 18 |  |  |  |
| 52917571927 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52917571927 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52917571927 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52917571927 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 15 |  |  |  |
| 52917571927 | Atomaton Patrol / patrol | `api graphql` | 6 |  |  |  |
| 52917571927 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52917571927 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52917571927 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52917571927 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52917571927 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52917571927 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52917571927 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52917571927 | Atomaton Patrol / dashboard | `api graphql` | 24 |  |  |  |
| 52917571927 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52920445129#1** |  |  | 48 | 12 | 8 | 3 |
| 52920445129 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52920445129 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52920445129 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52920445129 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 52920445129 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52920445129 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 15 |  |  |  |
| 52920445129 | Atomaton Patrol / patrol | `api graphql` | 6 |  |  |  |
| 52920445129 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52920445129 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52920445129 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52920445129 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52920445129 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52920445129 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52920445129 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52920445129 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52921509392#1** |  |  | 2 | 0 |  |  |
| 52921509392 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 52921509392 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **52923338711#1** |  |  | 152 | 47 | 29 | 13 |
| 52923338711 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 52923338711 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 52923338711 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 52923338711 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52923338711 | Atomaton Manual Comment / parse | `api graphql` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/comments` | 28 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `run list` | 28 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api graphql` | 22 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n` | 17 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api repos/:repo/issues/comments/:n` | 5 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api rate_limit` | 2 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `label create` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `pr list` | 1 |  |  |  |
| 52923338711 | Atomaton Manual Comment / run | `workflow run` | 1 |  |  |  |
| **52923976086#1** |  |  | 30 | 6 |  |  |
| 52923976086 | Atomaton Manual Comment / parse | `run list` | 8 |  |  |  |
| 52923976086 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 7 |  |  |  |
| 52923976086 | Atomaton Manual Comment / parse | `api graphql` | 5 |  |  |  |
| 52923976086 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 52923976086 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52923976086 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52923976086 | Atomaton Manual Comment / parse | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52923976086 | Atomaton Manual Comment / parse | `pr list` | 1 |  |  |  |
| **52924172921#1** |  |  | 95 | 26 | 16 | 20 |
| 52924172921 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 3 |  |  |  |
| 52924172921 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52924172921 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52924172921 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52924172921 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52924172921 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 24 |  |  |  |
| 52924172921 | Atomaton Patrol / patrol | `api graphql` | 8 |  |  |  |
| 52924172921 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 8 |  |  |  |
| 52924172921 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 4 |  |  |  |
| 52924172921 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52924172921 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52924172921 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52924172921 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52924172921 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52924172921 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52924172921 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 52924172921 | Atomaton Patrol / dashboard | `api graphql` | 24 |  |  |  |
| 52924172921 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52924217716#1** |  |  | 1 | 0 |  |  |
| 52924217716 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 1 |  |  |  |
| **52924218261#1** |  |  | 55 | 28 |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / branch-guard | `api graphql` | 1 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / branch-guard | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / branch-guard | `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` | 1 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / branch-guard | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / branch-guard | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / stop-run | `api graphql` | 3 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / stop-run | `pr list` | 1 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / dashboard | `api graphql` | 2 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / check | `api graphql` | 1 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/issues/:n/comments` | 34 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / prune | `api graphql` | 1 |  |  |  |
| 52924218261 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| **52923771633#1** |  |  | 192 | 61 | 51 | 36 |
| 52923771633 | Atomaton Runner / run | `run list` | 60 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 36 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api graphql` | 25 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 20 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 14 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 13 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 52923771633 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **52924952480#1** |  |  | 160 | 47 | -108 | 8 |
| 52924952480 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 52924952480 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 52924952480 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 52924952480 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52924952480 | Atomaton Manual Comment / parse | `api graphql` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `run list` | 32 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/comments` | 29 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api graphql` | 22 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n` | 17 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api repos/:repo/actions/runs/:n` | 6 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api repos/:repo/issues/comments/:n` | 6 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api rate_limit` | 2 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `issue comment` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `label create` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `pr list` | 1 |  |  |  |
| 52924952480 | Atomaton Manual Comment / run | `workflow run` | 1 |  |  |  |
| **52926177443#1** |  |  | 1 | 0 |  |  |
| 52926177443 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 1 |  |  |  |
| **52926187142#1** |  |  | 20 | 2 |  |  |
| 52926187142 | Atomaton Manual Comment / parse | `run list` | 8 |  |  |  |
| 52926187142 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 52926187142 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 52926187142 | Atomaton Manual Comment / parse | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52926187142 | Atomaton Manual Comment / parse | `api graphql` | 1 |  |  |  |
| 52926187142 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52926187142 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 52926187142 | Atomaton Manual Comment / parse | `issue comment` | 1 |  |  |  |
| **52925445604#1** |  |  | 219 | 61 | 32 | 11 |
| 52925445604 | Atomaton Runner / run | `run list` | 68 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 44 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api graphql` | 22 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 16 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 16 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 15 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/15cfb451101874b4c713204f974e9eb3f7a61337/images/:n/lanes.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/760c1c764744a73fa0fa8810d78ee6d7d7b47ccf/images/:n/nest.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-card-rich.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-screen.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/lanes.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/tree-page.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map-focus.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52925445604 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52926450658#1** |  |  | 176 | 45 | 25 | 17 |
| 52926450658 | Atomaton Runner / run | `api graphql` | 41 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 35 |  |  |  |
| 52926450658 | Atomaton Runner / run | `run list` | 32 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 17 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 9 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 7 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 6 |  |  |  |
| 52926450658 | Atomaton Runner / run | `issue view` | 6 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api repos/:repo/issues` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52926450658 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52927001735#1** |  |  | 229 | 63 | 30 | 11 |
| 52927001735 | Atomaton Runner / run | `run list` | 68 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 46 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api graphql` | 24 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 19 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 16 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 15 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 9 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api repos/:repo/issues` | 2 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/15cfb451101874b4c713204f974e9eb3f7a61337/images/:n/lanes.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/760c1c764744a73fa0fa8810d78ee6d7d7b47ccf/images/:n/nest.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-card-rich.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-screen.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/lanes.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/tree-page.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map-focus.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52927001735 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52928305230#1** |  |  | 12 | 0 | 10 | 0 |
| 52928305230 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52928305230 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 6 |  |  |  |
| 52928305230 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52928305230 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52928305230 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |

# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-31.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 260 | 0.8% | 99 | 3,705 | 11 | 8.5 |
| Last 30 days | 1,671 | 1.3% | 65 | 6,191 | 7 | 8.0 |
| Last year | 1,671 | 1.3% | 65 | 6,191 | 7 | 8.0 |
| All time | 1,671 | 1.3% | 65 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,650 |
| `failed` | 16 |
| `stopped` | 4 |
| `context_limit` | 1 |

## Last 7 days

96 sessions.

**Ran to an end without a report:** 17 of 95 sessions whose last run the core recorded as `completed` — 17.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**131,456,835 tokens** over 122 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.3% of that prompt was served from cache**, over the 120 of 122 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 637,097 | 1,697,371 | 12,102,898 | 20,816,851 | 131,456,835 |
| messages per session | 82 | 135 | 361 | 361 | 8,594 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 42 | 43.8% |
| `engineer` | 26 | 27.1% |
| `atomaton` | 17 | 17.7% |
| `designer` | 7 | 7.3% |
| `architect` | 4 | 4.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,065 | 36 | 1 | 3.4% |
| `bash` | 586 | 38 | 11 | 6.5% |
| `grep` | 404 | 11 | 0 | 2.7% |
| `load_skill` | 172 | 3 | 0 | 1.7% |
| `get_job_log` | 163 | 1 | 0 | 0.6% |
| `check_merge_readiness` | 113 | 0 | 0 | 0% |
| `fetch` | 95 | 10 | 0 | 10.5% |
| `get_issue_comments` | 87 | 0 | 0 | 0% |
| `edit` | 80 | 0 | 1 | 0% |
| `get_pr` | 77 | 0 | 0 | 0% |
| `get_workflow_run` | 62 | 11 | 0 | 17.7% |
| `commit_and_push` | 54 | 0 | 0 | 0% |
| `get_pr_diff` | 54 | 0 | 0 | 0% |
| `read_public_thread` | 47 | 0 | 0 | 0% |
| `list_workflow_runs` | 43 | 0 | 0 | 0% |
| `get_issue` | 36 | 0 | 0 | 0% |
| `glob` | 34 | 1 | 0 | 2.9% |
| `get_check_runs` | 30 | 0 | 0 | 0% |
| `get_pr_reviews` | 29 | 0 | 0 | 0% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `create_pr` | 26 | 1 | 0 | 3.8% |
| `get_branch` | 23 | 0 | 0 | 0% |
| `update_pr` | 23 | 2 | 0 | 8.7% |
| `write` | 23 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `list` | 19 | 1 | 0 | 5.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `merge_base_into_branch` | 18 | 0 | 2 | 0% |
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
| `launch_sub_agent` | 4 | 0 | 0 | 0% |
| `create_root_issue` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 0 | 0 | 0% |
| `sync_branch` | 2 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 392 | 66.9% |
| `edit` | 132 | 22.5% |
| `open` | 32 | 5.5% |
| `search` | 17 | 2.9% |
| `verify` | 13 | 2.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 77 | 44.8% |
| `testing` | 46 | 26.7% |
| `object-design` | 35 | 20.3% |
| `invariant-shape` | 5 | 2.9% |
| `screenshot` | 5 | 2.9% |
| `visual-design` | 2 | 1.2% |
| `environment` | 1 | 0.6% |
| `reference-repos` | 1 | 0.6% |

## Last 30 days

622 sessions.

**Ran to an end without a report:** 154 of 615 sessions whose last run the core recorded as `completed` — 25%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**946,153,345 tokens** over 874 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.1% of that prompt was served from cache**, over the 869 of 874 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 462,011 | 2,548,673 | 10,830,366 | 27,016,300 | 946,153,345 |
| messages per session | 78 | 204 | 350 | 1,458 | 62,009 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 232 | 37.3% |
| `engineer` | 187 | 30.1% |
| `atomaton` | 173 | 27.8% |
| `architect` | 18 | 2.9% |
| `designer` | 12 | 1.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,374 | 373 | 218 | 3.3% |
| `read` | 5,787 | 82 | 6 | 1.4% |
| `grep` | 3,215 | 47 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 548 | 45 | 0 | 8.2% |
| `check_merge_readiness` | 486 | 1 | 1 | 0.2% |
| `get_issue_comments` | 485 | 1 | 1 | 0.2% |
| `get_pr` | 440 | 2 | 0 | 0.5% |
| `load_skill` | 440 | 3 | 0 | 0.7% |
| `commit_and_push` | 420 | 27 | 0 | 6.4% |
| `get_check_runs` | 386 | 7 | 0 | 1.8% |
| `get_issue` | 367 | 1 | 0 | 0.3% |
| `write` | 304 | 14 | 0 | 4.6% |
| `create_pr` | 303 | 38 | 0 | 12.5% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 247 | 1 | 0 | 0.4% |
| `get_branch` | 219 | 1 | 0 | 0.5% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 199 | 8 | 0 | 4% |
| `get_job_log` | 180 | 1 | 0 | 0.6% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `update_pr` | 119 | 7 | 0 | 5.9% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `search_issues` | 77 | 0 | 0 | 0% |
| `get_workflow_run` | 72 | 11 | 0 | 15.3% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `launch_sub_agent` | 64 | 3 | 0 | 4.7% |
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
| `other` | 7,650 | 67.3% |
| `edit` | 1,409 | 12.4% |
| `verify` | 975 | 8.6% |
| `search` | 878 | 7.7% |
| `open` | 462 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 301 | 68.4% |
| `testing` | 51 | 11.6% |
| `object-design` | 38 | 8.6% |
| `web-search` | 18 | 4.1% |
| `invariant-shape` | 9 | 2% |
| `screenshot` | 6 | 1.4% |
| `environment` | 5 | 1.1% |
| `visual-design` | 5 | 1.1% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

622 sessions.

**Ran to an end without a report:** 154 of 615 sessions whose last run the core recorded as `completed` — 25%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**946,153,345 tokens** over 874 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.1% of that prompt was served from cache**, over the 869 of 874 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 462,011 | 2,548,673 | 10,830,366 | 27,016,300 | 946,153,345 |
| messages per session | 78 | 204 | 350 | 1,458 | 62,009 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 232 | 37.3% |
| `engineer` | 187 | 30.1% |
| `atomaton` | 173 | 27.8% |
| `architect` | 18 | 2.9% |
| `designer` | 12 | 1.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,374 | 373 | 218 | 3.3% |
| `read` | 5,787 | 82 | 6 | 1.4% |
| `grep` | 3,215 | 47 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 548 | 45 | 0 | 8.2% |
| `check_merge_readiness` | 486 | 1 | 1 | 0.2% |
| `get_issue_comments` | 485 | 1 | 1 | 0.2% |
| `get_pr` | 440 | 2 | 0 | 0.5% |
| `load_skill` | 440 | 3 | 0 | 0.7% |
| `commit_and_push` | 420 | 27 | 0 | 6.4% |
| `get_check_runs` | 386 | 7 | 0 | 1.8% |
| `get_issue` | 367 | 1 | 0 | 0.3% |
| `write` | 304 | 14 | 0 | 4.6% |
| `create_pr` | 303 | 38 | 0 | 12.5% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 247 | 1 | 0 | 0.4% |
| `get_branch` | 219 | 1 | 0 | 0.5% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 199 | 8 | 0 | 4% |
| `get_job_log` | 180 | 1 | 0 | 0.6% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `update_pr` | 119 | 7 | 0 | 5.9% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `search_issues` | 77 | 0 | 0 | 0% |
| `get_workflow_run` | 72 | 11 | 0 | 15.3% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `launch_sub_agent` | 64 | 3 | 0 | 4.7% |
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
| `other` | 7,650 | 67.3% |
| `edit` | 1,409 | 12.4% |
| `verify` | 975 | 8.6% |
| `search` | 878 | 7.7% |
| `open` | 462 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 301 | 68.4% |
| `testing` | 51 | 11.6% |
| `object-design` | 38 | 8.6% |
| `web-search` | 18 | 4.1% |
| `invariant-shape` | 9 | 2% |
| `screenshot` | 6 | 1.4% |
| `environment` | 5 | 1.1% |
| `visual-design` | 5 | 1.1% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## All time

655 sessions.

**Ran to an end without a report:** 154 of 615 sessions whose last run the core recorded as `completed` — 25%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 33 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**946,153,345 tokens** over 874 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.1% of that prompt was served from cache**, over the 869 of 874 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 462,011 | 2,548,673 | 10,830,366 | 27,016,300 | 946,153,345 |
| messages per session | 75 | 202 | 350 | 1,458 | 62,207 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 245 | 37.4% |
| `engineer` | 203 | 31% |
| `atomaton` | 174 | 26.6% |
| `architect` | 18 | 2.7% |
| `designer` | 13 | 2% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,374 | 373 | 218 | 3.3% |
| `read` | 5,787 | 82 | 6 | 1.4% |
| `grep` | 3,215 | 47 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 548 | 45 | 0 | 8.2% |
| `check_merge_readiness` | 486 | 1 | 1 | 0.2% |
| `get_issue_comments` | 485 | 1 | 1 | 0.2% |
| `get_pr` | 440 | 2 | 0 | 0.5% |
| `load_skill` | 440 | 3 | 0 | 0.7% |
| `commit_and_push` | 420 | 27 | 0 | 6.4% |
| `get_check_runs` | 386 | 7 | 0 | 1.8% |
| `get_issue` | 367 | 1 | 0 | 0.3% |
| `write` | 304 | 14 | 0 | 4.6% |
| `create_pr` | 303 | 38 | 0 | 12.5% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 247 | 1 | 0 | 0.4% |
| `get_branch` | 219 | 1 | 0 | 0.5% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 199 | 8 | 0 | 4% |
| `get_job_log` | 180 | 1 | 0 | 0.6% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `update_pr` | 119 | 7 | 0 | 5.9% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `search_issues` | 77 | 0 | 0 | 0% |
| `get_workflow_run` | 72 | 11 | 0 | 15.3% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `launch_sub_agent` | 64 | 3 | 0 | 4.7% |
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
| `other` | 7,650 | 67.3% |
| `edit` | 1,409 | 12.4% |
| `verify` | 975 | 8.6% |
| `search` | 878 | 7.7% |
| `open` | 462 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 301 | 68.4% |
| `testing` | 51 | 11.6% |
| `object-design` | 38 | 8.6% |
| `web-search` | 18 | 4.1% |
| `invariant-shape` | 9 | 2% |
| `screenshot` | 6 | 1.4% |
| `environment` | 5 | 1.1% |
| `visual-design` | 5 | 1.1% |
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
| `atomaton-github-mcp/check_merge_readiness` | 72 | 662 | 9.2 | `pr view` 80, `api repos/:repo/actions/runs` 72, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 72, `api repos/:repo/issues/:n/comments` 72, `api repos/:repo/pulls/:n/files` 72, `api graphql` 70, `api repos/:repo/rules/branches/main` 68, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/rules/branches/atomaton/issue-543` 1, `run list` 1 |
| `atomaton-github-mcp/get_issue_comments` | 112 | 394 | 3.5 | `api graphql` 282, `issue view` 112 |
| `atomaton-github-mcp/merge_pr` | 14 | 297 | 21.2 | `api repos/:repo/issues/:n/comments` 76, `api graphql` 44, `workflow run` 21, `api repos/:repo/issues/:n` 19, `pr view` 15, `api repos/:repo/actions/runs` 13, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 13, `api repos/:repo/pulls/:n/files` 13, `api repos/:repo/rules/branches/main` 12, `api repos/:repo/pulls` 9, `pr merge` 9, `workflow view` 8, `api repos/:repo/collaborators/yuma-seno/permission` 5, `issue comment` 4, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/create_pr` | 21 | 264 | 12.6 | `api repos/:repo/issues/:n/comments` 63, `api graphql` 30, `api repos/:repo/issues/:n` 26, `api repos/:repo/issues/comments/:n` 20, `api repos/:repo/collaborators` 19, `api repos/:repo/pulls/:n/files` 19, `issue comment` 19, `pr create` 19, `run list` 19, `workflow run` 19, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/pulls` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 1 |
| `atomaton-search-mcp/search_issues` | 19 | 197 | 10.4 | `api repos/:repo/issues/:n/comments` 101, `api repos/:repo/issues` 48, `api repos/:repo/issues/comments` 35, `api rate_limit` 5, `api graphql` 3, `api repos/:repo/issues/:n` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-mcp/get_issue` | 50 | 194 | 3.9 | `api graphql` 144, `issue view` 50 |
| `atomaton-github-mcp/get_job_log` | 192 | 192 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 192 |
| `atomaton-github-mcp/commit_and_push` | 44 | 189 | 4.3 | `pr list` 44, `api graphql` 24, `api repos/:repo/issues/:n/comments` 24, `api repos/:repo/pulls/:n/files` 22, `run list` 22, `workflow run` 22, `api repos/:repo/actions/runs/:n/jobs` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/issues/:n` 2, `api repos/:repo/pulls` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/refs` 1 |
| `atomaton-github-mcp/get_workflow_run` | 57 | 114 | 2.0 | `api repos/:repo/actions/runs/:n` 57, `api repos/:repo/actions/runs/:n/jobs` 57 |
| `atomaton-github-mcp/request_close_issue` | 12 | 112 | 9.3 | `api graphql` 36, `api repos/:repo/issues/:n` 22, `issue comment` 13, `issue view` 12, `api repos/:repo/issues/:n/comments` 11, `issue close` 4, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `workflow run` 1 |
| `atomaton-github-mcp/create_sub_issue` | 8 | 94 | 11.8 | `api graphql` 31, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 8, `issue create` 8, `issue list` 8, `label create` 8, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-public-mcp/read_public_thread` | 43 | 91 | 2.1 | `api repos/:repo/issues/:n` 43, `api repos/:repo/issues/:n/comments` 43, `api repos/:repo/pulls/:n/reviews` 5 |
| `atomaton-github-mcp/update_pr` | 19 | 90 | 4.7 | `api repos/:repo/collaborators` 18, `api repos/:repo/issues/:n` 18, `api repos/:repo/issues/:n/comments` 18, `pr edit` 18, `pr view` 18 |
| `atomaton-github-mcp/merge_base_into_branch` | 17 | 83 | 4.9 | `pr view` 14, `pr list` 12, `api repos/:repo/issues/:n/comments` 11, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api graphql` 7, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/issues/:n` 1 |
| `atomaton-github-mcp/get_pr` | 75 | 75 | 1.0 | `pr view` 75 |
| `atomaton-mcp-server/launch_sub_agent` | 4 | 61 | 15.3 | `api graphql` 15, `api repos/:repo/issues/:n/comments` 13, `api repos/:repo/issues/:n` 10, `issue comment` 5, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 4, `api repos/:repo/collaborators/yuma-seno/permission` 3, `workflow run` 3, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/git/ref/heads/atomaton/issue-543` 2, `workflow view` 2, `issue edit` 1, `label create` 1 |
| `atomaton-github-public-mcp/search_public_issues` | 26 | 52 | 2.0 | `api rate_limit` 26, `api search/issues` 26 |
| `atomaton-github-mcp/get_pr_diff` | 49 | 49 | 1.0 | `api repos/:repo/pulls/:n` 49 |
| `atomaton-github-mcp/create_root_issue` | 3 | 45 | 15.0 | `api repos/:repo/issues/:n/comments` 15, `api graphql` 9, `api repos/:repo/issues/:n` 6, `issue list` 6, `api repos/:repo/collaborators` 3, `issue create` 3, `workflow run` 3 |
| `atomaton-github-mcp/get_pr_reviews` | 35 | 35 | 1.0 | `pr view` 35 |
| `atomaton-github-mcp/list_workflow_runs` | 26 | 26 | 1.0 | `api repos/:repo/actions/runs` 16, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/get_branch` | 17 | 17 | 1.0 | `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/list_prs` | 12 | 17 | 1.4 | `pr list` 12, `api graphql` 5 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_check_runs` | 10 | 10 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 1188 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 546 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 385 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 265 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 183 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 82 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 79 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 38 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 18 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 17 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 16 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-attachments-mcp/publish_draft` | 12 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 10 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 8 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 6 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 5 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 4 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 2 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 1378 |
| Atomaton Runner | `api graphql` | 290 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 279 |
| Atomaton Runner | `run list` | 249 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 145 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 60 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 55 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 46 |
| Atomaton Runner | `api repos/:repo/collaborators` | 15 |
| Atomaton Runner | `api rate_limit` | 14 |
| Atomaton Runner | `issue view` | 14 |
| Atomaton Runner | `label create` | 9 |
| Atomaton Runner | `pr list` | 9 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 8 |
| Atomaton Runner | `api repos/:repo/pulls` | 8 |
| Atomaton Runner | `pr view` | 8 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 7 |
| Atomaton Runner | `issue create` | 7 |
| Atomaton Runner | `issue list` | 7 |
| Atomaton Runner | `workflow run` | 7 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 6 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 5 |
| Atomaton Runner | `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/rules/branches/atomaton/issue-543` | 5 |
| Atomaton Runner | `issue comment` | 5 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 4 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 3 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 3 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` | 3 |
| Atomaton Runner | `api repos/:repo/issues` | 3 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/15cfb451101874b4c713204f974e9eb3f7a61337/images/:n/lanes.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/760c1c764744a73fa0fa8810d78ee6d7d7b47ccf/images/:n/nest.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-card-rich.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-screen.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/lanes.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/tree-page.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map-focus.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map.png` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` | 2 |
| Atomaton Runner | `api repos/:repo/git/ref/heads/atomaton/issue-543` | 2 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 2 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 2 |
| Atomaton Runner | `workflow view` | 2 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 1 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 1 |
| Atomaton Runner | `pr create` | 1 |
| **Atomaton Manual Comment** | (all) | 180 |
| Atomaton Manual Comment | `run list` | 44 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 35 |
| Atomaton Manual Comment | `api graphql` | 24 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 20 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 12 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 10 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 8 |
| Atomaton Manual Comment | `api rate_limit` | 2 |
| Atomaton Manual Comment | `issue comment` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 1 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Manual Comment | `api repos/:repo/pulls` | 1 |
| Atomaton Manual Comment | `label create` | 1 |
| Atomaton Manual Comment | `pr list` | 1 |
| Atomaton Manual Comment | `workflow run` | 1 |
| **Atomaton Patrol** | (all) | 164 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 51 |
| Atomaton Patrol | `api graphql` | 40 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 34 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 5 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 3 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| **Atomaton Check** | (all) | 135 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 51 |
| Atomaton Check | `api graphql` | 40 |
| Atomaton Check | `api repos/:repo/issues/:n` | 14 |
| Atomaton Check | `run list` | 6 |
| Atomaton Check | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 3 |
| Atomaton Check | `issue comment` | 3 |
| Atomaton Check | `workflow run` | 3 |
| Atomaton Check | `api repos/:repo/actions/jobs/:n/logs` | 2 |
| Atomaton Check | `api repos/:repo/git/ref/heads/atomaton/issue-543` | 2 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Check | `api repos/:repo/commits/1490fd01beb1c7a1a3716fc29c437c0227fca27c/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/d07b42279999e41e6e73642ffc5cfcc21836d459/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Check | `issue edit` | 1 |
| Atomaton Check | `label create` | 1 |
| Atomaton Check | `pr view` | 1 |
| **Atomaton Validate PR** | (all) | 62 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 11 |
| Atomaton Validate PR | `api graphql` | 10 |
| Atomaton Validate PR | `run list` | 8 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` | 4 |
| Atomaton Validate PR | `pr view` | 4 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/atomaton/issue-543` | 3 |
| Atomaton Validate PR | `workflow run` | 3 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` | 2 |
| Atomaton Validate PR | `workflow view` | 2 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 1 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 1 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Validate PR | `issue comment` | 1 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |
| **Atomaton Entry** | (all) | 1 |
| Atomaton Entry | `api repos/:repo/issues/:n` | 1 |

Total: 1922 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-31 03:00 | 3 | 123 | 24 | Atomaton Patrol: 121, Atomaton New Release: 2 |
| 2026-12-31 04:00 | 3 | 123 | 24 | Atomaton Patrol: 121, Atomaton New Release: 2 |
| 2026-12-31 05:00 | 3 | 123 | 24 | Atomaton Patrol: 121, Atomaton New Release: 2 |
| 2026-12-31 06:00 | 11 | 242 | 31 | Atomaton Patrol: 137, Atomaton Validate PR: 57, Atomaton PR Closed: 13, Atomaton Check: 7, Atomaton Update: 19, Atomaton Deploy: 4, Atomaton Deploy Entry: 1, Atomaton New Release: 4 |
| 2026-12-31 07:00 | 13 | 1151 | 335 | Atomaton Patrol: 143, Atomaton Manual Comment: 362, Atomaton New Release: 2, Atomaton Entry: 2, Atomaton Sub-Issue Closed: 55, Atomaton Runner: 587 |
| 2026-12-31 08:00 | 14 | 1346 | 291 | Atomaton Runner: 983, Atomaton Patrol: 164, Atomaton Validate PR: 62, Atomaton Check: 135, Atomaton New Release: 2 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-31 03:00 | 4986 / 5000 | 4988 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 04:00 | 4981 / 5000 | 4984 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 05:00 | 4986 / 5000 | 4987 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 06:00 | 4979 / 5000 | 4973 / 5000 | 30 / 30 | 10 / 10 | 4972 / 5000 | 4917 / 5000 |
| 2026-12-31 07:00 | 4881 / 5000 | 4910 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 08:00 | 4706 / 5000 | 4851 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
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
| **52928305230#1** |  |  | 103 | 45 | 23 | 5 |
| 52928305230 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52928305230 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 6 |  |  |  |
| 52928305230 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52928305230 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52928305230 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52928305230 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 51 |  |  |  |
| 52928305230 | Atomaton Patrol / patrol | `api graphql` | 15 |  |  |  |
| 52928305230 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 52928305230 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52928305230 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52928305230 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52928305230 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52928305230 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52928305230 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52928305230 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52928305230 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52928329412#1** |  |  | 80 | 24 |  |  |
| 52928329412 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 52928329412 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52928329412 | Atomaton Check / signal-validation | `api repos/:repo/commits/d07b42279999e41e6e73642ffc5cfcc21836d459/check-runs` | 1 |  |  |  |
| 52928329412 | Atomaton Check / launch-gate | `api repos/:repo/issues/:n/comments` | 35 |  |  |  |
| 52928329412 | Atomaton Check / launch-gate | `api graphql` | 27 |  |  |  |
| 52928329412 | Atomaton Check / launch-gate | `run list` | 4 |  |  |  |
| 52928329412 | Atomaton Check / launch-gate | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 52928329412 | Atomaton Check / launch-gate | `api repos/:repo/actions/jobs/:n/logs` | 2 |  |  |  |
| 52928329412 | Atomaton Check / launch-gate | `issue comment` | 2 |  |  |  |
| 52928329412 | Atomaton Check / launch-gate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52928329412 | Atomaton Check / launch-gate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52928329412 | Atomaton Check / launch-gate | `api repos/:repo/git/ref/heads/atomaton/issue-543` | 1 |  |  |  |
| 52928329412 | Atomaton Check / launch-gate | `workflow run` | 1 |  |  |  |
| **52927799203#1** |  |  | 225 | 33 | 43 | 37 |
| 52927799203 | Atomaton Runner / run | `api graphql` | 49 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 40 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 29 |  |  |  |
| 52927799203 | Atomaton Runner / run | `run list` | 28 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api repos/:repo/collaborators` | 8 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 8 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 7 |  |  |  |
| 52927799203 | Atomaton Runner / run | `issue create` | 7 |  |  |  |
| 52927799203 | Atomaton Runner / run | `issue list` | 7 |  |  |  |
| 52927799203 | Atomaton Runner / run | `label create` | 7 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 52927799203 | Atomaton Runner / run | `issue comment` | 2 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api repos/:repo/git/ref/heads/atomaton/issue-543` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| 52927799203 | Atomaton Runner / run | `workflow view` | 1 |  |  |  |
| **52929315750#1** |  |  | 37 | 9 |  |  |
| 52929315750 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 52929315750 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52929315750 | Atomaton Check / signal-validation | `api repos/:repo/commits/1490fd01beb1c7a1a3716fc29c437c0227fca27c/check-runs` | 1 |  |  |  |
| 52929315750 | Atomaton Check / launch-gate | `api graphql` | 10 |  |  |  |
| 52929315750 | Atomaton Check / launch-gate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 52929315750 | Atomaton Check / launch-gate | `api repos/:repo/issues/:n` | 7 |  |  |  |
| 52929315750 | Atomaton Check / launch-gate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52929315750 | Atomaton Check / launch-gate | `api repos/:repo/git/ref/heads/atomaton/issue-543` | 1 |  |  |  |
| 52929315750 | Atomaton Check / launch-gate | `issue comment` | 1 |  |  |  |
| 52929315750 | Atomaton Check / launch-gate | `issue edit` | 1 |  |  |  |
| 52929315750 | Atomaton Check / launch-gate | `label create` | 1 |  |  |  |
| 52929315750 | Atomaton Check / launch-gate | `run list` | 1 |  |  |  |
| 52929315750 | Atomaton Check / launch-gate | `workflow run` | 1 |  |  |  |
| **52928634434#1** |  |  | 199 | 48 | 20 | -140 |
| 52928634434 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 50 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api graphql` | 46 |  |  |  |
| 52928634434 | Atomaton Runner / run | `run list` | 32 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 16 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 8 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 8 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 52928634434 | Atomaton Runner / run | `issue comment` | 2 |  |  |  |
| 52928634434 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api repos/:repo/git/ref/heads/atomaton/issue-543` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| 52928634434 | Atomaton Runner / run | `workflow view` | 1 |  |  |  |
| **52929617924#1** |  |  | 2 | 0 |  |  |
| 52929617924 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 52929617924 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **52930451900#1** |  |  | 8 | 1 |  |  |
| 52930451900 | Atomaton Validate PR / validate | `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` | 2 |  |  |  |
| 52930451900 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52930451900 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 52930451900 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52930451900 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 52930451900 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 52930451900 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **52929679338#1** |  |  | 163 | 20 | 23 | 23 |
| 52929679338 | Atomaton Runner / run | `api graphql` | 63 |  |  |  |
| 52929679338 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 34 |  |  |  |
| 52929679338 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 24 |  |  |  |
| 52929679338 | Atomaton Runner / run | `run list` | 9 |  |  |  |
| 52929679338 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 4 |  |  |  |
| 52929679338 | Atomaton Runner / run | `issue view` | 4 |  |  |  |
| 52929679338 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 3 |  |  |  |
| 52929679338 | Atomaton Runner / run | `api repos/:repo/pulls` | 3 |  |  |  |
| 52929679338 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52929679338 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52929679338 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 52929679338 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52929679338 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` | 2 |  |  |  |
| 52929679338 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 52929679338 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52929679338 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 52929679338 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 52929679338 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 52929679338 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 52929679338 | Atomaton Runner / run | `pr create` | 1 |  |  |  |
| 52929679338 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52930587864#1** |  |  | 18 | 0 |  |  |
| 52930587864 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 52930587864 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52930587864 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 52930587864 | Atomaton Check / signal-validation | `api graphql` | 3 |  |  |  |
| 52930587864 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 52930587864 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52930587864 | Atomaton Check / signal-validation | `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` | 1 |  |  |  |
| 52930587864 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 52930587864 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 52930587864 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 52930587864 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **52931029602#1** |  |  | 46 | 8 |  |  |
| 52931029602 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 52931029602 | Atomaton Validate PR / validate | `api graphql` | 10 |  |  |  |
| 52931029602 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 52931029602 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 52931029602 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 52931029602 | Atomaton Validate PR / validate | `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` | 2 |  |  |  |
| 52931029602 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52931029602 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52931029602 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 52931029602 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52931029602 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52931029602 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 52931029602 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **52931316479#1** |  |  | 167 | 39 | 24 | 19 |
| 52931316479 | Atomaton Runner / run | `api graphql` | 45 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 30 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 24 |  |  |  |
| 52931316479 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 52931316479 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 5 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` | 5 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 5 |  |  |  |
| 52931316479 | Atomaton Runner / run | `issue view` | 4 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 3 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` | 3 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 3 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52931316479 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52931316479 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 52931316479 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52931316479 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52932064320#1** |  |  | 61 | 0 | 32 | 10 |
| 52932064320 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52932064320 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 28 |  |  |  |
| 52932064320 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52932064320 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52932064320 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52932064320 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 52932064320 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52932708332#1** |  |  | 8 | 1 |  |  |
| 52932708332 | Atomaton Validate PR / validate | `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` | 2 |  |  |  |
| 52932708332 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52932708332 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 52932708332 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52932708332 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 52932708332 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 52932708332 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |

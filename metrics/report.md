# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-25.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 402 | 0% | 13 | 660 | 2 | 4.0 |
| Last 30 days | 1,482 | 1.3% | 58 | 6,191 | 7 | 8.0 |
| Last year | 1,482 | 1.3% | 58 | 6,191 | 7 | 8.0 |
| All time | 1,482 | 1.3% | 58 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,463 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

106 sessions.

**Ran to an end without a report:** 28 of 106 sessions whose last run the core recorded as `completed` — 26.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**81,376,152 tokens** over 299 runs that reported them, **99.4% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.5% of that prompt was served from cache**, over the 297 of 299 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 116,485 | 682,526 | 1,874,892 | 2,213,494 | 81,376,152 |
| messages per session | 47 | 101 | 251 | 353 | 6,153 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 39 | 36.8% |
| `atomaton` | 34 | 32.1% |
| `engineer` | 27 | 25.5% |
| `architect` | 5 | 4.7% |
| `designer` | 1 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 538 | 28 | 31 | 5.2% |
| `read` | 376 | 7 | 4 | 1.9% |
| `grep` | 290 | 22 | 0 | 7.6% |
| `edit` | 121 | 5 | 1 | 4.1% |
| `check_merge_readiness` | 79 | 0 | 1 | 0% |
| `load_skill` | 73 | 2 | 0 | 2.7% |
| `get_job_log` | 67 | 1 | 0 | 1.5% |
| `commit_and_push` | 57 | 0 | 0 | 0% |
| `create_pr` | 52 | 13 | 0 | 25% |
| `get_issue` | 49 | 1 | 0 | 2% |
| `get_pr` | 38 | 0 | 0 | 0% |
| `read_public_thread` | 33 | 0 | 0 | 0% |
| `merge_pr` | 29 | 0 | 0 | 0% |
| `request_close_issue` | 28 | 2 | 0 | 7.1% |
| `get_pr_diff` | 27 | 0 | 0 | 0% |
| `glob` | 24 | 0 | 0 | 0% |
| `create_sub_issue` | 21 | 1 | 0 | 4.8% |
| `get_issue_comments` | 19 | 0 | 0 | 0% |
| `search_public_issues` | 19 | 0 | 0 | 0% |
| `write` | 19 | 1 | 0 | 5.3% |
| `get_workflow_run` | 18 | 0 | 0 | 0% |
| `merge_base_into_branch` | 16 | 0 | 3 | 0% |
| `fetch` | 15 | 0 | 0 | 0% |
| `launch_sub_agent` | 14 | 2 | 0 | 14.3% |
| `search_code` | 14 | 0 | 0 | 0% |
| `get_branch` | 12 | 0 | 0 | 0% |
| `search_issues` | 11 | 0 | 0 | 0% |
| `update_pr` | 11 | 1 | 0 | 9.1% |
| `get_check_runs` | 10 | 0 | 0 | 0% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `delegate` | 9 | 0 | 0 | 0% |
| `list_workflow_runs` | 9 | 0 | 0 | 0% |
| `list` | 8 | 1 | 0 | 12.5% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `sync_branch` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `get_pr_reviews` | 1 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `publish_draft` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |
| `search_remote_code` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 411 | 76.4% |
| `edit` | 92 | 17.1% |
| `open` | 20 | 3.7% |
| `search` | 13 | 2.4% |
| `verify` | 2 | 0.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 39 | 53.4% |
| `testing` | 20 | 27.4% |
| `object-design` | 12 | 16.4% |
| `invariant-shape` | 1 | 1.4% |
| `screenshot` | 1 | 1.4% |

## Last 30 days

561 sessions.

**Ran to an end without a report:** 143 of 555 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**844,582,527 tokens** over 800 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 797 of 800 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 425,025 | 2,557,124 | 10,378,917 | 27,016,300 | 844,582,527 |
| messages per session | 75 | 206 | 350 | 1,458 | 55,628 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 203 | 36.2% |
| `engineer` | 173 | 30.8% |
| `atomaton` | 164 | 29.2% |
| `architect` | 16 | 2.9% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,974 | 348 | 215 | 3.2% |
| `read` | 4,940 | 50 | 6 | 1% |
| `grep` | 2,943 | 43 | 1 | 1.5% |
| `edit` | 1,929 | 48 | 1 | 2.5% |
| `fetch` | 467 | 35 | 0 | 7.5% |
| `get_issue_comments` | 406 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 402 | 1 | 1 | 0.2% |
| `commit_and_push` | 384 | 27 | 0 | 7% |
| `get_pr` | 379 | 2 | 0 | 0.5% |
| `get_check_runs` | 359 | 7 | 0 | 1.9% |
| `get_issue` | 342 | 1 | 0 | 0.3% |
| `load_skill` | 319 | 2 | 0 | 0.6% |
| `write` | 289 | 14 | 0 | 4.8% |
| `create_pr` | 288 | 37 | 0 | 12.8% |
| `list` | 285 | 2 | 0 | 0.7% |
| `get_pr_diff` | 207 | 1 | 0 | 0.5% |
| `get_branch` | 200 | 1 | 0 | 0.5% |
| `merge_pr` | 197 | 1 | 0 | 0.5% |
| `glob` | 194 | 0 | 0 | 0% |
| `request_close_issue` | 189 | 8 | 0 | 4.2% |
| `get_pr_reviews` | 152 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_code` | 105 | 0 | 0 | 0% |
| `update_pr` | 105 | 6 | 0 | 5.7% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `get_job_log` | 68 | 1 | 0 | 1.5% |
| `search_issues` | 65 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `merge_base_into_branch` | 59 | 6 | 3 | 10.2% |
| `list_prs` | 52 | 0 | 0 | 0% |
| `read_public_thread` | 33 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `get_workflow_run` | 19 | 0 | 0 | 0% |
| `search_public_issues` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 14 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `list_workflow_runs` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,386 | 67.3% |
| `edit` | 1,304 | 11.9% |
| `verify` | 964 | 8.8% |
| `search` | 873 | 8% |
| `open` | 447 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 250 | 78.4% |
| `testing` | 20 | 6.3% |
| `web-search` | 18 | 5.6% |
| `object-design` | 12 | 3.8% |
| `invariant-shape` | 5 | 1.6% |
| `environment` | 4 | 1.3% |
| `visual-design` | 3 | 0.9% |
| `vector-design` | 2 | 0.6% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `reference-repos` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## Last year

561 sessions.

**Ran to an end without a report:** 143 of 555 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**844,582,527 tokens** over 800 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 797 of 800 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 425,025 | 2,557,124 | 10,378,917 | 27,016,300 | 844,582,527 |
| messages per session | 75 | 206 | 350 | 1,458 | 55,628 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 203 | 36.2% |
| `engineer` | 173 | 30.8% |
| `atomaton` | 164 | 29.2% |
| `architect` | 16 | 2.9% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,974 | 348 | 215 | 3.2% |
| `read` | 4,940 | 50 | 6 | 1% |
| `grep` | 2,943 | 43 | 1 | 1.5% |
| `edit` | 1,929 | 48 | 1 | 2.5% |
| `fetch` | 467 | 35 | 0 | 7.5% |
| `get_issue_comments` | 406 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 402 | 1 | 1 | 0.2% |
| `commit_and_push` | 384 | 27 | 0 | 7% |
| `get_pr` | 379 | 2 | 0 | 0.5% |
| `get_check_runs` | 359 | 7 | 0 | 1.9% |
| `get_issue` | 342 | 1 | 0 | 0.3% |
| `load_skill` | 319 | 2 | 0 | 0.6% |
| `write` | 289 | 14 | 0 | 4.8% |
| `create_pr` | 288 | 37 | 0 | 12.8% |
| `list` | 285 | 2 | 0 | 0.7% |
| `get_pr_diff` | 207 | 1 | 0 | 0.5% |
| `get_branch` | 200 | 1 | 0 | 0.5% |
| `merge_pr` | 197 | 1 | 0 | 0.5% |
| `glob` | 194 | 0 | 0 | 0% |
| `request_close_issue` | 189 | 8 | 0 | 4.2% |
| `get_pr_reviews` | 152 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_code` | 105 | 0 | 0 | 0% |
| `update_pr` | 105 | 6 | 0 | 5.7% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `get_job_log` | 68 | 1 | 0 | 1.5% |
| `search_issues` | 65 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `merge_base_into_branch` | 59 | 6 | 3 | 10.2% |
| `list_prs` | 52 | 0 | 0 | 0% |
| `read_public_thread` | 33 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `get_workflow_run` | 19 | 0 | 0 | 0% |
| `search_public_issues` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 14 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `list_workflow_runs` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,386 | 67.3% |
| `edit` | 1,304 | 11.9% |
| `verify` | 964 | 8.8% |
| `search` | 873 | 8% |
| `open` | 447 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 250 | 78.4% |
| `testing` | 20 | 6.3% |
| `web-search` | 18 | 5.6% |
| `object-design` | 12 | 3.8% |
| `invariant-shape` | 5 | 1.6% |
| `environment` | 4 | 1.3% |
| `visual-design` | 3 | 0.9% |
| `vector-design` | 2 | 0.6% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `reference-repos` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## All time

583 sessions.

**Ran to an end without a report:** 143 of 555 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 22 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**844,582,527 tokens** over 800 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 797 of 800 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 425,025 | 2,557,124 | 10,378,917 | 27,016,300 | 844,582,527 |
| messages per session | 73 | 205 | 350 | 1,458 | 55,754 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 205 | 35.2% |
| `engineer` | 189 | 32.4% |
| `atomaton` | 165 | 28.3% |
| `architect` | 16 | 2.7% |
| `designer` | 6 | 1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,974 | 348 | 215 | 3.2% |
| `read` | 4,940 | 50 | 6 | 1% |
| `grep` | 2,943 | 43 | 1 | 1.5% |
| `edit` | 1,929 | 48 | 1 | 2.5% |
| `fetch` | 467 | 35 | 0 | 7.5% |
| `get_issue_comments` | 406 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 402 | 1 | 1 | 0.2% |
| `commit_and_push` | 384 | 27 | 0 | 7% |
| `get_pr` | 379 | 2 | 0 | 0.5% |
| `get_check_runs` | 359 | 7 | 0 | 1.9% |
| `get_issue` | 342 | 1 | 0 | 0.3% |
| `load_skill` | 319 | 2 | 0 | 0.6% |
| `write` | 289 | 14 | 0 | 4.8% |
| `create_pr` | 288 | 37 | 0 | 12.8% |
| `list` | 285 | 2 | 0 | 0.7% |
| `get_pr_diff` | 207 | 1 | 0 | 0.5% |
| `get_branch` | 200 | 1 | 0 | 0.5% |
| `merge_pr` | 197 | 1 | 0 | 0.5% |
| `glob` | 194 | 0 | 0 | 0% |
| `request_close_issue` | 189 | 8 | 0 | 4.2% |
| `get_pr_reviews` | 152 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_code` | 105 | 0 | 0 | 0% |
| `update_pr` | 105 | 6 | 0 | 5.7% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `get_job_log` | 68 | 1 | 0 | 1.5% |
| `search_issues` | 65 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `merge_base_into_branch` | 59 | 6 | 3 | 10.2% |
| `list_prs` | 52 | 0 | 0 | 0% |
| `read_public_thread` | 33 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `get_workflow_run` | 19 | 0 | 0 | 0% |
| `search_public_issues` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 14 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `list_workflow_runs` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,386 | 67.3% |
| `edit` | 1,304 | 11.9% |
| `verify` | 964 | 8.8% |
| `search` | 873 | 8% |
| `open` | 447 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 250 | 78.4% |
| `testing` | 20 | 6.3% |
| `web-search` | 18 | 5.6% |
| `object-design` | 12 | 3.8% |
| `invariant-shape` | 5 | 1.6% |
| `environment` | 4 | 1.3% |
| `visual-design` | 3 | 0.9% |
| `vector-design` | 2 | 0.6% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `reference-repos` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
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
| `atomaton-github-mcp/check_merge_readiness` | 21 | 194 | 9.2 | `api graphql` 24, `pr view` 22, `api repos/:repo/actions/runs` 21, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 21, `api repos/:repo/issues/:n/comments` 21, `api repos/:repo/pulls/:n/files` 21, `api repos/:repo/rules/branches/main` 18, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1 |
| `atomaton-github-mcp/merge_pr` | 5 | 116 | 23.2 | `api repos/:repo/issues/:n/comments` 32, `api graphql` 18, `api repos/:repo/issues/:n` 7, `workflow run` 7, `pr view` 6, `api repos/:repo/actions/runs` 5, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 5, `api repos/:repo/pulls/:n/files` 5, `api repos/:repo/rules/branches/main` 4, `api repos/:repo/collaborators/yuma-seno/permission` 3, `api repos/:repo/pulls` 3, `pr merge` 3, `issue comment` 2, `workflow view` 2, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-search-mcp/search_issues` | 5 | 104 | 20.8 | `api repos/:repo/issues/:n/comments` 44, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues` 22, `api rate_limit` 3 |
| `atomaton-github-mcp/create_pr` | 9 | 102 | 11.3 | `api repos/:repo/issues/:n/comments` 25, `api graphql` 9, `api repos/:repo/issues/:n` 9, `api repos/:repo/issues/comments/:n` 9, `api repos/:repo/collaborators` 8, `api repos/:repo/pulls/:n/files` 8, `issue comment` 8, `pr create` 8, `run list` 8, `workflow run` 8, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-mcp/commit_and_push` | 14 | 63 | 4.5 | `pr list` 14, `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/pulls/:n/files` 7, `run list` 7, `workflow run` 7, `api repos/:repo/actions/runs/:n/jobs` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/refs` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-public-mcp/read_public_thread` | 28 | 57 | 2.0 | `api repos/:repo/issues/:n` 28, `api repos/:repo/issues/:n/comments` 28, `api repos/:repo/pulls/:n/reviews` 1 |
| `atomaton-github-mcp/get_job_log` | 47 | 47 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 47 |
| `atomaton-github-mcp/request_close_issue` | 2 | 39 | 19.5 | `api graphql` 16, `api repos/:repo/issues/:n/comments` 8, `api repos/:repo/issues/:n` 5, `issue comment` 3, `issue view` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `issue close` 1, `workflow run` 1 |
| `atomaton-github-public-mcp/search_public_issues` | 16 | 32 | 2.0 | `api rate_limit` 16, `api search/issues` 16 |
| `atomaton-github-mcp/get_issue` | 7 | 31 | 4.4 | `api graphql` 24, `issue view` 7 |
| `atomaton-github-mcp/update_pr` | 6 | 30 | 5.0 | `api repos/:repo/collaborators` 6, `api repos/:repo/issues/:n` 6, `api repos/:repo/issues/:n/comments` 6, `pr edit` 6, `pr view` 6 |
| `atomaton-github-mcp/merge_base_into_branch` | 6 | 27 | 4.5 | `pr view` 6, `api repos/:repo/issues/:n/comments` 4, `api repos/:repo/pulls/:n/files` 4, `pr list` 4, `run list` 4, `workflow run` 4, `api repos/:repo/actions/runs/:n/jobs` 1 |
| `atomaton-mcp-server/launch_sub_agent` | 2 | 27 | 13.5 | `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `issue comment` 1, `issue edit` 1, `label create` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_issue_comments` | 5 | 21 | 4.2 | `api graphql` 16, `issue view` 5 |
| `atomaton-github-mcp/get_workflow_run` | 8 | 16 | 2.0 | `api repos/:repo/actions/runs/:n` 8, `api repos/:repo/actions/runs/:n/jobs` 8 |
| `atomaton-github-mcp/get_pr` | 11 | 11 | 1.0 | `pr view` 11 |
| `atomaton-github-mcp/create_sub_issue` | 1 | 9 | 9.0 | `api graphql` 3, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/:n` 1, `api repos/:repo/issues/:n/comments` 1, `issue create` 1, `issue list` 1, `label create` 1 |
| `atomaton-github-mcp/get_pr_diff` | 8 | 8 | 1.0 | `api repos/:repo/pulls/:n` 8 |
| `atomaton-github-mcp/get_branch` | 3 | 3 | 1.0 | `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/main` 1 |
| `atomaton-github-mcp/get_check_runs` | 2 | 2 | 1.0 | `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1 |
| `atomaton-github-mcp/list_prs` | 2 | 2 | 1.0 | `pr list` 2 |
| `atomaton-github-mcp/list_workflow_runs` | 1 | 1 | 1.0 | `api repos/:repo/actions/runs` 1 |
| `atomaton-shell-mcp/bash@untrusted` | 164 | 0 | 0.0 |  |
| `atomaton-files-mcp/read` | 163 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 87 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 39 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 25 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 10 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 9 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 5 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 5 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 5 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 2 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 2 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 2 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 1 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 1 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 1 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 1 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 5017 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 1102 |
| Atomaton Runner | `api graphql` | 723 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 665 |
| Atomaton Runner | `run list` | 602 |
| Atomaton Runner | `pr view` | 253 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 181 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 148 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 131 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 122 |
| Atomaton Runner | `api rate_limit` | 94 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 81 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 80 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 75 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 74 |
| Atomaton Runner | `workflow run` | 74 |
| Atomaton Runner | `pr list` | 59 |
| Atomaton Runner | `api repos/:repo/collaborators` | 54 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 47 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 34 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 33 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 24 |
| Atomaton Runner | `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` | 17 |
| Atomaton Runner | `api repos/:repo/rules/branches/atomaton/issue-509` | 17 |
| Atomaton Runner | `api repos/:repo/issues` | 16 |
| Atomaton Runner | `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` | 14 |
| Atomaton Runner | `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` | 14 |
| Atomaton Runner | `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` | 11 |
| Atomaton Runner | `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` | 11 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 11 |
| Atomaton Runner | `issue comment` | 11 |
| Atomaton Runner | `label create` | 11 |
| Atomaton Runner | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 8 |
| Atomaton Runner | `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` | 8 |
| Atomaton Runner | `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` | 8 |
| Atomaton Runner | `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` | 8 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 8 |
| Atomaton Runner | `api search/issues` | 8 |
| Atomaton Runner | `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` | 7 |
| Atomaton Runner | `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` | 7 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` | 7 |
| Atomaton Runner | `issue view` | 7 |
| Atomaton Runner | `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` | 6 |
| Atomaton Runner | `pr create` | 6 |
| Atomaton Runner | `pr edit` | 6 |
| Atomaton Runner | `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` | 5 |
| Atomaton Runner | `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` | 5 |
| Atomaton Runner | `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` | 5 |
| Atomaton Runner | `api repos/:repo/pulls` | 5 |
| Atomaton Runner | `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` | 4 |
| Atomaton Runner | `api repos/:repo/commits/d611f5393ea9aba28b7a6d8f0099f1ad7cd6b085/check-runs` | 4 |
| Atomaton Runner | `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` | 4 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` | 4 |
| Atomaton Runner | `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` | 3 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` | 3 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` | 3 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` | 3 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` | 3 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` | 3 |
| Atomaton Runner | `pr merge` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` | 2 |
| Atomaton Runner | `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` | 2 |
| Atomaton Runner | `api repos/:repo/compare/main...d611f5393ea9aba28b7a6d8f0099f1ad7cd6b085` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` | 2 |
| Atomaton Runner | `workflow view` | 2 |
| Atomaton Runner | `api repos/:repo/branches/atomaton/issue-509` | 1 |
| Atomaton Runner | `api repos/:repo/branches/atomaton/issue-511` | 1 |
| Atomaton Runner | `api repos/:repo/branches/main` | 1 |
| Atomaton Runner | `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/atomaton/issue-509/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/atomaton/issue-510/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/d71d194faef06f211cddec27e98328538ccfc029/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/git/refs/heads/atomaton/issue-510` | 1 |
| Atomaton Runner | `api repos/:repo/git/refs/heads/atomaton/issue-513` | 1 |
| Atomaton Runner | `api repos/:repo/git/refs/heads/atomaton/issue-515` | 1 |
| Atomaton Runner | `issue close` | 1 |
| **Atomaton Validate PR** | (all) | 1237 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 222 |
| Atomaton Validate PR | `run list` | 148 |
| Atomaton Validate PR | `pr view` | 115 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 94 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 77 |
| Atomaton Validate PR | `api graphql` | 73 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 56 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 53 |
| Atomaton Validate PR | `workflow run` | 49 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 48 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 41 |
| Atomaton Validate PR | `workflow view` | 35 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 22 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 17 |
| Atomaton Validate PR | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 12 |
| Atomaton Validate PR | `api repos/:repo/commits/d611f5393ea9aba28b7a6d8f0099f1ad7cd6b085/check-runs` | 12 |
| Atomaton Validate PR | `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` | 11 |
| Atomaton Validate PR | `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` | 11 |
| Atomaton Validate PR | `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` | 11 |
| Atomaton Validate PR | `issue comment` | 11 |
| Atomaton Validate PR | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 10 |
| Atomaton Validate PR | `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` | 10 |
| Atomaton Validate PR | `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` | 10 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 9 |
| Atomaton Validate PR | `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/f926816254ec065eb1ef18ad89392b332af1091e/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/d71d194faef06f211cddec27e98328538ccfc029/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/atomaton/issue-509` | 3 |
| Atomaton Validate PR | `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` | 2 |
| **Atomaton Patrol** | (all) | 663 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 300 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 172 |
| Atomaton Patrol | `api graphql` | 87 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 32 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 18 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 9 |
| Atomaton Patrol | `pr view` | 7 |
| Atomaton Patrol | `run list` | 5 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 4 |
| Atomaton Patrol | `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` | 2 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/rules/branches/main` | 1 |
| **Atomaton Manual Comment** | (all) | 259 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 61 |
| Atomaton Manual Comment | `api graphql` | 49 |
| Atomaton Manual Comment | `run list` | 43 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 33 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 23 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 12 |
| Atomaton Manual Comment | `api rate_limit` | 4 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 4 |
| Atomaton Manual Comment | `pr list` | 4 |
| Atomaton Manual Comment | `workflow run` | 4 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 3 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/files` | 3 |
| Atomaton Manual Comment | `issue view` | 3 |
| Atomaton Manual Comment | `pr view` | 3 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` | 2 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 2 |
| Atomaton Manual Comment | `label create` | 2 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Manual Comment | `issue comment` | 1 |
| Atomaton Manual Comment | `pr create` | 1 |
| **Atomaton Check** | (all) | 204 |
| Atomaton Check | `pr view` | 30 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 29 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 27 |
| Atomaton Check | `run list` | 27 |
| Atomaton Check | `workflow run` | 27 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 26 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 7 |
| Atomaton Check | `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` | 3 |
| Atomaton Check | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/d611f5393ea9aba28b7a6d8f0099f1ad7cd6b085/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/d71d194faef06f211cddec27e98328538ccfc029/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/f926816254ec065eb1ef18ad89392b332af1091e/check-runs` | 1 |
| **Atomaton Merge Queue** | (all) | 121 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n/comments` | 41 |
| Atomaton Merge Queue | `pr view` | 11 |
| Atomaton Merge Queue | `api graphql` | 10 |
| Atomaton Merge Queue | `api repos/:repo/pulls` | 6 |
| Atomaton Merge Queue | `api repos/:repo/pulls/:n/files` | 6 |
| Atomaton Merge Queue | `workflow run` | 6 |
| Atomaton Merge Queue | `api repos/:repo/actions/runs` | 4 |
| Atomaton Merge Queue | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n` | 4 |
| Atomaton Merge Queue | `api repos/:repo/rules/branches/main` | 4 |
| Atomaton Merge Queue | `issue comment` | 4 |
| Atomaton Merge Queue | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Merge Queue | `api repos/:repo/merges` | 2 |
| Atomaton Merge Queue | `pr merge` | 2 |
| Atomaton Merge Queue | `run list` | 2 |
| Atomaton Merge Queue | `workflow view` | 2 |
| Atomaton Merge Queue | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/d71d194faef06f211cddec27e98328538ccfc029/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/f926816254ec065eb1ef18ad89392b332af1091e/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...d71d194faef06f211cddec27e98328538ccfc029` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...f926816254ec065eb1ef18ad89392b332af1091e` | 1 |
| Atomaton Merge Queue | `api repos/:repo/git/refs/heads/atomaton/issue-511` | 1 |
| Atomaton Merge Queue | `api repos/:repo/git/refs/heads/atomaton/issue-518` | 1 |
| **Atomaton Sub-Issue Closed** | (all) | 38 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/comments` | 13 |
| Atomaton Sub-Issue Closed | `api graphql` | 11 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n` | 7 |
| Atomaton Sub-Issue Closed | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Sub-Issue Closed | `pr list` | 2 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Sub-Issue Closed | `issue comment` | 1 |
| **Atomaton Deploy** | (all) | 12 |
| Atomaton Deploy | `api repos/:repo/git/matching-refs/tags` | 8 |
| Atomaton Deploy | `api repos/:repo/rules/branches/main` | 4 |
| **Atomaton Entry** | (all) | 1 |
| Atomaton Entry | `api repos/:repo/issues/:n` | 1 |

Total: 7552 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-25 12:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-25 13:00 | 11 | 177 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Check: 7, Atomaton New Release: 4, Atomaton Update: 18 |
| 2026-12-25 14:00 | 11 | 175 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Check: 6, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Update: 17, Atomaton New Release: 4 |
| 2026-12-25 15:00 | 6 | 354 | 69 | Atomaton Patrol: 62, Atomaton New Release: 2, Atomaton Entry: 1, Atomaton Manual Comment: 107, Atomaton Runner: 182 |
| 2026-12-25 16:00 | 188 | 7454 | 1734 | Atomaton Runner: 5089, Atomaton Patrol: 512, Atomaton Entry: 7, Atomaton Validate PR: 1154, Atomaton Manual Comment: 319, Atomaton Check: 202, Atomaton Deploy: 12, Atomaton Merge Queue: 121, Atomaton Sub-Issue Closed: 38 |
| 2026-12-25 17:00 | 10 | 437 | 54 | Atomaton Validate PR: 91, Atomaton Check: 2, Atomaton Runner: 158, Atomaton Patrol: 186 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-25 12:00 | 4988 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 13:00 | 4932 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | 4919 / 5000 | 4934 / 5000 |
| 2026-12-25 14:00 | 4929 / 5000 | 4987 / 5000 | 30 / 30 | 10 / 10 | 4799 / 5000 | 4923 / 5000 |
| 2026-12-25 15:00 | 4929 / 5000 | 4981 / 5000 | 22 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 16:00 | 3546 / 5000 | 4210 / 5000 | 25 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 17:00 | 3274 / 5000 | 4908 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51816866503#1** |  |  | 88 | 21 | 60 | 25 |
| 51816866503 | Atomaton Runner / run | `api graphql` | 18 |  |  |  |
| 51816866503 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 16 |  |  |  |
| 51816866503 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 14 |  |  |  |
| 51816866503 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 51816866503 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 6 |  |  |  |
| 51816866503 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 5 |  |  |  |
| 51816866503 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51816866503 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` | 2 |  |  |  |
| 51816866503 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51816866503 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51816866503 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51816866503 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51816866503 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 51816866503 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51816866503 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51816866503 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 51816866503 | Atomaton Runner / run | `issue view` | 1 |  |  |  |
| 51816866503 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 51816866503 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 51816866503 | Atomaton Runner / run | `pr view` | 1 |  |  |  |
| **51817315363#1** |  |  | 18 | 3 |  |  |
| 51817315363 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51817315363 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 51817315363 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51817315363 | Atomaton Validate PR / validate | `api repos/:repo/commits/f926816254ec065eb1ef18ad89392b332af1091e/check-runs` | 2 |  |  |  |
| 51817315363 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51817315363 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51817315363 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51817315363 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51817315363 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51817315363 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51817364555#1** |  |  | 38 | 5 |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / branch-guard | `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` | 1 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / check | `api graphql` | 1 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / strip-turn-labels | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / stop-run | `api graphql` | 7 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n/comments` | 5 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / stop-run | `pr list` | 2 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / stop-run | `issue comment` | 1 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / dashboard | `api graphql` | 2 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/issues/:n/comments` | 7 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / prune | `api graphql` | 1 |  |  |  |
| 51817364555 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| **51817360820#1** |  |  | 116 | 25 | 62 | 31 |
| 51817360820 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51817360820 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51817360820 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51817360820 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51817360820 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/comments` | 27 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `api graphql` | 21 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n` | 13 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `run list` | 13 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `api repos/:repo/collaborators/yuma-seno/permission` | 6 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `api repos/:repo/issues/comments/:n` | 5 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `pr list` | 3 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `api rate_limit` | 2 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` | 2 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `issue comment` | 1 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `issue view` | 1 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `label create` | 1 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `pr create` | 1 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `pr view` | 1 |  |  |  |
| 51817360820 | Atomaton Manual Comment / run | `workflow run` | 1 |  |  |  |
| **51817364525#1** |  |  | 3 | 0 |  |  |
| 51817364525 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51817364525 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51817364525 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **51817430231#1** |  |  | 38 | 7 |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n/comments` | 14 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `api graphql` | 4 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `pr view` | 4 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 2 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `workflow run` | 2 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `api repos/:repo/commits/f926816254ec065eb1ef18ad89392b332af1091e/check-runs` | 1 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `api repos/:repo/compare/main...f926816254ec065eb1ef18ad89392b332af1091e` | 1 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `api repos/:repo/git/refs/heads/atomaton/issue-518` | 1 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `pr merge` | 1 |  |  |  |
| 51817430231 | Atomaton Merge Queue / advance | `workflow view` | 1 |  |  |  |
| **51817497255#1** |  |  | 3 | 0 |  |  |
| 51817497255 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51817497255 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51817497255 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| **51817508208#1** |  |  | 95 | 29 | 24 | 10 |
| 51817508208 | Atomaton Runner / run | `api graphql` | 19 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 19 |  |  |  |
| 51817508208 | Atomaton Runner / run | `run list` | 16 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 14 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 4 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api repos/:repo/branches/main` | 1 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` | 1 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51817508208 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51817508208 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 51817508208 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 51817508208 | Atomaton Runner / run | `pr view` | 1 |  |  |  |
| **51818056931#1** |  |  | 8 | 1 |  |  |
| 51818056931 | Atomaton Validate PR / validate | `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` | 2 |  |  |  |
| 51818056931 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51818056931 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51818056931 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51818056931 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51818056931 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51818056931 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51818151025#1** |  |  | 7 | 0 |  |  |
| 51818151025 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51818151025 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51818151025 | Atomaton Check / signal-validation | `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` | 1 |  |  |  |
| 51818151025 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51818151025 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 51818151025 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 51818151025 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **51818370123#1** |  |  | 40 | 8 |  |  |
| 51818370123 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 51818370123 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 51818370123 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 51818370123 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51818370123 | Atomaton Validate PR / validate | `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` | 2 |  |  |  |
| 51818370123 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51818370123 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51818370123 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51818370123 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51818370123 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51818370123 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51818370123 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51818370123 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51818459384#1** |  |  | 8 | 1 |  |  |
| 51818459384 | Atomaton Validate PR / validate | `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` | 2 |  |  |  |
| 51818459384 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51818459384 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51818459384 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51818459384 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51818459384 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51818459384 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51818589018#1** |  |  | 2 | 0 |  |  |
| 51818589018 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51818589018 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| **51818664486#1** |  |  | 7 | 1 |  |  |
| 51818664486 | Atomaton Validate PR / validate | `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` | 2 |  |  |  |
| 51818664486 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51818664486 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51818664486 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51818664486 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51818664486 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **51818677489#1** |  |  | 8 | 1 |  |  |
| 51818677489 | Atomaton Validate PR / validate | `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` | 2 |  |  |  |
| 51818677489 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51818677489 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51818677489 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51818677489 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51818677489 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51818677489 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51817041055#1** |  |  | 158 | 38 | 144 | -723 |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 47 |  |  |  |
| 51817041055 | Atomaton Runner / run | `run list` | 19 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 18 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api graphql` | 14 |  |  |  |
| 51817041055 | Atomaton Runner / run | `pr view` | 10 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 4 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 3 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` | 3 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 51817041055 | Atomaton Runner / run | `workflow run` | 3 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` | 2 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51817041055 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 1 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/commits/d611f5393ea9aba28b7a6d8f0099f1ad7cd6b085/check-runs` | 1 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51817041055 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51817041055 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| **51818774342#1** |  |  | 0 | 0 |  |  |
| **51818830050#1** |  |  | 186 | 0 | 187 | 17 |
| 51818830050 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51818830050 | Atomaton Patrol / prune-rescue | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51818830050 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 150 |  |  |  |
| 51818830050 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 5 |  |  |  |
| 51818830050 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51818830050 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 2 |  |  |  |
| 51818830050 | Atomaton Patrol / dashboard | `api graphql` | 23 |  |  |  |
| 51818830050 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51818833018#1** |  |  | 20 | 4 |  |  |
| 51818833018 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 51818833018 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51818833018 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51818833018 | Atomaton Validate PR / validate | `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` | 2 |  |  |  |
| 51818833018 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51818833018 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51818833018 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51818833018 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51818833018 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51818833018 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51818921743#1** |  |  | 8 | 1 |  |  |
| 51818921743 | Atomaton Validate PR / validate | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 2 |  |  |  |
| 51818921743 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51818921743 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51818921743 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51818921743 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51818921743 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51818921743 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |

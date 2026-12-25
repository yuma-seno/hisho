# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-25.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 400 | 0% | 12 | 660 | 2 | 4.0 |
| Last 30 days | 1,480 | 1.3% | 58 | 6,191 | 7 | 8.0 |
| Last year | 1,480 | 1.3% | 58 | 6,191 | 7 | 8.0 |
| All time | 1,480 | 1.3% | 58 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,461 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

105 sessions.

**Ran to an end without a report:** 28 of 105 sessions whose last run the core recorded as `completed` — 26.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**72,558,587 tokens** over 285 runs that reported them, **99.4% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.1% of that prompt was served from cache**, over the 283 of 285 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 113,617 | 643,266 | 1,862,393 | 2,172,922 | 72,558,587 |
| messages per session | 47 | 101 | 251 | 353 | 6,057 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 38 | 36.2% |
| `atomaton` | 34 | 32.4% |
| `engineer` | 27 | 25.7% |
| `architect` | 5 | 4.8% |
| `designer` | 1 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 538 | 28 | 31 | 5.2% |
| `read` | 357 | 7 | 4 | 2% |
| `grep` | 285 | 22 | 0 | 7.7% |
| `edit` | 121 | 5 | 1 | 4.1% |
| `check_merge_readiness` | 77 | 0 | 1 | 0% |
| `load_skill` | 71 | 2 | 0 | 2.8% |
| `get_job_log` | 64 | 1 | 0 | 1.6% |
| `commit_and_push` | 57 | 0 | 0 | 0% |
| `create_pr` | 52 | 13 | 0 | 25% |
| `get_issue` | 49 | 1 | 0 | 2% |
| `get_pr` | 36 | 0 | 0 | 0% |
| `read_public_thread` | 33 | 0 | 0 | 0% |
| `merge_pr` | 29 | 0 | 0 | 0% |
| `request_close_issue` | 28 | 2 | 0 | 7.1% |
| `get_pr_diff` | 25 | 0 | 0 | 0% |
| `glob` | 24 | 0 | 0 | 0% |
| `create_sub_issue` | 21 | 1 | 0 | 4.8% |
| `get_issue_comments` | 19 | 0 | 0 | 0% |
| `search_public_issues` | 19 | 0 | 0 | 0% |
| `write` | 19 | 1 | 0 | 5.3% |
| `get_workflow_run` | 17 | 0 | 0 | 0% |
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
| `list` | 8 | 1 | 0 | 12.5% |
| `list_workflow_runs` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `sync_branch` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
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
| `japanese` | 38 | 53.5% |
| `testing` | 19 | 26.8% |
| `object-design` | 12 | 16.9% |
| `invariant-shape` | 1 | 1.4% |
| `screenshot` | 1 | 1.4% |

## Last 30 days

560 sessions.

**Ran to an end without a report:** 143 of 554 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**835,764,962 tokens** over 786 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.5% of that prompt was served from cache**, over the 783 of 786 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 425,025 | 2,563,450 | 10,378,917 | 27,016,300 | 835,764,962 |
| messages per session | 75 | 207 | 350 | 1,458 | 55,532 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 202 | 36.1% |
| `engineer` | 173 | 30.9% |
| `atomaton` | 164 | 29.3% |
| `architect` | 16 | 2.9% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,974 | 348 | 215 | 3.2% |
| `read` | 4,921 | 50 | 6 | 1% |
| `grep` | 2,938 | 43 | 1 | 1.5% |
| `edit` | 1,929 | 48 | 1 | 2.5% |
| `fetch` | 467 | 35 | 0 | 7.5% |
| `get_issue_comments` | 406 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 400 | 1 | 1 | 0.3% |
| `commit_and_push` | 384 | 27 | 0 | 7% |
| `get_pr` | 377 | 2 | 0 | 0.5% |
| `get_check_runs` | 359 | 7 | 0 | 1.9% |
| `get_issue` | 342 | 1 | 0 | 0.3% |
| `load_skill` | 317 | 2 | 0 | 0.6% |
| `write` | 289 | 14 | 0 | 4.8% |
| `create_pr` | 288 | 37 | 0 | 12.8% |
| `list` | 285 | 2 | 0 | 0.7% |
| `get_pr_diff` | 205 | 1 | 0 | 0.5% |
| `get_branch` | 200 | 1 | 0 | 0.5% |
| `merge_pr` | 197 | 1 | 0 | 0.5% |
| `glob` | 194 | 0 | 0 | 0% |
| `request_close_issue` | 189 | 8 | 0 | 4.2% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_code` | 105 | 0 | 0 | 0% |
| `update_pr` | 105 | 6 | 0 | 5.7% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `get_job_log` | 65 | 1 | 0 | 1.5% |
| `search_issues` | 65 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `merge_base_into_branch` | 59 | 6 | 3 | 10.2% |
| `list_prs` | 52 | 0 | 0 | 0% |
| `read_public_thread` | 33 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_public_issues` | 19 | 0 | 0 | 0% |
| `get_workflow_run` | 18 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 14 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 8 | 0 | 0 | 0% |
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
| `japanese` | 249 | 78.5% |
| `testing` | 19 | 6% |
| `web-search` | 18 | 5.7% |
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

560 sessions.

**Ran to an end without a report:** 143 of 554 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**835,764,962 tokens** over 786 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.5% of that prompt was served from cache**, over the 783 of 786 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 425,025 | 2,563,450 | 10,378,917 | 27,016,300 | 835,764,962 |
| messages per session | 75 | 207 | 350 | 1,458 | 55,532 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 202 | 36.1% |
| `engineer` | 173 | 30.9% |
| `atomaton` | 164 | 29.3% |
| `architect` | 16 | 2.9% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,974 | 348 | 215 | 3.2% |
| `read` | 4,921 | 50 | 6 | 1% |
| `grep` | 2,938 | 43 | 1 | 1.5% |
| `edit` | 1,929 | 48 | 1 | 2.5% |
| `fetch` | 467 | 35 | 0 | 7.5% |
| `get_issue_comments` | 406 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 400 | 1 | 1 | 0.3% |
| `commit_and_push` | 384 | 27 | 0 | 7% |
| `get_pr` | 377 | 2 | 0 | 0.5% |
| `get_check_runs` | 359 | 7 | 0 | 1.9% |
| `get_issue` | 342 | 1 | 0 | 0.3% |
| `load_skill` | 317 | 2 | 0 | 0.6% |
| `write` | 289 | 14 | 0 | 4.8% |
| `create_pr` | 288 | 37 | 0 | 12.8% |
| `list` | 285 | 2 | 0 | 0.7% |
| `get_pr_diff` | 205 | 1 | 0 | 0.5% |
| `get_branch` | 200 | 1 | 0 | 0.5% |
| `merge_pr` | 197 | 1 | 0 | 0.5% |
| `glob` | 194 | 0 | 0 | 0% |
| `request_close_issue` | 189 | 8 | 0 | 4.2% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_code` | 105 | 0 | 0 | 0% |
| `update_pr` | 105 | 6 | 0 | 5.7% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `get_job_log` | 65 | 1 | 0 | 1.5% |
| `search_issues` | 65 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `merge_base_into_branch` | 59 | 6 | 3 | 10.2% |
| `list_prs` | 52 | 0 | 0 | 0% |
| `read_public_thread` | 33 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_public_issues` | 19 | 0 | 0 | 0% |
| `get_workflow_run` | 18 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 14 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 8 | 0 | 0 | 0% |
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
| `japanese` | 249 | 78.5% |
| `testing` | 19 | 6% |
| `web-search` | 18 | 5.7% |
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

582 sessions.

**Ran to an end without a report:** 143 of 554 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 22 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**835,764,962 tokens** over 786 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.5% of that prompt was served from cache**, over the 783 of 786 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 425,025 | 2,563,450 | 10,378,917 | 27,016,300 | 835,764,962 |
| messages per session | 73 | 205 | 350 | 1,458 | 55,658 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 204 | 35.1% |
| `engineer` | 189 | 32.5% |
| `atomaton` | 165 | 28.4% |
| `architect` | 16 | 2.7% |
| `designer` | 6 | 1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,974 | 348 | 215 | 3.2% |
| `read` | 4,921 | 50 | 6 | 1% |
| `grep` | 2,938 | 43 | 1 | 1.5% |
| `edit` | 1,929 | 48 | 1 | 2.5% |
| `fetch` | 467 | 35 | 0 | 7.5% |
| `get_issue_comments` | 406 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 400 | 1 | 1 | 0.3% |
| `commit_and_push` | 384 | 27 | 0 | 7% |
| `get_pr` | 377 | 2 | 0 | 0.5% |
| `get_check_runs` | 359 | 7 | 0 | 1.9% |
| `get_issue` | 342 | 1 | 0 | 0.3% |
| `load_skill` | 317 | 2 | 0 | 0.6% |
| `write` | 289 | 14 | 0 | 4.8% |
| `create_pr` | 288 | 37 | 0 | 12.8% |
| `list` | 285 | 2 | 0 | 0.7% |
| `get_pr_diff` | 205 | 1 | 0 | 0.5% |
| `get_branch` | 200 | 1 | 0 | 0.5% |
| `merge_pr` | 197 | 1 | 0 | 0.5% |
| `glob` | 194 | 0 | 0 | 0% |
| `request_close_issue` | 189 | 8 | 0 | 4.2% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_code` | 105 | 0 | 0 | 0% |
| `update_pr` | 105 | 6 | 0 | 5.7% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `get_job_log` | 65 | 1 | 0 | 1.5% |
| `search_issues` | 65 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `merge_base_into_branch` | 59 | 6 | 3 | 10.2% |
| `list_prs` | 52 | 0 | 0 | 0% |
| `read_public_thread` | 33 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_public_issues` | 19 | 0 | 0 | 0% |
| `get_workflow_run` | 18 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 14 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 8 | 0 | 0 | 0% |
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
| `japanese` | 249 | 78.5% |
| `testing` | 19 | 6% |
| `web-search` | 18 | 5.7% |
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
| `atomaton-github-mcp/check_merge_readiness` | 10 | 93 | 9.3 | `api graphql` 12, `pr view` 11, `api repos/:repo/actions/runs` 10, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10, `api repos/:repo/issues/:n/comments` 10, `api repos/:repo/pulls/:n/files` 10, `api repos/:repo/rules/branches/main` 8, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/rules/branches/atomaton/issue-509` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1 |
| `atomaton-search-mcp/search_issues` | 4 | 78 | 19.5 | `api repos/:repo/issues/comments` 35, `api repos/:repo/issues/:n/comments` 26, `api repos/:repo/issues` 15, `api rate_limit` 2 |
| `atomaton-github-mcp/create_pr` | 7 | 75 | 10.7 | `api repos/:repo/issues/:n/comments` 19, `api repos/:repo/issues/:n` 7, `api repos/:repo/issues/comments/:n` 7, `api graphql` 6, `api repos/:repo/collaborators` 6, `api repos/:repo/pulls/:n/files` 6, `issue comment` 6, `pr create` 6, `run list` 6, `workflow run` 6 |
| `atomaton-github-public-mcp/read_public_thread` | 24 | 49 | 2.0 | `api repos/:repo/issues/:n` 24, `api repos/:repo/issues/:n/comments` 24, `api repos/:repo/pulls/:n/reviews` 1 |
| `atomaton-github-mcp/commit_and_push` | 9 | 37 | 4.1 | `pr list` 9, `api graphql` 5, `api repos/:repo/issues/:n/comments` 4, `api repos/:repo/pulls/:n/files` 4, `run list` 4, `workflow run` 4, `api repos/:repo/actions/runs/:n/jobs` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1 |
| `atomaton-github-mcp/request_close_issue` | 1 | 32 | 32.0 | `api graphql` 14, `api repos/:repo/issues/:n/comments` 8, `api repos/:repo/issues/:n` 3, `issue comment` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `issue close` 1, `issue view` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_job_log` | 30 | 30 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 30 |
| `atomaton-github-mcp/merge_pr` | 1 | 30 | 30.0 | `api graphql` 8, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 3, `api repos/:repo/actions/runs` 1, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 1, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/pulls` 1, `api repos/:repo/pulls/:n/files` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1, `pr merge` 1, `pr view` 1, `workflow run` 1 |
| `atomaton-mcp-server/launch_sub_agent` | 2 | 27 | 13.5 | `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `issue comment` 1, `issue edit` 1, `label create` 1, `workflow run` 1 |
| `atomaton-github-public-mcp/search_public_issues` | 13 | 26 | 2.0 | `api rate_limit` 13, `api search/issues` 13 |
| `atomaton-github-mcp/update_pr` | 4 | 20 | 5.0 | `api repos/:repo/collaborators` 4, `api repos/:repo/issues/:n` 4, `api repos/:repo/issues/:n/comments` 4, `pr edit` 4, `pr view` 4 |
| `atomaton-github-mcp/get_workflow_run` | 6 | 12 | 2.0 | `api repos/:repo/actions/runs/:n` 6, `api repos/:repo/actions/runs/:n/jobs` 6 |
| `atomaton-github-mcp/get_issue` | 2 | 9 | 4.5 | `api graphql` 7, `issue view` 2 |
| `atomaton-github-mcp/create_sub_issue` | 1 | 9 | 9.0 | `api graphql` 3, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/:n` 1, `api repos/:repo/issues/:n/comments` 1, `issue create` 1, `issue list` 1, `label create` 1 |
| `atomaton-github-mcp/get_issue_comments` | 2 | 8 | 4.0 | `api graphql` 6, `issue view` 2 |
| `atomaton-github-mcp/get_pr` | 5 | 5 | 1.0 | `pr view` 5 |
| `atomaton-github-mcp/get_pr_diff` | 3 | 3 | 1.0 | `api repos/:repo/pulls/:n` 3 |
| `atomaton-github-mcp/get_branch` | 1 | 1 | 1.0 | `api repos/:repo/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/get_check_runs` | 1 | 1 | 1.0 | `api repos/:repo/commits/atomaton/issue-510/check-runs` 1 |
| `atomaton-files-mcp/read` | 96 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 95 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 55 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 35 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 14 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 7 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 6 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 3 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 2 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 2 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 1 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 1 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 1 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 1 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 1 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 1 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 2529 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 562 |
| Atomaton Runner | `api graphql` | 381 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 337 |
| Atomaton Runner | `run list` | 300 |
| Atomaton Runner | `pr view` | 113 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 81 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 78 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 68 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 52 |
| Atomaton Runner | `api rate_limit` | 48 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 42 |
| Atomaton Runner | `workflow run` | 41 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 37 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 37 |
| Atomaton Runner | `api repos/:repo/collaborators` | 31 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 31 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 30 |
| Atomaton Runner | `pr list` | 30 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 18 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 15 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 14 |
| Atomaton Runner | `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` | 13 |
| Atomaton Runner | `api repos/:repo/rules/branches/atomaton/issue-509` | 12 |
| Atomaton Runner | `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` | 11 |
| Atomaton Runner | `api repos/:repo/issues` | 9 |
| Atomaton Runner | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 8 |
| Atomaton Runner | `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` | 8 |
| Atomaton Runner | `issue comment` | 8 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` | 7 |
| Atomaton Runner | `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` | 6 |
| Atomaton Runner | `pr create` | 6 |
| Atomaton Runner | `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` | 5 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 5 |
| Atomaton Runner | `api search/issues` | 5 |
| Atomaton Runner | `label create` | 5 |
| Atomaton Runner | `pr edit` | 4 |
| Atomaton Runner | `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` | 3 |
| Atomaton Runner | `api repos/:repo/pulls` | 3 |
| Atomaton Runner | `issue view` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` | 2 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 2 |
| Atomaton Runner | `api repos/:repo/branches/atomaton/issue-509` | 1 |
| Atomaton Runner | `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/atomaton/issue-510/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` | 1 |
| Atomaton Runner | `api repos/:repo/git/refs/heads/atomaton/issue-510` | 1 |
| Atomaton Runner | `issue close` | 1 |
| Atomaton Runner | `pr merge` | 1 |
| **Atomaton Validate PR** | (all) | 1202 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 218 |
| Atomaton Validate PR | `run list` | 144 |
| Atomaton Validate PR | `pr view` | 111 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 92 |
| Atomaton Validate PR | `api graphql` | 73 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 73 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 52 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 51 |
| Atomaton Validate PR | `workflow run` | 48 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 46 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 39 |
| Atomaton Validate PR | `workflow view` | 34 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 23 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 16 |
| Atomaton Validate PR | `api repos/:repo/commits/d611f5393ea9aba28b7a6d8f0099f1ad7cd6b085/check-runs` | 12 |
| Atomaton Validate PR | `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` | 11 |
| Atomaton Validate PR | `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` | 11 |
| Atomaton Validate PR | `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` | 11 |
| Atomaton Validate PR | `issue comment` | 11 |
| Atomaton Validate PR | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 10 |
| Atomaton Validate PR | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 10 |
| Atomaton Validate PR | `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` | 10 |
| Atomaton Validate PR | `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` | 10 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 9 |
| Atomaton Validate PR | `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/f926816254ec065eb1ef18ad89392b332af1091e/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/d71d194faef06f211cddec27e98328538ccfc029/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/atomaton/issue-509` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` | 2 |
| **Atomaton Patrol** | (all) | 197 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 154 |
| Atomaton Patrol | `api graphql` | 23 |
| Atomaton Patrol | `api rate_limit` | 8 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 6 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 3 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 1 |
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
| **Atomaton Manual Comment** | (all) | 111 |
| Atomaton Manual Comment | `run list` | 42 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 21 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 21 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 11 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 10 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/files` | 2 |
| Atomaton Manual Comment | `pr view` | 2 |
| Atomaton Manual Comment | `workflow run` | 2 |
| **Atomaton Check** | (all) | 106 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 17 |
| Atomaton Check | `pr view` | 15 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 14 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 13 |
| Atomaton Check | `run list` | 13 |
| Atomaton Check | `workflow run` | 13 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 5 |
| Atomaton Check | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` | 1 |
| **Atomaton Sub-Issue Closed** | (all) | 38 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/comments` | 13 |
| Atomaton Sub-Issue Closed | `api graphql` | 11 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n` | 7 |
| Atomaton Sub-Issue Closed | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Sub-Issue Closed | `pr list` | 2 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Sub-Issue Closed | `issue comment` | 1 |
| **Atomaton Entry** | (all) | 7 |
| Atomaton Entry | `api repos/:repo/issues/:n` | 7 |
| **Atomaton Deploy** | (all) | 2 |
| Atomaton Deploy | `api repos/:repo/git/matching-refs/tags` | 1 |
| Atomaton Deploy | `api repos/:repo/rules/branches/main` | 1 |

Total: 4313 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-25 12:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-25 13:00 | 11 | 177 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Check: 7, Atomaton New Release: 4, Atomaton Update: 18 |
| 2026-12-25 14:00 | 11 | 175 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Check: 6, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Update: 17, Atomaton New Release: 4 |
| 2026-12-25 15:00 | 6 | 354 | 69 | Atomaton Patrol: 62, Atomaton New Release: 2, Atomaton Entry: 1, Atomaton Manual Comment: 107, Atomaton Runner: 182 |
| 2026-12-25 16:00 | 151 | 4375 | 887 | Atomaton Runner: 2639, Atomaton Patrol: 197, Atomaton Entry: 7, Atomaton Validate PR: 1154, Atomaton Manual Comment: 111, Atomaton Check: 106, Atomaton Deploy: 2, Atomaton Merge Queue: 121, Atomaton Sub-Issue Closed: 38 |
| 2026-12-25 17:00 | 2 | 48 | 9 | Atomaton Validate PR: 48 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-25 12:00 | 4988 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 13:00 | 4932 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | 4919 / 5000 | 4934 / 5000 |
| 2026-12-25 14:00 | 4929 / 5000 | 4987 / 5000 | 30 / 30 | 10 / 10 | 4799 / 5000 | 4923 / 5000 |
| 2026-12-25 15:00 | 4929 / 5000 | 4981 / 5000 | 22 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 16:00 | 3981 / 5000 | 4381 / 5000 | 25 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 17:00 | unknown | unknown | unknown | unknown | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51816217418#1** |  |  | 23 | 1 |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `issue comment` | 2 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `pr view` | 2 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `api graphql` | 1 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` | 1 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` | 1 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `api repos/:repo/merges` | 1 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 1 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `run list` | 1 |  |  |  |
| 51816217418 | Atomaton Merge Queue / advance | `workflow run` | 1 |  |  |  |
| **51816205088#1** |  |  | 27 | 6 |  |  |
| 51816205088 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 8 |  |  |  |
| 51816205088 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51816205088 | Atomaton Validate PR / validate | `api graphql` | 2 |  |  |  |
| 51816205088 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51816205088 | Atomaton Validate PR / validate | `api repos/:repo/commits/d611f5393ea9aba28b7a6d8f0099f1ad7cd6b085/check-runs` | 2 |  |  |  |
| 51816205088 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51816205088 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51816205088 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51816205088 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51816205088 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51816205088 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51816205088 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| **51816272699#1** |  |  | 8 | 1 |  |  |
| 51816272699 | Atomaton Validate PR / validate | `api repos/:repo/commits/d71d194faef06f211cddec27e98328538ccfc029/check-runs` | 2 |  |  |  |
| 51816272699 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51816272699 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51816272699 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51816272699 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51816272699 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51816272699 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51816511661#1** |  |  | 14 | 2 |  |  |
| 51816511661 | Atomaton Manual Comment / parse | `run list` | 5 |  |  |  |
| 51816511661 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51816511661 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51816511661 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51816511661 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51816511661 | Atomaton Manual Comment / parse | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51816511661 | Atomaton Manual Comment / parse | `pr view` | 1 |  |  |  |
| 51816511661 | Atomaton Manual Comment / parse | `workflow run` | 1 |  |  |  |
| **51816543850#1** |  |  | 9 | 1 |  |  |
| 51816543850 | Atomaton Validate PR / validate | `api repos/:repo/commits/d611f5393ea9aba28b7a6d8f0099f1ad7cd6b085/check-runs` | 2 |  |  |  |
| 51816543850 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51816543850 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51816543850 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51816543850 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51816543850 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51816543850 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51816543850 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51816578219#1** |  |  | 8 | 1 |  |  |
| 51816578219 | Atomaton Validate PR / validate | `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` | 2 |  |  |  |
| 51816578219 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51816578219 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51816578219 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51816578219 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51816578219 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51816578219 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51816633745#1** |  |  | 18 | 3 |  |  |
| 51816633745 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51816633745 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 51816633745 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51816633745 | Atomaton Validate PR / validate | `api repos/:repo/commits/d71d194faef06f211cddec27e98328538ccfc029/check-runs` | 2 |  |  |  |
| 51816633745 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51816633745 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51816633745 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51816633745 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51816633745 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51816633745 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51816802490#1** |  |  | 39 | 7 |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n/comments` | 16 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `api graphql` | 4 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `pr view` | 3 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 2 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `workflow run` | 2 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `api repos/:repo/commits/d71d194faef06f211cddec27e98328538ccfc029/check-runs` | 1 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `api repos/:repo/compare/main...d71d194faef06f211cddec27e98328538ccfc029` | 1 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `api repos/:repo/git/refs/heads/atomaton/issue-511` | 1 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `pr merge` | 1 |  |  |  |
| 51816802490 | Atomaton Merge Queue / advance | `workflow view` | 1 |  |  |  |
| **51816921567#1** |  |  | 24 | 7 |  |  |
| 51816921567 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 7 |  |  |  |
| 51816921567 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51816921567 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51816921567 | Atomaton Validate PR / validate | `api repos/:repo/commits/d611f5393ea9aba28b7a6d8f0099f1ad7cd6b085/check-runs` | 2 |  |  |  |
| 51816921567 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51816921567 | Atomaton Validate PR / validate | `api graphql` | 1 |  |  |  |
| 51816921567 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51816921567 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51816921567 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51816921567 | Atomaton Validate PR / validate | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51816921567 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51816921567 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51816958822#1** |  |  | 9 | 1 |  |  |
| 51816958822 | Atomaton Validate PR / validate | `api repos/:repo/commits/f926816254ec065eb1ef18ad89392b332af1091e/check-runs` | 2 |  |  |  |
| 51816958822 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51816958822 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51816958822 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51816958822 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51816958822 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51816958822 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51816958822 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51817000782#1** |  |  | 21 | 1 |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n/comments` | 5 |  |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `issue comment` | 2 |  |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `pr view` | 2 |  |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `api graphql` | 1 |  |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` | 1 |  |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` | 1 |  |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `api repos/:repo/merges` | 1 |  |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 1 |  |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `run list` | 1 |  |  |  |
| 51817000782 | Atomaton Merge Queue / advance | `workflow run` | 1 |  |  |  |
| **51817071794#1** |  |  | 7 | 1 |  |  |
| 51817071794 | Atomaton Validate PR / validate | `api repos/:repo/commits/f926816254ec065eb1ef18ad89392b332af1091e/check-runs` | 2 |  |  |  |
| 51817071794 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51817071794 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51817071794 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51817071794 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51817071794 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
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
| **51817360820#1** |  |  | 10 | 2 |  |  |
| 51817360820 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51817360820 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51817360820 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51817360820 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51817360820 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **51817364525#1** |  |  | 3 | 0 |  |  |
| 51817364525 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51817364525 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51817364525 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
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
| **51818056931#1** |  |  | 8 | 1 |  |  |
| 51818056931 | Atomaton Validate PR / validate | `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` | 2 |  |  |  |
| 51818056931 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51818056931 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51818056931 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51818056931 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51818056931 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51818056931 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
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

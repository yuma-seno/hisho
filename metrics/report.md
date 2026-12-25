# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-25.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 361 | 0% | 4 | 449 | 1 | 3.6 |
| Last 30 days | 1,441 | 1.3% | 58 | 6,191 | 7 | 8.0 |
| Last year | 1,441 | 1.3% | 58 | 6,191 | 7 | 8.0 |
| All time | 1,441 | 1.3% | 58 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,422 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

97 sessions.

**Ran to an end without a report:** 29 of 97 sessions whose last run the core recorded as `completed` — 29.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**52,691,821 tokens** over 254 runs that reported them, **99.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.9% of that prompt was served from cache**, over the 252 of 254 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 108,709 | 442,758 | 1,862,393 | 2,172,922 | 52,691,821 |
| messages per session | 39 | 91 | 353 | 353 | 5,158 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 34 | 35.1% |
| `reviewer` | 33 | 34% |
| `engineer` | 24 | 24.7% |
| `architect` | 5 | 5.2% |
| `designer` | 1 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 474 | 22 | 28 | 4.6% |
| `read` | 281 | 6 | 3 | 2.1% |
| `grep` | 220 | 18 | 0 | 8.2% |
| `edit` | 116 | 5 | 0 | 4.3% |
| `load_skill` | 59 | 0 | 0 | 0% |
| `check_merge_readiness` | 56 | 0 | 1 | 0% |
| `create_pr` | 49 | 13 | 0 | 26.5% |
| `get_issue` | 49 | 1 | 0 | 2% |
| `get_job_log` | 49 | 0 | 0 | 0% |
| `commit_and_push` | 48 | 0 | 0 | 0% |
| `read_public_thread` | 29 | 0 | 0 | 0% |
| `request_close_issue` | 26 | 2 | 0 | 7.7% |
| `get_pr` | 24 | 0 | 0 | 0% |
| `merge_pr` | 24 | 0 | 0 | 0% |
| `create_sub_issue` | 21 | 1 | 0 | 4.8% |
| `glob` | 21 | 0 | 0 | 0% |
| `get_issue_comments` | 17 | 0 | 0 | 0% |
| `search_public_issues` | 16 | 0 | 0 | 0% |
| `get_pr_diff` | 15 | 0 | 0 | 0% |
| `write` | 15 | 1 | 0 | 6.7% |
| `get_workflow_run` | 14 | 0 | 0 | 0% |
| `launch_sub_agent` | 14 | 3 | 0 | 21.4% |
| `fetch` | 13 | 0 | 0 | 0% |
| `search_code` | 13 | 0 | 0 | 0% |
| `merge_base_into_branch` | 10 | 0 | 1 | 0% |
| `get_branch` | 9 | 0 | 0 | 0% |
| `list_prs` | 9 | 0 | 0 | 0% |
| `search_issues` | 9 | 0 | 0 | 0% |
| `delegate` | 8 | 0 | 0 | 0% |
| `list` | 8 | 1 | 0 | 12.5% |
| `get_check_runs` | 7 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `get_issue_family` | 4 | 0 | 0 | 0% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `update_pr` | 3 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `sync_branch` | 2 | 1 | 0 | 50% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `publish_draft` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |
| `search_remote_code` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 370 | 78.1% |
| `edit` | 78 | 16.5% |
| `open` | 15 | 3.2% |
| `search` | 9 | 1.9% |
| `verify` | 2 | 0.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 32 | 54.2% |
| `testing` | 17 | 28.8% |
| `object-design` | 8 | 13.6% |
| `invariant-shape` | 1 | 1.7% |
| `screenshot` | 1 | 1.7% |

## Last 30 days

552 sessions.

**Ran to an end without a report:** 144 of 546 sessions whose last run the core recorded as `completed` — 26.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**815,898,196 tokens** over 755 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 752 of 755 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 422,483 | 2,602,771 | 10,378,917 | 27,016,300 | 815,898,196 |
| messages per session | 74 | 207 | 350 | 1,458 | 54,633 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 197 | 35.7% |
| `engineer` | 170 | 30.8% |
| `atomaton` | 164 | 29.7% |
| `architect` | 16 | 2.9% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,910 | 342 | 212 | 3.1% |
| `read` | 4,845 | 49 | 5 | 1% |
| `grep` | 2,873 | 39 | 1 | 1.4% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 465 | 35 | 0 | 7.5% |
| `get_issue_comments` | 404 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 379 | 1 | 1 | 0.3% |
| `commit_and_push` | 375 | 27 | 0 | 7.2% |
| `get_pr` | 365 | 2 | 0 | 0.5% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 342 | 1 | 0 | 0.3% |
| `load_skill` | 305 | 0 | 0 | 0% |
| `create_pr` | 285 | 37 | 0 | 13% |
| `list` | 285 | 2 | 0 | 0.7% |
| `write` | 285 | 14 | 0 | 4.9% |
| `get_branch` | 197 | 1 | 0 | 0.5% |
| `get_pr_diff` | 195 | 1 | 0 | 0.5% |
| `merge_pr` | 192 | 1 | 0 | 0.5% |
| `glob` | 191 | 0 | 0 | 0% |
| `request_close_issue` | 187 | 8 | 0 | 4.3% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_code` | 104 | 0 | 0 | 0% |
| `update_pr` | 97 | 5 | 0 | 5.2% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 63 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 4 | 0 | 6.5% |
| `merge_base_into_branch` | 53 | 6 | 1 | 11.3% |
| `list_prs` | 51 | 0 | 0 | 0% |
| `get_job_log` | 50 | 0 | 0 | 0% |
| `read_public_thread` | 29 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 25 | 1 | 0 | 4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
| `search_public_issues` | 16 | 0 | 0 | 0% |
| `get_workflow_run` | 15 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 13 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `get_issue_family` | 4 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,345 | 67.3% |
| `edit` | 1,290 | 11.8% |
| `verify` | 964 | 8.8% |
| `search` | 869 | 8% |
| `open` | 442 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 243 | 79.7% |
| `web-search` | 18 | 5.9% |
| `testing` | 17 | 5.6% |
| `object-design` | 8 | 2.6% |
| `invariant-shape` | 5 | 1.6% |
| `environment` | 4 | 1.3% |
| `visual-design` | 3 | 1% |
| `vector-design` | 2 | 0.7% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `reference-repos` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## Last year

552 sessions.

**Ran to an end without a report:** 144 of 546 sessions whose last run the core recorded as `completed` — 26.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**815,898,196 tokens** over 755 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 752 of 755 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 422,483 | 2,602,771 | 10,378,917 | 27,016,300 | 815,898,196 |
| messages per session | 74 | 207 | 350 | 1,458 | 54,633 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 197 | 35.7% |
| `engineer` | 170 | 30.8% |
| `atomaton` | 164 | 29.7% |
| `architect` | 16 | 2.9% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,910 | 342 | 212 | 3.1% |
| `read` | 4,845 | 49 | 5 | 1% |
| `grep` | 2,873 | 39 | 1 | 1.4% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 465 | 35 | 0 | 7.5% |
| `get_issue_comments` | 404 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 379 | 1 | 1 | 0.3% |
| `commit_and_push` | 375 | 27 | 0 | 7.2% |
| `get_pr` | 365 | 2 | 0 | 0.5% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 342 | 1 | 0 | 0.3% |
| `load_skill` | 305 | 0 | 0 | 0% |
| `create_pr` | 285 | 37 | 0 | 13% |
| `list` | 285 | 2 | 0 | 0.7% |
| `write` | 285 | 14 | 0 | 4.9% |
| `get_branch` | 197 | 1 | 0 | 0.5% |
| `get_pr_diff` | 195 | 1 | 0 | 0.5% |
| `merge_pr` | 192 | 1 | 0 | 0.5% |
| `glob` | 191 | 0 | 0 | 0% |
| `request_close_issue` | 187 | 8 | 0 | 4.3% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_code` | 104 | 0 | 0 | 0% |
| `update_pr` | 97 | 5 | 0 | 5.2% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 63 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 4 | 0 | 6.5% |
| `merge_base_into_branch` | 53 | 6 | 1 | 11.3% |
| `list_prs` | 51 | 0 | 0 | 0% |
| `get_job_log` | 50 | 0 | 0 | 0% |
| `read_public_thread` | 29 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 25 | 1 | 0 | 4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
| `search_public_issues` | 16 | 0 | 0 | 0% |
| `get_workflow_run` | 15 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 13 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `get_issue_family` | 4 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,345 | 67.3% |
| `edit` | 1,290 | 11.8% |
| `verify` | 964 | 8.8% |
| `search` | 869 | 8% |
| `open` | 442 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 243 | 79.7% |
| `web-search` | 18 | 5.9% |
| `testing` | 17 | 5.6% |
| `object-design` | 8 | 2.6% |
| `invariant-shape` | 5 | 1.6% |
| `environment` | 4 | 1.3% |
| `visual-design` | 3 | 1% |
| `vector-design` | 2 | 0.7% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `reference-repos` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## All time

574 sessions.

**Ran to an end without a report:** 144 of 546 sessions whose last run the core recorded as `completed` — 26.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 22 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**815,898,196 tokens** over 755 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 752 of 755 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 422,483 | 2,602,771 | 10,378,917 | 27,016,300 | 815,898,196 |
| messages per session | 72 | 206 | 350 | 1,458 | 54,759 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 199 | 34.7% |
| `engineer` | 186 | 32.4% |
| `atomaton` | 165 | 28.7% |
| `architect` | 16 | 2.8% |
| `designer` | 6 | 1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,910 | 342 | 212 | 3.1% |
| `read` | 4,845 | 49 | 5 | 1% |
| `grep` | 2,873 | 39 | 1 | 1.4% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 465 | 35 | 0 | 7.5% |
| `get_issue_comments` | 404 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 379 | 1 | 1 | 0.3% |
| `commit_and_push` | 375 | 27 | 0 | 7.2% |
| `get_pr` | 365 | 2 | 0 | 0.5% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 342 | 1 | 0 | 0.3% |
| `load_skill` | 305 | 0 | 0 | 0% |
| `create_pr` | 285 | 37 | 0 | 13% |
| `list` | 285 | 2 | 0 | 0.7% |
| `write` | 285 | 14 | 0 | 4.9% |
| `get_branch` | 197 | 1 | 0 | 0.5% |
| `get_pr_diff` | 195 | 1 | 0 | 0.5% |
| `merge_pr` | 192 | 1 | 0 | 0.5% |
| `glob` | 191 | 0 | 0 | 0% |
| `request_close_issue` | 187 | 8 | 0 | 4.3% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_code` | 104 | 0 | 0 | 0% |
| `update_pr` | 97 | 5 | 0 | 5.2% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 63 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 4 | 0 | 6.5% |
| `merge_base_into_branch` | 53 | 6 | 1 | 11.3% |
| `list_prs` | 51 | 0 | 0 | 0% |
| `get_job_log` | 50 | 0 | 0 | 0% |
| `read_public_thread` | 29 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 25 | 1 | 0 | 4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
| `search_public_issues` | 16 | 0 | 0 | 0% |
| `get_workflow_run` | 15 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 13 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `get_issue_family` | 4 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,345 | 67.3% |
| `edit` | 1,290 | 11.8% |
| `verify` | 964 | 8.8% |
| `search` | 869 | 8% |
| `open` | 442 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 243 | 79.7% |
| `web-search` | 18 | 5.9% |
| `testing` | 17 | 5.6% |
| `object-design` | 8 | 2.6% |
| `invariant-shape` | 5 | 1.6% |
| `environment` | 4 | 1.3% |
| `visual-design` | 3 | 1% |
| `vector-design` | 2 | 0.7% |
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
| `atomaton-search-mcp/search_issues` | 1 | 42 | 42.0 | `api repos/:repo/issues/comments` 35, `api repos/:repo/issues` 6, `api rate_limit` 1 |
| `atomaton-mcp-server/launch_sub_agent` | 2 | 27 | 13.5 | `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `issue comment` 1, `issue edit` 1, `label create` 1, `workflow run` 1 |
| `atomaton-github-public-mcp/read_public_thread` | 12 | 24 | 2.0 | `api repos/:repo/issues/:n` 12, `api repos/:repo/issues/:n/comments` 12 |
| `atomaton-github-public-mcp/search_public_issues` | 8 | 16 | 2.0 | `api rate_limit` 8, `api search/issues` 8 |
| `atomaton-github-mcp/get_issue` | 2 | 9 | 4.5 | `api graphql` 7, `issue view` 2 |
| `atomaton-github-mcp/create_sub_issue` | 1 | 9 | 9.0 | `api graphql` 3, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/:n` 1, `api repos/:repo/issues/:n/comments` 1, `issue create` 1, `issue list` 1, `label create` 1 |
| `atomaton-files-mcp/grep` | 17 | 0 | 0.0 |  |
| `atomaton-files-mcp/read` | 17 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 9 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 4 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 4 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 2 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 1 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 1 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 1 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Validate PR** | (all) | 477 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 95 |
| Atomaton Validate PR | `run list` | 64 |
| Atomaton Validate PR | `api graphql` | 52 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 37 |
| Atomaton Validate PR | `pr view` | 36 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 22 |
| Atomaton Validate PR | `workflow run` | 20 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 18 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 16 |
| Atomaton Validate PR | `workflow view` | 13 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 12 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 11 |
| Atomaton Validate PR | `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` | 11 |
| Atomaton Validate PR | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 10 |
| Atomaton Validate PR | `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` | 9 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |
| Atomaton Validate PR | `issue comment` | 7 |
| Atomaton Validate PR | `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 4 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/atomaton/issue-509` | 3 |
| Atomaton Validate PR | `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` | 2 |
| **Atomaton Runner** | (all) | 292 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 62 |
| Atomaton Runner | `api graphql` | 56 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 43 |
| Atomaton Runner | `api repos/:repo/issues/comments` | 35 |
| Atomaton Runner | `run list` | 24 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 15 |
| Atomaton Runner | `api rate_limit` | 13 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 8 |
| Atomaton Runner | `api search/issues` | 8 |
| Atomaton Runner | `api repos/:repo/issues` | 6 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 4 |
| Atomaton Runner | `api repos/:repo/collaborators` | 3 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` | 2 |
| Atomaton Runner | `api repos/:repo/git/ref/heads/atomaton/issue-509` | 2 |
| Atomaton Runner | `label create` | 2 |
| Atomaton Runner | `pr list` | 2 |
| Atomaton Runner | `workflow run` | 2 |
| Atomaton Runner | `issue comment` | 1 |
| Atomaton Runner | `issue create` | 1 |
| Atomaton Runner | `issue edit` | 1 |
| Atomaton Runner | `issue list` | 1 |
| Atomaton Runner | `issue view` | 1 |
| **Atomaton Manual Comment** | (all) | 177 |
| Atomaton Manual Comment | `run list` | 44 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 40 |
| Atomaton Manual Comment | `api graphql` | 25 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 24 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 24 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 10 |
| Atomaton Manual Comment | `api rate_limit` | 2 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 1 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 1 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Manual Comment | `issue view` | 1 |
| Atomaton Manual Comment | `label create` | 1 |
| Atomaton Manual Comment | `pr list` | 1 |
| Atomaton Manual Comment | `workflow run` | 1 |
| **Atomaton Patrol** | (all) | 54 |
| Atomaton Patrol | `api graphql` | 23 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 5 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| **Atomaton Entry** | (all) | 8 |
| Atomaton Entry | `api repos/:repo/issues/:n` | 8 |

Total: 1008 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-25 11:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-25 12:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-25 13:00 | 11 | 177 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Check: 7, Atomaton New Release: 4, Atomaton Update: 18 |
| 2026-12-25 14:00 | 11 | 175 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Check: 6, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Update: 17, Atomaton New Release: 4 |
| 2026-12-25 15:00 | 6 | 354 | 69 | Atomaton Patrol: 62, Atomaton New Release: 2, Atomaton Entry: 1, Atomaton Manual Comment: 107, Atomaton Runner: 182 |
| 2026-12-25 16:00 | 41 | 699 | 129 | Atomaton Runner: 110, Atomaton Patrol: 35, Atomaton Entry: 7, Atomaton Validate PR: 477, Atomaton Manual Comment: 70 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-25 11:00 | 4984 / 5000 | 4989 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 12:00 | 4988 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 13:00 | 4932 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | 4919 / 5000 | 4934 / 5000 |
| 2026-12-25 14:00 | 4929 / 5000 | 4987 / 5000 | 30 / 30 | 10 / 10 | 4799 / 5000 | 4923 / 5000 |
| 2026-12-25 15:00 | 4929 / 5000 | 4981 / 5000 | 22 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 16:00 | 4888 / 5000 | 4937 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51812653916#1** |  |  | 8 | 1 |  |  |
| 51812653916 | Atomaton Validate PR / validate | `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` | 2 |  |  |  |
| 51812653916 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51812653916 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51812653916 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51812653916 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51812653916 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51812653916 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51812754229#1** |  |  | 40 | 8 |  |  |
| 51812754229 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 51812754229 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 51812754229 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 51812754229 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51812754229 | Atomaton Validate PR / validate | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 2 |  |  |  |
| 51812754229 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51812754229 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51812754229 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51812754229 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51812754229 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51812754229 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51812754229 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51812754229 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51812948643#1** |  |  | 8 | 1 |  |  |
| 51812948643 | Atomaton Validate PR / validate | `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` | 2 |  |  |  |
| 51812948643 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51812948643 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51812948643 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51812948643 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51812948643 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51812948643 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51812972163#1** |  |  | 40 | 8 |  |  |
| 51812972163 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 51812972163 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 51812972163 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 51812972163 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51812972163 | Atomaton Validate PR / validate | `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` | 2 |  |  |  |
| 51812972163 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51812972163 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51812972163 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51812972163 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51812972163 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51812972163 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51812972163 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51812972163 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51813031706#1** |  |  | 8 | 1 |  |  |
| 51813031706 | Atomaton Validate PR / validate | `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` | 2 |  |  |  |
| 51813031706 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51813031706 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51813031706 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51813031706 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51813031706 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51813031706 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51812962016#1** |  |  | 40 | 8 |  |  |
| 51812962016 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 51812962016 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 51812962016 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 51812962016 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51812962016 | Atomaton Validate PR / validate | `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` | 2 |  |  |  |
| 51812962016 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51812962016 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51812962016 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51812962016 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51812962016 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51812962016 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51812962016 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51812962016 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51813077990#1** |  |  | 8 | 1 |  |  |
| 51813077990 | Atomaton Validate PR / validate | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 2 |  |  |  |
| 51813077990 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51813077990 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51813077990 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51813077990 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51813077990 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51813077990 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51813072367#1** |  |  | 40 | 8 |  |  |
| 51813072367 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 51813072367 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 51813072367 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 51813072367 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51813072367 | Atomaton Validate PR / validate | `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` | 2 |  |  |  |
| 51813072367 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51813072367 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51813072367 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51813072367 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51813072367 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51813072367 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51813072367 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51813072367 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51813253652#1** |  |  | 8 | 1 |  |  |
| 51813253652 | Atomaton Validate PR / validate | `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` | 2 |  |  |  |
| 51813253652 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51813253652 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51813253652 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51813253652 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51813253652 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51813253652 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51813278754#1** |  |  | 8 | 1 |  |  |
| 51813278754 | Atomaton Validate PR / validate | `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` | 2 |  |  |  |
| 51813278754 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51813278754 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51813278754 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51813278754 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51813278754 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51813278754 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51813313671#1** |  |  | 8 | 1 |  |  |
| 51813313671 | Atomaton Validate PR / validate | `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` | 2 |  |  |  |
| 51813313671 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51813313671 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51813313671 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-509` | 1 |  |  |  |
| 51813313671 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51813313671 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51813313671 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51813281833#1** |  |  | 40 | 8 |  |  |
| 51813281833 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 51813281833 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 51813281833 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 51813281833 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51813281833 | Atomaton Validate PR / validate | `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` | 2 |  |  |  |
| 51813281833 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51813281833 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51813281833 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51813281833 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51813281833 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51813281833 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51813281833 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51813281833 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51813357946#1** |  |  | 7 | 1 |  |  |
| 51813357946 | Atomaton Validate PR / validate | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 2 |  |  |  |
| 51813357946 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51813357946 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51813357946 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51813357946 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51813357946 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **51813380027#1** |  |  | 8 | 1 |  |  |
| 51813380027 | Atomaton Validate PR / validate | `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` | 2 |  |  |  |
| 51813380027 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51813380027 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51813380027 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51813380027 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51813380027 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51813380027 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51813365750#1** |  |  | 40 | 8 |  |  |
| 51813365750 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 51813365750 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 51813365750 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 51813365750 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51813365750 | Atomaton Validate PR / validate | `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` | 2 |  |  |  |
| 51813365750 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51813365750 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51813365750 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51813365750 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51813365750 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51813365750 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51813365750 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51813365750 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51813498813#1** |  |  | 22 | 6 |  |  |
| 51813498813 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 51813498813 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51813498813 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51813498813 | Atomaton Validate PR / validate | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 2 |  |  |  |
| 51813498813 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51813498813 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51813498813 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51813498813 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51813498813 | Atomaton Validate PR / validate | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51813498813 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51813561061#1** |  |  | 19 | 6 |  |  |
| 51813561061 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 51813561061 | Atomaton Validate PR / validate | `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` | 3 |  |  |  |
| 51813561061 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 2 |  |  |  |
| 51813561061 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51813561061 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51813561061 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51813561061 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51813561061 | Atomaton Validate PR / validate | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51813561061 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51813581179#1** |  |  | 8 | 1 |  |  |
| 51813581179 | Atomaton Validate PR / validate | `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` | 2 |  |  |  |
| 51813581179 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51813581179 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51813581179 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51813581179 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51813581179 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51813581179 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51813608982#1** |  |  | 19 | 6 |  |  |
| 51813608982 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 51813608982 | Atomaton Validate PR / validate | `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` | 3 |  |  |  |
| 51813608982 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 2 |  |  |  |
| 51813608982 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51813608982 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51813608982 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51813608982 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51813608982 | Atomaton Validate PR / validate | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51813608982 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51813739080#1** |  |  | 21 | 6 |  |  |
| 51813739080 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 51813739080 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51813739080 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51813739080 | Atomaton Validate PR / validate | `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` | 2 |  |  |  |
| 51813739080 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51813739080 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51813739080 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51813739080 | Atomaton Validate PR / validate | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51813739080 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |

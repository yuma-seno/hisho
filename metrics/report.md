# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-25.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 336 | 0% | 4 | 449 | 1 | 3.0 |
| Last 30 days | 1,416 | 1.3% | 58 | 6,191 | 6 | 8.0 |
| Last year | 1,416 | 1.3% | 58 | 6,191 | 6 | 8.0 |
| All time | 1,416 | 1.3% | 58 | 6,191 | 6 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,397 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

75 sessions.

**Ran to an end without a report:** 23 of 75 sessions whose last run the core recorded as `completed` — 30.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**52,691,821 tokens** over 254 runs that reported them, **99.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.9% of that prompt was served from cache**, over the 252 of 254 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 108,709 | 442,758 | 1,862,393 | 2,172,922 | 52,691,821 |
| messages per session | 38 | 111 | 353 | 353 | 4,199 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 27 | 36% |
| `reviewer` | 27 | 36% |
| `engineer` | 16 | 21.3% |
| `architect` | 4 | 5.3% |
| `designer` | 1 | 1.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 375 | 16 | 25 | 4.3% |
| `read` | 186 | 4 | 3 | 2.2% |
| `grep` | 177 | 15 | 0 | 8.5% |
| `edit` | 116 | 5 | 0 | 4.3% |
| `check_merge_readiness` | 51 | 0 | 1 | 0% |
| `create_pr` | 42 | 13 | 0 | 31% |
| `get_issue` | 41 | 1 | 0 | 2.4% |
| `commit_and_push` | 40 | 0 | 0 | 0% |
| `load_skill` | 26 | 0 | 0 | 0% |
| `request_close_issue` | 26 | 2 | 0 | 7.7% |
| `merge_pr` | 24 | 0 | 0 | 0% |
| `get_pr` | 22 | 0 | 0 | 0% |
| `create_sub_issue` | 21 | 1 | 0 | 4.8% |
| `get_job_log` | 16 | 0 | 0 | 0% |
| `glob` | 14 | 0 | 0 | 0% |
| `launch_sub_agent` | 14 | 3 | 0 | 21.4% |
| `get_pr_diff` | 13 | 0 | 0 | 0% |
| `read_public_thread` | 13 | 0 | 0 | 0% |
| `get_issue_comments` | 12 | 0 | 0 | 0% |
| `write` | 12 | 1 | 0 | 8.3% |
| `merge_base_into_branch` | 10 | 0 | 1 | 0% |
| `get_workflow_run` | 9 | 0 | 0 | 0% |
| `search_code` | 9 | 0 | 0 | 0% |
| `get_branch` | 8 | 0 | 0 | 0% |
| `list` | 8 | 1 | 0 | 12.5% |
| `list_prs` | 8 | 0 | 0 | 0% |
| `search_public_issues` | 8 | 0 | 0 | 0% |
| `get_check_runs` | 7 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `delegate` | 6 | 0 | 0 | 0% |
| `fetch` | 4 | 0 | 0 | 0% |
| `search_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly` | 2 | 0 | 0 | 0% |
| `get_issue_family` | 2 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `sync_branch` | 2 | 1 | 0 | 50% |
| `update_pr` | 2 | 0 | 0 | 0% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `publish_draft` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |
| `search_remote_code` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 299 | 79.7% |
| `edit` | 68 | 18.1% |
| `open` | 4 | 1.1% |
| `search` | 4 | 1.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 16 | 61.5% |
| `testing` | 6 | 23.1% |
| `object-design` | 3 | 11.5% |
| `screenshot` | 1 | 3.8% |

## Last 30 days

530 sessions.

**Ran to an end without a report:** 138 of 524 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**815,898,196 tokens** over 755 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 752 of 755 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 422,483 | 2,602,771 | 10,378,917 | 27,016,300 | 815,898,196 |
| messages per session | 77 | 210 | 350 | 1,458 | 53,674 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 191 | 36% |
| `engineer` | 162 | 30.6% |
| `atomaton` | 157 | 29.6% |
| `architect` | 15 | 2.8% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,811 | 336 | 209 | 3.1% |
| `read` | 4,750 | 47 | 5 | 1% |
| `grep` | 2,830 | 36 | 1 | 1.3% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 456 | 35 | 0 | 7.7% |
| `get_issue_comments` | 399 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 374 | 1 | 1 | 0.3% |
| `commit_and_push` | 367 | 27 | 0 | 7.4% |
| `get_pr` | 363 | 2 | 0 | 0.6% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 334 | 1 | 0 | 0.3% |
| `list` | 285 | 2 | 0 | 0.7% |
| `write` | 282 | 14 | 0 | 5% |
| `create_pr` | 278 | 37 | 0 | 13.3% |
| `load_skill` | 272 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `get_pr_diff` | 193 | 1 | 0 | 0.5% |
| `merge_pr` | 192 | 1 | 0 | 0.5% |
| `request_close_issue` | 187 | 8 | 0 | 4.3% |
| `glob` | 184 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_code` | 100 | 0 | 0 | 0% |
| `update_pr` | 96 | 5 | 0 | 5.2% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 4 | 0 | 6.5% |
| `search_issues` | 58 | 0 | 0 | 0% |
| `merge_base_into_branch` | 53 | 6 | 1 | 11.3% |
| `list_prs` | 50 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 23 | 1 | 0 | 4.3% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
| `get_job_log` | 17 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `read_public_thread` | 13 | 0 | 0 | 0% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 10 | 0 | 0 | 0% |
| `get_workflow_run` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `search_public_issues` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `get_issue_family` | 2 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,274 | 67.3% |
| `edit` | 1,280 | 11.8% |
| `verify` | 962 | 8.9% |
| `search` | 864 | 8% |
| `open` | 431 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 227 | 83.5% |
| `web-search` | 18 | 6.6% |
| `testing` | 6 | 2.2% |
| `environment` | 4 | 1.5% |
| `invariant-shape` | 4 | 1.5% |
| `object-design` | 3 | 1.1% |
| `visual-design` | 3 | 1.1% |
| `vector-design` | 2 | 0.7% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `screenshot` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |

## Last year

530 sessions.

**Ran to an end without a report:** 138 of 524 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**815,898,196 tokens** over 755 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 752 of 755 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 422,483 | 2,602,771 | 10,378,917 | 27,016,300 | 815,898,196 |
| messages per session | 77 | 210 | 350 | 1,458 | 53,674 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 191 | 36% |
| `engineer` | 162 | 30.6% |
| `atomaton` | 157 | 29.6% |
| `architect` | 15 | 2.8% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,811 | 336 | 209 | 3.1% |
| `read` | 4,750 | 47 | 5 | 1% |
| `grep` | 2,830 | 36 | 1 | 1.3% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 456 | 35 | 0 | 7.7% |
| `get_issue_comments` | 399 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 374 | 1 | 1 | 0.3% |
| `commit_and_push` | 367 | 27 | 0 | 7.4% |
| `get_pr` | 363 | 2 | 0 | 0.6% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 334 | 1 | 0 | 0.3% |
| `list` | 285 | 2 | 0 | 0.7% |
| `write` | 282 | 14 | 0 | 5% |
| `create_pr` | 278 | 37 | 0 | 13.3% |
| `load_skill` | 272 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `get_pr_diff` | 193 | 1 | 0 | 0.5% |
| `merge_pr` | 192 | 1 | 0 | 0.5% |
| `request_close_issue` | 187 | 8 | 0 | 4.3% |
| `glob` | 184 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_code` | 100 | 0 | 0 | 0% |
| `update_pr` | 96 | 5 | 0 | 5.2% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 4 | 0 | 6.5% |
| `search_issues` | 58 | 0 | 0 | 0% |
| `merge_base_into_branch` | 53 | 6 | 1 | 11.3% |
| `list_prs` | 50 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 23 | 1 | 0 | 4.3% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
| `get_job_log` | 17 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `read_public_thread` | 13 | 0 | 0 | 0% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 10 | 0 | 0 | 0% |
| `get_workflow_run` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `search_public_issues` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `get_issue_family` | 2 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,274 | 67.3% |
| `edit` | 1,280 | 11.8% |
| `verify` | 962 | 8.9% |
| `search` | 864 | 8% |
| `open` | 431 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 227 | 83.5% |
| `web-search` | 18 | 6.6% |
| `testing` | 6 | 2.2% |
| `environment` | 4 | 1.5% |
| `invariant-shape` | 4 | 1.5% |
| `object-design` | 3 | 1.1% |
| `visual-design` | 3 | 1.1% |
| `vector-design` | 2 | 0.7% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `screenshot` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |

## All time

551 sessions.

**Ran to an end without a report:** 138 of 524 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**815,898,196 tokens** over 755 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 752 of 755 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 422,483 | 2,602,771 | 10,378,917 | 27,016,300 | 815,898,196 |
| messages per session | 74 | 207 | 350 | 1,458 | 53,795 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 192 | 34.8% |
| `engineer` | 178 | 32.3% |
| `atomaton` | 158 | 28.7% |
| `architect` | 15 | 2.7% |
| `designer` | 6 | 1.1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,811 | 336 | 209 | 3.1% |
| `read` | 4,750 | 47 | 5 | 1% |
| `grep` | 2,830 | 36 | 1 | 1.3% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 456 | 35 | 0 | 7.7% |
| `get_issue_comments` | 399 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 374 | 1 | 1 | 0.3% |
| `commit_and_push` | 367 | 27 | 0 | 7.4% |
| `get_pr` | 363 | 2 | 0 | 0.6% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 334 | 1 | 0 | 0.3% |
| `list` | 285 | 2 | 0 | 0.7% |
| `write` | 282 | 14 | 0 | 5% |
| `create_pr` | 278 | 37 | 0 | 13.3% |
| `load_skill` | 272 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `get_pr_diff` | 193 | 1 | 0 | 0.5% |
| `merge_pr` | 192 | 1 | 0 | 0.5% |
| `request_close_issue` | 187 | 8 | 0 | 4.3% |
| `glob` | 184 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_code` | 100 | 0 | 0 | 0% |
| `update_pr` | 96 | 5 | 0 | 5.2% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 4 | 0 | 6.5% |
| `search_issues` | 58 | 0 | 0 | 0% |
| `merge_base_into_branch` | 53 | 6 | 1 | 11.3% |
| `list_prs` | 50 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 23 | 1 | 0 | 4.3% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
| `get_job_log` | 17 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `read_public_thread` | 13 | 0 | 0 | 0% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 10 | 0 | 0 | 0% |
| `get_workflow_run` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `search_public_issues` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `get_issue_family` | 2 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,274 | 67.3% |
| `edit` | 1,280 | 11.8% |
| `verify` | 962 | 8.9% |
| `search` | 864 | 8% |
| `open` | 431 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 227 | 83.5% |
| `web-search` | 18 | 6.6% |
| `testing` | 6 | 2.2% |
| `environment` | 4 | 1.5% |
| `invariant-shape` | 4 | 1.5% |
| `object-design` | 3 | 1.1% |
| `visual-design` | 3 | 1.1% |
| `vector-design` | 2 | 0.7% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `screenshot` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |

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
| **Atomaton Manual Comment** | (all) | 107 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 26 |
| Atomaton Manual Comment | `api graphql` | 25 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 17 |
| Atomaton Manual Comment | `run list` | 16 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 10 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 3 |
| Atomaton Manual Comment | `api rate_limit` | 2 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 1 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 1 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Manual Comment | `issue view` | 1 |
| Atomaton Manual Comment | `label create` | 1 |
| Atomaton Manual Comment | `pr list` | 1 |
| Atomaton Manual Comment | `workflow run` | 1 |
| **Atomaton Patrol** | (all) | 29 |
| Atomaton Patrol | `api rate_limit` | 9 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 5 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| **Atomaton Entry** | (all) | 7 |
| Atomaton Entry | `api repos/:repo/issues/:n` | 7 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |

Total: 437 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-25 11:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-25 12:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-25 13:00 | 11 | 177 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Check: 7, Atomaton New Release: 4, Atomaton Update: 18 |
| 2026-12-25 14:00 | 11 | 175 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Check: 6, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Update: 17, Atomaton New Release: 4 |
| 2026-12-25 15:00 | 6 | 354 | 69 | Atomaton Patrol: 62, Atomaton New Release: 2, Atomaton Entry: 1, Atomaton Manual Comment: 107, Atomaton Runner: 182 |
| 2026-12-25 16:00 | 8 | 126 | 21 | Atomaton Runner: 110, Atomaton Patrol: 10, Atomaton Entry: 6 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-25 11:00 | 4984 / 5000 | 4989 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 12:00 | 4988 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 13:00 | 4932 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | 4919 / 5000 | 4934 / 5000 |
| 2026-12-25 14:00 | 4929 / 5000 | 4987 / 5000 | 30 / 30 | 10 / 10 | 4799 / 5000 | 4923 / 5000 |
| 2026-12-25 15:00 | 4929 / 5000 | 4981 / 5000 | 22 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 16:00 | 4908 / 5000 | 4953 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51797878158#1** |  |  | 6 | 0 |  |  |
| 51797878158 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51797878158 | Atomaton Check / signal-validation | `api repos/:repo/commits/fb17a6f5c74d9ea930a032634e7d0878770189bb/check-runs` | 1 |  |  |  |
| 51797878158 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51797878158 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 51797878158 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 51797878158 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **51798148057#1** |  |  | 40 | 5 |  |  |
| 51798148057 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 51798148057 | Atomaton Validate PR / machinery | `api repos/:repo/compare/52a705053be5930b08481a850aee78e0b3b54766...fb17a6f5c74d9ea930a032634e7d0878770189bb` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 5 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/commits/fb17a6f5c74d9ea930a032634e7d0878770189bb/check-runs` | 2 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/commits/fb17a6f5c74d9ea930a032634e7d0878770189bb/statuses` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/compare/52a705053be5930b08481a850aee78e0b3b54766...fb17a6f5c74d9ea930a032634e7d0878770189bb` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `pr view` | 3 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api rate_limit` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/fb17a6f5c74d9ea930a032634e7d0878770189bb/check-runs` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/fb17a6f5c74d9ea930a032634e7d0878770189bb/statuses` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/compare/main...fb17a6f5c74d9ea930a032634e7d0878770189bb` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/pulls` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `pr merge` | 1 |  |  |  |
| **51798387736#1** |  |  | 7 | 0 |  |  |
| 51798387736 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51798387736 | Atomaton PR Closed / reinvoke-origin-agent | `pr view` | 1 |  |  |  |
| 51798387736 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/commits/fb17a6f5c74d9ea930a032634e7d0878770189bb/check-runs` | 1 |  |  |  |
| 51798387736 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51798387736 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51798387736 | Atomaton PR Closed / strip-turn-labels | `pr view` | 1 |  |  |  |
| 51798387736 | Atomaton PR Closed / stop-run | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| **51798387475#1** |  |  | 1 | 0 |  |  |
| 51798387475 | Atomaton Deploy Entry / hand-off | `workflow run` | 1 |  |  |  |
| **51798419127#1** |  |  | 4 | 0 |  |  |
| 51798419127 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/52a705053be5930b08481a850aee78e0b3b54766...b9dd214ae61d6ac045eecd95099ab3b25229d041` | 1 |  |  |  |
| 51798419127 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51798419127 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51798419127 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| **51800233397#1** |  |  | 36 | 0 | 27 | 0 |
| 51800233397 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51800233397 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51800233397 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51800233397 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51800233397 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51800233397 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 18 |  |  |  |
| 51800233397 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51800233397 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51800233397 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51800233397 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51803975450#1** |  |  | 43 | 0 | 7 | 14 |
| 51803975450 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51803975450 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51803975450 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51803975450 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51803975450 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51803975450 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51803975450 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51803975450 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 51803975450 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51803975450 | Atomaton Patrol / dashboard | `api graphql` | 23 |  |  |  |
| 51803975450 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51804842882#1** |  |  | 2 | 0 |  |  |
| 51804842882 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 51804842882 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **51807659598#1** |  |  | 19 | 0 | 4 | 0 |
| 51807659598 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51807659598 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51807659598 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51807659598 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51807659598 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51807659598 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51807659598 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51807659598 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 51807659598 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51807659598 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51809680279#1** |  |  | 1 | 0 |  |  |
| 51809680279 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 1 |  |  |  |
| **51809780073#1** |  |  | 107 | 34 | 22 | 11 |
| 51809780073 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51809780073 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51809780073 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51809780073 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51809780073 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `api graphql` | 25 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/comments` | 24 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n` | 16 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `run list` | 12 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `api rate_limit` | 2 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` | 1 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `issue view` | 1 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `label create` | 1 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `pr list` | 1 |  |  |  |
| 51809780073 | Atomaton Manual Comment / run | `workflow run` | 1 |  |  |  |
| **51810199537#1** |  |  | 182 | 35 | 19 | 6 |
| 51810199537 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 39 |  |  |  |
| 51810199537 | Atomaton Runner / run | `api repos/:repo/issues/comments` | 35 |  |  |  |
| 51810199537 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 27 |  |  |  |
| 51810199537 | Atomaton Runner / run | `api graphql` | 22 |  |  |  |
| 51810199537 | Atomaton Runner / run | `run list` | 16 |  |  |  |
| 51810199537 | Atomaton Runner / run | `api rate_limit` | 11 |  |  |  |
| 51810199537 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 51810199537 | Atomaton Runner / run | `api search/issues` | 8 |  |  |  |
| 51810199537 | Atomaton Runner / run | `api repos/:repo/issues` | 6 |  |  |  |
| 51810199537 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 4 |  |  |  |
| 51810199537 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51810199537 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51810199537 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` | 1 |  |  |  |
| 51810199537 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 51810199537 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **51810766490#1** |  |  | 110 | 21 | 25 | 23 |
| 51810766490 | Atomaton Runner / run | `api graphql` | 34 |  |  |  |
| 51810766490 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 23 |  |  |  |
| 51810766490 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 16 |  |  |  |
| 51810766490 | Atomaton Runner / run | `run list` | 8 |  |  |  |
| 51810766490 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |  |  |  |
| 51810766490 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 4 |  |  |  |
| 51810766490 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51810766490 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51810766490 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 51810766490 | Atomaton Runner / run | `api repos/:repo/git/ref/heads/atomaton/issue-509` | 2 |  |  |  |
| 51810766490 | Atomaton Runner / run | `label create` | 2 |  |  |  |
| 51810766490 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` | 1 |  |  |  |
| 51810766490 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 51810766490 | Atomaton Runner / run | `issue create` | 1 |  |  |  |
| 51810766490 | Atomaton Runner / run | `issue edit` | 1 |  |  |  |
| 51810766490 | Atomaton Runner / run | `issue list` | 1 |  |  |  |
| 51810766490 | Atomaton Runner / run | `issue view` | 1 |  |  |  |
| 51810766490 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 51810766490 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **51811489589#1** |  |  | 10 | 0 | 6 | 0 |
| 51811489589 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51811489589 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 4 |  |  |  |
| 51811489589 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51811489589 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51811489589 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| **51811587048#1** |  |  | 1 | 0 |  |  |
| 51811587048 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 1 |  |  |  |
| **51811591133#1** |  |  | 1 | 0 |  |  |
| 51811591133 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 1 |  |  |  |
| **51811589968#1** |  |  | 1 | 0 |  |  |
| 51811589968 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 1 |  |  |  |
| **51811595196#1** |  |  | 1 | 0 |  |  |
| 51811595196 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 1 |  |  |  |
| **51811597376#1** |  |  | 1 | 0 |  |  |
| 51811597376 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 1 |  |  |  |
| **51811596680#1** |  |  | 1 | 0 |  |  |
| 51811596680 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 1 |  |  |  |

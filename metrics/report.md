# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-25.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 458 | 0% | 19 | 3,705 | 3 | 4.6 |
| Last 30 days | 1,538 | 1.2% | 62 | 6,191 | 7 | 7.9 |
| Last year | 1,538 | 1.2% | 62 | 6,191 | 7 | 7.9 |
| All time | 1,538 | 1.2% | 62 | 6,191 | 7 | 7.9 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,519 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

124 sessions.

**Ran to an end without a report:** 31 of 124 sessions whose last run the core recorded as `completed` — 25%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**101,911,855 tokens** over 314 runs that reported them, **99.3% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.7% of that prompt was served from cache**, over the 312 of 314 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 119,647 | 800,290 | 2,172,922 | 4,778,858 | 101,911,855 |
| messages per session | 62 | 135 | 270 | 353 | 8,970 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 53 | 42.7% |
| `atomaton` | 36 | 29% |
| `engineer` | 29 | 23.4% |
| `architect` | 5 | 4% |
| `designer` | 1 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 858 | 22 | 4 | 2.6% |
| `bash` | 572 | 25 | 31 | 4.4% |
| `grep` | 483 | 25 | 0 | 5.2% |
| `edit` | 164 | 5 | 1 | 3% |
| `check_merge_readiness` | 133 | 0 | 1 | 0% |
| `load_skill` | 124 | 2 | 0 | 1.6% |
| `get_job_log` | 122 | 1 | 0 | 0.8% |
| `get_pr` | 71 | 0 | 0 | 0% |
| `commit_and_push` | 63 | 0 | 0 | 0% |
| `get_issue` | 62 | 1 | 0 | 1.6% |
| `get_issue_comments` | 59 | 0 | 0 | 0% |
| `get_pr_diff` | 56 | 0 | 0 | 0% |
| `create_pr` | 54 | 13 | 0 | 24.1% |
| `get_workflow_run` | 41 | 11 | 0 | 26.8% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `fetch` | 36 | 2 | 0 | 5.6% |
| `get_check_runs` | 34 | 0 | 0 | 0% |
| `glob` | 34 | 1 | 0 | 2.9% |
| `list_workflow_runs` | 32 | 0 | 0 | 0% |
| `merge_pr` | 31 | 0 | 0 | 0% |
| `request_close_issue` | 30 | 2 | 0 | 6.7% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `get_branch` | 24 | 0 | 0 | 0% |
| `list` | 24 | 1 | 0 | 4.2% |
| `create_sub_issue` | 21 | 1 | 0 | 4.8% |
| `write` | 21 | 1 | 0 | 4.8% |
| `merge_base_into_branch` | 20 | 0 | 3 | 0% |
| `get_pr_reviews` | 18 | 0 | 0 | 0% |
| `search_code` | 17 | 0 | 0 | 0% |
| `launch_sub_agent` | 14 | 2 | 0 | 14.3% |
| `list_pr_review_comments` | 14 | 0 | 0 | 0% |
| `search_issues` | 14 | 0 | 0 | 0% |
| `update_pr` | 14 | 1 | 0 | 7.1% |
| `list_prs` | 13 | 0 | 0 | 0% |
| `delegate` | 9 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `sync_branch` | 3 | 1 | 0 | 33.3% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |
| `publish_draft` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |
| `search_remote_code` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 433 | 75.7% |
| `edit` | 98 | 17.1% |
| `open` | 21 | 3.7% |
| `search` | 14 | 2.4% |
| `verify` | 6 | 1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 58 | 46.8% |
| `testing` | 34 | 27.4% |
| `object-design` | 28 | 22.6% |
| `invariant-shape` | 2 | 1.6% |
| `reference-repos` | 1 | 0.8% |
| `screenshot` | 1 | 0.8% |

## Last 30 days

579 sessions.

**Ran to an end without a report:** 146 of 573 sessions whose last run the core recorded as `completed` — 25.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**865,118,230 tokens** over 815 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 812 of 815 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 442,758 | 2,557,124 | 10,368,495 | 27,016,300 | 865,118,230 |
| messages per session | 78 | 207 | 350 | 1,458 | 58,445 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 217 | 37.5% |
| `engineer` | 175 | 30.2% |
| `atomaton` | 166 | 28.7% |
| `architect` | 16 | 2.8% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,008 | 345 | 215 | 3.1% |
| `read` | 5,422 | 65 | 6 | 1.2% |
| `grep` | 3,136 | 46 | 1 | 1.5% |
| `edit` | 1,972 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 456 | 1 | 1 | 0.2% |
| `get_issue_comments` | 446 | 1 | 1 | 0.2% |
| `get_pr` | 412 | 2 | 0 | 0.5% |
| `commit_and_push` | 390 | 27 | 0 | 6.9% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `load_skill` | 370 | 2 | 0 | 0.5% |
| `get_issue` | 355 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `write` | 291 | 14 | 0 | 4.8% |
| `create_pr` | 290 | 37 | 0 | 12.8% |
| `get_pr_diff` | 236 | 1 | 0 | 0.4% |
| `get_branch` | 212 | 1 | 0 | 0.5% |
| `glob` | 204 | 1 | 0 | 0.5% |
| `merge_pr` | 199 | 1 | 0 | 0.5% |
| `request_close_issue` | 191 | 8 | 0 | 4.2% |
| `get_pr_reviews` | 169 | 0 | 0 | 0% |
| `get_job_log` | 123 | 1 | 0 | 0.8% |
| `search_code` | 108 | 0 | 0 | 0% |
| `update_pr` | 108 | 6 | 0 | 5.6% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `list_pr_review_comments` | 105 | 0 | 0 | 0% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `merge_base_into_branch` | 63 | 6 | 3 | 9.5% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 55 | 0 | 0 | 0% |
| `get_workflow_run` | 42 | 11 | 0 | 26.2% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 32 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 14 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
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
| `other` | 7,408 | 67.3% |
| `edit` | 1,310 | 11.9% |
| `verify` | 968 | 8.8% |
| `search` | 874 | 7.9% |
| `open` | 448 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 269 | 72.7% |
| `testing` | 34 | 9.2% |
| `object-design` | 28 | 7.6% |
| `web-search` | 18 | 4.9% |
| `invariant-shape` | 6 | 1.6% |
| `environment` | 4 | 1.1% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## Last year

579 sessions.

**Ran to an end without a report:** 146 of 573 sessions whose last run the core recorded as `completed` — 25.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**865,118,230 tokens** over 815 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 812 of 815 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 442,758 | 2,557,124 | 10,368,495 | 27,016,300 | 865,118,230 |
| messages per session | 78 | 207 | 350 | 1,458 | 58,445 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 217 | 37.5% |
| `engineer` | 175 | 30.2% |
| `atomaton` | 166 | 28.7% |
| `architect` | 16 | 2.8% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,008 | 345 | 215 | 3.1% |
| `read` | 5,422 | 65 | 6 | 1.2% |
| `grep` | 3,136 | 46 | 1 | 1.5% |
| `edit` | 1,972 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 456 | 1 | 1 | 0.2% |
| `get_issue_comments` | 446 | 1 | 1 | 0.2% |
| `get_pr` | 412 | 2 | 0 | 0.5% |
| `commit_and_push` | 390 | 27 | 0 | 6.9% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `load_skill` | 370 | 2 | 0 | 0.5% |
| `get_issue` | 355 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `write` | 291 | 14 | 0 | 4.8% |
| `create_pr` | 290 | 37 | 0 | 12.8% |
| `get_pr_diff` | 236 | 1 | 0 | 0.4% |
| `get_branch` | 212 | 1 | 0 | 0.5% |
| `glob` | 204 | 1 | 0 | 0.5% |
| `merge_pr` | 199 | 1 | 0 | 0.5% |
| `request_close_issue` | 191 | 8 | 0 | 4.2% |
| `get_pr_reviews` | 169 | 0 | 0 | 0% |
| `get_job_log` | 123 | 1 | 0 | 0.8% |
| `search_code` | 108 | 0 | 0 | 0% |
| `update_pr` | 108 | 6 | 0 | 5.6% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `list_pr_review_comments` | 105 | 0 | 0 | 0% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `merge_base_into_branch` | 63 | 6 | 3 | 9.5% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 55 | 0 | 0 | 0% |
| `get_workflow_run` | 42 | 11 | 0 | 26.2% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 32 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 14 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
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
| `other` | 7,408 | 67.3% |
| `edit` | 1,310 | 11.9% |
| `verify` | 968 | 8.8% |
| `search` | 874 | 7.9% |
| `open` | 448 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 269 | 72.7% |
| `testing` | 34 | 9.2% |
| `object-design` | 28 | 7.6% |
| `web-search` | 18 | 4.9% |
| `invariant-shape` | 6 | 1.6% |
| `environment` | 4 | 1.1% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## All time

608 sessions.

**Ran to an end without a report:** 146 of 573 sessions whose last run the core recorded as `completed` — 25.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 29 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**865,118,230 tokens** over 815 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 812 of 815 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 442,758 | 2,557,124 | 10,368,495 | 27,016,300 | 865,118,230 |
| messages per session | 75 | 205 | 326 | 1,458 | 58,620 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 226 | 37.2% |
| `engineer` | 191 | 31.4% |
| `atomaton` | 167 | 27.5% |
| `architect` | 16 | 2.6% |
| `designer` | 6 | 1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,008 | 345 | 215 | 3.1% |
| `read` | 5,422 | 65 | 6 | 1.2% |
| `grep` | 3,136 | 46 | 1 | 1.5% |
| `edit` | 1,972 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 456 | 1 | 1 | 0.2% |
| `get_issue_comments` | 446 | 1 | 1 | 0.2% |
| `get_pr` | 412 | 2 | 0 | 0.5% |
| `commit_and_push` | 390 | 27 | 0 | 6.9% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `load_skill` | 370 | 2 | 0 | 0.5% |
| `get_issue` | 355 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `write` | 291 | 14 | 0 | 4.8% |
| `create_pr` | 290 | 37 | 0 | 12.8% |
| `get_pr_diff` | 236 | 1 | 0 | 0.4% |
| `get_branch` | 212 | 1 | 0 | 0.5% |
| `glob` | 204 | 1 | 0 | 0.5% |
| `merge_pr` | 199 | 1 | 0 | 0.5% |
| `request_close_issue` | 191 | 8 | 0 | 4.2% |
| `get_pr_reviews` | 169 | 0 | 0 | 0% |
| `get_job_log` | 123 | 1 | 0 | 0.8% |
| `search_code` | 108 | 0 | 0 | 0% |
| `update_pr` | 108 | 6 | 0 | 5.6% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `list_pr_review_comments` | 105 | 0 | 0 | 0% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `merge_base_into_branch` | 63 | 6 | 3 | 9.5% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 55 | 0 | 0 | 0% |
| `get_workflow_run` | 42 | 11 | 0 | 26.2% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 32 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 14 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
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
| `other` | 7,408 | 67.3% |
| `edit` | 1,310 | 11.9% |
| `verify` | 968 | 8.8% |
| `search` | 874 | 7.9% |
| `open` | 448 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 269 | 72.7% |
| `testing` | 34 | 9.2% |
| `object-design` | 28 | 7.6% |
| `web-search` | 18 | 4.9% |
| `invariant-shape` | 6 | 1.6% |
| `environment` | 4 | 1.1% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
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
| `atomaton-github-mcp/check_merge_readiness` | 40 | 371 | 9.3 | `pr view` 45, `api graphql` 42, `api repos/:repo/actions/runs` 40, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 40, `api repos/:repo/issues/:n/comments` 40, `api repos/:repo/pulls/:n/files` 40, `api repos/:repo/rules/branches/main` 37, `api repos/:repo/collaborators/yuma-seno/permission` 4, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1 |
| `atomaton-github-mcp/merge_pr` | 7 | 154 | 22.0 | `api repos/:repo/issues/:n/comments` 41, `api graphql` 23, `workflow run` 10, `api repos/:repo/issues/:n` 9, `pr view` 8, `api repos/:repo/actions/runs` 7, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 7, `api repos/:repo/pulls/:n/files` 7, `api repos/:repo/rules/branches/main` 6, `api repos/:repo/pulls` 4, `pr merge` 4, `api repos/:repo/collaborators/yuma-seno/permission` 3, `issue comment` 3, `workflow view` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/create_pr` | 11 | 127 | 11.5 | `api repos/:repo/issues/:n/comments` 31, `api graphql` 11, `api repos/:repo/issues/:n` 11, `api repos/:repo/issues/comments/:n` 11, `api repos/:repo/collaborators` 10, `api repos/:repo/pulls/:n/files` 10, `issue comment` 10, `pr create` 10, `run list` 10, `workflow run` 10, `api repos/:repo/actions/runs/:n/jobs` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/pulls` 1 |
| `atomaton-search-mcp/search_issues` | 10 | 127 | 12.7 | `api repos/:repo/issues/:n/comments` 62, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues` 27, `api rate_limit` 3 |
| `atomaton-github-mcp/commit_and_push` | 22 | 101 | 4.6 | `pr list` 22, `api repos/:repo/issues/:n/comments` 13, `api repos/:repo/pulls/:n/files` 13, `run list` 13, `workflow run` 13, `api graphql` 11, `api repos/:repo/actions/runs/:n/jobs` 4, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-mcp/get_issue` | 24 | 96 | 4.0 | `api graphql` 72, `issue view` 24 |
| `atomaton-github-mcp/get_issue_comments` | 25 | 90 | 3.6 | `api graphql` 65, `issue view` 25 |
| `atomaton-github-public-mcp/read_public_thread` | 34 | 72 | 2.1 | `api repos/:repo/issues/:n` 34, `api repos/:repo/issues/:n/comments` 34, `api repos/:repo/pulls/:n/reviews` 4 |
| `atomaton-github-mcp/get_job_log` | 56 | 56 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 56 |
| `atomaton-github-mcp/update_pr` | 12 | 55 | 4.6 | `api repos/:repo/collaborators` 11, `api repos/:repo/issues/:n` 11, `api repos/:repo/issues/:n/comments` 11, `pr edit` 11, `pr view` 11 |
| `atomaton-github-mcp/request_close_issue` | 4 | 53 | 13.3 | `api graphql` 20, `api repos/:repo/issues/:n` 9, `api repos/:repo/issues/:n/comments` 8, `issue comment` 5, `issue view` 4, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `issue close` 1, `workflow run` 1 |
| `atomaton-github-mcp/merge_base_into_branch` | 10 | 49 | 4.9 | `pr view` 10, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/pulls/:n/files` 7, `pr list` 7, `run list` 7, `workflow run` 7, `api repos/:repo/actions/runs/:n/jobs` 4 |
| `atomaton-github-public-mcp/search_public_issues` | 23 | 46 | 2.0 | `api rate_limit` 23, `api search/issues` 23 |
| `atomaton-github-mcp/get_pr` | 29 | 29 | 1.0 | `pr view` 29 |
| `atomaton-mcp-server/launch_sub_agent` | 2 | 27 | 13.5 | `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `issue comment` 1, `issue edit` 1, `label create` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_workflow_run` | 13 | 26 | 2.0 | `api repos/:repo/actions/runs/:n` 13, `api repos/:repo/actions/runs/:n/jobs` 13 |
| `atomaton-github-mcp/get_pr_diff` | 22 | 22 | 1.0 | `api repos/:repo/pulls/:n` 22 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/create_sub_issue` | 1 | 9 | 9.0 | `api graphql` 3, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/:n` 1, `api repos/:repo/issues/:n/comments` 1, `issue create` 1, `issue list` 1, `label create` 1 |
| `atomaton-github-mcp/get_check_runs` | 7 | 7 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/get_pr_reviews` | 7 | 7 | 1.0 | `pr view` 7 |
| `atomaton-github-mcp/list_prs` | 5 | 6 | 1.2 | `pr list` 5, `api graphql` 1 |
| `atomaton-github-mcp/get_branch` | 5 | 5 | 1.0 | `api repos/:repo/branches/main` 2, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-514` 1 |
| `atomaton-github-mcp/list_workflow_runs` | 5 | 5 | 1.0 | `api repos/:repo/actions/runs` 4, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 1 |
| `atomaton-github-mcp/list_pr_review_comments` | 4 | 4 | 1.0 | `api repos/:repo/pulls/:n/comments` 4 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 447 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 228 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 227 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 55 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 48 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 34 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 30 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 24 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 8 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 7 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 7 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 5 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 3 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 2 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 2 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 1 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 1 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 592 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 119 |
| Atomaton Runner | `api graphql` | 82 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 75 |
| Atomaton Runner | `run list` | 70 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 36 |
| Atomaton Runner | `pr view` | 35 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 18 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 16 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 12 |
| Atomaton Runner | `api rate_limit` | 10 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 10 |
| Atomaton Runner | `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` | 10 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 10 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 9 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 7 |
| Atomaton Runner | `issue view` | 7 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 6 |
| Atomaton Runner | `api repos/:repo/collaborators` | 6 |
| Atomaton Runner | `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` | 6 |
| Atomaton Runner | `workflow run` | 6 |
| Atomaton Runner | `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 5 |
| Atomaton Runner | `pr list` | 5 |
| Atomaton Runner | `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` | 3 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 3 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 3 |
| Atomaton Runner | `label create` | 3 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` | 2 |
| Atomaton Runner | `issue comment` | 2 |
| Atomaton Runner | `api repos/:repo/branches/main` | 1 |
| Atomaton Runner | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/git/refs/heads/atomaton/issue-517` | 1 |
| Atomaton Runner | `api repos/:repo/pulls` | 1 |
| Atomaton Runner | `pr edit` | 1 |
| Atomaton Runner | `pr merge` | 1 |
| Atomaton Runner | `workflow view` | 1 |
| **Atomaton Patrol** | (all) | 365 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 129 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 89 |
| Atomaton Patrol | `api graphql` | 64 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 15 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 12 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 11 |
| Atomaton Patrol | `pr view` | 5 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 2 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/rules/branches/main` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/af35bfe83c08cf7c8975b7e460c133579805877e/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Patrol | `label create` | 1 |
| **Atomaton Validate PR** | (all) | 176 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 31 |
| Atomaton Validate PR | `pr view` | 20 |
| Atomaton Validate PR | `run list` | 20 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 15 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 10 |
| Atomaton Validate PR | `api graphql` | 8 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 8 |
| Atomaton Validate PR | `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 7 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 6 |
| Atomaton Validate PR | `workflow run` | 6 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/8b42edb70a51b65d56b031e573ec60e0b790a535/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/b9dd214ae61d6ac045eecd95099ab3b25229d041...040b8f560bb85a6b4f5f069e7677f404cea7250a` | 4 |
| Atomaton Validate PR | `issue comment` | 3 |
| Atomaton Validate PR | `workflow view` | 3 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/af35bfe83c08cf7c8975b7e460c133579805877e/check-runs` | 2 |
| Atomaton Validate PR | `release download` | 2 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 1 |
| **Atomaton Sub-Issue Closed** | (all) | 77 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/comments` | 28 |
| Atomaton Sub-Issue Closed | `api graphql` | 22 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n` | 13 |
| Atomaton Sub-Issue Closed | `api repos/:repo/collaborators/yuma-seno/permission` | 4 |
| Atomaton Sub-Issue Closed | `pr list` | 4 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/comments/:n` | 1 |
| Atomaton Sub-Issue Closed | `issue comment` | 1 |
| **Atomaton Merge Queue** | (all) | 41 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n/comments` | 18 |
| Atomaton Merge Queue | `api graphql` | 4 |
| Atomaton Merge Queue | `pr view` | 3 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n` | 2 |
| Atomaton Merge Queue | `api repos/:repo/pulls` | 2 |
| Atomaton Merge Queue | `workflow run` | 2 |
| Atomaton Merge Queue | `api repos/:repo/actions/runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/af35bfe83c08cf7c8975b7e460c133579805877e/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...af35bfe83c08cf7c8975b7e460c133579805877e` | 1 |
| Atomaton Merge Queue | `api repos/:repo/git/refs/heads/atomaton/issue-516` | 1 |
| Atomaton Merge Queue | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Merge Queue | `api repos/:repo/rules/branches/main` | 1 |
| Atomaton Merge Queue | `pr merge` | 1 |
| Atomaton Merge Queue | `workflow view` | 1 |
| **Atomaton Manual Comment** | (all) | 35 |
| Atomaton Manual Comment | `run list` | 13 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 5 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 5 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 4 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 2 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 1 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Manual Comment | `issue comment` | 1 |
| Atomaton Manual Comment | `pr view` | 1 |
| Atomaton Manual Comment | `workflow run` | 1 |
| **Atomaton Check** | (all) | 29 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 4 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 4 |
| Atomaton Check | `pr view` | 4 |
| Atomaton Check | `run list` | 4 |
| Atomaton Check | `workflow run` | 4 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 3 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| Atomaton Check | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/8b42edb70a51b65d56b031e573ec60e0b790a535/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` | 1 |
| **Atomaton PR Closed** | (all) | 17 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/comments` | 4 |
| Atomaton PR Closed | `pr view` | 4 |
| Atomaton PR Closed | `api repos/:repo/issues/:n` | 3 |
| Atomaton PR Closed | `api repos/:repo/rules/branches/main` | 2 |
| Atomaton PR Closed | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton PR Closed | `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/commits/8b42edb70a51b65d56b031e573ec60e0b790a535/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| **Atomaton Deploy** | (all) | 14 |
| Atomaton Deploy | `api repos/:repo/git/matching-refs/tags` | 8 |
| Atomaton Deploy | `api repos/:repo/rules/branches/main` | 4 |
| Atomaton Deploy | `api repos/:repo/compare/48bdc24360713c9e3d2c06dd9bbef0cef9b48a74...30f71d6fa80b036fe5cd7dcb6440624bba6a3eb8` | 1 |
| Atomaton Deploy | `api repos/:repo/compare/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6...48bdc24360713c9e3d2c06dd9bbef0cef9b48a74` | 1 |
| **Atomaton Deploy Entry** | (all) | 2 |
| Atomaton Deploy Entry | `workflow run` | 2 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |

Total: 1350 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-25 13:00 | 11 | 177 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Check: 7, Atomaton New Release: 4, Atomaton Update: 18 |
| 2026-12-25 14:00 | 11 | 175 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Check: 6, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Update: 17, Atomaton New Release: 4 |
| 2026-12-25 15:00 | 6 | 354 | 69 | Atomaton Patrol: 62, Atomaton New Release: 2, Atomaton Entry: 1, Atomaton Manual Comment: 107, Atomaton Runner: 182 |
| 2026-12-25 16:00 | 196 | 8965 | 2168 | Atomaton Runner: 5938, Atomaton Patrol: 578, Atomaton Entry: 7, Atomaton Validate PR: 1154, Atomaton Manual Comment: 897, Atomaton Check: 218, Atomaton Deploy: 12, Atomaton Merge Queue: 121, Atomaton Sub-Issue Closed: 38, Atomaton New Release: 2 |
| 2026-12-25 17:00 | 127 | 4407 | 904 | Atomaton Validate PR: 650, Atomaton Check: 123, Atomaton Runner: 2109, Atomaton Patrol: 763, Atomaton PR Closed: 58, Atomaton Merge Queue: 114, Atomaton Entry: 2, Atomaton Sub-Issue Closed: 169, Atomaton Manual Comment: 359, Atomaton Deploy: 23, Atomaton Deploy Entry: 5, Atomaton Update: 19, Atomaton PR Entry: 9, Atomaton New Release: 4 |
| 2026-12-25 18:00 | 16 | 900 | 208 | Atomaton Check: 14, Atomaton Patrol: 365, Atomaton Validate PR: 82, Atomaton Sub-Issue Closed: 36, Atomaton Manual Comment: 17, Atomaton Deploy: 3, Atomaton Runner: 381, Atomaton New Release: 2 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-25 13:00 | 4932 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | 4919 / 5000 | 4934 / 5000 |
| 2026-12-25 14:00 | 4929 / 5000 | 4987 / 5000 | 30 / 30 | 10 / 10 | 4799 / 5000 | 4923 / 5000 |
| 2026-12-25 15:00 | 4929 / 5000 | 4981 / 5000 | 22 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 16:00 | 3546 / 5000 | 4210 / 5000 | 25 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 17:00 | 3204 / 5000 | 4608 / 5000 | 24 / 30 | 10 / 10 | 4784 / 5000 | 4868 / 5000 |
| 2026-12-25 18:00 | 4096 / 5000 | 4866 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51823795017#1** |  |  | 3 | 0 |  |  |
| 51823795017 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51823795017 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51823795017 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **51823807984#1** |  |  | 15 | 2 |  |  |
| 51823807984 | Atomaton Manual Comment / parse | `run list` | 5 |  |  |  |
| 51823807984 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51823807984 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51823807984 | Atomaton Manual Comment / parse | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51823807984 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51823807984 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51823807984 | Atomaton Manual Comment / parse | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51823807984 | Atomaton Manual Comment / parse | `pr view` | 1 |  |  |  |
| 51823807984 | Atomaton Manual Comment / parse | `workflow run` | 1 |  |  |  |
| **51823903607#1** |  |  | 14 | 1 |  |  |
| 51823903607 | Atomaton Validate PR / machinery | `api repos/:repo/compare/b9dd214ae61d6ac045eecd95099ab3b25229d041...040b8f560bb85a6b4f5f069e7677f404cea7250a` | 1 |  |  |  |
| 51823903607 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51823903607 | Atomaton Validate PR / validate | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 2 |  |  |  |
| 51823903607 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51823903607 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51823903607 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51823903607 | Atomaton Validate PR / validate | `api repos/:repo/compare/b9dd214ae61d6ac045eecd95099ab3b25229d041...040b8f560bb85a6b4f5f069e7677f404cea7250a` | 1 |  |  |  |
| 51823903607 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51823903607 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51823903607 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| 51823903607 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51823903607 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51823859999#1** |  |  | 4 | 0 |  |  |
| 51823859999 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/48bdc24360713c9e3d2c06dd9bbef0cef9b48a74...30f71d6fa80b036fe5cd7dcb6440624bba6a3eb8` | 1 |  |  |  |
| 51823859999 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51823859999 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51823859999 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| **51824055383#1** |  |  | 7 | 0 |  |  |
| 51824055383 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51824055383 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51824055383 | Atomaton Check / signal-validation | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 1 |  |  |  |
| 51824055383 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51824055383 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 51824055383 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 51824055383 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **51826314297#1** |  |  | 334 | 94 | 277 | 28 |
| 51826314297 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51826314297 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 109 |  |  |  |
| 51826314297 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 7 |  |  |  |
| 51826314297 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 3 |  |  |  |
| 51826314297 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 89 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api graphql` | 41 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 15 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 11 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `pr view` | 5 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 2 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/rules/branches/main` | 2 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` | 1 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` | 1 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/commits/af35bfe83c08cf7c8975b7e460c133579805877e/check-runs` | 1 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 51826314297 | Atomaton Patrol / patrol | `label create` | 1 |  |  |  |
| 51826314297 | Atomaton Patrol / dashboard | `api graphql` | 23 |  |  |  |
| 51826314297 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51826325973#1** |  |  | 29 | 7 |  |  |
| 51826325973 | Atomaton Validate PR / machinery | `api repos/:repo/compare/b9dd214ae61d6ac045eecd95099ab3b25229d041...040b8f560bb85a6b4f5f069e7677f404cea7250a` | 1 |  |  |  |
| 51826325973 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 7 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 2 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `api graphql` | 1 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `api repos/:repo/compare/b9dd214ae61d6ac045eecd95099ab3b25229d041...040b8f560bb85a6b4f5f069e7677f404cea7250a` | 1 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| 51826325973 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51826881852#1** |  |  | 8 | 1 |  |  |
| 51826881852 | Atomaton Validate PR / validate | `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` | 2 |  |  |  |
| 51826881852 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51826881852 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51826881852 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51826881852 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51826881852 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51826881852 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51826985069#1** |  |  | 7 | 0 |  |  |
| 51826985069 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51826985069 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51826985069 | Atomaton Check / signal-validation | `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` | 1 |  |  |  |
| 51826985069 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51826985069 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 51826985069 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 51826985069 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **51827013990#1** |  |  | 7 | 1 |  |  |
| 51827013990 | Atomaton Validate PR / validate | `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` | 2 |  |  |  |
| 51827013990 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51827013990 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51827013990 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51827013990 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51827013990 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **51826474856#1** |  |  | 130 | 36 | -886 | 27 |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 30 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 18 |  |  |  |
| 51826474856 | Atomaton Runner / run | `run list` | 16 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api graphql` | 13 |  |  |  |
| 51826474856 | Atomaton Runner / run | `pr view` | 10 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 4 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` | 3 |  |  |  |
| 51826474856 | Atomaton Runner / run | `workflow run` | 3 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` | 2 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51826474856 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 1 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51826474856 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51826474856 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| **51827208842#1** |  |  | 19 | 4 |  |  |
| 51827208842 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 51827208842 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51827208842 | Atomaton Validate PR / validate | `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` | 2 |  |  |  |
| 51827208842 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51827208842 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51827208842 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51827208842 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51827208842 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51827208842 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51827208842 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51827282218#1** |  |  | 19 | 4 |  |  |
| 51827282218 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 51827282218 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51827282218 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51827282218 | Atomaton Validate PR / validate | `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` | 2 |  |  |  |
| 51827282218 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51827282218 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51827282218 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51827282218 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51827282218 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51827326741#1** |  |  | 2 | 0 |  |  |
| 51827326741 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 51827326741 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **51827673390#1** |  |  | 3 | 0 |  |  |
| 51827673390 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51827673390 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51827673390 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| **51827060159#1** |  |  | 155 | 36 | 52 | 39 |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 33 |  |  |  |
| 51827060159 | Atomaton Runner / run | `run list` | 18 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 16 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api graphql` | 15 |  |  |  |
| 51827060159 | Atomaton Runner / run | `pr view` | 11 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` | 7 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 7 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 4 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` | 4 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 4 |  |  |  |
| 51827060159 | Atomaton Runner / run | `workflow run` | 3 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 2 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/git/refs/heads/atomaton/issue-517` | 1 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 51827060159 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51827060159 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 51827060159 | Atomaton Runner / run | `pr merge` | 1 |  |  |  |
| 51827060159 | Atomaton Runner / run | `workflow view` | 1 |  |  |  |
| **51827826257#1** |  |  | 36 | 3 |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / branch-guard | `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` | 1 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / strip-turn-labels | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / dashboard | `api graphql` | 2 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / stop-run | `api graphql` | 7 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / stop-run | `pr list` | 2 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / check | `api graphql` | 1 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/issues/:n/comments` | 5 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / prune | `api graphql` | 1 |  |  |  |
| 51827826257 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| **51827826454#1** |  |  | 17 | 1 |  |  |
| 51827826454 | Atomaton Manual Comment / parse | `run list` | 8 |  |  |  |
| 51827826454 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 51827826454 | Atomaton Manual Comment / parse | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51827826454 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51827826454 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51827826454 | Atomaton Manual Comment / parse | `issue comment` | 1 |  |  |  |
| **51827684036#1** |  |  | 96 | 21 | 37 | 26 |
| 51827684036 | Atomaton Runner / run | `api graphql` | 24 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 16 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 13 |  |  |  |
| 51827684036 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 6 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 5 |  |  |  |
| 51827684036 | Atomaton Runner / run | `issue view` | 3 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` | 2 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51827684036 | Atomaton Runner / run | `pr view` | 2 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api repos/:repo/branches/main` | 1 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` | 1 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51827684036 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51827684036 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 51827684036 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **51829798810#1** |  |  | 31 | 0 | 26 | 3 |
| 51829798810 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51829798810 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 20 |  |  |  |
| 51829798810 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 5 |  |  |  |
| 51829798810 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51829798810 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51829798810 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |

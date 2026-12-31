# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-31.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 328 | 0.6% | 125 | 3,705 | 11 | 10.3 |
| Last 30 days | 1,740 | 1.2% | 72 | 6,191 | 8 | 8.2 |
| Last year | 1,740 | 1.2% | 72 | 6,191 | 8 | 8.2 |
| All time | 1,740 | 1.2% | 72 | 6,191 | 8 | 8.2 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,719 |
| `failed` | 16 |
| `stopped` | 4 |
| `context_limit` | 1 |

## Last 7 days

124 sessions.

**Ran to an end without a report:** 21 of 123 sessions whose last run the core recorded as `completed` — 17.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**158,029,376 tokens** over 133 runs that reported them, **98.8% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**88.1% of that prompt was served from cache**, over the 131 of 133 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 653,009 | 1,908,178 | 14,918,258 | 20,816,851 | 158,029,376 |
| messages per session | 73 | 135 | 217 | 361 | 10,298 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 51 | 41.1% |
| `engineer` | 45 | 36.3% |
| `atomaton` | 17 | 13.7% |
| `designer` | 7 | 5.6% |
| `architect` | 4 | 3.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,146 | 36 | 1 | 3.1% |
| `bash` | 812 | 42 | 11 | 5.2% |
| `grep` | 435 | 12 | 0 | 2.8% |
| `load_skill` | 202 | 3 | 0 | 1.5% |
| `get_job_log` | 195 | 1 | 0 | 0.5% |
| `check_merge_readiness` | 137 | 0 | 0 | 0% |
| `get_issue_comments` | 129 | 0 | 0 | 0% |
| `write` | 95 | 0 | 0 | 0% |
| `fetch` | 94 | 10 | 0 | 10.6% |
| `get_pr` | 93 | 0 | 0 | 0% |
| `commit_and_push` | 90 | 0 | 0 | 0% |
| `edit` | 80 | 0 | 1 | 0% |
| `get_workflow_run` | 68 | 11 | 0 | 16.2% |
| `get_pr_diff` | 64 | 1 | 0 | 1.6% |
| `list_workflow_runs` | 48 | 0 | 0 | 0% |
| `read_public_thread` | 47 | 0 | 0 | 0% |
| `create_pr` | 42 | 1 | 0 | 2.4% |
| `update_pr` | 40 | 2 | 0 | 5% |
| `get_branch` | 39 | 0 | 0 | 0% |
| `get_issue` | 39 | 0 | 0 | 0% |
| `glob` | 33 | 1 | 0 | 3% |
| `get_check_runs` | 32 | 0 | 0 | 0% |
| `get_pr_reviews` | 29 | 0 | 0 | 0% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
| `list` | 19 | 1 | 0 | 5.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `merge_base_into_branch` | 18 | 0 | 2 | 0% |
| `merge_pr` | 17 | 2 | 0 | 11.8% |
| `list_prs` | 16 | 0 | 0 | 0% |
| `publish_draft` | 16 | 0 | 0 | 0% |
| `request_close_issue` | 14 | 0 | 0 | 0% |
| `delegate_readonly` | 13 | 2 | 0 | 15.4% |
| `search_code` | 9 | 0 | 0 | 0% |
| `create_sub_issue` | 8 | 0 | 0 | 0% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate` | 7 | 0 | 0 | 0% |
| `get_issue_family` | 7 | 0 | 0 | 0% |
| `launch_sub_agent` | 6 | 0 | 0 | 0% |
| `sync_branch` | 4 | 0 | 0 | 0% |
| `create_root_issue` | 3 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 511 | 62.9% |
| `edit` | 209 | 25.7% |
| `open` | 46 | 5.7% |
| `search` | 33 | 4.1% |
| `verify` | 13 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 89 | 44.1% |
| `testing` | 58 | 28.7% |
| `object-design` | 39 | 19.3% |
| `invariant-shape` | 7 | 3.5% |
| `screenshot` | 5 | 2.5% |
| `visual-design` | 2 | 1% |
| `environment` | 1 | 0.5% |
| `reference-repos` | 1 | 0.5% |

## Last 30 days

651 sessions.

**Ran to an end without a report:** 158 of 644 sessions whose last run the core recorded as `completed` — 24.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**973,012,634 tokens** over 886 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.9% of that prompt was served from cache**, over the 881 of 886 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 475,584 | 2,557,124 | 12,102,898 | 27,016,300 | 973,012,634 |
| messages per session | 75 | 202 | 350 | 1,458 | 63,737 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 242 | 37.2% |
| `engineer` | 206 | 31.6% |
| `atomaton` | 173 | 26.6% |
| `architect` | 18 | 2.8% |
| `designer` | 12 | 1.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,600 | 377 | 218 | 3.3% |
| `read` | 5,869 | 82 | 6 | 1.4% |
| `grep` | 3,248 | 48 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 550 | 45 | 0 | 8.2% |
| `get_issue_comments` | 527 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 511 | 1 | 1 | 0.2% |
| `load_skill` | 471 | 3 | 0 | 0.6% |
| `commit_and_push` | 456 | 27 | 0 | 5.9% |
| `get_pr` | 456 | 2 | 0 | 0.4% |
| `get_check_runs` | 388 | 7 | 0 | 1.8% |
| `write` | 376 | 14 | 0 | 3.7% |
| `get_issue` | 370 | 1 | 0 | 0.3% |
| `create_pr` | 319 | 38 | 0 | 11.9% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 257 | 2 | 0 | 0.8% |
| `get_branch` | 235 | 1 | 0 | 0.4% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `get_job_log` | 212 | 1 | 0 | 0.5% |
| `merge_pr` | 209 | 3 | 0 | 1.4% |
| `request_close_issue` | 201 | 8 | 0 | 4% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `update_pr` | 136 | 7 | 0 | 5.1% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `get_workflow_run` | 78 | 11 | 0 | 14.1% |
| `search_issues` | 78 | 0 | 0 | 0% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 66 | 3 | 0 | 4.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 55 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `delegate` | 29 | 1 | 0 | 3.4% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 25 | 2 | 0 | 8% |
| `sync_branch` | 25 | 8 | 0 | 32% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 18 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 7 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,769 | 67% |
| `edit` | 1,486 | 12.8% |
| `verify` | 975 | 8.4% |
| `search` | 894 | 7.7% |
| `open` | 476 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 314 | 66.7% |
| `testing` | 63 | 13.4% |
| `object-design` | 42 | 8.9% |
| `web-search` | 18 | 3.8% |
| `invariant-shape` | 11 | 2.3% |
| `screenshot` | 6 | 1.3% |
| `environment` | 5 | 1.1% |
| `visual-design` | 5 | 1.1% |
| `reference-repos` | 2 | 0.4% |
| `vector-design` | 2 | 0.4% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

651 sessions.

**Ran to an end without a report:** 158 of 644 sessions whose last run the core recorded as `completed` — 24.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**973,012,634 tokens** over 886 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.9% of that prompt was served from cache**, over the 881 of 886 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 475,584 | 2,557,124 | 12,102,898 | 27,016,300 | 973,012,634 |
| messages per session | 75 | 202 | 350 | 1,458 | 63,737 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 242 | 37.2% |
| `engineer` | 206 | 31.6% |
| `atomaton` | 173 | 26.6% |
| `architect` | 18 | 2.8% |
| `designer` | 12 | 1.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,600 | 377 | 218 | 3.3% |
| `read` | 5,869 | 82 | 6 | 1.4% |
| `grep` | 3,248 | 48 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 550 | 45 | 0 | 8.2% |
| `get_issue_comments` | 527 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 511 | 1 | 1 | 0.2% |
| `load_skill` | 471 | 3 | 0 | 0.6% |
| `commit_and_push` | 456 | 27 | 0 | 5.9% |
| `get_pr` | 456 | 2 | 0 | 0.4% |
| `get_check_runs` | 388 | 7 | 0 | 1.8% |
| `write` | 376 | 14 | 0 | 3.7% |
| `get_issue` | 370 | 1 | 0 | 0.3% |
| `create_pr` | 319 | 38 | 0 | 11.9% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 257 | 2 | 0 | 0.8% |
| `get_branch` | 235 | 1 | 0 | 0.4% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `get_job_log` | 212 | 1 | 0 | 0.5% |
| `merge_pr` | 209 | 3 | 0 | 1.4% |
| `request_close_issue` | 201 | 8 | 0 | 4% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `update_pr` | 136 | 7 | 0 | 5.1% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `get_workflow_run` | 78 | 11 | 0 | 14.1% |
| `search_issues` | 78 | 0 | 0 | 0% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 66 | 3 | 0 | 4.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 55 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `delegate` | 29 | 1 | 0 | 3.4% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 25 | 2 | 0 | 8% |
| `sync_branch` | 25 | 8 | 0 | 32% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 18 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 7 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,769 | 67% |
| `edit` | 1,486 | 12.8% |
| `verify` | 975 | 8.4% |
| `search` | 894 | 7.7% |
| `open` | 476 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 314 | 66.7% |
| `testing` | 63 | 13.4% |
| `object-design` | 42 | 8.9% |
| `web-search` | 18 | 3.8% |
| `invariant-shape` | 11 | 2.3% |
| `screenshot` | 6 | 1.3% |
| `environment` | 5 | 1.1% |
| `visual-design` | 5 | 1.1% |
| `reference-repos` | 2 | 0.4% |
| `vector-design` | 2 | 0.4% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## All time

687 sessions.

**Ran to an end without a report:** 158 of 644 sessions whose last run the core recorded as `completed` — 24.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 36 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**973,012,634 tokens** over 886 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.9% of that prompt was served from cache**, over the 881 of 886 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 475,584 | 2,557,124 | 12,102,898 | 27,016,300 | 973,012,634 |
| messages per session | 72 | 200 | 350 | 1,458 | 63,946 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 256 | 37.3% |
| `engineer` | 224 | 32.6% |
| `atomaton` | 174 | 25.3% |
| `architect` | 18 | 2.6% |
| `designer` | 13 | 1.9% |
| `automaton` | 1 | 0.1% |
| `engineerr` | 1 | 0.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,600 | 377 | 218 | 3.3% |
| `read` | 5,869 | 82 | 6 | 1.4% |
| `grep` | 3,248 | 48 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 550 | 45 | 0 | 8.2% |
| `get_issue_comments` | 527 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 511 | 1 | 1 | 0.2% |
| `load_skill` | 471 | 3 | 0 | 0.6% |
| `commit_and_push` | 456 | 27 | 0 | 5.9% |
| `get_pr` | 456 | 2 | 0 | 0.4% |
| `get_check_runs` | 388 | 7 | 0 | 1.8% |
| `write` | 376 | 14 | 0 | 3.7% |
| `get_issue` | 370 | 1 | 0 | 0.3% |
| `create_pr` | 319 | 38 | 0 | 11.9% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 257 | 2 | 0 | 0.8% |
| `get_branch` | 235 | 1 | 0 | 0.4% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `get_job_log` | 212 | 1 | 0 | 0.5% |
| `merge_pr` | 209 | 3 | 0 | 1.4% |
| `request_close_issue` | 201 | 8 | 0 | 4% |
| `get_pr_reviews` | 180 | 0 | 0 | 0% |
| `update_pr` | 136 | 7 | 0 | 5.1% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `get_workflow_run` | 78 | 11 | 0 | 14.1% |
| `search_issues` | 78 | 0 | 0 | 0% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 66 | 3 | 0 | 4.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 55 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `delegate` | 29 | 1 | 0 | 3.4% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 25 | 2 | 0 | 8% |
| `sync_branch` | 25 | 8 | 0 | 32% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 18 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 7 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,769 | 67% |
| `edit` | 1,486 | 12.8% |
| `verify` | 975 | 8.4% |
| `search` | 894 | 7.7% |
| `open` | 476 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 314 | 66.7% |
| `testing` | 63 | 13.4% |
| `object-design` | 42 | 8.9% |
| `web-search` | 18 | 3.8% |
| `invariant-shape` | 11 | 2.3% |
| `screenshot` | 6 | 1.3% |
| `environment` | 5 | 1.1% |
| `visual-design` | 5 | 1.1% |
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
| `atomaton-github-mcp/check_merge_readiness` | 86 | 802 | 9.3 | `api graphql` 98, `pr view` 94, `api repos/:repo/actions/runs` 86, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 86, `api repos/:repo/issues/:n/comments` 86, `api repos/:repo/pulls/:n/files` 86, `api repos/:repo/rules/branches/main` 68, `api repos/:repo/rules/branches/atomaton/issue-543` 15, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` 4, `api repos/:repo/compare/atomaton/issue-543...980542d20a3395ee4f1de93c93f8693ace63489a` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/80eb2749de54cf4b0776614e4ef3e69dae014045/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/commits/d96ff166c1b76c76b1eba515f7287374fda1e0d8/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 2, `api repos/:repo/compare/atomaton/issue-543...80eb2749de54cf4b0776614e4ef3e69dae014045` 2, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 2, `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` 2, `api repos/:repo/compare/atomaton/issue-543...d96ff166c1b76c76b1eba515f7287374fda1e0d8` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `run list` 1 |
| `atomaton-github-mcp/get_issue_comments` | 133 | 495 | 3.7 | `api graphql` 362, `issue view` 133 |
| `atomaton-github-mcp/merge_pr` | 17 | 407 | 23.9 | `api repos/:repo/issues/:n/comments` 105, `api graphql` 75, `api repos/:repo/issues/:n` 45, `workflow run` 23, `pr view` 17, `api repos/:repo/actions/runs` 15, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 15, `api repos/:repo/pulls/:n/files` 15, `api repos/:repo/rules/branches/main` 12, `api repos/:repo/pulls` 11, `pr merge` 11, `workflow view` 8, `api repos/:repo/collaborators/yuma-seno/permission` 7, `issue comment` 4, `api repos/:repo/rules/branches/atomaton/issue-543` 2, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 1, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/refs/heads/atomaton/issue-565` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/commit_and_push` | 53 | 387 | 7.3 | `api graphql` 75, `api repos/:repo/issues/:n/comments` 72, `api repos/:repo/issues/:n` 56, `pr list` 53, `api repos/:repo/pulls/:n/files` 28, `run list` 28, `workflow run` 28, `api repos/:repo/collaborators/yuma-seno/permission` 9, `api repos/:repo/actions/runs/:n/jobs` 6, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 5, `api repos/:repo/pulls` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/refs` 1 |
| `atomaton-github-mcp/create_pr` | 24 | 371 | 15.5 | `api repos/:repo/issues/:n/comments` 87, `api graphql` 63, `api repos/:repo/issues/:n` 47, `api repos/:repo/issues/comments/:n` 23, `api repos/:repo/collaborators` 22, `api repos/:repo/pulls/:n/files` 22, `issue comment` 22, `pr create` 22, `run list` 22, `workflow run` 22, `api repos/:repo/actions/runs/:n/jobs` 9, `api repos/:repo/pulls` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 4, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1 |
| `atomaton-github-mcp/request_close_issue` | 14 | 297 | 21.2 | `api graphql` 108, `api repos/:repo/issues/:n/comments` 90, `api repos/:repo/issues/:n` 34, `issue comment` 17, `issue view` 14, `run list` 8, `issue close` 6, `api repos/:repo/collaborators/yuma-seno/permission` 3, `workflow run` 3, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1 |
| `atomaton-github-mcp/get_issue` | 55 | 219 | 4.0 | `api graphql` 164, `issue view` 55 |
| `atomaton-search-mcp/search_issues` | 20 | 217 | 10.8 | `api repos/:repo/issues/:n/comments` 112, `api repos/:repo/issues` 49, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues/:n` 7, `api graphql` 6, `api rate_limit` 5, `api repos/:repo/collaborators/yuma-seno/permission` 3 |
| `atomaton-github-mcp/get_job_log` | 206 | 206 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 206 |
| `atomaton-github-mcp/update_pr` | 23 | 150 | 6.5 | `api repos/:repo/issues/:n` 38, `api repos/:repo/issues/:n/comments` 34, `api repos/:repo/collaborators` 22, `pr edit` 22, `pr view` 22, `api graphql` 12 |
| `atomaton-github-mcp/get_workflow_run` | 61 | 122 | 2.0 | `api repos/:repo/actions/runs/:n` 61, `api repos/:repo/actions/runs/:n/jobs` 61 |
| `atomaton-mcp-server/launch_sub_agent` | 6 | 98 | 16.3 | `api graphql` 23, `api repos/:repo/issues/:n/comments` 19, `api repos/:repo/issues/:n` 17, `issue comment` 9, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 8, `api repos/:repo/collaborators/yuma-seno/permission` 5, `workflow run` 5, `api repos/:repo/git/ref/heads/atomaton/issue-543` 4, `workflow view` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `issue edit` 1, `label create` 1 |
| `atomaton-github-mcp/create_sub_issue` | 8 | 94 | 11.8 | `api graphql` 31, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 8, `issue create` 8, `issue list` 8, `label create` 8, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-public-mcp/read_public_thread` | 43 | 91 | 2.1 | `api repos/:repo/issues/:n` 43, `api repos/:repo/issues/:n/comments` 43, `api repos/:repo/pulls/:n/reviews` 5 |
| `atomaton-github-mcp/get_pr` | 83 | 83 | 1.0 | `pr view` 83 |
| `atomaton-github-mcp/merge_base_into_branch` | 17 | 83 | 4.9 | `pr view` 14, `pr list` 12, `api repos/:repo/issues/:n/comments` 11, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api graphql` 7, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/issues/:n` 1 |
| `atomaton-github-mcp/edit_sub_issue_body` | 3 | 56 | 18.7 | `api graphql` 18, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 3, `issue edit` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-mcp/get_pr_diff` | 55 | 55 | 1.0 | `api repos/:repo/pulls/:n` 55 |
| `atomaton-github-public-mcp/search_public_issues` | 26 | 52 | 2.0 | `api rate_limit` 26, `api search/issues` 26 |
| `atomaton-github-mcp/create_root_issue` | 3 | 45 | 15.0 | `api repos/:repo/issues/:n/comments` 15, `api graphql` 9, `api repos/:repo/issues/:n` 6, `issue list` 6, `api repos/:repo/collaborators` 3, `issue create` 3, `workflow run` 3 |
| `atomaton-github-mcp/get_pr_reviews` | 35 | 35 | 1.0 | `pr view` 35 |
| `atomaton-github-mcp/list_workflow_runs` | 28 | 28 | 1.0 | `api repos/:repo/actions/runs` 18, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10 |
| `atomaton-github-mcp/get_branch` | 26 | 26 | 1.0 | `api repos/:repo/branches/atomaton/issue-565` 7, `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-543` 2, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/list_prs` | 12 | 17 | 1.4 | `pr list` 12, `api graphql` 5 |
| `atomaton-github-mcp/get_check_runs` | 12 | 12 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/issue-543/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 1415 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 859 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 416 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 335 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 197 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 84 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 79 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 40 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 26 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 18 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 17 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit@untrusted` | 15 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-attachments-mcp/publish_draft` | 12 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 10 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 9 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 8 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 8 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 6 | 0 | 0.0 |  |
| `atomaton-files-mcp/write@untrusted` | 5 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 4 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 1723 |
| Atomaton Runner | `api graphql` | 453 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 402 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 256 |
| Atomaton Runner | `run list` | 139 |
| Atomaton Runner | `pr view` | 58 |
| Atomaton Runner | `api repos/:repo/rules/branches/atomaton/issue-543` | 34 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 31 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 28 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 25 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 23 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 22 |
| Atomaton Runner | `api rate_limit` | 20 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 19 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 18 |
| Atomaton Runner | `api repos/:repo/collaborators` | 15 |
| Atomaton Runner | `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` | 15 |
| Atomaton Runner | `pr list` | 14 |
| Atomaton Runner | `workflow run` | 12 |
| Atomaton Runner | `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` | 11 |
| Atomaton Runner | `issue view` | 10 |
| Atomaton Runner | `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` | 9 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` | 9 |
| Atomaton Runner | `api repos/:repo/pulls` | 9 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 8 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 7 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 7 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...980542d20a3395ee4f1de93c93f8693ace63489a` | 6 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` | 6 |
| Atomaton Runner | `issue comment` | 6 |
| Atomaton Runner | `api repos/:repo/branches/atomaton/issue-565` | 5 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 4 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 3 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` | 2 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 2 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 2 |
| Atomaton Runner | `issue edit` | 2 |
| Atomaton Runner | `label create` | 2 |
| Atomaton Runner | `pr create` | 2 |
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
| Atomaton Runner | `api repos/:repo/branches/atomaton/issue-543` | 1 |
| Atomaton Runner | `api repos/:repo/commits/atomaton/issue-543/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/git/ref/heads/atomaton/issue-543` | 1 |
| Atomaton Runner | `api repos/:repo/git/refs/heads/atomaton/issue-565` | 1 |
| Atomaton Runner | `issue close` | 1 |
| Atomaton Runner | `pr edit` | 1 |
| Atomaton Runner | `pr merge` | 1 |
| Atomaton Runner | `workflow view` | 1 |
| **Atomaton Patrol** | (all) | 248 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 77 |
| Atomaton Patrol | `api graphql` | 67 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 50 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 13 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 8 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` | 1 |
| Atomaton Patrol | `pr view` | 1 |
| **Atomaton Validate PR** | (all) | 185 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 36 |
| Atomaton Validate PR | `run list` | 28 |
| Atomaton Validate PR | `api graphql` | 20 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 16 |
| Atomaton Validate PR | `pr view` | 14 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/atomaton/issue-543` | 9 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 8 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 7 |
| Atomaton Validate PR | `workflow run` | 7 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 5 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` | 4 |
| Atomaton Validate PR | `workflow view` | 4 |
| Atomaton Validate PR | `issue comment` | 3 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` | 2 |
| **Atomaton Check** | (all) | 118 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 30 |
| Atomaton Check | `api graphql` | 28 |
| Atomaton Check | `api repos/:repo/issues/:n` | 24 |
| Atomaton Check | `run list` | 5 |
| Atomaton Check | `workflow run` | 5 |
| Atomaton Check | `api repos/:repo/collaborators/yuma-seno/permission` | 4 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 4 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 3 |
| Atomaton Check | `pr view` | 3 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| Atomaton Check | `issue edit` | 2 |
| Atomaton Check | `label create` | 2 |
| Atomaton Check | `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/afcdac14519022dbb8025422e83548d30c082ddd/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/git/ref/heads/atomaton/issue-543` | 1 |
| Atomaton Check | `issue comment` | 1 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |

Total: 2276 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-31 06:00 | 11 | 242 | 31 | Atomaton Patrol: 137, Atomaton Validate PR: 57, Atomaton PR Closed: 13, Atomaton Check: 7, Atomaton Update: 19, Atomaton Deploy: 4, Atomaton Deploy Entry: 1, Atomaton New Release: 4 |
| 2026-12-31 07:00 | 13 | 1151 | 335 | Atomaton Patrol: 143, Atomaton Manual Comment: 362, Atomaton New Release: 2, Atomaton Entry: 2, Atomaton Sub-Issue Closed: 55, Atomaton Runner: 587 |
| 2026-12-31 08:00 | 21 | 2329 | 516 | Atomaton Runner: 1748, Atomaton Patrol: 308, Atomaton Validate PR: 81, Atomaton Check: 190, Atomaton New Release: 2 |
| 2026-12-31 09:00 | 16 | 1269 | 303 | Atomaton Validate PR: 117, Atomaton Check: 55, Atomaton Runner: 725, Atomaton Patrol: 370, Atomaton New Release: 2 |
| 2026-12-31 10:00 | 22 | 2287 | 517 | Atomaton Patrol: 387, Atomaton Validate PR: 85, Atomaton Check: 118, Atomaton Runner: 1695, Atomaton New Release: 2 |
| 2026-12-31 11:00 | 9 | 461 | 58 | Atomaton Validate PR: 108, Atomaton Check: 0, Atomaton Runner: 317, Atomaton Patrol: 36 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-31 06:00 | 4979 / 5000 | 4973 / 5000 | 30 / 30 | 10 / 10 | 4972 / 5000 | 4917 / 5000 |
| 2026-12-31 07:00 | 4881 / 5000 | 4910 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 08:00 | 4677 / 5000 | 4807 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 09:00 | 4742 / 5000 | 4774 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 10:00 | 4723 / 5000 | 4823 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 11:00 | 4888 / 5000 | 4762 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **52947933652#1** |  |  | 151 | 39 | 23 | 10 |
| 52947933652 | Atomaton Runner / run | `api graphql` | 31 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 31 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 22 |  |  |  |
| 52947933652 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 52947933652 | Atomaton Runner / run | `pr view` | 10 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` | 7 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 6 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 4 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` | 4 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/branches/atomaton/issue-565` | 1 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52947933652 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52947933652 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52947933652 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52948723821#1** |  |  | 212 | 79 | 29 | 13 |
| 52948723821 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52948723821 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 22 |  |  |  |
| 52948723821 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52948723821 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52948723821 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52948723821 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 77 |  |  |  |
| 52948723821 | Atomaton Patrol / patrol | `api graphql` | 42 |  |  |  |
| 52948723821 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 13 |  |  |  |
| 52948723821 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 8 |  |  |  |
| 52948723821 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52948723821 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52948723821 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52948723821 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52948723821 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52948723821 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52948723821 | Atomaton Patrol / patrol | `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` | 1 |  |  |  |
| 52948723821 | Atomaton Patrol / patrol | `pr view` | 1 |  |  |  |
| 52948723821 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 52948723821 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52949156707#1** |  |  | 8 | 1 |  |  |
| 52949156707 | Atomaton Validate PR / validate | `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` | 2 |  |  |  |
| 52949156707 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52949156707 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 52949156707 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52949156707 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 52949156707 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 52949156707 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **52949283272#1** |  |  | 18 | 0 |  |  |
| 52949283272 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 52949283272 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52949283272 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 52949283272 | Atomaton Check / signal-validation | `api graphql` | 3 |  |  |  |
| 52949283272 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 52949283272 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52949283272 | Atomaton Check / signal-validation | `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` | 1 |  |  |  |
| 52949283272 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 52949283272 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 52949283272 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 52949283272 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **52948546247#1** |  |  | 159 | 38 | 61 | 30 |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 39 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api graphql` | 33 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 30 |  |  |  |
| 52948546247 | Atomaton Runner / run | `run list` | 15 |  |  |  |
| 52948546247 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 4 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` | 3 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 3 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` | 2 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52948546247 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 52948546247 | Atomaton Runner / run | `workflow run` | 2 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` | 1 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52948546247 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| **52949608085#1** |  |  | 18 | 4 |  |  |
| 52949608085 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 52949608085 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 52949608085 | Atomaton Validate PR / validate | `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` | 2 |  |  |  |
| 52949608085 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52949608085 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52949608085 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52949608085 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52949608085 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 52949608085 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| **52949308787#1** |  |  | 135 | 40 | 26 | 12 |
| 52949308787 | Atomaton Runner / run | `api graphql` | 29 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 27 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 22 |  |  |  |
| 52949308787 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 52949308787 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` | 5 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 5 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 3 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` | 3 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 3 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/branches/atomaton/issue-565` | 1 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52949308787 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52949308787 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52949308787 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52949819757#1** |  |  | 173 | 33 | 30 | 26 |
| 52949819757 | Atomaton Runner / run | `api graphql` | 37 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 35 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 30 |  |  |  |
| 52949819757 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 52949819757 | Atomaton Runner / run | `pr view` | 10 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` | 7 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 7 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 4 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` | 4 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/branches/atomaton/issue-565` | 1 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/git/refs/heads/atomaton/issue-565` | 1 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52949819757 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52949819757 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52949819757 | Atomaton Runner / run | `pr merge` | 1 |  |  |  |
| 52949819757 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52950219837#1** |  |  | 192 | 19 | 33 | 35 |
| 52950219837 | Atomaton Runner / run | `api graphql` | 71 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 62 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 21 |  |  |  |
| 52950219837 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` | 2 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52950219837 | Atomaton Runner / run | `issue comment` | 2 |  |  |  |
| 52950219837 | Atomaton Runner / run | `issue view` | 2 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/branches/atomaton/issue-543` | 1 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/commits/atomaton/issue-543/check-runs` | 1 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52950219837 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52950219837 | Atomaton Runner / run | `issue close` | 1 |  |  |  |
| 52950219837 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52950219837 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52951548760#1** |  |  | 62 | 16 |  |  |
| 52951548760 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 52951548760 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52951548760 | Atomaton Check / signal-validation | `api repos/:repo/commits/afcdac14519022dbb8025422e83548d30c082ddd/check-runs` | 1 |  |  |  |
| 52951548760 | Atomaton Check / launch-gate | `api graphql` | 19 |  |  |  |
| 52951548760 | Atomaton Check / launch-gate | `api repos/:repo/issues/:n/comments` | 17 |  |  |  |
| 52951548760 | Atomaton Check / launch-gate | `api repos/:repo/issues/:n` | 12 |  |  |  |
| 52951548760 | Atomaton Check / launch-gate | `issue edit` | 2 |  |  |  |
| 52951548760 | Atomaton Check / launch-gate | `label create` | 2 |  |  |  |
| 52951548760 | Atomaton Check / launch-gate | `run list` | 2 |  |  |  |
| 52951548760 | Atomaton Check / launch-gate | `workflow run` | 2 |  |  |  |
| 52951548760 | Atomaton Check / launch-gate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52951548760 | Atomaton Check / launch-gate | `api repos/:repo/git/ref/heads/atomaton/issue-543` | 1 |  |  |  |
| 52951548760 | Atomaton Check / launch-gate | `issue comment` | 1 |  |  |  |
| **52950973894#1** |  |  | 220 | 44 | -273 | 24 |
| 52950973894 | Atomaton Runner / run | `api graphql` | 57 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 50 |  |  |  |
| 52950973894 | Atomaton Runner / run | `run list` | 32 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 26 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 8 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 7 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api repos/:repo/collaborators` | 3 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 52950973894 | Atomaton Runner / run | `issue comment` | 2 |  |  |  |
| 52950973894 | Atomaton Runner / run | `issue edit` | 2 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api repos/:repo/git/ref/heads/atomaton/issue-543` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| 52950973894 | Atomaton Runner / run | `workflow view` | 1 |  |  |  |
| **52952709423#1** |  |  | 8 | 1 |  |  |
| 52952709423 | Atomaton Validate PR / validate | `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` | 2 |  |  |  |
| 52952709423 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52952709423 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 52952709423 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52952709423 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 52952709423 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 52952709423 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **52952730260#1** |  |  | 8 | 1 |  |  |
| 52952730260 | Atomaton Validate PR / validate | `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` | 2 |  |  |  |
| 52952730260 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52952730260 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 52952730260 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52952730260 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 52952730260 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 52952730260 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **52951893401#1** |  |  | 159 | 20 | 41 | 42 |
| 52951893401 | Atomaton Runner / run | `api graphql` | 59 |  |  |  |
| 52951893401 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 35 |  |  |  |
| 52951893401 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 24 |  |  |  |
| 52951893401 | Atomaton Runner / run | `run list` | 9 |  |  |  |
| 52951893401 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 4 |  |  |  |
| 52951893401 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 3 |  |  |  |
| 52951893401 | Atomaton Runner / run | `api repos/:repo/pulls` | 3 |  |  |  |
| 52951893401 | Atomaton Runner / run | `issue view` | 3 |  |  |  |
| 52951893401 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52951893401 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52951893401 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 52951893401 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52951893401 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` | 2 |  |  |  |
| 52951893401 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 52951893401 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52951893401 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 52951893401 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 52951893401 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 52951893401 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 52951893401 | Atomaton Runner / run | `pr create` | 1 |  |  |  |
| 52951893401 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52951918608#1** |  |  | 158 | 20 | 41 | 41 |
| 52951918608 | Atomaton Runner / run | `api graphql` | 59 |  |  |  |
| 52951918608 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 35 |  |  |  |
| 52951918608 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 24 |  |  |  |
| 52951918608 | Atomaton Runner / run | `run list` | 9 |  |  |  |
| 52951918608 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 4 |  |  |  |
| 52951918608 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 3 |  |  |  |
| 52951918608 | Atomaton Runner / run | `api repos/:repo/pulls` | 3 |  |  |  |
| 52951918608 | Atomaton Runner / run | `issue view` | 3 |  |  |  |
| 52951918608 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52951918608 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52951918608 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 52951918608 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52951918608 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` | 2 |  |  |  |
| 52951918608 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 52951918608 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 52951918608 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 52951918608 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 52951918608 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 52951918608 | Atomaton Runner / run | `pr create` | 1 |  |  |  |
| 52951918608 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52952845009#1** |  |  | 0 | 0 |  |  |
| **52952912853#1** |  |  | 0 | 0 |  |  |
| **52952922221#1** |  |  | 36 | 0 | 30 | 1 |
| 52952922221 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52952922221 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 28 |  |  |  |
| 52952922221 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52952922221 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52952922221 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52952922221 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52953169896#1** |  |  | 46 | 8 |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api graphql` | 10 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` | 2 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **52953323081#1** |  |  | 46 | 8 |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api graphql` | 10 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` | 2 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |

# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-20.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 541 | 1.8% | 35 | 6,191 | 5 | 7.9 |
| Last 30 days | 1,218 | 1.6% | 73 | 6,191 | 8 | 8.5 |
| Last year | 1,218 | 1.6% | 73 | 6,191 | 8 | 8.5 |
| All time | 1,218 | 1.6% | 73 | 6,191 | 8 | 8.5 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,199 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

198 sessions.

**Ran to an end without a report:** 41 of 194 sessions whose last run the core recorded as `completed` — 21.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**254,516,096 tokens** over 297 runs that reported them, **99.2% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.1% of that prompt was served from cache**, over the 296 of 297 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 199,398 | 1,704,555 | 10,378,917 | 27,016,300 | 254,516,096 |
| messages per session | 55 | 201 | 496 | 1,458 | 17,775 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 68 | 34.3% |
| `engineer` | 66 | 33.3% |
| `atomaton` | 52 | 26.3% |
| `architect` | 10 | 5.1% |
| `designer` | 2 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,964 | 121 | 83 | 3.1% |
| `read` | 1,170 | 17 | 3 | 1.5% |
| `grep` | 727 | 13 | 0 | 1.8% |
| `edit` | 497 | 16 | 0 | 3.2% |
| `fetch` | 202 | 13 | 0 | 6.4% |
| `commit_and_push` | 138 | 17 | 0 | 12.3% |
| `check_merge_readiness` | 133 | 1 | 0 | 0.8% |
| `get_issue_comments` | 126 | 0 | 1 | 0% |
| `create_pr` | 121 | 23 | 0 | 19% |
| `get_check_runs` | 113 | 1 | 0 | 0.9% |
| `get_issue` | 103 | 0 | 0 | 0% |
| `get_pr` | 99 | 0 | 0 | 0% |
| `merge_pr` | 81 | 0 | 0 | 0% |
| `load_skill` | 71 | 0 | 0 | 0% |
| `get_branch` | 65 | 1 | 0 | 1.5% |
| `write` | 65 | 1 | 0 | 1.5% |
| `request_close_issue` | 64 | 2 | 0 | 3.1% |
| `create_sub_issue` | 56 | 6 | 0 | 10.7% |
| `glob` | 48 | 0 | 0 | 0% |
| `get_pr_diff` | 44 | 0 | 0 | 0% |
| `get_pr_reviews` | 39 | 0 | 0 | 0% |
| `list` | 39 | 0 | 0 | 0% |
| `list_pr_review_comments` | 31 | 0 | 0 | 0% |
| `search_issues` | 31 | 0 | 0 | 0% |
| `launch_sub_agent` | 28 | 1 | 0 | 3.6% |
| `update_pr` | 25 | 0 | 0 | 0% |
| `merge_base_into_branch` | 21 | 4 | 0 | 19% |
| `list_prs` | 20 | 0 | 0 | 0% |
| `search_code` | 16 | 0 | 0 | 0% |
| `delegate_readonly` | 8 | 0 | 0 | 0% |
| `publish_draft` | 8 | 0 | 0 | 0% |
| `sync_branch` | 8 | 5 | 0 | 62.5% |
| `delegate` | 6 | 0 | 0 | 0% |
| `delegate_readonly_large` | 6 | 0 | 0 | 0% |
| `create_root_issue` | 4 | 0 | 0 | 0% |
| `get_job_log` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `search_remote_code` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `get_workflow_run` | 3 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,251 | 56.8% |
| `verify` | 849 | 21.4% |
| `edit` | 388 | 9.8% |
| `search` | 322 | 8.1% |
| `open` | 154 | 3.9% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 53 | 74.6% |
| `web-search` | 8 | 11.3% |
| `invariant-shape` | 2 | 2.8% |
| `vector-design` | 2 | 2.8% |
| `visual-design` | 2 | 2.8% |
| `agent-prompt-surface` | 1 | 1.4% |
| `environment` | 1 | 1.4% |
| `reference-repos` | 1 | 1.4% |
| `testing` | 1 | 1.4% |

## Last 30 days

484 sessions.

**Ran to an end without a report:** 127 of 478 sessions whose last run the core recorded as `completed` — 26.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**779,919,603 tokens** over 619 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 618 of 619 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 569,719 | 2,982,407 | 10,830,366 | 27,016,300 | 779,919,603 |
| messages per session | 79 | 210 | 350 | 1,458 | 50,660 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 172 | 35.5% |
| `engineer` | 150 | 31% |
| `atomaton` | 145 | 30% |
| `architect` | 13 | 2.7% |
| `designer` | 4 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,540 | 324 | 195 | 3.1% |
| `read` | 4,616 | 44 | 4 | 1% |
| `grep` | 2,708 | 30 | 1 | 1.1% |
| `edit` | 1,825 | 43 | 0 | 2.4% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 391 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 349 | 2 | 0 | 0.6% |
| `commit_and_push` | 338 | 27 | 0 | 8% |
| `check_merge_readiness` | 337 | 1 | 0 | 0.3% |
| `get_issue` | 302 | 0 | 0 | 0% |
| `list` | 280 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `create_pr` | 252 | 30 | 0 | 11.9% |
| `load_skill` | 252 | 0 | 0 | 0% |
| `get_branch` | 194 | 1 | 0 | 0.5% |
| `get_pr_diff` | 182 | 1 | 0 | 0.5% |
| `merge_pr` | 175 | 1 | 0 | 0.6% |
| `glob` | 172 | 0 | 0 | 0% |
| `request_close_issue` | 167 | 6 | 0 | 3.6% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 96 | 10 | 0 | 10.4% |
| `search_code` | 94 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `launch_sub_agent` | 53 | 1 | 0 | 1.9% |
| `list_prs` | 47 | 0 | 0 | 0% |
| `merge_base_into_branch` | 45 | 6 | 0 | 13.3% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `delegate` | 20 | 1 | 0 | 5% |
| `sync_branch` | 20 | 8 | 0 | 40% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_job_log` | 4 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `get_workflow_run` | 3 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,060 | 67% |
| `edit` | 1,231 | 11.7% |
| `verify` | 962 | 9.1% |
| `search` | 860 | 8.2% |
| `open` | 427 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 216 | 85.7% |
| `web-search` | 18 | 7.1% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `testing` | 1 | 0.4% |

## Last year

484 sessions.

**Ran to an end without a report:** 127 of 478 sessions whose last run the core recorded as `completed` — 26.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**779,919,603 tokens** over 619 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 618 of 619 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 569,719 | 2,982,407 | 10,830,366 | 27,016,300 | 779,919,603 |
| messages per session | 79 | 210 | 350 | 1,458 | 50,660 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 172 | 35.5% |
| `engineer` | 150 | 31% |
| `atomaton` | 145 | 30% |
| `architect` | 13 | 2.7% |
| `designer` | 4 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,540 | 324 | 195 | 3.1% |
| `read` | 4,616 | 44 | 4 | 1% |
| `grep` | 2,708 | 30 | 1 | 1.1% |
| `edit` | 1,825 | 43 | 0 | 2.4% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 391 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 349 | 2 | 0 | 0.6% |
| `commit_and_push` | 338 | 27 | 0 | 8% |
| `check_merge_readiness` | 337 | 1 | 0 | 0.3% |
| `get_issue` | 302 | 0 | 0 | 0% |
| `list` | 280 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `create_pr` | 252 | 30 | 0 | 11.9% |
| `load_skill` | 252 | 0 | 0 | 0% |
| `get_branch` | 194 | 1 | 0 | 0.5% |
| `get_pr_diff` | 182 | 1 | 0 | 0.5% |
| `merge_pr` | 175 | 1 | 0 | 0.6% |
| `glob` | 172 | 0 | 0 | 0% |
| `request_close_issue` | 167 | 6 | 0 | 3.6% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 96 | 10 | 0 | 10.4% |
| `search_code` | 94 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `launch_sub_agent` | 53 | 1 | 0 | 1.9% |
| `list_prs` | 47 | 0 | 0 | 0% |
| `merge_base_into_branch` | 45 | 6 | 0 | 13.3% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `delegate` | 20 | 1 | 0 | 5% |
| `sync_branch` | 20 | 8 | 0 | 40% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_job_log` | 4 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `get_workflow_run` | 3 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,060 | 67% |
| `edit` | 1,231 | 11.7% |
| `verify` | 962 | 9.1% |
| `search` | 860 | 8.2% |
| `open` | 427 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 216 | 85.7% |
| `web-search` | 18 | 7.1% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `testing` | 1 | 0.4% |

## All time

505 sessions.

**Ran to an end without a report:** 127 of 478 sessions whose last run the core recorded as `completed` — 26.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**779,919,603 tokens** over 619 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 618 of 619 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 569,719 | 2,982,407 | 10,830,366 | 27,016,300 | 779,919,603 |
| messages per session | 76 | 210 | 326 | 1,458 | 50,781 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 173 | 34.3% |
| `engineer` | 166 | 32.9% |
| `atomaton` | 146 | 28.9% |
| `architect` | 13 | 2.6% |
| `designer` | 5 | 1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,540 | 324 | 195 | 3.1% |
| `read` | 4,616 | 44 | 4 | 1% |
| `grep` | 2,708 | 30 | 1 | 1.1% |
| `edit` | 1,825 | 43 | 0 | 2.4% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 391 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 349 | 2 | 0 | 0.6% |
| `commit_and_push` | 338 | 27 | 0 | 8% |
| `check_merge_readiness` | 337 | 1 | 0 | 0.3% |
| `get_issue` | 302 | 0 | 0 | 0% |
| `list` | 280 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `create_pr` | 252 | 30 | 0 | 11.9% |
| `load_skill` | 252 | 0 | 0 | 0% |
| `get_branch` | 194 | 1 | 0 | 0.5% |
| `get_pr_diff` | 182 | 1 | 0 | 0.5% |
| `merge_pr` | 175 | 1 | 0 | 0.6% |
| `glob` | 172 | 0 | 0 | 0% |
| `request_close_issue` | 167 | 6 | 0 | 3.6% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 96 | 10 | 0 | 10.4% |
| `search_code` | 94 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `launch_sub_agent` | 53 | 1 | 0 | 1.9% |
| `list_prs` | 47 | 0 | 0 | 0% |
| `merge_base_into_branch` | 45 | 6 | 0 | 13.3% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `delegate` | 20 | 1 | 0 | 5% |
| `sync_branch` | 20 | 8 | 0 | 40% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_job_log` | 4 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `get_workflow_run` | 3 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,060 | 67% |
| `edit` | 1,231 | 11.7% |
| `verify` | 962 | 9.1% |
| `search` | 860 | 8.2% |
| `open` | 427 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 216 | 85.7% |
| `web-search` | 18 | 7.1% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `testing` | 1 | 0.4% |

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
- `object-design`
- `on-demand-audit`
- `post-send-review`
- `project-bootstrap`
- `screenshot`

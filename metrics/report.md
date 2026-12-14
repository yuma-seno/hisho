# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-14.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 779 | 1.5% | 95 | 2,481 | 11 | 9.0 |
| Last 30 days | 910 | 1.6% | 100 | 4,313 | 11 | 9.3 |
| Last year | 910 | 1.6% | 100 | 4,313 | 11 | 9.3 |
| All time | 910 | 1.6% | 100 | 4,313 | 11 | 9.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 895 |
| `failed` | 13 |
| `context_limit` | 1 |
| `stopped` | 1 |

## Last 7 days

305 sessions.

**Ran to an end without a report:** 95 of 301 sessions whose last run the core recorded as `completed` — 31.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**602,669,412 tokens** over 351 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 920,965 | 3,300,011 | 15,220,824 | 27,016,300 | 602,669,412 |
| messages per session | 105 | 222 | 350 | 496 | 36,694 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 104 | 34.1% |
| `reviewer` | 103 | 33.8% |
| `atomaton` | 91 | 29.8% |
| `architect` | 5 | 1.6% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,582 | 228 | 121 | 3% |
| `read` | 3,513 | 27 | 0 | 0.8% |
| `grep` | 2,017 | 13 | 0 | 0.6% |
| `edit` | 1,482 | 29 | 0 | 2% |
| `fetch` | 365 | 27 | 0 | 7.4% |
| `get_issue_comments` | 326 | 1 | 0 | 0.3% |
| `get_check_runs` | 280 | 4 | 0 | 1.4% |
| `get_pr` | 256 | 0 | 0 | 0% |
| `check_merge_readiness` | 242 | 1 | 0 | 0.4% |
| `commit_and_push` | 236 | 19 | 0 | 8.1% |
| `get_issue` | 236 | 0 | 0 | 0% |
| `write` | 189 | 7 | 0 | 3.7% |
| `load_skill` | 175 | 0 | 0 | 0% |
| `create_pr` | 157 | 8 | 0 | 5.1% |
| `get_branch` | 156 | 0 | 0 | 0% |
| `get_pr_diff` | 145 | 0 | 0 | 0% |
| `list` | 139 | 0 | 0 | 0% |
| `merge_pr` | 120 | 0 | 0 | 0% |
| `get_pr_reviews` | 116 | 0 | 0 | 0% |
| `request_close_issue` | 107 | 4 | 0 | 3.7% |
| `glob` | 93 | 0 | 0 | 0% |
| `search_code` | 74 | 0 | 0 | 0% |
| `list_pr_review_comments` | 72 | 0 | 0 | 0% |
| `update_pr` | 67 | 1 | 0 | 1.5% |
| `create_sub_issue` | 62 | 5 | 0 | 8.1% |
| `search_issues` | 37 | 0 | 0 | 0% |
| `merge_base_into_branch` | 33 | 2 | 0 | 6.1% |
| `launch_sub_agent` | 32 | 0 | 0 | 0% |
| `list_prs` | 31 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 4 | 0 | 33.3% |
| `search_remote_code` | 9 | 4 | 0 | 44.4% |
| `create_root_issue` | 8 | 0 | 0 | 0% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,402 | 71.2% |
| `edit` | 913 | 12% |
| `search` | 748 | 9.9% |
| `open` | 356 | 4.7% |
| `verify` | 163 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 152 | 86.9% |
| `web-search` | 15 | 8.6% |
| `invariant-shape` | 4 | 2.3% |
| `agent-prompt-surface` | 1 | 0.6% |
| `reference-repos` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last 30 days

370 sessions.

**Ran to an end without a report:** 106 of 366 sessions whose last run the core recorded as `completed` — 29%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**701,365,174 tokens** over 425 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 915,770 | 3,260,695 | 14,086,999 | 27,016,300 | 701,365,174 |
| messages per session | 101 | 219 | 350 | 496 | 43,373 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 131 | 35.4% |
| `atomaton` | 116 | 31.4% |
| `engineer` | 116 | 31.4% |
| `architect` | 5 | 1.4% |
| `designer` | 2 | 0.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,810 | 279 | 155 | 3.2% |
| `read` | 4,239 | 36 | 1 | 0.8% |
| `grep` | 2,483 | 19 | 1 | 0.8% |
| `edit` | 1,697 | 33 | 0 | 1.9% |
| `fetch` | 441 | 35 | 0 | 7.9% |
| `get_issue_comments` | 375 | 1 | 0 | 0.3% |
| `get_check_runs` | 334 | 7 | 0 | 2.1% |
| `get_pr` | 324 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 285 | 1 | 0 | 0.4% |
| `commit_and_push` | 285 | 24 | 0 | 8.4% |
| `get_issue` | 266 | 0 | 0 | 0% |
| `list` | 262 | 1 | 0 | 0.4% |
| `write` | 247 | 12 | 0 | 4.9% |
| `load_skill` | 225 | 0 | 0 | 0% |
| `create_pr` | 184 | 9 | 0 | 4.9% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 170 | 1 | 0 | 0.6% |
| `glob` | 149 | 0 | 0 | 0% |
| `get_pr_reviews` | 146 | 0 | 0 | 0% |
| `merge_pr` | 137 | 1 | 0 | 0.7% |
| `request_close_issue` | 128 | 5 | 0 | 3.9% |
| `update_pr` | 89 | 5 | 0 | 5.6% |
| `list_pr_review_comments` | 88 | 0 | 0 | 0% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 66 | 6 | 0 | 9.1% |
| `search_issues` | 44 | 0 | 0 | 0% |
| `list_prs` | 39 | 0 | 0 | 0% |
| `launch_sub_agent` | 35 | 0 | 0 | 0% |
| `merge_base_into_branch` | 35 | 2 | 0 | 5.7% |
| `publish_draft` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `sync_branch` | 15 | 4 | 0 | 26.7% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `list_issues` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 6,336 | 71.9% |
| `edit` | 1,072 | 12.2% |
| `search` | 816 | 9.3% |
| `open` | 392 | 4.4% |
| `verify` | 194 | 2.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 196 | 87.1% |
| `web-search` | 17 | 7.6% |
| `invariant-shape` | 4 | 1.8% |
| `environment` | 3 | 1.3% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `visual-design` | 1 | 0.4% |

## Last year

370 sessions.

**Ran to an end without a report:** 106 of 366 sessions whose last run the core recorded as `completed` — 29%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**701,365,174 tokens** over 425 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 915,770 | 3,260,695 | 14,086,999 | 27,016,300 | 701,365,174 |
| messages per session | 101 | 219 | 350 | 496 | 43,373 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 131 | 35.4% |
| `atomaton` | 116 | 31.4% |
| `engineer` | 116 | 31.4% |
| `architect` | 5 | 1.4% |
| `designer` | 2 | 0.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,810 | 279 | 155 | 3.2% |
| `read` | 4,239 | 36 | 1 | 0.8% |
| `grep` | 2,483 | 19 | 1 | 0.8% |
| `edit` | 1,697 | 33 | 0 | 1.9% |
| `fetch` | 441 | 35 | 0 | 7.9% |
| `get_issue_comments` | 375 | 1 | 0 | 0.3% |
| `get_check_runs` | 334 | 7 | 0 | 2.1% |
| `get_pr` | 324 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 285 | 1 | 0 | 0.4% |
| `commit_and_push` | 285 | 24 | 0 | 8.4% |
| `get_issue` | 266 | 0 | 0 | 0% |
| `list` | 262 | 1 | 0 | 0.4% |
| `write` | 247 | 12 | 0 | 4.9% |
| `load_skill` | 225 | 0 | 0 | 0% |
| `create_pr` | 184 | 9 | 0 | 4.9% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 170 | 1 | 0 | 0.6% |
| `glob` | 149 | 0 | 0 | 0% |
| `get_pr_reviews` | 146 | 0 | 0 | 0% |
| `merge_pr` | 137 | 1 | 0 | 0.7% |
| `request_close_issue` | 128 | 5 | 0 | 3.9% |
| `update_pr` | 89 | 5 | 0 | 5.6% |
| `list_pr_review_comments` | 88 | 0 | 0 | 0% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 66 | 6 | 0 | 9.1% |
| `search_issues` | 44 | 0 | 0 | 0% |
| `list_prs` | 39 | 0 | 0 | 0% |
| `launch_sub_agent` | 35 | 0 | 0 | 0% |
| `merge_base_into_branch` | 35 | 2 | 0 | 5.7% |
| `publish_draft` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `sync_branch` | 15 | 4 | 0 | 26.7% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `list_issues` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 6,336 | 71.9% |
| `edit` | 1,072 | 12.2% |
| `search` | 816 | 9.3% |
| `open` | 392 | 4.4% |
| `verify` | 194 | 2.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 196 | 87.1% |
| `web-search` | 17 | 7.6% |
| `invariant-shape` | 4 | 1.8% |
| `environment` | 3 | 1.3% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `visual-design` | 1 | 0.4% |

## All time

389 sessions.

**Ran to an end without a report:** 106 of 366 sessions whose last run the core recorded as `completed` — 29%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 19 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**701,365,174 tokens** over 425 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 915,770 | 3,260,695 | 14,086,999 | 27,016,300 | 701,365,174 |
| messages per session | 95 | 218 | 350 | 496 | 43,488 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 132 | 33.9% |
| `engineer` | 131 | 33.7% |
| `atomaton` | 116 | 29.8% |
| `architect` | 5 | 1.3% |
| `designer` | 3 | 0.8% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,810 | 279 | 155 | 3.2% |
| `read` | 4,239 | 36 | 1 | 0.8% |
| `grep` | 2,483 | 19 | 1 | 0.8% |
| `edit` | 1,697 | 33 | 0 | 1.9% |
| `fetch` | 441 | 35 | 0 | 7.9% |
| `get_issue_comments` | 375 | 1 | 0 | 0.3% |
| `get_check_runs` | 334 | 7 | 0 | 2.1% |
| `get_pr` | 324 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 285 | 1 | 0 | 0.4% |
| `commit_and_push` | 285 | 24 | 0 | 8.4% |
| `get_issue` | 266 | 0 | 0 | 0% |
| `list` | 262 | 1 | 0 | 0.4% |
| `write` | 247 | 12 | 0 | 4.9% |
| `load_skill` | 225 | 0 | 0 | 0% |
| `create_pr` | 184 | 9 | 0 | 4.9% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 170 | 1 | 0 | 0.6% |
| `glob` | 149 | 0 | 0 | 0% |
| `get_pr_reviews` | 146 | 0 | 0 | 0% |
| `merge_pr` | 137 | 1 | 0 | 0.7% |
| `request_close_issue` | 128 | 5 | 0 | 3.9% |
| `update_pr` | 89 | 5 | 0 | 5.6% |
| `list_pr_review_comments` | 88 | 0 | 0 | 0% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 66 | 6 | 0 | 9.1% |
| `search_issues` | 44 | 0 | 0 | 0% |
| `list_prs` | 39 | 0 | 0 | 0% |
| `launch_sub_agent` | 35 | 0 | 0 | 0% |
| `merge_base_into_branch` | 35 | 2 | 0 | 5.7% |
| `publish_draft` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `sync_branch` | 15 | 4 | 0 | 26.7% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `list_issues` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 6,336 | 71.9% |
| `edit` | 1,072 | 12.2% |
| `search` | 816 | 9.3% |
| `open` | 392 | 4.4% |
| `verify` | 194 | 2.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 196 | 87.1% |
| `web-search` | 17 | 7.6% |
| `invariant-shape` | 4 | 1.8% |
| `environment` | 3 | 1.3% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `visual-design` | 1 | 0.4% |

## Degraded answers

A tool can answer and report that it answered badly — a search that came back unranked, a log that went nowhere. The call succeeded, so it is neither a failure nor a refusal, and it is easy for one of these to run for months with nobody reading it. **Read `last seen` before `reports`**: an old count is a fixed fault. That date is when the session file was last written, which is the run that touched it last and not necessarily the run that reported the problem — so it errs recent.

Nothing reported a problem alongside an answer.

## Never used

Over all time, because something used once a year is still used. Each of these sits in the prompt of every run and returns nothing.

Every declared server has been called at least once.

Skills never loaded:

- `customer-doc`
- `gh-actions-surface`
- `on-demand-audit`
- `post-send-review`
- `vector-design`

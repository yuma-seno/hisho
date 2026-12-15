# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-15.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 824 | 1.8% | 97 | 6,191 | 11 | 9.3 |
| Last 30 days | 961 | 1.9% | 102 | 6,191 | 11 | 9.4 |
| Last year | 961 | 1.9% | 102 | 6,191 | 11 | 9.4 |
| All time | 961 | 1.9% | 102 | 6,191 | 11 | 9.4 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 943 |
| `failed` | 15 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

321 sessions.

**Ran to an end without a report:** 97 of 315 sessions whose last run the core recorded as `completed` — 30.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**648,313,095 tokens** over 370 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 943,578 | 3,438,203 | 15,220,824 | 27,016,300 | 648,313,095 |
| messages per session | 107 | 222 | 355 | 1,458 | 40,406 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 111 | 34.6% |
| `reviewer` | 106 | 33% |
| `atomaton` | 95 | 29.6% |
| `architect` | 5 | 1.6% |
| `designer` | 4 | 1.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,907 | 252 | 131 | 2.8% |
| `read` | 3,714 | 33 | 0 | 0.9% |
| `grep` | 2,075 | 13 | 0 | 0.6% |
| `edit` | 1,559 | 29 | 0 | 1.9% |
| `fetch` | 372 | 27 | 0 | 7.3% |
| `get_issue_comments` | 329 | 1 | 1 | 0.3% |
| `get_check_runs` | 292 | 4 | 0 | 1.4% |
| `get_pr` | 264 | 0 | 0 | 0% |
| `get_issue` | 250 | 0 | 0 | 0% |
| `check_merge_readiness` | 249 | 1 | 0 | 0.4% |
| `commit_and_push` | 248 | 21 | 0 | 8.5% |
| `write` | 203 | 8 | 0 | 3.9% |
| `load_skill` | 185 | 0 | 0 | 0% |
| `create_pr` | 161 | 8 | 0 | 5% |
| `get_branch` | 156 | 0 | 0 | 0% |
| `get_pr_diff` | 149 | 0 | 0 | 0% |
| `list` | 136 | 0 | 0 | 0% |
| `merge_pr` | 123 | 0 | 0 | 0% |
| `get_pr_reviews` | 119 | 0 | 0 | 0% |
| `request_close_issue` | 111 | 5 | 0 | 4.5% |
| `glob` | 99 | 0 | 0 | 0% |
| `list_pr_review_comments` | 74 | 0 | 0 | 0% |
| `search_code` | 74 | 0 | 0 | 0% |
| `update_pr` | 71 | 1 | 0 | 1.4% |
| `create_sub_issue` | 66 | 5 | 0 | 7.6% |
| `merge_base_into_branch` | 38 | 4 | 0 | 10.5% |
| `search_issues` | 38 | 0 | 0 | 0% |
| `launch_sub_agent` | 36 | 0 | 0 | 0% |
| `list_prs` | 33 | 0 | 0 | 0% |
| `publish_draft` | 26 | 0 | 0 | 0% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 4 | 0 | 33.3% |
| `create_root_issue` | 9 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 4 | 0 | 44.4% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,818 | 65.3% |
| `edit` | 1,000 | 11.2% |
| `verify` | 930 | 10.4% |
| `search` | 780 | 8.8% |
| `open` | 379 | 4.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 157 | 84.9% |
| `web-search` | 16 | 8.6% |
| `invariant-shape` | 4 | 2.2% |
| `visual-design` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `environment` | 1 | 0.5% |
| `reference-repos` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `vector-design` | 1 | 0.5% |

## Last 30 days

390 sessions.

**Ran to an end without a report:** 109 of 384 sessions whose last run the core recorded as `completed` — 28.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**747,989,334 tokens** over 446 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 3,326,074 | 14,086,999 | 27,016,300 | 747,989,334 |
| messages per session | 101 | 220 | 355 | 1,458 | 47,270 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 136 | 34.9% |
| `engineer` | 123 | 31.5% |
| `atomaton` | 122 | 31.3% |
| `architect` | 5 | 1.3% |
| `designer` | 4 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,143 | 303 | 165 | 3% |
| `read` | 4,458 | 42 | 1 | 0.9% |
| `grep` | 2,563 | 19 | 1 | 0.7% |
| `edit` | 1,781 | 34 | 0 | 1.9% |
| `fetch` | 448 | 35 | 0 | 7.8% |
| `get_issue_comments` | 383 | 1 | 1 | 0.3% |
| `get_check_runs` | 346 | 7 | 0 | 2% |
| `get_pr` | 334 | 2 | 0 | 0.6% |
| `commit_and_push` | 299 | 26 | 0 | 8.7% |
| `check_merge_readiness` | 294 | 1 | 0 | 0.3% |
| `get_issue` | 285 | 0 | 0 | 0% |
| `list` | 268 | 1 | 0 | 0.4% |
| `write` | 261 | 13 | 0 | 5% |
| `load_skill` | 238 | 0 | 0 | 0% |
| `create_pr` | 191 | 10 | 0 | 5.2% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 176 | 1 | 0 | 0.6% |
| `glob` | 155 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `merge_pr` | 142 | 1 | 0 | 0.7% |
| `request_close_issue` | 134 | 6 | 0 | 4.5% |
| `update_pr` | 93 | 5 | 0 | 5.4% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 70 | 6 | 0 | 8.6% |
| `search_issues` | 45 | 0 | 0 | 0% |
| `list_prs` | 41 | 0 | 0 | 0% |
| `merge_base_into_branch` | 40 | 4 | 0 | 10% |
| `launch_sub_agent` | 39 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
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
| `other` | 6,756 | 66.6% |
| `edit` | 1,159 | 11.4% |
| `verify` | 961 | 9.5% |
| `search` | 852 | 8.4% |
| `open` | 415 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 204 | 85.7% |
| `web-search` | 18 | 7.6% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.3% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `vector-design` | 1 | 0.4% |

## Last year

390 sessions.

**Ran to an end without a report:** 109 of 384 sessions whose last run the core recorded as `completed` — 28.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**747,989,334 tokens** over 446 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 3,326,074 | 14,086,999 | 27,016,300 | 747,989,334 |
| messages per session | 101 | 220 | 355 | 1,458 | 47,270 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 136 | 34.9% |
| `engineer` | 123 | 31.5% |
| `atomaton` | 122 | 31.3% |
| `architect` | 5 | 1.3% |
| `designer` | 4 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,143 | 303 | 165 | 3% |
| `read` | 4,458 | 42 | 1 | 0.9% |
| `grep` | 2,563 | 19 | 1 | 0.7% |
| `edit` | 1,781 | 34 | 0 | 1.9% |
| `fetch` | 448 | 35 | 0 | 7.8% |
| `get_issue_comments` | 383 | 1 | 1 | 0.3% |
| `get_check_runs` | 346 | 7 | 0 | 2% |
| `get_pr` | 334 | 2 | 0 | 0.6% |
| `commit_and_push` | 299 | 26 | 0 | 8.7% |
| `check_merge_readiness` | 294 | 1 | 0 | 0.3% |
| `get_issue` | 285 | 0 | 0 | 0% |
| `list` | 268 | 1 | 0 | 0.4% |
| `write` | 261 | 13 | 0 | 5% |
| `load_skill` | 238 | 0 | 0 | 0% |
| `create_pr` | 191 | 10 | 0 | 5.2% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 176 | 1 | 0 | 0.6% |
| `glob` | 155 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `merge_pr` | 142 | 1 | 0 | 0.7% |
| `request_close_issue` | 134 | 6 | 0 | 4.5% |
| `update_pr` | 93 | 5 | 0 | 5.4% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 70 | 6 | 0 | 8.6% |
| `search_issues` | 45 | 0 | 0 | 0% |
| `list_prs` | 41 | 0 | 0 | 0% |
| `merge_base_into_branch` | 40 | 4 | 0 | 10% |
| `launch_sub_agent` | 39 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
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
| `other` | 6,756 | 66.6% |
| `edit` | 1,159 | 11.4% |
| `verify` | 961 | 9.5% |
| `search` | 852 | 8.4% |
| `open` | 415 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 204 | 85.7% |
| `web-search` | 18 | 7.6% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.3% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `vector-design` | 1 | 0.4% |

## All time

411 sessions.

**Ran to an end without a report:** 109 of 384 sessions whose last run the core recorded as `completed` — 28.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**747,989,334 tokens** over 446 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 3,326,074 | 14,086,999 | 27,016,300 | 747,989,334 |
| messages per session | 95 | 218 | 350 | 1,458 | 47,391 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 139 | 33.8% |
| `reviewer` | 137 | 33.3% |
| `atomaton` | 123 | 29.9% |
| `architect` | 5 | 1.2% |
| `designer` | 5 | 1.2% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,143 | 303 | 165 | 3% |
| `read` | 4,458 | 42 | 1 | 0.9% |
| `grep` | 2,563 | 19 | 1 | 0.7% |
| `edit` | 1,781 | 34 | 0 | 1.9% |
| `fetch` | 448 | 35 | 0 | 7.8% |
| `get_issue_comments` | 383 | 1 | 1 | 0.3% |
| `get_check_runs` | 346 | 7 | 0 | 2% |
| `get_pr` | 334 | 2 | 0 | 0.6% |
| `commit_and_push` | 299 | 26 | 0 | 8.7% |
| `check_merge_readiness` | 294 | 1 | 0 | 0.3% |
| `get_issue` | 285 | 0 | 0 | 0% |
| `list` | 268 | 1 | 0 | 0.4% |
| `write` | 261 | 13 | 0 | 5% |
| `load_skill` | 238 | 0 | 0 | 0% |
| `create_pr` | 191 | 10 | 0 | 5.2% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 176 | 1 | 0 | 0.6% |
| `glob` | 155 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `merge_pr` | 142 | 1 | 0 | 0.7% |
| `request_close_issue` | 134 | 6 | 0 | 4.5% |
| `update_pr` | 93 | 5 | 0 | 5.4% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 70 | 6 | 0 | 8.6% |
| `search_issues` | 45 | 0 | 0 | 0% |
| `list_prs` | 41 | 0 | 0 | 0% |
| `merge_base_into_branch` | 40 | 4 | 0 | 10% |
| `launch_sub_agent` | 39 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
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
| `other` | 6,756 | 66.6% |
| `edit` | 1,159 | 11.4% |
| `verify` | 961 | 9.5% |
| `search` | 852 | 8.4% |
| `open` | 415 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 204 | 85.7% |
| `web-search` | 18 | 7.6% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.3% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `vector-design` | 1 | 0.4% |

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

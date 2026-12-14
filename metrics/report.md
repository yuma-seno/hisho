# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-14.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 744 | 1.6% | 96 | 2,481 | 11 | 9.0 |
| Last 30 days | 875 | 1.7% | 102 | 4,313 | 11 | 9.0 |
| Last year | 875 | 1.7% | 102 | 4,313 | 11 | 9.0 |
| All time | 875 | 1.7% | 102 | 4,313 | 11 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 860 |
| `failed` | 13 |
| `context_limit` | 1 |
| `stopped` | 1 |

## Last 7 days

295 sessions.

**Ran to an end without a report:** 94 of 291 sessions whose last run the core recorded as `completed` — 32.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**594,414,389 tokens** over 339 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 943,578 | 3,345,562 | 15,220,824 | 27,016,300 | 594,414,389 |
| messages per session | 105 | 222 | 355 | 496 | 35,481 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 100 | 33.9% |
| `engineer` | 99 | 33.6% |
| `atomaton` | 89 | 30.2% |
| `architect` | 5 | 1.7% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,302 | 220 | 118 | 3% |
| `read` | 3,421 | 26 | 0 | 0.8% |
| `grep` | 1,964 | 13 | 0 | 0.7% |
| `edit` | 1,452 | 29 | 0 | 2% |
| `fetch` | 353 | 27 | 0 | 7.6% |
| `get_issue_comments` | 319 | 1 | 0 | 0.3% |
| `get_check_runs` | 275 | 4 | 0 | 1.5% |
| `get_pr` | 249 | 0 | 0 | 0% |
| `check_merge_readiness` | 232 | 1 | 0 | 0.4% |
| `get_issue` | 231 | 0 | 0 | 0% |
| `commit_and_push` | 224 | 19 | 0 | 8.5% |
| `write` | 182 | 7 | 0 | 3.8% |
| `load_skill` | 170 | 0 | 0 | 0% |
| `get_branch` | 156 | 0 | 0 | 0% |
| `create_pr` | 145 | 8 | 0 | 5.5% |
| `get_pr_diff` | 145 | 0 | 0 | 0% |
| `list` | 138 | 0 | 0 | 0% |
| `merge_pr` | 110 | 0 | 0 | 0% |
| `get_pr_reviews` | 107 | 0 | 0 | 0% |
| `request_close_issue` | 102 | 4 | 0 | 3.9% |
| `glob` | 93 | 0 | 0 | 0% |
| `search_code` | 71 | 0 | 0 | 0% |
| `update_pr` | 67 | 1 | 0 | 1.5% |
| `list_pr_review_comments` | 63 | 0 | 0 | 0% |
| `create_sub_issue` | 62 | 5 | 0 | 8.1% |
| `merge_base_into_branch` | 33 | 2 | 0 | 6.1% |
| `search_issues` | 33 | 0 | 0 | 0% |
| `launch_sub_agent` | 32 | 0 | 0 | 0% |
| `list_prs` | 30 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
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
| `other` | 5,199 | 71.2% |
| `edit` | 848 | 11.6% |
| `search` | 742 | 10.2% |
| `open` | 353 | 4.8% |
| `verify` | 160 | 2.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 148 | 87.1% |
| `web-search` | 14 | 8.2% |
| `invariant-shape` | 4 | 2.4% |
| `agent-prompt-surface` | 1 | 0.6% |
| `reference-repos` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last 30 days

360 sessions.

**Ran to an end without a report:** 105 of 356 sessions whose last run the core recorded as `completed` — 29.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**693,110,151 tokens** over 413 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 925,211 | 3,300,011 | 14,086,999 | 27,016,300 | 693,110,151 |
| messages per session | 100 | 219 | 350 | 496 | 42,160 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 128 | 35.6% |
| `atomaton` | 114 | 31.7% |
| `engineer` | 111 | 30.8% |
| `architect` | 5 | 1.4% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,530 | 271 | 152 | 3.2% |
| `read` | 4,147 | 35 | 1 | 0.8% |
| `grep` | 2,430 | 19 | 1 | 0.8% |
| `edit` | 1,667 | 33 | 0 | 2% |
| `fetch` | 429 | 35 | 0 | 8.2% |
| `get_issue_comments` | 368 | 1 | 0 | 0.3% |
| `get_check_runs` | 329 | 7 | 0 | 2.1% |
| `get_pr` | 317 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 275 | 1 | 0 | 0.4% |
| `commit_and_push` | 273 | 24 | 0 | 8.8% |
| `get_issue` | 261 | 0 | 0 | 0% |
| `list` | 261 | 1 | 0 | 0.4% |
| `write` | 240 | 12 | 0 | 5% |
| `load_skill` | 220 | 0 | 0 | 0% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `create_pr` | 172 | 9 | 0 | 5.2% |
| `get_pr_diff` | 170 | 1 | 0 | 0.6% |
| `glob` | 149 | 0 | 0 | 0% |
| `get_pr_reviews` | 137 | 0 | 0 | 0% |
| `merge_pr` | 127 | 1 | 0 | 0.8% |
| `request_close_issue` | 123 | 5 | 0 | 4.1% |
| `update_pr` | 89 | 5 | 0 | 5.6% |
| `search_code` | 81 | 0 | 0 | 0% |
| `list_pr_review_comments` | 79 | 0 | 0 | 0% |
| `create_sub_issue` | 66 | 6 | 0 | 9.1% |
| `search_issues` | 40 | 0 | 0 | 0% |
| `list_prs` | 38 | 0 | 0 | 0% |
| `launch_sub_agent` | 35 | 0 | 0 | 0% |
| `merge_base_into_branch` | 35 | 2 | 0 | 5.7% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `publish_draft` | 19 | 0 | 0 | 0% |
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
| `other` | 6,133 | 71.9% |
| `edit` | 1,007 | 11.8% |
| `search` | 810 | 9.5% |
| `open` | 389 | 4.6% |
| `verify` | 191 | 2.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 192 | 87.3% |
| `web-search` | 16 | 7.3% |
| `invariant-shape` | 4 | 1.8% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `reference-repos` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

360 sessions.

**Ran to an end without a report:** 105 of 356 sessions whose last run the core recorded as `completed` — 29.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**693,110,151 tokens** over 413 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 925,211 | 3,300,011 | 14,086,999 | 27,016,300 | 693,110,151 |
| messages per session | 100 | 219 | 350 | 496 | 42,160 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 128 | 35.6% |
| `atomaton` | 114 | 31.7% |
| `engineer` | 111 | 30.8% |
| `architect` | 5 | 1.4% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,530 | 271 | 152 | 3.2% |
| `read` | 4,147 | 35 | 1 | 0.8% |
| `grep` | 2,430 | 19 | 1 | 0.8% |
| `edit` | 1,667 | 33 | 0 | 2% |
| `fetch` | 429 | 35 | 0 | 8.2% |
| `get_issue_comments` | 368 | 1 | 0 | 0.3% |
| `get_check_runs` | 329 | 7 | 0 | 2.1% |
| `get_pr` | 317 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 275 | 1 | 0 | 0.4% |
| `commit_and_push` | 273 | 24 | 0 | 8.8% |
| `get_issue` | 261 | 0 | 0 | 0% |
| `list` | 261 | 1 | 0 | 0.4% |
| `write` | 240 | 12 | 0 | 5% |
| `load_skill` | 220 | 0 | 0 | 0% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `create_pr` | 172 | 9 | 0 | 5.2% |
| `get_pr_diff` | 170 | 1 | 0 | 0.6% |
| `glob` | 149 | 0 | 0 | 0% |
| `get_pr_reviews` | 137 | 0 | 0 | 0% |
| `merge_pr` | 127 | 1 | 0 | 0.8% |
| `request_close_issue` | 123 | 5 | 0 | 4.1% |
| `update_pr` | 89 | 5 | 0 | 5.6% |
| `search_code` | 81 | 0 | 0 | 0% |
| `list_pr_review_comments` | 79 | 0 | 0 | 0% |
| `create_sub_issue` | 66 | 6 | 0 | 9.1% |
| `search_issues` | 40 | 0 | 0 | 0% |
| `list_prs` | 38 | 0 | 0 | 0% |
| `launch_sub_agent` | 35 | 0 | 0 | 0% |
| `merge_base_into_branch` | 35 | 2 | 0 | 5.7% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `publish_draft` | 19 | 0 | 0 | 0% |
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
| `other` | 6,133 | 71.9% |
| `edit` | 1,007 | 11.8% |
| `search` | 810 | 9.5% |
| `open` | 389 | 4.6% |
| `verify` | 191 | 2.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 192 | 87.3% |
| `web-search` | 16 | 7.3% |
| `invariant-shape` | 4 | 1.8% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `reference-repos` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

377 sessions.

**Ran to an end without a report:** 105 of 356 sessions whose last run the core recorded as `completed` — 29.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 17 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**693,110,151 tokens** over 413 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 925,211 | 3,300,011 | 14,086,999 | 27,016,300 | 693,110,151 |
| messages per session | 95 | 218 | 350 | 496 | 42,269 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 129 | 34.2% |
| `engineer` | 124 | 32.9% |
| `atomaton` | 114 | 30.2% |
| `architect` | 5 | 1.3% |
| `designer` | 3 | 0.8% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,530 | 271 | 152 | 3.2% |
| `read` | 4,147 | 35 | 1 | 0.8% |
| `grep` | 2,430 | 19 | 1 | 0.8% |
| `edit` | 1,667 | 33 | 0 | 2% |
| `fetch` | 429 | 35 | 0 | 8.2% |
| `get_issue_comments` | 368 | 1 | 0 | 0.3% |
| `get_check_runs` | 329 | 7 | 0 | 2.1% |
| `get_pr` | 317 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 275 | 1 | 0 | 0.4% |
| `commit_and_push` | 273 | 24 | 0 | 8.8% |
| `get_issue` | 261 | 0 | 0 | 0% |
| `list` | 261 | 1 | 0 | 0.4% |
| `write` | 240 | 12 | 0 | 5% |
| `load_skill` | 220 | 0 | 0 | 0% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `create_pr` | 172 | 9 | 0 | 5.2% |
| `get_pr_diff` | 170 | 1 | 0 | 0.6% |
| `glob` | 149 | 0 | 0 | 0% |
| `get_pr_reviews` | 137 | 0 | 0 | 0% |
| `merge_pr` | 127 | 1 | 0 | 0.8% |
| `request_close_issue` | 123 | 5 | 0 | 4.1% |
| `update_pr` | 89 | 5 | 0 | 5.6% |
| `search_code` | 81 | 0 | 0 | 0% |
| `list_pr_review_comments` | 79 | 0 | 0 | 0% |
| `create_sub_issue` | 66 | 6 | 0 | 9.1% |
| `search_issues` | 40 | 0 | 0 | 0% |
| `list_prs` | 38 | 0 | 0 | 0% |
| `launch_sub_agent` | 35 | 0 | 0 | 0% |
| `merge_base_into_branch` | 35 | 2 | 0 | 5.7% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `publish_draft` | 19 | 0 | 0 | 0% |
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
| `other` | 6,133 | 71.9% |
| `edit` | 1,007 | 11.8% |
| `search` | 810 | 9.5% |
| `open` | 389 | 4.6% |
| `verify` | 191 | 2.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 192 | 87.3% |
| `web-search` | 16 | 7.3% |
| `invariant-shape` | 4 | 1.8% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `reference-repos` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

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

# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-17.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 720 | 1.9% | 77 | 6,191 | 8 | 9.4 |
| Last 30 days | 1,022 | 1.9% | 96 | 6,191 | 10 | 9.2 |
| Last year | 1,022 | 1.9% | 96 | 6,191 | 10 | 9.2 |
| All time | 1,022 | 1.9% | 96 | 6,191 | 10 | 9.2 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,003 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

273 sessions.

**Ran to an end without a report:** 72 of 267 sessions whose last run the core recorded as `completed` — 27%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**501,082,650 tokens** over 325 runs that reported them, **99.2% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 713,434 | 3,216,304 | 15,220,824 | 27,016,300 | 501,082,650 |
| messages per session | 92 | 220 | 442 | 1,458 | 31,403 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 97 | 35.5% |
| `reviewer` | 92 | 33.7% |
| `atomaton` | 73 | 26.7% |
| `architect` | 7 | 2.6% |
| `designer` | 4 | 1.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,867 | 206 | 112 | 3% |
| `read` | 2,636 | 26 | 0 | 1% |
| `grep` | 1,417 | 6 | 0 | 0.4% |
| `edit` | 1,212 | 25 | 0 | 2.1% |
| `fetch` | 343 | 26 | 0 | 7.6% |
| `get_issue_comments` | 278 | 1 | 1 | 0.4% |
| `get_check_runs` | 237 | 4 | 0 | 1.7% |
| `check_merge_readiness` | 217 | 1 | 0 | 0.5% |
| `commit_and_push` | 217 | 20 | 0 | 9.2% |
| `get_pr` | 205 | 0 | 0 | 0% |
| `get_issue` | 203 | 0 | 0 | 0% |
| `write` | 152 | 4 | 0 | 2.6% |
| `load_skill` | 144 | 0 | 0 | 0% |
| `create_pr` | 143 | 12 | 0 | 8.4% |
| `get_branch` | 132 | 1 | 0 | 0.8% |
| `get_pr_diff` | 115 | 0 | 0 | 0% |
| `merge_pr` | 109 | 0 | 0 | 0% |
| `request_close_issue` | 95 | 5 | 0 | 5.3% |
| `list` | 92 | 0 | 0 | 0% |
| `get_pr_reviews` | 88 | 0 | 0 | 0% |
| `glob` | 81 | 0 | 0 | 0% |
| `create_sub_issue` | 63 | 6 | 1 | 9.5% |
| `list_pr_review_comments` | 61 | 0 | 0 | 0% |
| `update_pr` | 60 | 1 | 0 | 1.7% |
| `search_issues` | 41 | 0 | 0 | 0% |
| `launch_sub_agent` | 34 | 1 | 0 | 2.9% |
| `merge_base_into_branch` | 33 | 5 | 0 | 15.2% |
| `search_code` | 29 | 0 | 0 | 0% |
| `list_prs` | 28 | 0 | 0 | 0% |
| `publish_draft` | 24 | 0 | 0 | 0% |
| `sync_branch` | 13 | 5 | 0 | 38.5% |
| `delegate` | 12 | 1 | 0 | 8.3% |
| `create_root_issue` | 9 | 0 | 0 | 0% |
| `search_remote_code` | 6 | 1 | 0 | 16.7% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,335 | 63.1% |
| `verify` | 909 | 13.2% |
| `edit` | 652 | 9.5% |
| `search` | 643 | 9.4% |
| `open` | 328 | 4.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 117 | 81.3% |
| `web-search` | 15 | 10.4% |
| `invariant-shape` | 3 | 2.1% |
| `visual-design` | 3 | 2.1% |
| `vector-design` | 2 | 1.4% |
| `agent-prompt-surface` | 1 | 0.7% |
| `environment` | 1 | 0.7% |
| `reference-repos` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## Last 30 days

425 sessions.

**Ran to an end without a report:** 116 of 419 sessions whose last run the core recorded as `completed` — 27.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**755,570,906 tokens** over 474 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 857,301 | 3,260,695 | 14,086,999 | 27,016,300 | 755,570,906 |
| messages per session | 93 | 218 | 350 | 1,458 | 48,428 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 150 | 35.3% |
| `engineer` | 137 | 32.2% |
| `atomaton` | 127 | 29.9% |
| `architect` | 7 | 1.6% |
| `designer` | 4 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,324 | 315 | 177 | 3.1% |
| `read` | 4,502 | 43 | 1 | 1% |
| `grep` | 2,597 | 20 | 1 | 0.8% |
| `edit` | 1,784 | 35 | 0 | 2% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 385 | 1 | 1 | 0.3% |
| `get_check_runs` | 348 | 7 | 0 | 2% |
| `get_pr` | 340 | 2 | 0 | 0.6% |
| `commit_and_push` | 315 | 27 | 0 | 8.6% |
| `check_merge_readiness` | 309 | 1 | 0 | 0.3% |
| `get_issue` | 290 | 0 | 0 | 0% |
| `list` | 271 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `load_skill` | 242 | 0 | 0 | 0% |
| `create_pr` | 211 | 16 | 0 | 7.6% |
| `get_branch` | 188 | 1 | 0 | 0.5% |
| `get_pr_diff` | 179 | 1 | 0 | 0.6% |
| `glob` | 162 | 0 | 0 | 0% |
| `merge_pr` | 154 | 1 | 0 | 0.6% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `request_close_issue` | 147 | 6 | 0 | 4.1% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_code` | 86 | 0 | 0 | 0% |
| `create_sub_issue` | 79 | 8 | 1 | 10.1% |
| `search_issues` | 51 | 0 | 0 | 0% |
| `launch_sub_agent` | 45 | 1 | 0 | 2.2% |
| `merge_base_into_branch` | 43 | 6 | 0 | 14% |
| `list_prs` | 42 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
| `sync_branch` | 19 | 7 | 0 | 36.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `list_issues` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 6,886 | 66.7% |
| `edit` | 1,191 | 11.5% |
| `verify` | 962 | 9.3% |
| `search` | 860 | 8.3% |
| `open` | 425 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 207 | 85.5% |
| `web-search` | 18 | 7.4% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |

## Last year

425 sessions.

**Ran to an end without a report:** 116 of 419 sessions whose last run the core recorded as `completed` — 27.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**755,570,906 tokens** over 474 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 857,301 | 3,260,695 | 14,086,999 | 27,016,300 | 755,570,906 |
| messages per session | 93 | 218 | 350 | 1,458 | 48,428 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 150 | 35.3% |
| `engineer` | 137 | 32.2% |
| `atomaton` | 127 | 29.9% |
| `architect` | 7 | 1.6% |
| `designer` | 4 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,324 | 315 | 177 | 3.1% |
| `read` | 4,502 | 43 | 1 | 1% |
| `grep` | 2,597 | 20 | 1 | 0.8% |
| `edit` | 1,784 | 35 | 0 | 2% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 385 | 1 | 1 | 0.3% |
| `get_check_runs` | 348 | 7 | 0 | 2% |
| `get_pr` | 340 | 2 | 0 | 0.6% |
| `commit_and_push` | 315 | 27 | 0 | 8.6% |
| `check_merge_readiness` | 309 | 1 | 0 | 0.3% |
| `get_issue` | 290 | 0 | 0 | 0% |
| `list` | 271 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `load_skill` | 242 | 0 | 0 | 0% |
| `create_pr` | 211 | 16 | 0 | 7.6% |
| `get_branch` | 188 | 1 | 0 | 0.5% |
| `get_pr_diff` | 179 | 1 | 0 | 0.6% |
| `glob` | 162 | 0 | 0 | 0% |
| `merge_pr` | 154 | 1 | 0 | 0.6% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `request_close_issue` | 147 | 6 | 0 | 4.1% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_code` | 86 | 0 | 0 | 0% |
| `create_sub_issue` | 79 | 8 | 1 | 10.1% |
| `search_issues` | 51 | 0 | 0 | 0% |
| `launch_sub_agent` | 45 | 1 | 0 | 2.2% |
| `merge_base_into_branch` | 43 | 6 | 0 | 14% |
| `list_prs` | 42 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
| `sync_branch` | 19 | 7 | 0 | 36.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `list_issues` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 6,886 | 66.7% |
| `edit` | 1,191 | 11.5% |
| `verify` | 962 | 9.3% |
| `search` | 860 | 8.3% |
| `open` | 425 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 207 | 85.5% |
| `web-search` | 18 | 7.4% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |

## All time

446 sessions.

**Ran to an end without a report:** 116 of 419 sessions whose last run the core recorded as `completed` — 27.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**755,570,906 tokens** over 474 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 857,301 | 3,260,695 | 14,086,999 | 27,016,300 | 755,570,906 |
| messages per session | 87 | 216 | 350 | 1,458 | 48,549 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 153 | 34.3% |
| `reviewer` | 151 | 33.9% |
| `atomaton` | 128 | 28.7% |
| `architect` | 7 | 1.6% |
| `designer` | 5 | 1.1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,324 | 315 | 177 | 3.1% |
| `read` | 4,502 | 43 | 1 | 1% |
| `grep` | 2,597 | 20 | 1 | 0.8% |
| `edit` | 1,784 | 35 | 0 | 2% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 385 | 1 | 1 | 0.3% |
| `get_check_runs` | 348 | 7 | 0 | 2% |
| `get_pr` | 340 | 2 | 0 | 0.6% |
| `commit_and_push` | 315 | 27 | 0 | 8.6% |
| `check_merge_readiness` | 309 | 1 | 0 | 0.3% |
| `get_issue` | 290 | 0 | 0 | 0% |
| `list` | 271 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `load_skill` | 242 | 0 | 0 | 0% |
| `create_pr` | 211 | 16 | 0 | 7.6% |
| `get_branch` | 188 | 1 | 0 | 0.5% |
| `get_pr_diff` | 179 | 1 | 0 | 0.6% |
| `glob` | 162 | 0 | 0 | 0% |
| `merge_pr` | 154 | 1 | 0 | 0.6% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `request_close_issue` | 147 | 6 | 0 | 4.1% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_code` | 86 | 0 | 0 | 0% |
| `create_sub_issue` | 79 | 8 | 1 | 10.1% |
| `search_issues` | 51 | 0 | 0 | 0% |
| `launch_sub_agent` | 45 | 1 | 0 | 2.2% |
| `merge_base_into_branch` | 43 | 6 | 0 | 14% |
| `list_prs` | 42 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
| `sync_branch` | 19 | 7 | 0 | 36.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `list_issues` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 6,886 | 66.7% |
| `edit` | 1,191 | 11.5% |
| `verify` | 962 | 9.3% |
| `search` | 860 | 8.3% |
| `open` | 425 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 207 | 85.5% |
| `web-search` | 18 | 7.4% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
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
- `screenshot`

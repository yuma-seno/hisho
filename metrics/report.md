# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-14.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 729 | 1.5% | 96 | 2,481 | 11 | 9.0 |
| Last 30 days | 846 | 1.7% | 103 | 4,313 | 11 | 9.2 |
| Last year | 846 | 1.7% | 103 | 4,313 | 11 | 9.2 |
| All time | 846 | 1.7% | 103 | 4,313 | 11 | 9.2 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 832 |
| `failed` | 12 |
| `context_limit` | 1 |
| `stopped` | 1 |

## Last 7 days

293 sessions.

**Ran to an end without a report:** 93 of 289 sessions whose last run the core recorded as `completed` — 32.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**581,303,162 tokens** over 332 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 948,053 | 3,316,329 | 15,220,824 | 27,016,300 | 581,303,162 |
| messages per session | 101 | 220 | 355 | 496 | 34,796 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 100 | 34.1% |
| `engineer` | 97 | 33.1% |
| `atomaton` | 89 | 30.4% |
| `architect` | 5 | 1.7% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,072 | 213 | 114 | 3% |
| `read` | 3,411 | 25 | 0 | 0.7% |
| `grep` | 1,957 | 14 | 0 | 0.7% |
| `edit` | 1,436 | 27 | 0 | 1.9% |
| `fetch` | 338 | 27 | 0 | 8% |
| `get_issue_comments` | 312 | 1 | 0 | 0.3% |
| `get_check_runs` | 274 | 4 | 0 | 1.5% |
| `get_pr` | 240 | 0 | 0 | 0% |
| `check_merge_readiness` | 230 | 0 | 0 | 0% |
| `get_issue` | 219 | 0 | 0 | 0% |
| `commit_and_push` | 218 | 18 | 0 | 8.3% |
| `write` | 188 | 7 | 0 | 3.7% |
| `load_skill` | 168 | 0 | 0 | 0% |
| `create_pr` | 142 | 7 | 0 | 4.9% |
| `get_pr_diff` | 142 | 0 | 0 | 0% |
| `list` | 141 | 0 | 0 | 0% |
| `get_branch` | 140 | 0 | 0 | 0% |
| `merge_pr` | 112 | 0 | 0 | 0% |
| `get_pr_reviews` | 106 | 0 | 0 | 0% |
| `request_close_issue` | 102 | 3 | 0 | 2.9% |
| `glob` | 96 | 0 | 0 | 0% |
| `search_code` | 73 | 0 | 0 | 0% |
| `list_pr_review_comments` | 63 | 0 | 0 | 0% |
| `update_pr` | 63 | 1 | 0 | 1.6% |
| `create_sub_issue` | 59 | 4 | 0 | 6.8% |
| `search_issues` | 35 | 0 | 0 | 0% |
| `launch_sub_agent` | 31 | 0 | 0 | 0% |
| `list_prs` | 27 | 0 | 0 | 0% |
| `merge_base_into_branch` | 27 | 2 | 0 | 7.4% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 11 | 4 | 0 | 36.4% |
| `search_remote_code` | 9 | 4 | 0 | 44.4% |
| `create_root_issue` | 8 | 0 | 0 | 0% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,101 | 72.1% |
| `edit` | 837 | 11.8% |
| `search` | 644 | 9.1% |
| `open` | 329 | 4.7% |
| `verify` | 161 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 147 | 87.5% |
| `web-search` | 14 | 8.3% |
| `invariant-shape` | 4 | 2.4% |
| `agent-prompt-surface` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last 30 days

351 sessions.

**Ran to an end without a report:** 103 of 347 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**672,926,979 tokens** over 398 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 945,700 | 3,316,329 | 15,220,824 | 27,016,300 | 672,926,979 |
| messages per session | 99 | 218 | 350 | 496 | 41,006 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 125 | 35.6% |
| `atomaton` | 111 | 31.6% |
| `engineer` | 108 | 30.8% |
| `architect` | 5 | 1.4% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,241 | 260 | 147 | 3.2% |
| `read` | 4,087 | 34 | 1 | 0.8% |
| `grep` | 2,394 | 19 | 1 | 0.8% |
| `edit` | 1,636 | 31 | 0 | 1.9% |
| `fetch` | 414 | 35 | 0 | 8.5% |
| `get_issue_comments` | 359 | 1 | 0 | 0.3% |
| `get_check_runs` | 320 | 7 | 0 | 2.2% |
| `get_pr` | 302 | 2 | 0 | 0.7% |
| `check_merge_readiness` | 267 | 0 | 0 | 0% |
| `commit_and_push` | 262 | 23 | 0 | 8.8% |
| `list` | 261 | 1 | 0 | 0.4% |
| `get_issue` | 247 | 0 | 0 | 0% |
| `write` | 239 | 12 | 0 | 5% |
| `load_skill` | 215 | 0 | 0 | 0% |
| `create_pr` | 166 | 8 | 0 | 4.8% |
| `get_pr_diff` | 164 | 1 | 0 | 0.6% |
| `get_branch` | 163 | 0 | 0 | 0% |
| `glob` | 147 | 0 | 0 | 0% |
| `get_pr_reviews` | 134 | 0 | 0 | 0% |
| `merge_pr` | 125 | 1 | 0 | 0.8% |
| `request_close_issue` | 120 | 4 | 0 | 3.3% |
| `update_pr` | 83 | 5 | 0 | 6% |
| `search_code` | 81 | 0 | 0 | 0% |
| `list_pr_review_comments` | 77 | 0 | 0 | 0% |
| `create_sub_issue` | 63 | 5 | 0 | 7.9% |
| `search_issues` | 40 | 0 | 0 | 0% |
| `list_prs` | 35 | 0 | 0 | 0% |
| `launch_sub_agent` | 34 | 0 | 0 | 0% |
| `merge_base_into_branch` | 29 | 2 | 0 | 6.9% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 14 | 4 | 0 | 28.6% |
| `list_issues` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,988 | 72.7% |
| `edit` | 991 | 12% |
| `search` | 711 | 8.6% |
| `open` | 363 | 4.4% |
| `verify` | 188 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 188 | 87.4% |
| `web-search` | 16 | 7.4% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

351 sessions.

**Ran to an end without a report:** 103 of 347 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**672,926,979 tokens** over 398 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 945,700 | 3,316,329 | 15,220,824 | 27,016,300 | 672,926,979 |
| messages per session | 99 | 218 | 350 | 496 | 41,006 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 125 | 35.6% |
| `atomaton` | 111 | 31.6% |
| `engineer` | 108 | 30.8% |
| `architect` | 5 | 1.4% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,241 | 260 | 147 | 3.2% |
| `read` | 4,087 | 34 | 1 | 0.8% |
| `grep` | 2,394 | 19 | 1 | 0.8% |
| `edit` | 1,636 | 31 | 0 | 1.9% |
| `fetch` | 414 | 35 | 0 | 8.5% |
| `get_issue_comments` | 359 | 1 | 0 | 0.3% |
| `get_check_runs` | 320 | 7 | 0 | 2.2% |
| `get_pr` | 302 | 2 | 0 | 0.7% |
| `check_merge_readiness` | 267 | 0 | 0 | 0% |
| `commit_and_push` | 262 | 23 | 0 | 8.8% |
| `list` | 261 | 1 | 0 | 0.4% |
| `get_issue` | 247 | 0 | 0 | 0% |
| `write` | 239 | 12 | 0 | 5% |
| `load_skill` | 215 | 0 | 0 | 0% |
| `create_pr` | 166 | 8 | 0 | 4.8% |
| `get_pr_diff` | 164 | 1 | 0 | 0.6% |
| `get_branch` | 163 | 0 | 0 | 0% |
| `glob` | 147 | 0 | 0 | 0% |
| `get_pr_reviews` | 134 | 0 | 0 | 0% |
| `merge_pr` | 125 | 1 | 0 | 0.8% |
| `request_close_issue` | 120 | 4 | 0 | 3.3% |
| `update_pr` | 83 | 5 | 0 | 6% |
| `search_code` | 81 | 0 | 0 | 0% |
| `list_pr_review_comments` | 77 | 0 | 0 | 0% |
| `create_sub_issue` | 63 | 5 | 0 | 7.9% |
| `search_issues` | 40 | 0 | 0 | 0% |
| `list_prs` | 35 | 0 | 0 | 0% |
| `launch_sub_agent` | 34 | 0 | 0 | 0% |
| `merge_base_into_branch` | 29 | 2 | 0 | 6.9% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 14 | 4 | 0 | 28.6% |
| `list_issues` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,988 | 72.7% |
| `edit` | 991 | 12% |
| `search` | 711 | 8.6% |
| `open` | 363 | 4.4% |
| `verify` | 188 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 188 | 87.4% |
| `web-search` | 16 | 7.4% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

368 sessions.

**Ran to an end without a report:** 103 of 347 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 17 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**672,926,979 tokens** over 398 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 945,700 | 3,316,329 | 15,220,824 | 27,016,300 | 672,926,979 |
| messages per session | 94 | 218 | 350 | 496 | 41,115 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 126 | 34.2% |
| `engineer` | 121 | 32.9% |
| `atomaton` | 111 | 30.2% |
| `architect` | 5 | 1.4% |
| `designer` | 3 | 0.8% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,241 | 260 | 147 | 3.2% |
| `read` | 4,087 | 34 | 1 | 0.8% |
| `grep` | 2,394 | 19 | 1 | 0.8% |
| `edit` | 1,636 | 31 | 0 | 1.9% |
| `fetch` | 414 | 35 | 0 | 8.5% |
| `get_issue_comments` | 359 | 1 | 0 | 0.3% |
| `get_check_runs` | 320 | 7 | 0 | 2.2% |
| `get_pr` | 302 | 2 | 0 | 0.7% |
| `check_merge_readiness` | 267 | 0 | 0 | 0% |
| `commit_and_push` | 262 | 23 | 0 | 8.8% |
| `list` | 261 | 1 | 0 | 0.4% |
| `get_issue` | 247 | 0 | 0 | 0% |
| `write` | 239 | 12 | 0 | 5% |
| `load_skill` | 215 | 0 | 0 | 0% |
| `create_pr` | 166 | 8 | 0 | 4.8% |
| `get_pr_diff` | 164 | 1 | 0 | 0.6% |
| `get_branch` | 163 | 0 | 0 | 0% |
| `glob` | 147 | 0 | 0 | 0% |
| `get_pr_reviews` | 134 | 0 | 0 | 0% |
| `merge_pr` | 125 | 1 | 0 | 0.8% |
| `request_close_issue` | 120 | 4 | 0 | 3.3% |
| `update_pr` | 83 | 5 | 0 | 6% |
| `search_code` | 81 | 0 | 0 | 0% |
| `list_pr_review_comments` | 77 | 0 | 0 | 0% |
| `create_sub_issue` | 63 | 5 | 0 | 7.9% |
| `search_issues` | 40 | 0 | 0 | 0% |
| `list_prs` | 35 | 0 | 0 | 0% |
| `launch_sub_agent` | 34 | 0 | 0 | 0% |
| `merge_base_into_branch` | 29 | 2 | 0 | 6.9% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 14 | 4 | 0 | 28.6% |
| `list_issues` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,988 | 72.7% |
| `edit` | 991 | 12% |
| `search` | 711 | 8.6% |
| `open` | 363 | 4.4% |
| `verify` | 188 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 188 | 87.4% |
| `web-search` | 16 | 7.4% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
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
- `reference-repos`
- `vector-design`

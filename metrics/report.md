# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-13.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 629 | 1% | 97 | 2,349 | 11 | 9.0 |
| Last 30 days | 746 | 1.2% | 103 | 4,313 | 12 | 9.3 |
| Last year | 746 | 1.2% | 103 | 4,313 | 12 | 9.3 |
| All time | 746 | 1.2% | 103 | 4,313 | 12 | 9.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 737 |
| `failed` | 8 |
| `stopped` | 1 |

## Last 7 days

245 sessions.

**Ran to an end without a report:** 80 of 243 sessions whose last run the core recorded as `completed` — 32.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**493,818,814 tokens** over 282 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,008,374 | 3,345,562 | 15,220,824 | 27,016,300 | 493,818,814 |
| messages per session | 105 | 222 | 350 | 496 | 29,414 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 85 | 34.7% |
| `engineer` | 80 | 32.7% |
| `atomaton` | 75 | 30.6% |
| `architect` | 3 | 1.2% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,951 | 179 | 88 | 3% |
| `read` | 2,907 | 19 | 0 | 0.7% |
| `grep` | 1,629 | 12 | 0 | 0.7% |
| `edit` | 1,189 | 24 | 0 | 2% |
| `get_issue_comments` | 260 | 1 | 0 | 0.4% |
| `fetch` | 227 | 21 | 0 | 9.3% |
| `get_check_runs` | 227 | 3 | 0 | 1.3% |
| `get_pr` | 200 | 0 | 0 | 0% |
| `check_merge_readiness` | 188 | 0 | 0 | 0% |
| `commit_and_push` | 183 | 13 | 0 | 7.1% |
| `get_issue` | 180 | 0 | 0 | 0% |
| `write` | 169 | 7 | 0 | 4.1% |
| `load_skill` | 142 | 0 | 0 | 0% |
| `list` | 126 | 0 | 0 | 0% |
| `get_pr_diff` | 123 | 0 | 0 | 0% |
| `create_pr` | 120 | 6 | 0 | 5% |
| `get_branch` | 116 | 0 | 0 | 0% |
| `merge_pr` | 93 | 0 | 0 | 0% |
| `get_pr_reviews` | 89 | 0 | 0 | 0% |
| `request_close_issue` | 87 | 3 | 0 | 3.4% |
| `glob` | 83 | 0 | 0 | 0% |
| `search_code` | 70 | 0 | 0 | 0% |
| `update_pr` | 53 | 1 | 0 | 1.9% |
| `list_pr_review_comments` | 48 | 0 | 0 | 0% |
| `create_sub_issue` | 42 | 3 | 0 | 7.1% |
| `launch_sub_agent` | 24 | 0 | 0 | 0% |
| `search_issues` | 24 | 0 | 0 | 0% |
| `merge_base_into_branch` | 23 | 2 | 0 | 8.7% |
| `list_prs` | 20 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `sync_branch` | 9 | 3 | 0 | 33.3% |
| `search_remote_code` | 8 | 4 | 0 | 50% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,249 | 71.4% |
| `edit` | 751 | 12.6% |
| `search` | 544 | 9.1% |
| `open` | 288 | 4.8% |
| `verify` | 119 | 2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 127 | 89.4% |
| `web-search` | 8 | 5.6% |
| `invariant-shape` | 4 | 2.8% |
| `agent-prompt-surface` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

## Last 30 days

303 sessions.

**Ran to an end without a report:** 90 of 301 sessions whose last run the core recorded as `completed` — 29.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**585,442,631 tokens** over 348 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,326,074 | 14,086,999 | 27,016,300 | 585,442,631 |
| messages per session | 100 | 218 | 326 | 496 | 35,624 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 110 | 36.3% |
| `atomaton` | 97 | 32% |
| `engineer` | 91 | 30% |
| `architect` | 3 | 1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,120 | 226 | 121 | 3.2% |
| `read` | 3,583 | 28 | 1 | 0.8% |
| `grep` | 2,066 | 17 | 1 | 0.8% |
| `edit` | 1,389 | 28 | 0 | 2% |
| `get_issue_comments` | 307 | 1 | 0 | 0.3% |
| `fetch` | 303 | 29 | 0 | 9.6% |
| `get_check_runs` | 273 | 6 | 0 | 2.2% |
| `get_pr` | 262 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `commit_and_push` | 227 | 18 | 0 | 7.9% |
| `check_merge_readiness` | 225 | 0 | 0 | 0% |
| `write` | 220 | 12 | 0 | 5.5% |
| `get_issue` | 208 | 0 | 0 | 0% |
| `load_skill` | 189 | 0 | 0 | 0% |
| `get_pr_diff` | 145 | 1 | 0 | 0.7% |
| `create_pr` | 144 | 7 | 0 | 4.9% |
| `get_branch` | 139 | 0 | 0 | 0% |
| `glob` | 134 | 0 | 0 | 0% |
| `get_pr_reviews` | 117 | 0 | 0 | 0% |
| `merge_pr` | 106 | 1 | 0 | 0.9% |
| `request_close_issue` | 105 | 4 | 0 | 3.8% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 73 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 62 | 0 | 0 | 0% |
| `create_sub_issue` | 46 | 4 | 0 | 8.7% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `list_prs` | 28 | 0 | 0 | 0% |
| `launch_sub_agent` | 27 | 0 | 0 | 0% |
| `merge_base_into_branch` | 25 | 2 | 0 | 8% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `search_remote_code` | 13 | 6 | 0 | 46.2% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,136 | 72.1% |
| `edit` | 905 | 12.7% |
| `search` | 611 | 8.6% |
| `open` | 322 | 4.5% |
| `verify` | 146 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 168 | 88.9% |
| `web-search` | 10 | 5.3% |
| `invariant-shape` | 4 | 2.1% |
| `environment` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

303 sessions.

**Ran to an end without a report:** 90 of 301 sessions whose last run the core recorded as `completed` — 29.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**585,442,631 tokens** over 348 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,326,074 | 14,086,999 | 27,016,300 | 585,442,631 |
| messages per session | 100 | 218 | 326 | 496 | 35,624 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 110 | 36.3% |
| `atomaton` | 97 | 32% |
| `engineer` | 91 | 30% |
| `architect` | 3 | 1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,120 | 226 | 121 | 3.2% |
| `read` | 3,583 | 28 | 1 | 0.8% |
| `grep` | 2,066 | 17 | 1 | 0.8% |
| `edit` | 1,389 | 28 | 0 | 2% |
| `get_issue_comments` | 307 | 1 | 0 | 0.3% |
| `fetch` | 303 | 29 | 0 | 9.6% |
| `get_check_runs` | 273 | 6 | 0 | 2.2% |
| `get_pr` | 262 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `commit_and_push` | 227 | 18 | 0 | 7.9% |
| `check_merge_readiness` | 225 | 0 | 0 | 0% |
| `write` | 220 | 12 | 0 | 5.5% |
| `get_issue` | 208 | 0 | 0 | 0% |
| `load_skill` | 189 | 0 | 0 | 0% |
| `get_pr_diff` | 145 | 1 | 0 | 0.7% |
| `create_pr` | 144 | 7 | 0 | 4.9% |
| `get_branch` | 139 | 0 | 0 | 0% |
| `glob` | 134 | 0 | 0 | 0% |
| `get_pr_reviews` | 117 | 0 | 0 | 0% |
| `merge_pr` | 106 | 1 | 0 | 0.9% |
| `request_close_issue` | 105 | 4 | 0 | 3.8% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 73 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 62 | 0 | 0 | 0% |
| `create_sub_issue` | 46 | 4 | 0 | 8.7% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `list_prs` | 28 | 0 | 0 | 0% |
| `launch_sub_agent` | 27 | 0 | 0 | 0% |
| `merge_base_into_branch` | 25 | 2 | 0 | 8% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `search_remote_code` | 13 | 6 | 0 | 46.2% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,136 | 72.1% |
| `edit` | 905 | 12.7% |
| `search` | 611 | 8.6% |
| `open` | 322 | 4.5% |
| `verify` | 146 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 168 | 88.9% |
| `web-search` | 10 | 5.3% |
| `invariant-shape` | 4 | 2.1% |
| `environment` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

319 sessions.

**Ran to an end without a report:** 90 of 301 sessions whose last run the core recorded as `completed` — 29.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 16 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**585,442,631 tokens** over 348 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,326,074 | 14,086,999 | 27,016,300 | 585,442,631 |
| messages per session | 94 | 218 | 326 | 496 | 35,730 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 111 | 34.8% |
| `engineer` | 103 | 32.3% |
| `atomaton` | 97 | 30.4% |
| `architect` | 3 | 0.9% |
| `designer` | 3 | 0.9% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,120 | 226 | 121 | 3.2% |
| `read` | 3,583 | 28 | 1 | 0.8% |
| `grep` | 2,066 | 17 | 1 | 0.8% |
| `edit` | 1,389 | 28 | 0 | 2% |
| `get_issue_comments` | 307 | 1 | 0 | 0.3% |
| `fetch` | 303 | 29 | 0 | 9.6% |
| `get_check_runs` | 273 | 6 | 0 | 2.2% |
| `get_pr` | 262 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `commit_and_push` | 227 | 18 | 0 | 7.9% |
| `check_merge_readiness` | 225 | 0 | 0 | 0% |
| `write` | 220 | 12 | 0 | 5.5% |
| `get_issue` | 208 | 0 | 0 | 0% |
| `load_skill` | 189 | 0 | 0 | 0% |
| `get_pr_diff` | 145 | 1 | 0 | 0.7% |
| `create_pr` | 144 | 7 | 0 | 4.9% |
| `get_branch` | 139 | 0 | 0 | 0% |
| `glob` | 134 | 0 | 0 | 0% |
| `get_pr_reviews` | 117 | 0 | 0 | 0% |
| `merge_pr` | 106 | 1 | 0 | 0.9% |
| `request_close_issue` | 105 | 4 | 0 | 3.8% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 73 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 62 | 0 | 0 | 0% |
| `create_sub_issue` | 46 | 4 | 0 | 8.7% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `list_prs` | 28 | 0 | 0 | 0% |
| `launch_sub_agent` | 27 | 0 | 0 | 0% |
| `merge_base_into_branch` | 25 | 2 | 0 | 8% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `search_remote_code` | 13 | 6 | 0 | 46.2% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,136 | 72.1% |
| `edit` | 905 | 12.7% |
| `search` | 611 | 8.6% |
| `open` | 322 | 4.5% |
| `verify` | 146 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 168 | 88.9% |
| `web-search` | 10 | 5.3% |
| `invariant-shape` | 4 | 2.1% |
| `environment` | 3 | 1.6% |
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
- `vector-design`

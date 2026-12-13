# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-13.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 647 | 0.9% | 97 | 2,349 | 11 | 9.0 |
| Last 30 days | 764 | 1.2% | 103 | 4,313 | 11 | 9.3 |
| Last year | 764 | 1.2% | 103 | 4,313 | 11 | 9.3 |
| All time | 764 | 1.2% | 103 | 4,313 | 11 | 9.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 755 |
| `failed` | 8 |
| `stopped` | 1 |

## Last 7 days

249 sessions.

**Ran to an end without a report:** 80 of 247 sessions whose last run the core recorded as `completed` — 32.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**502,487,141 tokens** over 292 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,000,100 | 3,300,011 | 15,220,824 | 27,016,300 | 502,487,141 |
| messages per session | 106 | 222 | 350 | 496 | 30,049 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 86 | 34.5% |
| `engineer` | 80 | 32.1% |
| `atomaton` | 78 | 31.3% |
| `architect` | 3 | 1.2% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,097 | 183 | 93 | 3% |
| `read` | 2,936 | 19 | 0 | 0.6% |
| `grep` | 1,665 | 13 | 0 | 0.8% |
| `edit` | 1,196 | 24 | 0 | 2% |
| `get_issue_comments` | 260 | 1 | 0 | 0.4% |
| `fetch` | 246 | 23 | 0 | 9.3% |
| `get_check_runs` | 242 | 4 | 0 | 1.7% |
| `get_pr` | 207 | 0 | 0 | 0% |
| `check_merge_readiness` | 193 | 0 | 0 | 0% |
| `commit_and_push` | 188 | 13 | 0 | 6.9% |
| `get_issue` | 180 | 0 | 0 | 0% |
| `write` | 169 | 7 | 0 | 4.1% |
| `load_skill` | 144 | 0 | 0 | 0% |
| `list` | 126 | 0 | 0 | 0% |
| `create_pr` | 124 | 6 | 0 | 4.8% |
| `get_pr_diff` | 124 | 0 | 0 | 0% |
| `get_branch` | 118 | 0 | 0 | 0% |
| `merge_pr` | 97 | 0 | 0 | 0% |
| `get_pr_reviews` | 91 | 0 | 0 | 0% |
| `request_close_issue` | 90 | 3 | 0 | 3.3% |
| `glob` | 85 | 0 | 0 | 0% |
| `search_code` | 71 | 0 | 0 | 0% |
| `update_pr` | 54 | 1 | 0 | 1.9% |
| `list_pr_review_comments` | 50 | 0 | 0 | 0% |
| `create_sub_issue` | 44 | 3 | 0 | 6.8% |
| `launch_sub_agent` | 25 | 0 | 0 | 0% |
| `search_issues` | 24 | 0 | 0 | 0% |
| `merge_base_into_branch` | 23 | 2 | 0 | 8.7% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `sync_branch` | 10 | 4 | 0 | 40% |
| `search_remote_code` | 9 | 4 | 0 | 44.4% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,323 | 70.9% |
| `edit` | 765 | 12.5% |
| `search` | 578 | 9.5% |
| `open` | 297 | 4.9% |
| `verify` | 134 | 2.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 128 | 88.9% |
| `web-search` | 9 | 6.3% |
| `invariant-shape` | 4 | 2.8% |
| `agent-prompt-surface` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

## Last 30 days

307 sessions.

**Ran to an end without a report:** 90 of 305 sessions whose last run the core recorded as `completed` — 29.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**594,110,958 tokens** over 358 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 973,256 | 3,300,011 | 14,086,999 | 27,016,300 | 594,110,958 |
| messages per session | 100 | 219 | 326 | 496 | 36,259 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 111 | 36.2% |
| `atomaton` | 100 | 32.6% |
| `engineer` | 91 | 29.6% |
| `architect` | 3 | 1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,266 | 230 | 126 | 3.2% |
| `read` | 3,612 | 28 | 1 | 0.8% |
| `grep` | 2,102 | 18 | 1 | 0.9% |
| `edit` | 1,396 | 28 | 0 | 2% |
| `fetch` | 322 | 31 | 0 | 9.6% |
| `get_issue_comments` | 307 | 1 | 0 | 0.3% |
| `get_check_runs` | 288 | 7 | 0 | 2.4% |
| `get_pr` | 269 | 2 | 0 | 0.7% |
| `list` | 246 | 1 | 0 | 0.4% |
| `commit_and_push` | 232 | 18 | 0 | 7.8% |
| `check_merge_readiness` | 230 | 0 | 0 | 0% |
| `write` | 220 | 12 | 0 | 5.5% |
| `get_issue` | 208 | 0 | 0 | 0% |
| `load_skill` | 191 | 0 | 0 | 0% |
| `create_pr` | 148 | 7 | 0 | 4.7% |
| `get_pr_diff` | 146 | 1 | 0 | 0.7% |
| `get_branch` | 141 | 0 | 0 | 0% |
| `glob` | 136 | 0 | 0 | 0% |
| `get_pr_reviews` | 119 | 0 | 0 | 0% |
| `merge_pr` | 110 | 1 | 0 | 0.9% |
| `request_close_issue` | 108 | 4 | 0 | 3.7% |
| `search_code` | 79 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 64 | 0 | 0 | 0% |
| `create_sub_issue` | 48 | 4 | 0 | 8.3% |
| `list_prs` | 29 | 0 | 0 | 0% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `launch_sub_agent` | 28 | 0 | 0 | 0% |
| `merge_base_into_branch` | 25 | 2 | 0 | 8% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 13 | 4 | 0 | 30.8% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,210 | 71.7% |
| `edit` | 919 | 12.6% |
| `search` | 645 | 8.9% |
| `open` | 331 | 4.6% |
| `verify` | 161 | 2.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 169 | 88.5% |
| `web-search` | 11 | 5.8% |
| `invariant-shape` | 4 | 2.1% |
| `environment` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

307 sessions.

**Ran to an end without a report:** 90 of 305 sessions whose last run the core recorded as `completed` — 29.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**594,110,958 tokens** over 358 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 973,256 | 3,300,011 | 14,086,999 | 27,016,300 | 594,110,958 |
| messages per session | 100 | 219 | 326 | 496 | 36,259 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 111 | 36.2% |
| `atomaton` | 100 | 32.6% |
| `engineer` | 91 | 29.6% |
| `architect` | 3 | 1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,266 | 230 | 126 | 3.2% |
| `read` | 3,612 | 28 | 1 | 0.8% |
| `grep` | 2,102 | 18 | 1 | 0.9% |
| `edit` | 1,396 | 28 | 0 | 2% |
| `fetch` | 322 | 31 | 0 | 9.6% |
| `get_issue_comments` | 307 | 1 | 0 | 0.3% |
| `get_check_runs` | 288 | 7 | 0 | 2.4% |
| `get_pr` | 269 | 2 | 0 | 0.7% |
| `list` | 246 | 1 | 0 | 0.4% |
| `commit_and_push` | 232 | 18 | 0 | 7.8% |
| `check_merge_readiness` | 230 | 0 | 0 | 0% |
| `write` | 220 | 12 | 0 | 5.5% |
| `get_issue` | 208 | 0 | 0 | 0% |
| `load_skill` | 191 | 0 | 0 | 0% |
| `create_pr` | 148 | 7 | 0 | 4.7% |
| `get_pr_diff` | 146 | 1 | 0 | 0.7% |
| `get_branch` | 141 | 0 | 0 | 0% |
| `glob` | 136 | 0 | 0 | 0% |
| `get_pr_reviews` | 119 | 0 | 0 | 0% |
| `merge_pr` | 110 | 1 | 0 | 0.9% |
| `request_close_issue` | 108 | 4 | 0 | 3.7% |
| `search_code` | 79 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 64 | 0 | 0 | 0% |
| `create_sub_issue` | 48 | 4 | 0 | 8.3% |
| `list_prs` | 29 | 0 | 0 | 0% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `launch_sub_agent` | 28 | 0 | 0 | 0% |
| `merge_base_into_branch` | 25 | 2 | 0 | 8% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 13 | 4 | 0 | 30.8% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,210 | 71.7% |
| `edit` | 919 | 12.6% |
| `search` | 645 | 8.9% |
| `open` | 331 | 4.6% |
| `verify` | 161 | 2.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 169 | 88.5% |
| `web-search` | 11 | 5.8% |
| `invariant-shape` | 4 | 2.1% |
| `environment` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

323 sessions.

**Ran to an end without a report:** 90 of 305 sessions whose last run the core recorded as `completed` — 29.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 16 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**594,110,958 tokens** over 358 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 973,256 | 3,300,011 | 14,086,999 | 27,016,300 | 594,110,958 |
| messages per session | 95 | 218 | 326 | 496 | 36,365 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 112 | 34.7% |
| `engineer` | 103 | 31.9% |
| `atomaton` | 100 | 31% |
| `architect` | 3 | 0.9% |
| `designer` | 3 | 0.9% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,266 | 230 | 126 | 3.2% |
| `read` | 3,612 | 28 | 1 | 0.8% |
| `grep` | 2,102 | 18 | 1 | 0.9% |
| `edit` | 1,396 | 28 | 0 | 2% |
| `fetch` | 322 | 31 | 0 | 9.6% |
| `get_issue_comments` | 307 | 1 | 0 | 0.3% |
| `get_check_runs` | 288 | 7 | 0 | 2.4% |
| `get_pr` | 269 | 2 | 0 | 0.7% |
| `list` | 246 | 1 | 0 | 0.4% |
| `commit_and_push` | 232 | 18 | 0 | 7.8% |
| `check_merge_readiness` | 230 | 0 | 0 | 0% |
| `write` | 220 | 12 | 0 | 5.5% |
| `get_issue` | 208 | 0 | 0 | 0% |
| `load_skill` | 191 | 0 | 0 | 0% |
| `create_pr` | 148 | 7 | 0 | 4.7% |
| `get_pr_diff` | 146 | 1 | 0 | 0.7% |
| `get_branch` | 141 | 0 | 0 | 0% |
| `glob` | 136 | 0 | 0 | 0% |
| `get_pr_reviews` | 119 | 0 | 0 | 0% |
| `merge_pr` | 110 | 1 | 0 | 0.9% |
| `request_close_issue` | 108 | 4 | 0 | 3.7% |
| `search_code` | 79 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 64 | 0 | 0 | 0% |
| `create_sub_issue` | 48 | 4 | 0 | 8.3% |
| `list_prs` | 29 | 0 | 0 | 0% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `launch_sub_agent` | 28 | 0 | 0 | 0% |
| `merge_base_into_branch` | 25 | 2 | 0 | 8% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 13 | 4 | 0 | 30.8% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,210 | 71.7% |
| `edit` | 919 | 12.6% |
| `search` | 645 | 8.9% |
| `open` | 331 | 4.6% |
| `verify` | 161 | 2.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 169 | 88.5% |
| `web-search` | 11 | 5.8% |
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

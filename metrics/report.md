# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-12.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 394 | 0.5% | 112 | 2,104 | 14 | 9.0 |
| Last 30 days | 511 | 1% | 129 | 4,313 | 14 | 9.0 |
| Last year | 511 | 1% | 129 | 4,313 | 14 | 9.0 |
| All time | 511 | 1% | 129 | 4,313 | 14 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 506 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

181 sessions.

**Ran to an end without a report:** 61 of 181 sessions whose last run the core recorded as `completed` — 33.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**322,637,376 tokens** over 187 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,093,321 | 3,345,562 | 15,220,824 | 17,885,547 | 322,637,376 |
| messages per session | 93 | 210 | 326 | 355 | 20,203 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 63 | 34.8% |
| `atomaton` | 60 | 33.1% |
| `engineer` | 55 | 30.4% |
| `designer` | 2 | 1.1% |
| `architect` | 1 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,074 | 125 | 52 | 3.1% |
| `read` | 2,131 | 13 | 0 | 0.6% |
| `grep` | 1,259 | 11 | 0 | 0.9% |
| `edit` | 777 | 15 | 0 | 1.9% |
| `get_issue_comments` | 156 | 0 | 0 | 0% |
| `get_check_runs` | 151 | 3 | 0 | 2% |
| `get_pr` | 143 | 0 | 0 | 0% |
| `check_merge_readiness` | 136 | 0 | 0 | 0% |
| `fetch` | 119 | 11 | 0 | 9.2% |
| `commit_and_push` | 117 | 2 | 0 | 1.7% |
| `get_issue` | 116 | 0 | 0 | 0% |
| `load_skill` | 110 | 0 | 0 | 0% |
| `write` | 110 | 7 | 0 | 6.4% |
| `list` | 108 | 0 | 0 | 0% |
| `get_pr_diff` | 87 | 0 | 0 | 0% |
| `create_pr` | 80 | 3 | 0 | 3.8% |
| `get_branch` | 77 | 0 | 0 | 0% |
| `request_close_issue` | 67 | 3 | 0 | 4.5% |
| `get_pr_reviews` | 66 | 0 | 0 | 0% |
| `search_code` | 64 | 0 | 0 | 0% |
| `merge_pr` | 62 | 0 | 0 | 0% |
| `glob` | 60 | 0 | 0 | 0% |
| `update_pr` | 36 | 0 | 0 | 0% |
| `list_pr_review_comments` | 33 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 1 | 0 | 3.8% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `search_issues` | 16 | 0 | 0 | 0% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `list_prs` | 13 | 0 | 0 | 0% |
| `delegate` | 8 | 1 | 0 | 12.5% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `sync_branch` | 6 | 2 | 0 | 33.3% |
| `search_remote_code` | 5 | 4 | 0 | 80% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,873 | 70.5% |
| `edit` | 599 | 14.7% |
| `search` | 349 | 8.6% |
| `open` | 188 | 4.6% |
| `verify` | 65 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 103 | 93.6% |
| `web-search` | 4 | 3.6% |
| `invariant-shape` | 1 | 0.9% |
| `secrets-in-a-check` | 1 | 0.9% |
| `visual-design` | 1 | 0.9% |

## Last 30 days

239 sessions.

**Ran to an end without a report:** 71 of 239 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**414,261,193 tokens** over 253 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,010,261 | 3,300,011 | 12,266,063 | 17,885,547 | 414,261,193 |
| messages per session | 93 | 211 | 307 | 355 | 26,413 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 88 | 36.8% |
| `atomaton` | 82 | 34.3% |
| `engineer` | 66 | 27.6% |
| `designer` | 2 | 0.8% |
| `architect` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,243 | 172 | 85 | 3.3% |
| `read` | 2,807 | 22 | 1 | 0.8% |
| `grep` | 1,696 | 16 | 1 | 0.9% |
| `edit` | 977 | 19 | 0 | 1.9% |
| `list` | 228 | 1 | 0 | 0.4% |
| `get_pr` | 205 | 2 | 0 | 1% |
| `get_issue_comments` | 203 | 0 | 0 | 0% |
| `get_check_runs` | 197 | 6 | 0 | 3% |
| `fetch` | 195 | 19 | 0 | 9.7% |
| `check_merge_readiness` | 173 | 0 | 0 | 0% |
| `commit_and_push` | 161 | 7 | 0 | 4.3% |
| `write` | 161 | 12 | 0 | 7.5% |
| `load_skill` | 157 | 0 | 0 | 0% |
| `get_issue` | 144 | 0 | 0 | 0% |
| `glob` | 111 | 0 | 0 | 0% |
| `get_pr_diff` | 109 | 1 | 0 | 0.9% |
| `create_pr` | 104 | 4 | 0 | 3.8% |
| `get_branch` | 100 | 0 | 0 | 0% |
| `get_pr_reviews` | 94 | 0 | 0 | 0% |
| `request_close_issue` | 85 | 4 | 0 | 4.7% |
| `merge_pr` | 75 | 1 | 0 | 1.3% |
| `search_code` | 72 | 0 | 0 | 0% |
| `update_pr` | 56 | 4 | 0 | 7.1% |
| `list_pr_review_comments` | 47 | 0 | 0 | 0% |
| `create_sub_issue` | 30 | 2 | 0 | 6.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `launch_sub_agent` | 18 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 10 | 1 | 0 | 10% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,760 | 71.7% |
| `edit` | 753 | 14.4% |
| `search` | 416 | 7.9% |
| `open` | 222 | 4.2% |
| `verify` | 92 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 144 | 91.7% |
| `web-search` | 6 | 3.8% |
| `environment` | 3 | 1.9% |
| `invariant-shape` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last year

239 sessions.

**Ran to an end without a report:** 71 of 239 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**414,261,193 tokens** over 253 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,010,261 | 3,300,011 | 12,266,063 | 17,885,547 | 414,261,193 |
| messages per session | 93 | 211 | 307 | 355 | 26,413 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 88 | 36.8% |
| `atomaton` | 82 | 34.3% |
| `engineer` | 66 | 27.6% |
| `designer` | 2 | 0.8% |
| `architect` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,243 | 172 | 85 | 3.3% |
| `read` | 2,807 | 22 | 1 | 0.8% |
| `grep` | 1,696 | 16 | 1 | 0.9% |
| `edit` | 977 | 19 | 0 | 1.9% |
| `list` | 228 | 1 | 0 | 0.4% |
| `get_pr` | 205 | 2 | 0 | 1% |
| `get_issue_comments` | 203 | 0 | 0 | 0% |
| `get_check_runs` | 197 | 6 | 0 | 3% |
| `fetch` | 195 | 19 | 0 | 9.7% |
| `check_merge_readiness` | 173 | 0 | 0 | 0% |
| `commit_and_push` | 161 | 7 | 0 | 4.3% |
| `write` | 161 | 12 | 0 | 7.5% |
| `load_skill` | 157 | 0 | 0 | 0% |
| `get_issue` | 144 | 0 | 0 | 0% |
| `glob` | 111 | 0 | 0 | 0% |
| `get_pr_diff` | 109 | 1 | 0 | 0.9% |
| `create_pr` | 104 | 4 | 0 | 3.8% |
| `get_branch` | 100 | 0 | 0 | 0% |
| `get_pr_reviews` | 94 | 0 | 0 | 0% |
| `request_close_issue` | 85 | 4 | 0 | 4.7% |
| `merge_pr` | 75 | 1 | 0 | 1.3% |
| `search_code` | 72 | 0 | 0 | 0% |
| `update_pr` | 56 | 4 | 0 | 7.1% |
| `list_pr_review_comments` | 47 | 0 | 0 | 0% |
| `create_sub_issue` | 30 | 2 | 0 | 6.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `launch_sub_agent` | 18 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 10 | 1 | 0 | 10% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,760 | 71.7% |
| `edit` | 753 | 14.4% |
| `search` | 416 | 7.9% |
| `open` | 222 | 4.2% |
| `verify` | 92 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 144 | 91.7% |
| `web-search` | 6 | 3.8% |
| `environment` | 3 | 1.9% |
| `invariant-shape` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## All time

252 sessions.

**Ran to an end without a report:** 71 of 239 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 13 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**414,261,193 tokens** over 253 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,010,261 | 3,300,011 | 12,266,063 | 17,885,547 | 414,261,193 |
| messages per session | 88 | 210 | 307 | 355 | 26,459 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 89 | 35.3% |
| `atomaton` | 82 | 32.5% |
| `engineer` | 76 | 30.2% |
| `designer` | 3 | 1.2% |
| `architect` | 1 | 0.4% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,243 | 172 | 85 | 3.3% |
| `read` | 2,807 | 22 | 1 | 0.8% |
| `grep` | 1,696 | 16 | 1 | 0.9% |
| `edit` | 977 | 19 | 0 | 1.9% |
| `list` | 228 | 1 | 0 | 0.4% |
| `get_pr` | 205 | 2 | 0 | 1% |
| `get_issue_comments` | 203 | 0 | 0 | 0% |
| `get_check_runs` | 197 | 6 | 0 | 3% |
| `fetch` | 195 | 19 | 0 | 9.7% |
| `check_merge_readiness` | 173 | 0 | 0 | 0% |
| `commit_and_push` | 161 | 7 | 0 | 4.3% |
| `write` | 161 | 12 | 0 | 7.5% |
| `load_skill` | 157 | 0 | 0 | 0% |
| `get_issue` | 144 | 0 | 0 | 0% |
| `glob` | 111 | 0 | 0 | 0% |
| `get_pr_diff` | 109 | 1 | 0 | 0.9% |
| `create_pr` | 104 | 4 | 0 | 3.8% |
| `get_branch` | 100 | 0 | 0 | 0% |
| `get_pr_reviews` | 94 | 0 | 0 | 0% |
| `request_close_issue` | 85 | 4 | 0 | 4.7% |
| `merge_pr` | 75 | 1 | 0 | 1.3% |
| `search_code` | 72 | 0 | 0 | 0% |
| `update_pr` | 56 | 4 | 0 | 7.1% |
| `list_pr_review_comments` | 47 | 0 | 0 | 0% |
| `create_sub_issue` | 30 | 2 | 0 | 6.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `launch_sub_agent` | 18 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 10 | 1 | 0 | 10% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,760 | 71.7% |
| `edit` | 753 | 14.4% |
| `search` | 416 | 7.9% |
| `open` | 222 | 4.2% |
| `verify` | 92 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 144 | 91.7% |
| `web-search` | 6 | 3.8% |
| `environment` | 3 | 1.9% |
| `invariant-shape` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Degraded answers

A tool can answer and report that it answered badly — a search that came back unranked, a log that went nowhere. The call succeeded, so it is neither a failure nor a refusal, and it is easy for one of these to run for months with nobody reading it. **Read `last seen` before `reports`**: an old count is a fixed fault. That date is when the session file was last written, which is the run that touched it last and not necessarily the run that reported the problem — so it errs recent.

Nothing reported a problem alongside an answer.

## Never used

Over all time, because something used once a year is still used. Each of these sits in the prompt of every run and returns nothing.

Every declared server has been called at least once.

Skills never loaded:

- `agent-prompt-surface`
- `customer-doc`
- `gh-actions-surface`
- `on-demand-audit`
- `post-send-review`
- `vector-design`

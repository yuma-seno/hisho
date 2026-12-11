# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-11.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 325 | 0.6% | 129 | 2,104 | 16 | 8.9 |
| Last 30 days | 442 | 1.1% | 150 | 4,313 | 15 | 9.0 |
| Last year | 442 | 1.1% | 150 | 4,313 | 15 | 9.0 |
| All time | 442 | 1.1% | 150 | 4,313 | 15 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 437 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

157 sessions.

**Ran to an end without a report:** 52 of 157 sessions whose last run the core recorded as `completed` — 33.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**293,068,281 tokens** over 159 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,345,675 | 3,407,299 | 15,220,824 | 17,885,547 | 293,068,281 |
| messages per session | 94 | 218 | 326 | 355 | 18,166 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 55 | 35% |
| `atomaton` | 51 | 32.5% |
| `engineer` | 51 | 32.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,732 | 110 | 45 | 2.9% |
| `read` | 1,932 | 12 | 0 | 0.6% |
| `grep` | 1,147 | 11 | 0 | 1% |
| `edit` | 729 | 13 | 0 | 1.8% |
| `get_check_runs` | 137 | 3 | 0 | 2.2% |
| `get_pr` | 123 | 0 | 0 | 0% |
| `check_merge_readiness` | 119 | 0 | 0 | 0% |
| `get_issue_comments` | 117 | 0 | 0 | 0% |
| `commit_and_push` | 103 | 2 | 0 | 1.9% |
| `write` | 100 | 7 | 0 | 7% |
| `list` | 98 | 0 | 0 | 0% |
| `get_issue` | 95 | 0 | 0 | 0% |
| `load_skill` | 94 | 0 | 0 | 0% |
| `fetch` | 80 | 9 | 0 | 11.3% |
| `get_pr_diff` | 78 | 0 | 0 | 0% |
| `create_pr` | 70 | 3 | 0 | 4.3% |
| `get_branch` | 69 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_pr_reviews` | 58 | 0 | 0 | 0% |
| `request_close_issue` | 56 | 2 | 0 | 3.6% |
| `merge_pr` | 54 | 0 | 0 | 0% |
| `glob` | 49 | 0 | 0 | 0% |
| `update_pr` | 31 | 0 | 0 | 0% |
| `list_pr_review_comments` | 28 | 0 | 0 | 0% |
| `create_sub_issue` | 22 | 1 | 0 | 4.5% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `search_issues` | 15 | 0 | 0 | 0% |
| `publish_draft` | 14 | 0 | 0 | 0% |
| `list_prs` | 13 | 0 | 0 | 0% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `sync_branch` | 6 | 2 | 0 | 33.3% |
| `create_root_issue` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 4 | 0 | 80% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,653 | 71.1% |
| `edit` | 570 | 15.3% |
| `search` | 298 | 8% |
| `open` | 156 | 4.2% |
| `verify` | 55 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 90 | 95.7% |
| `web-search` | 2 | 2.1% |
| `invariant-shape` | 1 | 1.1% |
| `secrets-in-a-check` | 1 | 1.1% |

## Last 30 days

215 sessions.

**Ran to an end without a report:** 62 of 215 sessions whose last run the core recorded as `completed` — 28.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**384,692,098 tokens** over 225 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,326,074 | 12,266,063 | 17,885,547 | 384,692,098 |
| messages per session | 93 | 218 | 307 | 355 | 24,376 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 80 | 37.2% |
| `atomaton` | 73 | 34% |
| `engineer` | 62 | 28.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,901 | 157 | 78 | 3.2% |
| `read` | 2,608 | 21 | 1 | 0.8% |
| `grep` | 1,584 | 16 | 1 | 1% |
| `edit` | 929 | 17 | 0 | 1.8% |
| `list` | 218 | 1 | 0 | 0.5% |
| `get_pr` | 185 | 2 | 0 | 1.1% |
| `get_check_runs` | 183 | 6 | 0 | 3.3% |
| `get_issue_comments` | 164 | 0 | 0 | 0% |
| `check_merge_readiness` | 156 | 0 | 0 | 0% |
| `fetch` | 156 | 17 | 0 | 10.9% |
| `write` | 151 | 12 | 0 | 7.9% |
| `commit_and_push` | 147 | 7 | 0 | 4.8% |
| `load_skill` | 141 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `get_pr_diff` | 100 | 1 | 0 | 1% |
| `glob` | 100 | 0 | 0 | 0% |
| `create_pr` | 94 | 4 | 0 | 4.3% |
| `get_branch` | 92 | 0 | 0 | 0% |
| `get_pr_reviews` | 86 | 0 | 0 | 0% |
| `request_close_issue` | 74 | 3 | 0 | 4.1% |
| `merge_pr` | 67 | 1 | 0 | 1.5% |
| `search_code` | 67 | 0 | 0 | 0% |
| `update_pr` | 51 | 4 | 0 | 7.8% |
| `list_pr_review_comments` | 42 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `publish_draft` | 15 | 0 | 0 | 0% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate` | 8 | 1 | 0 | 12.5% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,540 | 72.2% |
| `edit` | 724 | 14.8% |
| `search` | 365 | 7.4% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 131 | 92.9% |
| `web-search` | 4 | 2.8% |
| `environment` | 3 | 2.1% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## Last year

215 sessions.

**Ran to an end without a report:** 62 of 215 sessions whose last run the core recorded as `completed` — 28.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**384,692,098 tokens** over 225 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,326,074 | 12,266,063 | 17,885,547 | 384,692,098 |
| messages per session | 93 | 218 | 307 | 355 | 24,376 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 80 | 37.2% |
| `atomaton` | 73 | 34% |
| `engineer` | 62 | 28.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,901 | 157 | 78 | 3.2% |
| `read` | 2,608 | 21 | 1 | 0.8% |
| `grep` | 1,584 | 16 | 1 | 1% |
| `edit` | 929 | 17 | 0 | 1.8% |
| `list` | 218 | 1 | 0 | 0.5% |
| `get_pr` | 185 | 2 | 0 | 1.1% |
| `get_check_runs` | 183 | 6 | 0 | 3.3% |
| `get_issue_comments` | 164 | 0 | 0 | 0% |
| `check_merge_readiness` | 156 | 0 | 0 | 0% |
| `fetch` | 156 | 17 | 0 | 10.9% |
| `write` | 151 | 12 | 0 | 7.9% |
| `commit_and_push` | 147 | 7 | 0 | 4.8% |
| `load_skill` | 141 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `get_pr_diff` | 100 | 1 | 0 | 1% |
| `glob` | 100 | 0 | 0 | 0% |
| `create_pr` | 94 | 4 | 0 | 4.3% |
| `get_branch` | 92 | 0 | 0 | 0% |
| `get_pr_reviews` | 86 | 0 | 0 | 0% |
| `request_close_issue` | 74 | 3 | 0 | 4.1% |
| `merge_pr` | 67 | 1 | 0 | 1.5% |
| `search_code` | 67 | 0 | 0 | 0% |
| `update_pr` | 51 | 4 | 0 | 7.8% |
| `list_pr_review_comments` | 42 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `publish_draft` | 15 | 0 | 0 | 0% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate` | 8 | 1 | 0 | 12.5% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,540 | 72.2% |
| `edit` | 724 | 14.8% |
| `search` | 365 | 7.4% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 131 | 92.9% |
| `web-search` | 4 | 2.8% |
| `environment` | 3 | 2.1% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## All time

227 sessions.

**Ran to an end without a report:** 62 of 215 sessions whose last run the core recorded as `completed` — 28.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 12 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**384,692,098 tokens** over 225 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,326,074 | 12,266,063 | 17,885,547 | 384,692,098 |
| messages per session | 90 | 214 | 307 | 355 | 24,419 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 81 | 35.7% |
| `atomaton` | 73 | 32.2% |
| `engineer` | 72 | 31.7% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,901 | 157 | 78 | 3.2% |
| `read` | 2,608 | 21 | 1 | 0.8% |
| `grep` | 1,584 | 16 | 1 | 1% |
| `edit` | 929 | 17 | 0 | 1.8% |
| `list` | 218 | 1 | 0 | 0.5% |
| `get_pr` | 185 | 2 | 0 | 1.1% |
| `get_check_runs` | 183 | 6 | 0 | 3.3% |
| `get_issue_comments` | 164 | 0 | 0 | 0% |
| `check_merge_readiness` | 156 | 0 | 0 | 0% |
| `fetch` | 156 | 17 | 0 | 10.9% |
| `write` | 151 | 12 | 0 | 7.9% |
| `commit_and_push` | 147 | 7 | 0 | 4.8% |
| `load_skill` | 141 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `get_pr_diff` | 100 | 1 | 0 | 1% |
| `glob` | 100 | 0 | 0 | 0% |
| `create_pr` | 94 | 4 | 0 | 4.3% |
| `get_branch` | 92 | 0 | 0 | 0% |
| `get_pr_reviews` | 86 | 0 | 0 | 0% |
| `request_close_issue` | 74 | 3 | 0 | 4.1% |
| `merge_pr` | 67 | 1 | 0 | 1.5% |
| `search_code` | 67 | 0 | 0 | 0% |
| `update_pr` | 51 | 4 | 0 | 7.8% |
| `list_pr_review_comments` | 42 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `publish_draft` | 15 | 0 | 0 | 0% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate` | 8 | 1 | 0 | 12.5% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,540 | 72.2% |
| `edit` | 724 | 14.8% |
| `search` | 365 | 7.4% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 131 | 92.9% |
| `web-search` | 4 | 2.8% |
| `environment` | 3 | 2.1% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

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
- `vector-design`
- `visual-design`

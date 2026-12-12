# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-12.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 369 | 0.5% | 116 | 2,104 | 14 | 8.9 |
| Last 30 days | 486 | 1% | 133 | 4,313 | 14 | 9.0 |
| Last year | 486 | 1% | 133 | 4,313 | 14 | 9.0 |
| All time | 486 | 1% | 133 | 4,313 | 14 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 481 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

170 sessions.

**Ran to an end without a report:** 56 of 170 sessions whose last run the core recorded as `completed` — 32.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**312,327,836 tokens** over 176 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,407,299 | 15,220,824 | 17,885,547 | 312,327,836 |
| messages per session | 94 | 214 | 326 | 355 | 19,445 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 60 | 35.3% |
| `atomaton` | 56 | 32.9% |
| `engineer` | 52 | 30.6% |
| `designer` | 2 | 1.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,960 | 122 | 51 | 3.1% |
| `read` | 2,056 | 13 | 0 | 0.6% |
| `grep` | 1,219 | 11 | 0 | 0.9% |
| `edit` | 761 | 15 | 0 | 2% |
| `get_check_runs` | 150 | 3 | 0 | 2% |
| `get_pr` | 137 | 0 | 0 | 0% |
| `get_issue_comments` | 134 | 0 | 0 | 0% |
| `check_merge_readiness` | 131 | 0 | 0 | 0% |
| `commit_and_push` | 113 | 2 | 0 | 1.8% |
| `write` | 104 | 7 | 0 | 6.7% |
| `get_issue` | 103 | 0 | 0 | 0% |
| `load_skill` | 103 | 0 | 0 | 0% |
| `list` | 102 | 0 | 0 | 0% |
| `fetch` | 93 | 11 | 0 | 11.8% |
| `get_pr_diff` | 84 | 0 | 0 | 0% |
| `create_pr` | 77 | 3 | 0 | 3.9% |
| `get_branch` | 75 | 0 | 0 | 0% |
| `get_pr_reviews` | 64 | 0 | 0 | 0% |
| `search_code` | 63 | 0 | 0 | 0% |
| `request_close_issue` | 62 | 2 | 0 | 3.2% |
| `merge_pr` | 58 | 0 | 0 | 0% |
| `glob` | 55 | 0 | 0 | 0% |
| `update_pr` | 35 | 0 | 0 | 0% |
| `list_pr_review_comments` | 32 | 0 | 0 | 0% |
| `create_sub_issue` | 23 | 1 | 0 | 4.3% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `search_issues` | 16 | 0 | 0 | 0% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `list_prs` | 13 | 0 | 0 | 0% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `sync_branch` | 6 | 2 | 0 | 33.3% |
| `search_remote_code` | 5 | 4 | 0 | 80% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,790 | 70.5% |
| `edit` | 583 | 14.7% |
| `search` | 343 | 8.7% |
| `open` | 180 | 4.5% |
| `verify` | 64 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 98 | 95.1% |
| `web-search` | 2 | 1.9% |
| `invariant-shape` | 1 | 1% |
| `secrets-in-a-check` | 1 | 1% |
| `visual-design` | 1 | 1% |

## Last 30 days

228 sessions.

**Ran to an end without a report:** 66 of 228 sessions whose last run the core recorded as `completed` — 28.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**403,951,653 tokens** over 242 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,050,877 | 3,326,074 | 12,266,063 | 17,885,547 | 403,951,653 |
| messages per session | 93 | 214 | 307 | 355 | 25,655 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 85 | 37.3% |
| `atomaton` | 78 | 34.2% |
| `engineer` | 63 | 27.6% |
| `designer` | 2 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,129 | 169 | 84 | 3.3% |
| `read` | 2,732 | 22 | 1 | 0.8% |
| `grep` | 1,656 | 16 | 1 | 1% |
| `edit` | 961 | 19 | 0 | 2% |
| `list` | 222 | 1 | 0 | 0.5% |
| `get_pr` | 199 | 2 | 0 | 1% |
| `get_check_runs` | 196 | 6 | 0 | 3.1% |
| `get_issue_comments` | 181 | 0 | 0 | 0% |
| `fetch` | 169 | 19 | 0 | 11.2% |
| `check_merge_readiness` | 168 | 0 | 0 | 0% |
| `commit_and_push` | 157 | 7 | 0 | 4.5% |
| `write` | 155 | 12 | 0 | 7.7% |
| `load_skill` | 150 | 0 | 0 | 0% |
| `get_issue` | 131 | 0 | 0 | 0% |
| `get_pr_diff` | 106 | 1 | 0 | 0.9% |
| `glob` | 106 | 0 | 0 | 0% |
| `create_pr` | 101 | 4 | 0 | 4% |
| `get_branch` | 98 | 0 | 0 | 0% |
| `get_pr_reviews` | 92 | 0 | 0 | 0% |
| `request_close_issue` | 80 | 3 | 0 | 3.8% |
| `merge_pr` | 71 | 1 | 0 | 1.4% |
| `search_code` | 71 | 0 | 0 | 0% |
| `update_pr` | 55 | 4 | 0 | 7.3% |
| `list_pr_review_comments` | 46 | 0 | 0 | 0% |
| `create_sub_issue` | 27 | 2 | 0 | 7.4% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `launch_sub_agent` | 16 | 0 | 0 | 0% |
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
| `other` | 3,677 | 71.7% |
| `edit` | 737 | 14.4% |
| `search` | 410 | 8% |
| `open` | 214 | 4.2% |
| `verify` | 91 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 139 | 92.7% |
| `web-search` | 4 | 2.7% |
| `environment` | 3 | 2% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

## Last year

228 sessions.

**Ran to an end without a report:** 66 of 228 sessions whose last run the core recorded as `completed` — 28.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**403,951,653 tokens** over 242 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,050,877 | 3,326,074 | 12,266,063 | 17,885,547 | 403,951,653 |
| messages per session | 93 | 214 | 307 | 355 | 25,655 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 85 | 37.3% |
| `atomaton` | 78 | 34.2% |
| `engineer` | 63 | 27.6% |
| `designer` | 2 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,129 | 169 | 84 | 3.3% |
| `read` | 2,732 | 22 | 1 | 0.8% |
| `grep` | 1,656 | 16 | 1 | 1% |
| `edit` | 961 | 19 | 0 | 2% |
| `list` | 222 | 1 | 0 | 0.5% |
| `get_pr` | 199 | 2 | 0 | 1% |
| `get_check_runs` | 196 | 6 | 0 | 3.1% |
| `get_issue_comments` | 181 | 0 | 0 | 0% |
| `fetch` | 169 | 19 | 0 | 11.2% |
| `check_merge_readiness` | 168 | 0 | 0 | 0% |
| `commit_and_push` | 157 | 7 | 0 | 4.5% |
| `write` | 155 | 12 | 0 | 7.7% |
| `load_skill` | 150 | 0 | 0 | 0% |
| `get_issue` | 131 | 0 | 0 | 0% |
| `get_pr_diff` | 106 | 1 | 0 | 0.9% |
| `glob` | 106 | 0 | 0 | 0% |
| `create_pr` | 101 | 4 | 0 | 4% |
| `get_branch` | 98 | 0 | 0 | 0% |
| `get_pr_reviews` | 92 | 0 | 0 | 0% |
| `request_close_issue` | 80 | 3 | 0 | 3.8% |
| `merge_pr` | 71 | 1 | 0 | 1.4% |
| `search_code` | 71 | 0 | 0 | 0% |
| `update_pr` | 55 | 4 | 0 | 7.3% |
| `list_pr_review_comments` | 46 | 0 | 0 | 0% |
| `create_sub_issue` | 27 | 2 | 0 | 7.4% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `launch_sub_agent` | 16 | 0 | 0 | 0% |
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
| `other` | 3,677 | 71.7% |
| `edit` | 737 | 14.4% |
| `search` | 410 | 8% |
| `open` | 214 | 4.2% |
| `verify` | 91 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 139 | 92.7% |
| `web-search` | 4 | 2.7% |
| `environment` | 3 | 2% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

## All time

241 sessions.

**Ran to an end without a report:** 66 of 228 sessions whose last run the core recorded as `completed` — 28.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 13 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**403,951,653 tokens** over 242 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,050,877 | 3,326,074 | 12,266,063 | 17,885,547 | 403,951,653 |
| messages per session | 90 | 210 | 307 | 355 | 25,701 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 86 | 35.7% |
| `atomaton` | 78 | 32.4% |
| `engineer` | 73 | 30.3% |
| `designer` | 3 | 1.2% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,129 | 169 | 84 | 3.3% |
| `read` | 2,732 | 22 | 1 | 0.8% |
| `grep` | 1,656 | 16 | 1 | 1% |
| `edit` | 961 | 19 | 0 | 2% |
| `list` | 222 | 1 | 0 | 0.5% |
| `get_pr` | 199 | 2 | 0 | 1% |
| `get_check_runs` | 196 | 6 | 0 | 3.1% |
| `get_issue_comments` | 181 | 0 | 0 | 0% |
| `fetch` | 169 | 19 | 0 | 11.2% |
| `check_merge_readiness` | 168 | 0 | 0 | 0% |
| `commit_and_push` | 157 | 7 | 0 | 4.5% |
| `write` | 155 | 12 | 0 | 7.7% |
| `load_skill` | 150 | 0 | 0 | 0% |
| `get_issue` | 131 | 0 | 0 | 0% |
| `get_pr_diff` | 106 | 1 | 0 | 0.9% |
| `glob` | 106 | 0 | 0 | 0% |
| `create_pr` | 101 | 4 | 0 | 4% |
| `get_branch` | 98 | 0 | 0 | 0% |
| `get_pr_reviews` | 92 | 0 | 0 | 0% |
| `request_close_issue` | 80 | 3 | 0 | 3.8% |
| `merge_pr` | 71 | 1 | 0 | 1.4% |
| `search_code` | 71 | 0 | 0 | 0% |
| `update_pr` | 55 | 4 | 0 | 7.3% |
| `list_pr_review_comments` | 46 | 0 | 0 | 0% |
| `create_sub_issue` | 27 | 2 | 0 | 7.4% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `launch_sub_agent` | 16 | 0 | 0 | 0% |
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
| `other` | 3,677 | 71.7% |
| `edit` | 737 | 14.4% |
| `search` | 410 | 8% |
| `open` | 214 | 4.2% |
| `verify` | 91 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 139 | 92.7% |
| `web-search` | 4 | 2.7% |
| `environment` | 3 | 2% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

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

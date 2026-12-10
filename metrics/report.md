# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-10.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 267 | 1.5% | 131 | 1,518 | 15 | 8.4 |
| Last 30 days | 336 | 1.5% | 152 | 4,313 | 16 | 9.0 |
| Last year | 336 | 1.5% | 152 | 4,313 | 16 | 9.0 |
| All time | 336 | 1.5% | 152 | 4,313 | 16 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 331 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

129 sessions.

**Ran to an end without a report:** 47 of 129 sessions whose last run the core recorded as `completed` — 36.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**241,040,063 tokens** over 130 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,486,857 | 3,334,393 | 12,266,063 | 17,885,547 | 241,040,063 |
| messages per session | 105 | 235 | 326 | 355 | 15,839 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 47 | 36.4% |
| `atomaton` | 43 | 33.3% |
| `engineer` | 39 | 30.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,358 | 94 | 40 | 2.8% |
| `read` | 1,671 | 10 | 0 | 0.6% |
| `grep` | 1,029 | 11 | 0 | 1.1% |
| `edit` | 581 | 9 | 0 | 1.5% |
| `get_check_runs` | 105 | 0 | 0 | 0% |
| `get_pr` | 105 | 0 | 0 | 0% |
| `list` | 105 | 0 | 0 | 0% |
| `check_merge_readiness` | 102 | 0 | 0 | 0% |
| `get_issue_comments` | 92 | 0 | 0 | 0% |
| `commit_and_push` | 89 | 2 | 0 | 2.2% |
| `write` | 87 | 4 | 0 | 4.6% |
| `load_skill` | 77 | 0 | 0 | 0% |
| `get_issue` | 76 | 0 | 0 | 0% |
| `get_pr_diff` | 70 | 0 | 0 | 0% |
| `glob` | 67 | 0 | 0 | 0% |
| `create_pr` | 63 | 4 | 0 | 6.3% |
| `search_code` | 56 | 0 | 0 | 0% |
| `get_pr_reviews` | 52 | 0 | 0 | 0% |
| `get_branch` | 51 | 0 | 0 | 0% |
| `request_close_issue` | 48 | 0 | 0 | 0% |
| `merge_pr` | 47 | 1 | 0 | 2.1% |
| `fetch` | 42 | 1 | 0 | 2.4% |
| `update_pr` | 28 | 0 | 0 | 0% |
| `list_pr_review_comments` | 25 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `merge_base_into_branch` | 16 | 1 | 0 | 6.3% |
| `launch_sub_agent` | 11 | 0 | 0 | 0% |
| `list_prs` | 8 | 0 | 0 | 0% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 6 | 4 | 0 | 66.7% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `attach_file` | 3 | 3 | 0 | 100% |
| `create_root_issue` | 3 | 0 | 0 | 0% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,387 | 71.1% |
| `edit` | 557 | 16.6% |
| `search` | 241 | 7.2% |
| `open` | 121 | 3.6% |
| `verify` | 52 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 74 | 96.1% |
| `invariant-shape` | 1 | 1.3% |
| `pipeline-setup` | 1 | 1.3% |
| `web-search` | 1 | 1.3% |

## Last 30 days

167 sessions.

**Ran to an end without a report:** 50 of 167 sessions whose last run the core recorded as `completed` — 29.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**294,980,350 tokens** over 168 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,345,675 | 3,326,074 | 12,266,063 | 17,885,547 | 294,980,350 |
| messages per session | 97 | 218 | 326 | 355 | 19,715 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 64 | 38.3% |
| `atomaton` | 58 | 34.7% |
| `engineer` | 45 | 26.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,053 | 124 | 69 | 3.1% |
| `read` | 2,092 | 18 | 1 | 0.9% |
| `grep` | 1,315 | 16 | 1 | 1.2% |
| `edit` | 718 | 13 | 0 | 1.8% |
| `list` | 194 | 1 | 0 | 0.5% |
| `get_pr` | 151 | 2 | 0 | 1.3% |
| `get_check_runs` | 143 | 3 | 0 | 2.1% |
| `write` | 127 | 9 | 0 | 7.1% |
| `check_merge_readiness` | 125 | 0 | 0 | 0% |
| `get_issue_comments` | 124 | 0 | 0 | 0% |
| `commit_and_push` | 118 | 7 | 0 | 5.9% |
| `fetch` | 117 | 9 | 0 | 7.7% |
| `load_skill` | 108 | 0 | 0 | 0% |
| `get_issue` | 97 | 0 | 0 | 0% |
| `glob` | 87 | 0 | 0 | 0% |
| `get_pr_diff` | 80 | 1 | 0 | 1.3% |
| `create_pr` | 77 | 4 | 0 | 5.2% |
| `get_pr_reviews` | 70 | 0 | 0 | 0% |
| `get_branch` | 69 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `request_close_issue` | 58 | 1 | 0 | 1.7% |
| `merge_pr` | 52 | 1 | 0 | 1.9% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `list_prs` | 15 | 0 | 0 | 0% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,930 | 72.3% |
| `edit` | 625 | 15.4% |
| `search` | 280 | 6.9% |
| `open` | 147 | 3.6% |
| `verify` | 71 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 100 | 92.6% |
| `environment` | 3 | 2.8% |
| `web-search` | 3 | 2.8% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |

## Last year

167 sessions.

**Ran to an end without a report:** 50 of 167 sessions whose last run the core recorded as `completed` — 29.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**294,980,350 tokens** over 168 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,345,675 | 3,326,074 | 12,266,063 | 17,885,547 | 294,980,350 |
| messages per session | 97 | 218 | 326 | 355 | 19,715 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 64 | 38.3% |
| `atomaton` | 58 | 34.7% |
| `engineer` | 45 | 26.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,053 | 124 | 69 | 3.1% |
| `read` | 2,092 | 18 | 1 | 0.9% |
| `grep` | 1,315 | 16 | 1 | 1.2% |
| `edit` | 718 | 13 | 0 | 1.8% |
| `list` | 194 | 1 | 0 | 0.5% |
| `get_pr` | 151 | 2 | 0 | 1.3% |
| `get_check_runs` | 143 | 3 | 0 | 2.1% |
| `write` | 127 | 9 | 0 | 7.1% |
| `check_merge_readiness` | 125 | 0 | 0 | 0% |
| `get_issue_comments` | 124 | 0 | 0 | 0% |
| `commit_and_push` | 118 | 7 | 0 | 5.9% |
| `fetch` | 117 | 9 | 0 | 7.7% |
| `load_skill` | 108 | 0 | 0 | 0% |
| `get_issue` | 97 | 0 | 0 | 0% |
| `glob` | 87 | 0 | 0 | 0% |
| `get_pr_diff` | 80 | 1 | 0 | 1.3% |
| `create_pr` | 77 | 4 | 0 | 5.2% |
| `get_pr_reviews` | 70 | 0 | 0 | 0% |
| `get_branch` | 69 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `request_close_issue` | 58 | 1 | 0 | 1.7% |
| `merge_pr` | 52 | 1 | 0 | 1.9% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `list_prs` | 15 | 0 | 0 | 0% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,930 | 72.3% |
| `edit` | 625 | 15.4% |
| `search` | 280 | 6.9% |
| `open` | 147 | 3.6% |
| `verify` | 71 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 100 | 92.6% |
| `environment` | 3 | 2.8% |
| `web-search` | 3 | 2.8% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |

## All time

177 sessions.

**Ran to an end without a report:** 50 of 167 sessions whose last run the core recorded as `completed` — 29.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 10 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**294,980,350 tokens** over 168 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,345,675 | 3,326,074 | 12,266,063 | 17,885,547 | 294,980,350 |
| messages per session | 92 | 218 | 326 | 355 | 19,752 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 65 | 36.7% |
| `atomaton` | 58 | 32.8% |
| `engineer` | 53 | 29.9% |
| `automaton` | 1 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,053 | 124 | 69 | 3.1% |
| `read` | 2,092 | 18 | 1 | 0.9% |
| `grep` | 1,315 | 16 | 1 | 1.2% |
| `edit` | 718 | 13 | 0 | 1.8% |
| `list` | 194 | 1 | 0 | 0.5% |
| `get_pr` | 151 | 2 | 0 | 1.3% |
| `get_check_runs` | 143 | 3 | 0 | 2.1% |
| `write` | 127 | 9 | 0 | 7.1% |
| `check_merge_readiness` | 125 | 0 | 0 | 0% |
| `get_issue_comments` | 124 | 0 | 0 | 0% |
| `commit_and_push` | 118 | 7 | 0 | 5.9% |
| `fetch` | 117 | 9 | 0 | 7.7% |
| `load_skill` | 108 | 0 | 0 | 0% |
| `get_issue` | 97 | 0 | 0 | 0% |
| `glob` | 87 | 0 | 0 | 0% |
| `get_pr_diff` | 80 | 1 | 0 | 1.3% |
| `create_pr` | 77 | 4 | 0 | 5.2% |
| `get_pr_reviews` | 70 | 0 | 0 | 0% |
| `get_branch` | 69 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `request_close_issue` | 58 | 1 | 0 | 1.7% |
| `merge_pr` | 52 | 1 | 0 | 1.9% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `list_prs` | 15 | 0 | 0 | 0% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,930 | 72.3% |
| `edit` | 625 | 15.4% |
| `search` | 280 | 6.9% |
| `open` | 147 | 3.6% |
| `verify` | 71 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 100 | 92.6% |
| `environment` | 3 | 2.8% |
| `web-search` | 3 | 2.8% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |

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
- `secrets-in-a-check`
- `vector-design`
- `visual-design`

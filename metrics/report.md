# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-09.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 173 | 2.3% | 165 | 1,518 | 15 | 8.8 |
| Last 30 days | 225 | 2.2% | 185 | 4,313 | 17 | 9.0 |
| Last year | 225 | 2.2% | 185 | 4,313 | 17 | 9.0 |
| All time | 225 | 2.2% | 185 | 4,313 | 17 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 220 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

105 sessions.

**Ran to an end without a report:** 41 of 105 sessions whose last run the core recorded as `completed` — 39%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**126,480,436 tokens** over 83 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,008,374 | 3,221,844 | 8,817,782 | 8,817,782 | 126,480,436 |
| messages per session | 102 | 198 | 311 | 355 | 11,914 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 41 | 39% |
| `engineer` | 33 | 31.4% |
| `reviewer` | 31 | 29.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 2,599 | 71 | 35 | 2.7% |
| `read` | 1,287 | 12 | 0 | 0.9% |
| `grep` | 744 | 10 | 0 | 1.3% |
| `edit` | 434 | 7 | 0 | 1.6% |
| `list` | 138 | 1 | 0 | 0.7% |
| `write` | 91 | 3 | 0 | 3.3% |
| `get_issue_comments` | 74 | 0 | 0 | 0% |
| `get_pr` | 70 | 1 | 0 | 1.4% |
| `commit_and_push` | 69 | 4 | 0 | 5.8% |
| `get_issue` | 67 | 0 | 0 | 0% |
| `load_skill` | 60 | 0 | 0 | 0% |
| `search_code` | 56 | 0 | 0 | 0% |
| `create_pr` | 53 | 4 | 0 | 7.5% |
| `get_check_runs` | 52 | 1 | 0 | 1.9% |
| `glob` | 50 | 0 | 0 | 0% |
| `check_merge_readiness` | 48 | 0 | 0 | 0% |
| `fetch` | 39 | 3 | 0 | 7.7% |
| `get_pr_diff` | 35 | 1 | 0 | 2.9% |
| `get_pr_reviews` | 35 | 0 | 0 | 0% |
| `get_branch` | 30 | 0 | 0 | 0% |
| `request_close_issue` | 27 | 0 | 0 | 0% |
| `merge_pr` | 26 | 1 | 0 | 3.8% |
| `update_pr` | 20 | 1 | 0 | 5% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `list_pr_review_comments` | 18 | 0 | 0 | 0% |
| `launch_sub_agent` | 10 | 0 | 0 | 0% |
| `search_issues` | 9 | 0 | 0 | 0% |
| `list_prs` | 7 | 0 | 0 | 0% |
| `create_root_issue` | 6 | 1 | 0 | 16.7% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `search_remote_code` | 4 | 2 | 0 | 50% |
| `sync_branch` | 4 | 1 | 0 | 25% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,909 | 73.5% |
| `edit` | 403 | 15.5% |
| `search` | 187 | 7.2% |
| `open` | 70 | 2.7% |
| `verify` | 30 | 1.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 55 | 91.7% |
| `web-search` | 3 | 5% |
| `invariant-shape` | 1 | 1.7% |
| `pipeline-setup` | 1 | 1.7% |

## Last 30 days

132 sessions.

**Ran to an end without a report:** 44 of 132 sessions whose last run the core recorded as `completed` — 33.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**168,591,804 tokens** over 110 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,009,147 | 3,326,074 | 6,740,847 | 8,817,782 | 168,591,804 |
| messages per session | 96 | 198 | 311 | 355 | 14,485 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 52 | 39.4% |
| `reviewer` | 42 | 31.8% |
| `engineer` | 38 | 28.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,093 | 98 | 54 | 3.2% |
| `read` | 1,555 | 15 | 1 | 1% |
| `grep` | 937 | 14 | 1 | 1.5% |
| `edit` | 531 | 10 | 0 | 1.9% |
| `list` | 183 | 1 | 0 | 0.5% |
| `write` | 115 | 7 | 0 | 6.1% |
| `get_pr` | 99 | 2 | 0 | 2% |
| `get_issue_comments` | 94 | 0 | 0 | 0% |
| `fetch` | 88 | 9 | 0 | 10.2% |
| `commit_and_push` | 86 | 5 | 0 | 5.8% |
| `load_skill` | 82 | 0 | 0 | 0% |
| `get_issue` | 81 | 0 | 0 | 0% |
| `get_check_runs` | 78 | 3 | 0 | 3.8% |
| `glob` | 69 | 0 | 0 | 0% |
| `create_pr` | 63 | 4 | 0 | 6.3% |
| `check_merge_readiness` | 61 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_pr_reviews` | 46 | 0 | 0 | 0% |
| `get_branch` | 41 | 0 | 0 | 0% |
| `get_pr_diff` | 39 | 1 | 0 | 2.6% |
| `request_close_issue` | 34 | 1 | 0 | 2.9% |
| `merge_pr` | 29 | 1 | 0 | 3.4% |
| `update_pr` | 29 | 4 | 0 | 13.8% |
| `list_pr_review_comments` | 25 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 11 | 0 | 0 | 0% |
| `launch_sub_agent` | 10 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `search_remote_code` | 6 | 3 | 0 | 50% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,302 | 74.4% |
| `edit` | 447 | 14.5% |
| `search` | 213 | 6.9% |
| `open` | 89 | 2.9% |
| `verify` | 42 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 74 | 90.2% |
| `environment` | 3 | 3.7% |
| `web-search` | 3 | 3.7% |
| `invariant-shape` | 1 | 1.2% |
| `pipeline-setup` | 1 | 1.2% |

## Last year

132 sessions.

**Ran to an end without a report:** 44 of 132 sessions whose last run the core recorded as `completed` — 33.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**168,591,804 tokens** over 110 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,009,147 | 3,326,074 | 6,740,847 | 8,817,782 | 168,591,804 |
| messages per session | 96 | 198 | 311 | 355 | 14,485 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 52 | 39.4% |
| `reviewer` | 42 | 31.8% |
| `engineer` | 38 | 28.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,093 | 98 | 54 | 3.2% |
| `read` | 1,555 | 15 | 1 | 1% |
| `grep` | 937 | 14 | 1 | 1.5% |
| `edit` | 531 | 10 | 0 | 1.9% |
| `list` | 183 | 1 | 0 | 0.5% |
| `write` | 115 | 7 | 0 | 6.1% |
| `get_pr` | 99 | 2 | 0 | 2% |
| `get_issue_comments` | 94 | 0 | 0 | 0% |
| `fetch` | 88 | 9 | 0 | 10.2% |
| `commit_and_push` | 86 | 5 | 0 | 5.8% |
| `load_skill` | 82 | 0 | 0 | 0% |
| `get_issue` | 81 | 0 | 0 | 0% |
| `get_check_runs` | 78 | 3 | 0 | 3.8% |
| `glob` | 69 | 0 | 0 | 0% |
| `create_pr` | 63 | 4 | 0 | 6.3% |
| `check_merge_readiness` | 61 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_pr_reviews` | 46 | 0 | 0 | 0% |
| `get_branch` | 41 | 0 | 0 | 0% |
| `get_pr_diff` | 39 | 1 | 0 | 2.6% |
| `request_close_issue` | 34 | 1 | 0 | 2.9% |
| `merge_pr` | 29 | 1 | 0 | 3.4% |
| `update_pr` | 29 | 4 | 0 | 13.8% |
| `list_pr_review_comments` | 25 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 11 | 0 | 0 | 0% |
| `launch_sub_agent` | 10 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `search_remote_code` | 6 | 3 | 0 | 50% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,302 | 74.4% |
| `edit` | 447 | 14.5% |
| `search` | 213 | 6.9% |
| `open` | 89 | 2.9% |
| `verify` | 42 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 74 | 90.2% |
| `environment` | 3 | 3.7% |
| `web-search` | 3 | 3.7% |
| `invariant-shape` | 1 | 1.2% |
| `pipeline-setup` | 1 | 1.2% |

## All time

141 sessions.

**Ran to an end without a report:** 44 of 132 sessions whose last run the core recorded as `completed` — 33.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 9 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**168,591,804 tokens** over 110 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,009,147 | 3,326,074 | 6,740,847 | 8,817,782 | 168,591,804 |
| messages per session | 91 | 197 | 311 | 355 | 14,519 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 52 | 36.9% |
| `engineer` | 45 | 31.9% |
| `reviewer` | 43 | 30.5% |
| `automaton` | 1 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,093 | 98 | 54 | 3.2% |
| `read` | 1,555 | 15 | 1 | 1% |
| `grep` | 937 | 14 | 1 | 1.5% |
| `edit` | 531 | 10 | 0 | 1.9% |
| `list` | 183 | 1 | 0 | 0.5% |
| `write` | 115 | 7 | 0 | 6.1% |
| `get_pr` | 99 | 2 | 0 | 2% |
| `get_issue_comments` | 94 | 0 | 0 | 0% |
| `fetch` | 88 | 9 | 0 | 10.2% |
| `commit_and_push` | 86 | 5 | 0 | 5.8% |
| `load_skill` | 82 | 0 | 0 | 0% |
| `get_issue` | 81 | 0 | 0 | 0% |
| `get_check_runs` | 78 | 3 | 0 | 3.8% |
| `glob` | 69 | 0 | 0 | 0% |
| `create_pr` | 63 | 4 | 0 | 6.3% |
| `check_merge_readiness` | 61 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_pr_reviews` | 46 | 0 | 0 | 0% |
| `get_branch` | 41 | 0 | 0 | 0% |
| `get_pr_diff` | 39 | 1 | 0 | 2.6% |
| `request_close_issue` | 34 | 1 | 0 | 2.9% |
| `merge_pr` | 29 | 1 | 0 | 3.4% |
| `update_pr` | 29 | 4 | 0 | 13.8% |
| `list_pr_review_comments` | 25 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 11 | 0 | 0 | 0% |
| `launch_sub_agent` | 10 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `search_remote_code` | 6 | 3 | 0 | 50% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,302 | 74.4% |
| `edit` | 447 | 14.5% |
| `search` | 213 | 6.9% |
| `open` | 89 | 2.9% |
| `verify` | 42 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 74 | 90.2% |
| `environment` | 3 | 3.7% |
| `web-search` | 3 | 3.7% |
| `invariant-shape` | 1 | 1.2% |
| `pipeline-setup` | 1 | 1.2% |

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

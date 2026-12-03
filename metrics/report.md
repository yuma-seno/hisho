# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-03.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 52 | 1.9% | 229 | 4,313 | 19 | 14.2 |
| Last 30 days | 52 | 1.9% | 229 | 4,313 | 19 | 14.2 |
| Last year | 52 | 1.9% | 229 | 4,313 | 19 | 14.2 |
| All time | 52 | 1.9% | 229 | 4,313 | 19 | 14.2 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 51 |
| `stopped` | 1 |

## Last 7 days

34 sessions.

**Ran to an end without a report:** 5 of 34 sessions whose last run the core recorded as `completed` — 14.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**42,835,972 tokens** over 29 runs that reported them, **98.2% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,394,310 | 6,740,847 | 6,740,847 | 42,835,972 |
| messages per session | 77 | 180 | 236 | 236 | 3,249 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 15 | 44.1% |
| `atomaton` | 14 | 41.2% |
| `engineer` | 5 | 14.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 598 | 28 | 26 | 4.7% |
| `read` | 360 | 7 | 1 | 1.9% |
| `grep` | 247 | 5 | 1 | 2% |
| `edit` | 110 | 4 | 0 | 3.6% |
| `list` | 77 | 1 | 0 | 1.3% |
| `fetch` | 58 | 8 | 0 | 13.8% |
| `get_pr` | 36 | 1 | 0 | 2.8% |
| `write` | 34 | 5 | 0 | 14.7% |
| `get_check_runs` | 30 | 2 | 0 | 6.7% |
| `load_skill` | 29 | 0 | 0 | 0% |
| `get_issue_comments` | 28 | 0 | 0 | 0% |
| `commit_and_push` | 24 | 4 | 0 | 16.7% |
| `get_issue` | 19 | 0 | 0 | 0% |
| `glob` | 19 | 0 | 0 | 0% |
| `check_merge_readiness` | 17 | 0 | 0 | 0% |
| `get_pr_reviews` | 15 | 0 | 0 | 0% |
| `create_pr` | 12 | 0 | 0 | 0% |
| `get_branch` | 12 | 0 | 0 | 0% |
| `update_pr` | 11 | 3 | 0 | 27.3% |
| `list_pr_review_comments` | 9 | 0 | 0 | 0% |
| `create_root_issue` | 7 | 1 | 0 | 14.3% |
| `request_close_issue` | 7 | 1 | 0 | 14.3% |
| `get_pr_diff` | 6 | 0 | 0 | 0% |
| `list_prs` | 5 | 0 | 0 | 0% |
| `merge_pr` | 3 | 0 | 0 | 0% |
| `search_code` | 3 | 0 | 0 | 0% |
| `search_issues` | 3 | 0 | 0 | 0% |
| `create_sub_issue` | 2 | 0 | 0 | 0% |
| `launch_sub_agent` | 2 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 1 | 0 | 50% |
| `attach_file` | 1 | 1 | 0 | 100% |
| `delegate` | 1 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `merge_base_into_branch` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `sync_branch` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 476 | 79.6% |
| `edit` | 51 | 8.5% |
| `search` | 31 | 5.2% |
| `open` | 24 | 4% |
| `verify` | 16 | 2.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 25 | 86.2% |
| `environment` | 3 | 10.3% |
| `web-search` | 1 | 3.4% |

## Last 30 days

34 sessions.

**Ran to an end without a report:** 5 of 34 sessions whose last run the core recorded as `completed` — 14.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**42,835,972 tokens** over 29 runs that reported them, **98.2% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,394,310 | 6,740,847 | 6,740,847 | 42,835,972 |
| messages per session | 77 | 180 | 236 | 236 | 3,249 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 15 | 44.1% |
| `atomaton` | 14 | 41.2% |
| `engineer` | 5 | 14.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 598 | 28 | 26 | 4.7% |
| `read` | 360 | 7 | 1 | 1.9% |
| `grep` | 247 | 5 | 1 | 2% |
| `edit` | 110 | 4 | 0 | 3.6% |
| `list` | 77 | 1 | 0 | 1.3% |
| `fetch` | 58 | 8 | 0 | 13.8% |
| `get_pr` | 36 | 1 | 0 | 2.8% |
| `write` | 34 | 5 | 0 | 14.7% |
| `get_check_runs` | 30 | 2 | 0 | 6.7% |
| `load_skill` | 29 | 0 | 0 | 0% |
| `get_issue_comments` | 28 | 0 | 0 | 0% |
| `commit_and_push` | 24 | 4 | 0 | 16.7% |
| `get_issue` | 19 | 0 | 0 | 0% |
| `glob` | 19 | 0 | 0 | 0% |
| `check_merge_readiness` | 17 | 0 | 0 | 0% |
| `get_pr_reviews` | 15 | 0 | 0 | 0% |
| `create_pr` | 12 | 0 | 0 | 0% |
| `get_branch` | 12 | 0 | 0 | 0% |
| `update_pr` | 11 | 3 | 0 | 27.3% |
| `list_pr_review_comments` | 9 | 0 | 0 | 0% |
| `create_root_issue` | 7 | 1 | 0 | 14.3% |
| `request_close_issue` | 7 | 1 | 0 | 14.3% |
| `get_pr_diff` | 6 | 0 | 0 | 0% |
| `list_prs` | 5 | 0 | 0 | 0% |
| `merge_pr` | 3 | 0 | 0 | 0% |
| `search_code` | 3 | 0 | 0 | 0% |
| `search_issues` | 3 | 0 | 0 | 0% |
| `create_sub_issue` | 2 | 0 | 0 | 0% |
| `launch_sub_agent` | 2 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 1 | 0 | 50% |
| `attach_file` | 1 | 1 | 0 | 100% |
| `delegate` | 1 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `merge_base_into_branch` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `sync_branch` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 476 | 79.6% |
| `edit` | 51 | 8.5% |
| `search` | 31 | 5.2% |
| `open` | 24 | 4% |
| `verify` | 16 | 2.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 25 | 86.2% |
| `environment` | 3 | 10.3% |
| `web-search` | 1 | 3.4% |

## Last year

34 sessions.

**Ran to an end without a report:** 5 of 34 sessions whose last run the core recorded as `completed` — 14.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**42,835,972 tokens** over 29 runs that reported them, **98.2% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,394,310 | 6,740,847 | 6,740,847 | 42,835,972 |
| messages per session | 77 | 180 | 236 | 236 | 3,249 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 15 | 44.1% |
| `atomaton` | 14 | 41.2% |
| `engineer` | 5 | 14.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 598 | 28 | 26 | 4.7% |
| `read` | 360 | 7 | 1 | 1.9% |
| `grep` | 247 | 5 | 1 | 2% |
| `edit` | 110 | 4 | 0 | 3.6% |
| `list` | 77 | 1 | 0 | 1.3% |
| `fetch` | 58 | 8 | 0 | 13.8% |
| `get_pr` | 36 | 1 | 0 | 2.8% |
| `write` | 34 | 5 | 0 | 14.7% |
| `get_check_runs` | 30 | 2 | 0 | 6.7% |
| `load_skill` | 29 | 0 | 0 | 0% |
| `get_issue_comments` | 28 | 0 | 0 | 0% |
| `commit_and_push` | 24 | 4 | 0 | 16.7% |
| `get_issue` | 19 | 0 | 0 | 0% |
| `glob` | 19 | 0 | 0 | 0% |
| `check_merge_readiness` | 17 | 0 | 0 | 0% |
| `get_pr_reviews` | 15 | 0 | 0 | 0% |
| `create_pr` | 12 | 0 | 0 | 0% |
| `get_branch` | 12 | 0 | 0 | 0% |
| `update_pr` | 11 | 3 | 0 | 27.3% |
| `list_pr_review_comments` | 9 | 0 | 0 | 0% |
| `create_root_issue` | 7 | 1 | 0 | 14.3% |
| `request_close_issue` | 7 | 1 | 0 | 14.3% |
| `get_pr_diff` | 6 | 0 | 0 | 0% |
| `list_prs` | 5 | 0 | 0 | 0% |
| `merge_pr` | 3 | 0 | 0 | 0% |
| `search_code` | 3 | 0 | 0 | 0% |
| `search_issues` | 3 | 0 | 0 | 0% |
| `create_sub_issue` | 2 | 0 | 0 | 0% |
| `launch_sub_agent` | 2 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 1 | 0 | 50% |
| `attach_file` | 1 | 1 | 0 | 100% |
| `delegate` | 1 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `merge_base_into_branch` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `sync_branch` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 476 | 79.6% |
| `edit` | 51 | 8.5% |
| `search` | 31 | 5.2% |
| `open` | 24 | 4% |
| `verify` | 16 | 2.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 25 | 86.2% |
| `environment` | 3 | 10.3% |
| `web-search` | 1 | 3.4% |

## All time

34 sessions.

**Ran to an end without a report:** 5 of 34 sessions whose last run the core recorded as `completed` — 14.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**42,835,972 tokens** over 29 runs that reported them, **98.2% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,394,310 | 6,740,847 | 6,740,847 | 42,835,972 |
| messages per session | 77 | 180 | 236 | 236 | 3,249 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 15 | 44.1% |
| `atomaton` | 14 | 41.2% |
| `engineer` | 5 | 14.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 598 | 28 | 26 | 4.7% |
| `read` | 360 | 7 | 1 | 1.9% |
| `grep` | 247 | 5 | 1 | 2% |
| `edit` | 110 | 4 | 0 | 3.6% |
| `list` | 77 | 1 | 0 | 1.3% |
| `fetch` | 58 | 8 | 0 | 13.8% |
| `get_pr` | 36 | 1 | 0 | 2.8% |
| `write` | 34 | 5 | 0 | 14.7% |
| `get_check_runs` | 30 | 2 | 0 | 6.7% |
| `load_skill` | 29 | 0 | 0 | 0% |
| `get_issue_comments` | 28 | 0 | 0 | 0% |
| `commit_and_push` | 24 | 4 | 0 | 16.7% |
| `get_issue` | 19 | 0 | 0 | 0% |
| `glob` | 19 | 0 | 0 | 0% |
| `check_merge_readiness` | 17 | 0 | 0 | 0% |
| `get_pr_reviews` | 15 | 0 | 0 | 0% |
| `create_pr` | 12 | 0 | 0 | 0% |
| `get_branch` | 12 | 0 | 0 | 0% |
| `update_pr` | 11 | 3 | 0 | 27.3% |
| `list_pr_review_comments` | 9 | 0 | 0 | 0% |
| `create_root_issue` | 7 | 1 | 0 | 14.3% |
| `request_close_issue` | 7 | 1 | 0 | 14.3% |
| `get_pr_diff` | 6 | 0 | 0 | 0% |
| `list_prs` | 5 | 0 | 0 | 0% |
| `merge_pr` | 3 | 0 | 0 | 0% |
| `search_code` | 3 | 0 | 0 | 0% |
| `search_issues` | 3 | 0 | 0 | 0% |
| `create_sub_issue` | 2 | 0 | 0 | 0% |
| `launch_sub_agent` | 2 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 1 | 0 | 50% |
| `attach_file` | 1 | 1 | 0 | 100% |
| `delegate` | 1 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `merge_base_into_branch` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `sync_branch` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 476 | 79.6% |
| `edit` | 51 | 8.5% |
| `search` | 31 | 5.2% |
| `open` | 24 | 4% |
| `verify` | 16 | 2.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 25 | 86.2% |
| `environment` | 3 | 10.3% |
| `web-search` | 1 | 3.4% |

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
- `pipeline-setup`
- `secrets-in-a-check`

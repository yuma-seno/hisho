# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-04.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 76 | 1.3% | 199 | 4,313 | 16 | 11.3 |
| Last 30 days | 76 | 1.3% | 199 | 4,313 | 16 | 11.3 |
| Last year | 76 | 1.3% | 199 | 4,313 | 16 | 11.3 |
| All time | 76 | 1.3% | 199 | 4,313 | 16 | 11.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 75 |
| `stopped` | 1 |

## Last 7 days

45 sessions.

**Ran to an end without a report:** 5 of 45 sessions whose last run the core recorded as `completed` — 11.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**58,791,734 tokens** over 43 runs that reported them, **98.3% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 2,563,450 | 6,740,847 | 6,740,847 | 58,791,734 |
| messages per session | 77 | 193 | 236 | 236 | 4,272 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 20 | 44.4% |
| `reviewer` | 18 | 40% |
| `engineer` | 7 | 15.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 762 | 34 | 29 | 4.5% |
| `read` | 486 | 8 | 1 | 1.6% |
| `grep` | 310 | 5 | 1 | 1.6% |
| `edit` | 138 | 4 | 0 | 2.9% |
| `list` | 106 | 1 | 0 | 0.9% |
| `fetch` | 75 | 8 | 0 | 10.7% |
| `get_pr` | 47 | 2 | 0 | 4.3% |
| `write` | 41 | 5 | 0 | 12.2% |
| `get_issue_comments` | 39 | 0 | 0 | 0% |
| `get_check_runs` | 38 | 3 | 0 | 7.9% |
| `load_skill` | 36 | 0 | 0 | 0% |
| `commit_and_push` | 30 | 5 | 0 | 16.7% |
| `get_issue` | 25 | 0 | 0 | 0% |
| `check_merge_readiness` | 24 | 0 | 0 | 0% |
| `glob` | 21 | 0 | 0 | 0% |
| `get_pr_reviews` | 19 | 0 | 0 | 0% |
| `get_branch` | 18 | 0 | 0 | 0% |
| `create_pr` | 15 | 0 | 0 | 0% |
| `update_pr` | 15 | 4 | 0 | 26.7% |
| `list_pr_review_comments` | 11 | 0 | 0 | 0% |
| `get_pr_diff` | 10 | 1 | 0 | 10% |
| `request_close_issue` | 10 | 1 | 0 | 10% |
| `create_root_issue` | 9 | 2 | 0 | 22.2% |
| `list_prs` | 7 | 0 | 0 | 0% |
| `search_code` | 6 | 0 | 0 | 0% |
| `merge_pr` | 5 | 0 | 0 | 0% |
| `search_issues` | 5 | 0 | 0 | 0% |
| `create_sub_issue` | 4 | 1 | 0 | 25% |
| `launch_sub_agent` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 3 | 1 | 0 | 33.3% |
| `delegate` | 2 | 0 | 0 | 0% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `sync_branch` | 2 | 0 | 0 | 0% |
| `attach_file` | 1 | 1 | 0 | 100% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 579 | 76% |
| `edit` | 74 | 9.7% |
| `search` | 59 | 7.7% |
| `open` | 31 | 4.1% |
| `verify` | 19 | 2.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 31 | 86.1% |
| `environment` | 3 | 8.3% |
| `web-search` | 2 | 5.6% |

## Last 30 days

45 sessions.

**Ran to an end without a report:** 5 of 45 sessions whose last run the core recorded as `completed` — 11.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**58,791,734 tokens** over 43 runs that reported them, **98.3% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 2,563,450 | 6,740,847 | 6,740,847 | 58,791,734 |
| messages per session | 77 | 193 | 236 | 236 | 4,272 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 20 | 44.4% |
| `reviewer` | 18 | 40% |
| `engineer` | 7 | 15.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 762 | 34 | 29 | 4.5% |
| `read` | 486 | 8 | 1 | 1.6% |
| `grep` | 310 | 5 | 1 | 1.6% |
| `edit` | 138 | 4 | 0 | 2.9% |
| `list` | 106 | 1 | 0 | 0.9% |
| `fetch` | 75 | 8 | 0 | 10.7% |
| `get_pr` | 47 | 2 | 0 | 4.3% |
| `write` | 41 | 5 | 0 | 12.2% |
| `get_issue_comments` | 39 | 0 | 0 | 0% |
| `get_check_runs` | 38 | 3 | 0 | 7.9% |
| `load_skill` | 36 | 0 | 0 | 0% |
| `commit_and_push` | 30 | 5 | 0 | 16.7% |
| `get_issue` | 25 | 0 | 0 | 0% |
| `check_merge_readiness` | 24 | 0 | 0 | 0% |
| `glob` | 21 | 0 | 0 | 0% |
| `get_pr_reviews` | 19 | 0 | 0 | 0% |
| `get_branch` | 18 | 0 | 0 | 0% |
| `create_pr` | 15 | 0 | 0 | 0% |
| `update_pr` | 15 | 4 | 0 | 26.7% |
| `list_pr_review_comments` | 11 | 0 | 0 | 0% |
| `get_pr_diff` | 10 | 1 | 0 | 10% |
| `request_close_issue` | 10 | 1 | 0 | 10% |
| `create_root_issue` | 9 | 2 | 0 | 22.2% |
| `list_prs` | 7 | 0 | 0 | 0% |
| `search_code` | 6 | 0 | 0 | 0% |
| `merge_pr` | 5 | 0 | 0 | 0% |
| `search_issues` | 5 | 0 | 0 | 0% |
| `create_sub_issue` | 4 | 1 | 0 | 25% |
| `launch_sub_agent` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 3 | 1 | 0 | 33.3% |
| `delegate` | 2 | 0 | 0 | 0% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `sync_branch` | 2 | 0 | 0 | 0% |
| `attach_file` | 1 | 1 | 0 | 100% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 579 | 76% |
| `edit` | 74 | 9.7% |
| `search` | 59 | 7.7% |
| `open` | 31 | 4.1% |
| `verify` | 19 | 2.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 31 | 86.1% |
| `environment` | 3 | 8.3% |
| `web-search` | 2 | 5.6% |

## Last year

45 sessions.

**Ran to an end without a report:** 5 of 45 sessions whose last run the core recorded as `completed` — 11.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**58,791,734 tokens** over 43 runs that reported them, **98.3% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 2,563,450 | 6,740,847 | 6,740,847 | 58,791,734 |
| messages per session | 77 | 193 | 236 | 236 | 4,272 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 20 | 44.4% |
| `reviewer` | 18 | 40% |
| `engineer` | 7 | 15.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 762 | 34 | 29 | 4.5% |
| `read` | 486 | 8 | 1 | 1.6% |
| `grep` | 310 | 5 | 1 | 1.6% |
| `edit` | 138 | 4 | 0 | 2.9% |
| `list` | 106 | 1 | 0 | 0.9% |
| `fetch` | 75 | 8 | 0 | 10.7% |
| `get_pr` | 47 | 2 | 0 | 4.3% |
| `write` | 41 | 5 | 0 | 12.2% |
| `get_issue_comments` | 39 | 0 | 0 | 0% |
| `get_check_runs` | 38 | 3 | 0 | 7.9% |
| `load_skill` | 36 | 0 | 0 | 0% |
| `commit_and_push` | 30 | 5 | 0 | 16.7% |
| `get_issue` | 25 | 0 | 0 | 0% |
| `check_merge_readiness` | 24 | 0 | 0 | 0% |
| `glob` | 21 | 0 | 0 | 0% |
| `get_pr_reviews` | 19 | 0 | 0 | 0% |
| `get_branch` | 18 | 0 | 0 | 0% |
| `create_pr` | 15 | 0 | 0 | 0% |
| `update_pr` | 15 | 4 | 0 | 26.7% |
| `list_pr_review_comments` | 11 | 0 | 0 | 0% |
| `get_pr_diff` | 10 | 1 | 0 | 10% |
| `request_close_issue` | 10 | 1 | 0 | 10% |
| `create_root_issue` | 9 | 2 | 0 | 22.2% |
| `list_prs` | 7 | 0 | 0 | 0% |
| `search_code` | 6 | 0 | 0 | 0% |
| `merge_pr` | 5 | 0 | 0 | 0% |
| `search_issues` | 5 | 0 | 0 | 0% |
| `create_sub_issue` | 4 | 1 | 0 | 25% |
| `launch_sub_agent` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 3 | 1 | 0 | 33.3% |
| `delegate` | 2 | 0 | 0 | 0% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `sync_branch` | 2 | 0 | 0 | 0% |
| `attach_file` | 1 | 1 | 0 | 100% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 579 | 76% |
| `edit` | 74 | 9.7% |
| `search` | 59 | 7.7% |
| `open` | 31 | 4.1% |
| `verify` | 19 | 2.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 31 | 86.1% |
| `environment` | 3 | 8.3% |
| `web-search` | 2 | 5.6% |

## All time

46 sessions.

**Ran to an end without a report:** 5 of 45 sessions whose last run the core recorded as `completed` — 11.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 1 session with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**58,791,734 tokens** over 43 runs that reported them, **98.3% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 2,563,450 | 6,740,847 | 6,740,847 | 58,791,734 |
| messages per session | 77 | 193 | 236 | 236 | 4,275 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 20 | 43.5% |
| `reviewer` | 18 | 39.1% |
| `engineer` | 8 | 17.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 762 | 34 | 29 | 4.5% |
| `read` | 486 | 8 | 1 | 1.6% |
| `grep` | 310 | 5 | 1 | 1.6% |
| `edit` | 138 | 4 | 0 | 2.9% |
| `list` | 106 | 1 | 0 | 0.9% |
| `fetch` | 75 | 8 | 0 | 10.7% |
| `get_pr` | 47 | 2 | 0 | 4.3% |
| `write` | 41 | 5 | 0 | 12.2% |
| `get_issue_comments` | 39 | 0 | 0 | 0% |
| `get_check_runs` | 38 | 3 | 0 | 7.9% |
| `load_skill` | 36 | 0 | 0 | 0% |
| `commit_and_push` | 30 | 5 | 0 | 16.7% |
| `get_issue` | 25 | 0 | 0 | 0% |
| `check_merge_readiness` | 24 | 0 | 0 | 0% |
| `glob` | 21 | 0 | 0 | 0% |
| `get_pr_reviews` | 19 | 0 | 0 | 0% |
| `get_branch` | 18 | 0 | 0 | 0% |
| `create_pr` | 15 | 0 | 0 | 0% |
| `update_pr` | 15 | 4 | 0 | 26.7% |
| `list_pr_review_comments` | 11 | 0 | 0 | 0% |
| `get_pr_diff` | 10 | 1 | 0 | 10% |
| `request_close_issue` | 10 | 1 | 0 | 10% |
| `create_root_issue` | 9 | 2 | 0 | 22.2% |
| `list_prs` | 7 | 0 | 0 | 0% |
| `search_code` | 6 | 0 | 0 | 0% |
| `merge_pr` | 5 | 0 | 0 | 0% |
| `search_issues` | 5 | 0 | 0 | 0% |
| `create_sub_issue` | 4 | 1 | 0 | 25% |
| `launch_sub_agent` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 3 | 1 | 0 | 33.3% |
| `delegate` | 2 | 0 | 0 | 0% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `sync_branch` | 2 | 0 | 0 | 0% |
| `attach_file` | 1 | 1 | 0 | 100% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 579 | 76% |
| `edit` | 74 | 9.7% |
| `search` | 59 | 7.7% |
| `open` | 31 | 4.1% |
| `verify` | 19 | 2.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 31 | 86.1% |
| `environment` | 3 | 8.3% |
| `web-search` | 2 | 5.6% |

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
- `invariant-shape`
- `on-demand-audit`
- `pipeline-setup`
- `secrets-in-a-check`

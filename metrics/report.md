# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-02.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 35 | 0% | 199 | 4,313 | 16 | 9.5 |
| Last 30 days | 35 | 0% | 199 | 4,313 | 16 | 9.5 |
| Last year | 35 | 0% | 199 | 4,313 | 16 | 9.5 |
| All time | 35 | 0% | 199 | 4,313 | 16 | 9.5 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 35 |

## Last 7 days

24 sessions.

**Ran to an end without a report:** 5 of 24 sessions whose last run the core recorded as `completed` — 20.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**27,518,057 tokens** over 20 runs that reported them, **97.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**88.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,394,310 | 6,134,826 | 6,134,826 | 27,518,057 |
| messages per session | 77 | 178 | 213 | 213 | 2,192 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 10 | 41.7% |
| `reviewer` | 10 | 41.7% |
| `engineer` | 4 | 16.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 424 | 19 | 16 | 4.5% |
| `read` | 240 | 4 | 0 | 1.7% |
| `grep` | 134 | 1 | 0 | 0.7% |
| `edit` | 92 | 3 | 0 | 3.3% |
| `list` | 50 | 1 | 0 | 2% |
| `fetch` | 48 | 5 | 0 | 10.4% |
| `write` | 27 | 5 | 0 | 18.5% |
| `load_skill` | 24 | 0 | 0 | 0% |
| `get_check_runs` | 22 | 2 | 0 | 9.1% |
| `get_pr` | 20 | 1 | 0 | 5% |
| `commit_and_push` | 18 | 4 | 0 | 22.2% |
| `get_issue_comments` | 17 | 0 | 0 | 0% |
| `glob` | 14 | 0 | 0 | 0% |
| `get_issue` | 12 | 0 | 0 | 0% |
| `check_merge_readiness` | 10 | 0 | 0 | 0% |
| `create_pr` | 9 | 0 | 0 | 0% |
| `get_pr_reviews` | 9 | 0 | 0 | 0% |
| `get_branch` | 7 | 0 | 0 | 0% |
| `list_pr_review_comments` | 7 | 0 | 0 | 0% |
| `update_pr` | 6 | 1 | 0 | 16.7% |
| `create_root_issue` | 4 | 1 | 0 | 25% |
| `get_pr_diff` | 4 | 0 | 0 | 0% |
| `list_prs` | 4 | 0 | 0 | 0% |
| `request_close_issue` | 3 | 0 | 0 | 0% |
| `create_sub_issue` | 2 | 0 | 0 | 0% |
| `launch_sub_agent` | 2 | 0 | 0 | 0% |
| `merge_pr` | 2 | 0 | 0 | 0% |
| `attach_file` | 1 | 1 | 0 | 100% |
| `delegate` | 1 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `search_remote_code` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 337 | 79.5% |
| `edit` | 35 | 8.3% |
| `search` | 20 | 4.7% |
| `open` | 19 | 4.5% |
| `verify` | 13 | 3.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 20 | 83.3% |
| `environment` | 3 | 12.5% |
| `web-search` | 1 | 4.2% |

## Last 30 days

24 sessions.

**Ran to an end without a report:** 5 of 24 sessions whose last run the core recorded as `completed` — 20.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**27,518,057 tokens** over 20 runs that reported them, **97.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**88.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,394,310 | 6,134,826 | 6,134,826 | 27,518,057 |
| messages per session | 77 | 178 | 213 | 213 | 2,192 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 10 | 41.7% |
| `reviewer` | 10 | 41.7% |
| `engineer` | 4 | 16.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 424 | 19 | 16 | 4.5% |
| `read` | 240 | 4 | 0 | 1.7% |
| `grep` | 134 | 1 | 0 | 0.7% |
| `edit` | 92 | 3 | 0 | 3.3% |
| `list` | 50 | 1 | 0 | 2% |
| `fetch` | 48 | 5 | 0 | 10.4% |
| `write` | 27 | 5 | 0 | 18.5% |
| `load_skill` | 24 | 0 | 0 | 0% |
| `get_check_runs` | 22 | 2 | 0 | 9.1% |
| `get_pr` | 20 | 1 | 0 | 5% |
| `commit_and_push` | 18 | 4 | 0 | 22.2% |
| `get_issue_comments` | 17 | 0 | 0 | 0% |
| `glob` | 14 | 0 | 0 | 0% |
| `get_issue` | 12 | 0 | 0 | 0% |
| `check_merge_readiness` | 10 | 0 | 0 | 0% |
| `create_pr` | 9 | 0 | 0 | 0% |
| `get_pr_reviews` | 9 | 0 | 0 | 0% |
| `get_branch` | 7 | 0 | 0 | 0% |
| `list_pr_review_comments` | 7 | 0 | 0 | 0% |
| `update_pr` | 6 | 1 | 0 | 16.7% |
| `create_root_issue` | 4 | 1 | 0 | 25% |
| `get_pr_diff` | 4 | 0 | 0 | 0% |
| `list_prs` | 4 | 0 | 0 | 0% |
| `request_close_issue` | 3 | 0 | 0 | 0% |
| `create_sub_issue` | 2 | 0 | 0 | 0% |
| `launch_sub_agent` | 2 | 0 | 0 | 0% |
| `merge_pr` | 2 | 0 | 0 | 0% |
| `attach_file` | 1 | 1 | 0 | 100% |
| `delegate` | 1 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `search_remote_code` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 337 | 79.5% |
| `edit` | 35 | 8.3% |
| `search` | 20 | 4.7% |
| `open` | 19 | 4.5% |
| `verify` | 13 | 3.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 20 | 83.3% |
| `environment` | 3 | 12.5% |
| `web-search` | 1 | 4.2% |

## Last year

24 sessions.

**Ran to an end without a report:** 5 of 24 sessions whose last run the core recorded as `completed` — 20.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**27,518,057 tokens** over 20 runs that reported them, **97.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**88.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,394,310 | 6,134,826 | 6,134,826 | 27,518,057 |
| messages per session | 77 | 178 | 213 | 213 | 2,192 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 10 | 41.7% |
| `reviewer` | 10 | 41.7% |
| `engineer` | 4 | 16.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 424 | 19 | 16 | 4.5% |
| `read` | 240 | 4 | 0 | 1.7% |
| `grep` | 134 | 1 | 0 | 0.7% |
| `edit` | 92 | 3 | 0 | 3.3% |
| `list` | 50 | 1 | 0 | 2% |
| `fetch` | 48 | 5 | 0 | 10.4% |
| `write` | 27 | 5 | 0 | 18.5% |
| `load_skill` | 24 | 0 | 0 | 0% |
| `get_check_runs` | 22 | 2 | 0 | 9.1% |
| `get_pr` | 20 | 1 | 0 | 5% |
| `commit_and_push` | 18 | 4 | 0 | 22.2% |
| `get_issue_comments` | 17 | 0 | 0 | 0% |
| `glob` | 14 | 0 | 0 | 0% |
| `get_issue` | 12 | 0 | 0 | 0% |
| `check_merge_readiness` | 10 | 0 | 0 | 0% |
| `create_pr` | 9 | 0 | 0 | 0% |
| `get_pr_reviews` | 9 | 0 | 0 | 0% |
| `get_branch` | 7 | 0 | 0 | 0% |
| `list_pr_review_comments` | 7 | 0 | 0 | 0% |
| `update_pr` | 6 | 1 | 0 | 16.7% |
| `create_root_issue` | 4 | 1 | 0 | 25% |
| `get_pr_diff` | 4 | 0 | 0 | 0% |
| `list_prs` | 4 | 0 | 0 | 0% |
| `request_close_issue` | 3 | 0 | 0 | 0% |
| `create_sub_issue` | 2 | 0 | 0 | 0% |
| `launch_sub_agent` | 2 | 0 | 0 | 0% |
| `merge_pr` | 2 | 0 | 0 | 0% |
| `attach_file` | 1 | 1 | 0 | 100% |
| `delegate` | 1 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `search_remote_code` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 337 | 79.5% |
| `edit` | 35 | 8.3% |
| `search` | 20 | 4.7% |
| `open` | 19 | 4.5% |
| `verify` | 13 | 3.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 20 | 83.3% |
| `environment` | 3 | 12.5% |
| `web-search` | 1 | 4.2% |

## All time

24 sessions.

**Ran to an end without a report:** 5 of 24 sessions whose last run the core recorded as `completed` — 20.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**27,518,057 tokens** over 20 runs that reported them, **97.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**88.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,394,310 | 6,134,826 | 6,134,826 | 27,518,057 |
| messages per session | 77 | 178 | 213 | 213 | 2,192 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 10 | 41.7% |
| `reviewer` | 10 | 41.7% |
| `engineer` | 4 | 16.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 424 | 19 | 16 | 4.5% |
| `read` | 240 | 4 | 0 | 1.7% |
| `grep` | 134 | 1 | 0 | 0.7% |
| `edit` | 92 | 3 | 0 | 3.3% |
| `list` | 50 | 1 | 0 | 2% |
| `fetch` | 48 | 5 | 0 | 10.4% |
| `write` | 27 | 5 | 0 | 18.5% |
| `load_skill` | 24 | 0 | 0 | 0% |
| `get_check_runs` | 22 | 2 | 0 | 9.1% |
| `get_pr` | 20 | 1 | 0 | 5% |
| `commit_and_push` | 18 | 4 | 0 | 22.2% |
| `get_issue_comments` | 17 | 0 | 0 | 0% |
| `glob` | 14 | 0 | 0 | 0% |
| `get_issue` | 12 | 0 | 0 | 0% |
| `check_merge_readiness` | 10 | 0 | 0 | 0% |
| `create_pr` | 9 | 0 | 0 | 0% |
| `get_pr_reviews` | 9 | 0 | 0 | 0% |
| `get_branch` | 7 | 0 | 0 | 0% |
| `list_pr_review_comments` | 7 | 0 | 0 | 0% |
| `update_pr` | 6 | 1 | 0 | 16.7% |
| `create_root_issue` | 4 | 1 | 0 | 25% |
| `get_pr_diff` | 4 | 0 | 0 | 0% |
| `list_prs` | 4 | 0 | 0 | 0% |
| `request_close_issue` | 3 | 0 | 0 | 0% |
| `create_sub_issue` | 2 | 0 | 0 | 0% |
| `launch_sub_agent` | 2 | 0 | 0 | 0% |
| `merge_pr` | 2 | 0 | 0 | 0% |
| `attach_file` | 1 | 1 | 0 | 100% |
| `delegate` | 1 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `search_remote_code` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 337 | 79.5% |
| `edit` | 35 | 8.3% |
| `search` | 20 | 4.7% |
| `open` | 19 | 4.5% |
| `verify` | 13 | 3.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 20 | 83.3% |
| `environment` | 3 | 12.5% |
| `web-search` | 1 | 4.2% |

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

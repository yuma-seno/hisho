# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-02.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 26 | 0% | 199 | 1,111 | 16 | 10.2 |
| Last 30 days | 26 | 0% | 199 | 1,111 | 16 | 10.2 |
| Last year | 26 | 0% | 199 | 1,111 | 16 | 10.2 |
| All time | 26 | 0% | 199 | 1,111 | 16 | 10.2 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 26 |

## Last 7 days

18 sessions.

**Ran to an end without a report:** 4 of 18 sessions whose last run the core recorded as `completed` — 22.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**18,112,579 tokens** over 15 runs that reported them, **97.8% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**85% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 2,333,989 | 3,394,310 | 3,394,310 | 18,112,579 |
| messages per session | 77 | 162 | 178 | 178 | 1,503 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 8 | 44.4% |
| `atomaton` | 7 | 38.9% |
| `engineer` | 3 | 16.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 249 | 17 | 8 | 6.8% |
| `read` | 197 | 1 | 0 | 0.5% |
| `grep` | 106 | 0 | 0 | 0% |
| `edit` | 61 | 2 | 0 | 3.3% |
| `fetch` | 40 | 4 | 0 | 10% |
| `list` | 33 | 0 | 0 | 0% |
| `load_skill` | 19 | 0 | 0 | 0% |
| `get_check_runs` | 18 | 1 | 0 | 5.6% |
| `get_pr` | 14 | 0 | 0 | 0% |
| `glob` | 14 | 0 | 0 | 0% |
| `get_issue_comments` | 13 | 0 | 0 | 0% |
| `write` | 12 | 4 | 0 | 33.3% |
| `check_merge_readiness` | 8 | 0 | 0 | 0% |
| `commit_and_push` | 8 | 0 | 0 | 0% |
| `get_pr_reviews` | 7 | 0 | 0 | 0% |
| `create_pr` | 6 | 0 | 0 | 0% |
| `get_branch` | 6 | 0 | 0 | 0% |
| `get_issue` | 6 | 0 | 0 | 0% |
| `list_pr_review_comments` | 6 | 0 | 0 | 0% |
| `request_close_issue` | 3 | 0 | 0 | 0% |
| `create_sub_issue` | 2 | 0 | 0 | 0% |
| `get_pr_diff` | 2 | 0 | 0 | 0% |
| `list_prs` | 2 | 0 | 0 | 0% |
| `merge_pr` | 2 | 0 | 0 | 0% |
| `update_pr` | 2 | 0 | 0 | 0% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `delegate` | 1 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `launch_sub_agent` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `search_remote_code` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 193 | 77.5% |
| `edit` | 21 | 8.4% |
| `search` | 14 | 5.6% |
| `open` | 12 | 4.8% |
| `verify` | 9 | 3.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 16 | 84.2% |
| `environment` | 3 | 15.8% |

## Last 30 days

18 sessions.

**Ran to an end without a report:** 4 of 18 sessions whose last run the core recorded as `completed` — 22.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**18,112,579 tokens** over 15 runs that reported them, **97.8% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**85% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 2,333,989 | 3,394,310 | 3,394,310 | 18,112,579 |
| messages per session | 77 | 162 | 178 | 178 | 1,503 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 8 | 44.4% |
| `atomaton` | 7 | 38.9% |
| `engineer` | 3 | 16.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 249 | 17 | 8 | 6.8% |
| `read` | 197 | 1 | 0 | 0.5% |
| `grep` | 106 | 0 | 0 | 0% |
| `edit` | 61 | 2 | 0 | 3.3% |
| `fetch` | 40 | 4 | 0 | 10% |
| `list` | 33 | 0 | 0 | 0% |
| `load_skill` | 19 | 0 | 0 | 0% |
| `get_check_runs` | 18 | 1 | 0 | 5.6% |
| `get_pr` | 14 | 0 | 0 | 0% |
| `glob` | 14 | 0 | 0 | 0% |
| `get_issue_comments` | 13 | 0 | 0 | 0% |
| `write` | 12 | 4 | 0 | 33.3% |
| `check_merge_readiness` | 8 | 0 | 0 | 0% |
| `commit_and_push` | 8 | 0 | 0 | 0% |
| `get_pr_reviews` | 7 | 0 | 0 | 0% |
| `create_pr` | 6 | 0 | 0 | 0% |
| `get_branch` | 6 | 0 | 0 | 0% |
| `get_issue` | 6 | 0 | 0 | 0% |
| `list_pr_review_comments` | 6 | 0 | 0 | 0% |
| `request_close_issue` | 3 | 0 | 0 | 0% |
| `create_sub_issue` | 2 | 0 | 0 | 0% |
| `get_pr_diff` | 2 | 0 | 0 | 0% |
| `list_prs` | 2 | 0 | 0 | 0% |
| `merge_pr` | 2 | 0 | 0 | 0% |
| `update_pr` | 2 | 0 | 0 | 0% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `delegate` | 1 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `launch_sub_agent` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `search_remote_code` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 193 | 77.5% |
| `edit` | 21 | 8.4% |
| `search` | 14 | 5.6% |
| `open` | 12 | 4.8% |
| `verify` | 9 | 3.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 16 | 84.2% |
| `environment` | 3 | 15.8% |

## Last year

18 sessions.

**Ran to an end without a report:** 4 of 18 sessions whose last run the core recorded as `completed` — 22.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**18,112,579 tokens** over 15 runs that reported them, **97.8% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**85% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 2,333,989 | 3,394,310 | 3,394,310 | 18,112,579 |
| messages per session | 77 | 162 | 178 | 178 | 1,503 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 8 | 44.4% |
| `atomaton` | 7 | 38.9% |
| `engineer` | 3 | 16.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 249 | 17 | 8 | 6.8% |
| `read` | 197 | 1 | 0 | 0.5% |
| `grep` | 106 | 0 | 0 | 0% |
| `edit` | 61 | 2 | 0 | 3.3% |
| `fetch` | 40 | 4 | 0 | 10% |
| `list` | 33 | 0 | 0 | 0% |
| `load_skill` | 19 | 0 | 0 | 0% |
| `get_check_runs` | 18 | 1 | 0 | 5.6% |
| `get_pr` | 14 | 0 | 0 | 0% |
| `glob` | 14 | 0 | 0 | 0% |
| `get_issue_comments` | 13 | 0 | 0 | 0% |
| `write` | 12 | 4 | 0 | 33.3% |
| `check_merge_readiness` | 8 | 0 | 0 | 0% |
| `commit_and_push` | 8 | 0 | 0 | 0% |
| `get_pr_reviews` | 7 | 0 | 0 | 0% |
| `create_pr` | 6 | 0 | 0 | 0% |
| `get_branch` | 6 | 0 | 0 | 0% |
| `get_issue` | 6 | 0 | 0 | 0% |
| `list_pr_review_comments` | 6 | 0 | 0 | 0% |
| `request_close_issue` | 3 | 0 | 0 | 0% |
| `create_sub_issue` | 2 | 0 | 0 | 0% |
| `get_pr_diff` | 2 | 0 | 0 | 0% |
| `list_prs` | 2 | 0 | 0 | 0% |
| `merge_pr` | 2 | 0 | 0 | 0% |
| `update_pr` | 2 | 0 | 0 | 0% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `delegate` | 1 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `launch_sub_agent` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `search_remote_code` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 193 | 77.5% |
| `edit` | 21 | 8.4% |
| `search` | 14 | 5.6% |
| `open` | 12 | 4.8% |
| `verify` | 9 | 3.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 16 | 84.2% |
| `environment` | 3 | 15.8% |

## All time

18 sessions.

**Ran to an end without a report:** 4 of 18 sessions whose last run the core recorded as `completed` — 22.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**18,112,579 tokens** over 15 runs that reported them, **97.8% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**85% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 2,333,989 | 3,394,310 | 3,394,310 | 18,112,579 |
| messages per session | 77 | 162 | 178 | 178 | 1,503 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 8 | 44.4% |
| `atomaton` | 7 | 38.9% |
| `engineer` | 3 | 16.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 249 | 17 | 8 | 6.8% |
| `read` | 197 | 1 | 0 | 0.5% |
| `grep` | 106 | 0 | 0 | 0% |
| `edit` | 61 | 2 | 0 | 3.3% |
| `fetch` | 40 | 4 | 0 | 10% |
| `list` | 33 | 0 | 0 | 0% |
| `load_skill` | 19 | 0 | 0 | 0% |
| `get_check_runs` | 18 | 1 | 0 | 5.6% |
| `get_pr` | 14 | 0 | 0 | 0% |
| `glob` | 14 | 0 | 0 | 0% |
| `get_issue_comments` | 13 | 0 | 0 | 0% |
| `write` | 12 | 4 | 0 | 33.3% |
| `check_merge_readiness` | 8 | 0 | 0 | 0% |
| `commit_and_push` | 8 | 0 | 0 | 0% |
| `get_pr_reviews` | 7 | 0 | 0 | 0% |
| `create_pr` | 6 | 0 | 0 | 0% |
| `get_branch` | 6 | 0 | 0 | 0% |
| `get_issue` | 6 | 0 | 0 | 0% |
| `list_pr_review_comments` | 6 | 0 | 0 | 0% |
| `request_close_issue` | 3 | 0 | 0 | 0% |
| `create_sub_issue` | 2 | 0 | 0 | 0% |
| `get_pr_diff` | 2 | 0 | 0 | 0% |
| `list_prs` | 2 | 0 | 0 | 0% |
| `merge_pr` | 2 | 0 | 0 | 0% |
| `update_pr` | 2 | 0 | 0 | 0% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `delegate` | 1 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `launch_sub_agent` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `search_remote_code` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 193 | 77.5% |
| `edit` | 21 | 8.4% |
| `search` | 14 | 5.6% |
| `open` | 12 | 4.8% |
| `verify` | 9 | 3.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 16 | 84.2% |
| `environment` | 3 | 15.8% |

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
- `web-search`

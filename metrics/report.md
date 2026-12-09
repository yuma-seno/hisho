# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-09.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 134 | 3% | 151 | 1,250 | 13 | 10.5 |
| Last 30 days | 186 | 2.7% | 177 | 4,313 | 14 | 10.8 |
| Last year | 186 | 2.7% | 177 | 4,313 | 14 | 10.8 |
| All time | 186 | 2.7% | 177 | 4,313 | 14 | 10.8 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 181 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

78 sessions.

**Ran to an end without a report:** 24 of 78 sessions whose last run the core recorded as `completed` — 30.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**86,050,030 tokens** over 68 runs that reported them, **98.8% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 882,662 | 3,092,031 | 4,270,334 | 4,270,334 | 86,050,030 |
| messages per session | 91 | 193 | 311 | 311 | 7,942 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 35 | 44.9% |
| `reviewer` | 27 | 34.6% |
| `engineer` | 16 | 20.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,482 | 50 | 29 | 3.4% |
| `read` | 897 | 10 | 0 | 1.1% |
| `grep` | 581 | 10 | 0 | 1.7% |
| `edit` | 237 | 5 | 0 | 2.1% |
| `list` | 133 | 1 | 0 | 0.8% |
| `get_issue_comments` | 62 | 0 | 0 | 0% |
| `get_pr` | 57 | 1 | 0 | 1.8% |
| `load_skill` | 52 | 0 | 0 | 0% |
| `get_issue` | 51 | 0 | 0 | 0% |
| `search_code` | 51 | 0 | 0 | 0% |
| `write` | 48 | 1 | 0 | 2.1% |
| `glob` | 47 | 0 | 0 | 0% |
| `commit_and_push` | 46 | 4 | 0 | 8.7% |
| `check_merge_readiness` | 43 | 0 | 0 | 0% |
| `get_check_runs` | 40 | 1 | 0 | 2.5% |
| `create_pr` | 35 | 4 | 0 | 11.4% |
| `fetch` | 32 | 2 | 0 | 6.3% |
| `get_pr_reviews` | 32 | 0 | 0 | 0% |
| `get_pr_diff` | 30 | 1 | 0 | 3.3% |
| `get_branch` | 26 | 0 | 0 | 0% |
| `request_close_issue` | 24 | 0 | 0 | 0% |
| `merge_pr` | 23 | 1 | 0 | 4.3% |
| `create_sub_issue` | 16 | 2 | 0 | 12.5% |
| `list_pr_review_comments` | 16 | 0 | 0 | 0% |
| `update_pr` | 14 | 1 | 0 | 7.1% |
| `launch_sub_agent` | 9 | 0 | 0 | 0% |
| `search_issues` | 9 | 0 | 0 | 0% |
| `create_root_issue` | 6 | 1 | 0 | 16.7% |
| `list_prs` | 6 | 0 | 0 | 0% |
| `delegate` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `sync_branch` | 4 | 1 | 0 | 25% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 3 | 1 | 0 | 33.3% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `merge_base_into_branch` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,022 | 69% |
| `edit` | 226 | 15.2% |
| `search` | 156 | 10.5% |
| `open` | 57 | 3.8% |
| `verify` | 21 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 48 | 92.3% |
| `web-search` | 2 | 3.8% |
| `invariant-shape` | 1 | 1.9% |
| `pipeline-setup` | 1 | 1.9% |

## Last 30 days

105 sessions.

**Ran to an end without a report:** 27 of 105 sessions whose last run the core recorded as `completed` — 25.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**128,161,398 tokens** over 95 runs that reported them, **98.6% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 898,621 | 3,092,031 | 6,740,847 | 6,740,847 | 128,161,398 |
| messages per session | 87 | 193 | 255 | 311 | 10,513 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 46 | 43.8% |
| `reviewer` | 38 | 36.2% |
| `engineer` | 21 | 20% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,976 | 77 | 48 | 3.9% |
| `read` | 1,165 | 13 | 1 | 1.1% |
| `grep` | 774 | 14 | 1 | 1.8% |
| `edit` | 334 | 8 | 0 | 2.4% |
| `list` | 178 | 1 | 0 | 0.6% |
| `get_pr` | 86 | 2 | 0 | 2.3% |
| `get_issue_comments` | 82 | 0 | 0 | 0% |
| `fetch` | 81 | 8 | 0 | 9.9% |
| `load_skill` | 74 | 0 | 0 | 0% |
| `write` | 72 | 5 | 0 | 6.9% |
| `get_check_runs` | 66 | 3 | 0 | 4.5% |
| `glob` | 66 | 0 | 0 | 0% |
| `get_issue` | 65 | 0 | 0 | 0% |
| `commit_and_push` | 63 | 5 | 0 | 7.9% |
| `check_merge_readiness` | 56 | 0 | 0 | 0% |
| `search_code` | 54 | 0 | 0 | 0% |
| `create_pr` | 45 | 4 | 0 | 8.9% |
| `get_pr_reviews` | 43 | 0 | 0 | 0% |
| `get_branch` | 37 | 0 | 0 | 0% |
| `get_pr_diff` | 34 | 1 | 0 | 2.9% |
| `request_close_issue` | 31 | 1 | 0 | 3.2% |
| `merge_pr` | 26 | 1 | 0 | 3.8% |
| `list_pr_review_comments` | 23 | 0 | 0 | 0% |
| `update_pr` | 23 | 4 | 0 | 17.4% |
| `create_sub_issue` | 16 | 2 | 0 | 12.5% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `launch_sub_agent` | 9 | 0 | 0 | 0% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,415 | 71.6% |
| `edit` | 270 | 13.7% |
| `search` | 182 | 9.2% |
| `open` | 76 | 3.8% |
| `verify` | 33 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 67 | 90.5% |
| `environment` | 3 | 4.1% |
| `web-search` | 2 | 2.7% |
| `invariant-shape` | 1 | 1.4% |
| `pipeline-setup` | 1 | 1.4% |

## Last year

105 sessions.

**Ran to an end without a report:** 27 of 105 sessions whose last run the core recorded as `completed` — 25.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**128,161,398 tokens** over 95 runs that reported them, **98.6% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 898,621 | 3,092,031 | 6,740,847 | 6,740,847 | 128,161,398 |
| messages per session | 87 | 193 | 255 | 311 | 10,513 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 46 | 43.8% |
| `reviewer` | 38 | 36.2% |
| `engineer` | 21 | 20% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,976 | 77 | 48 | 3.9% |
| `read` | 1,165 | 13 | 1 | 1.1% |
| `grep` | 774 | 14 | 1 | 1.8% |
| `edit` | 334 | 8 | 0 | 2.4% |
| `list` | 178 | 1 | 0 | 0.6% |
| `get_pr` | 86 | 2 | 0 | 2.3% |
| `get_issue_comments` | 82 | 0 | 0 | 0% |
| `fetch` | 81 | 8 | 0 | 9.9% |
| `load_skill` | 74 | 0 | 0 | 0% |
| `write` | 72 | 5 | 0 | 6.9% |
| `get_check_runs` | 66 | 3 | 0 | 4.5% |
| `glob` | 66 | 0 | 0 | 0% |
| `get_issue` | 65 | 0 | 0 | 0% |
| `commit_and_push` | 63 | 5 | 0 | 7.9% |
| `check_merge_readiness` | 56 | 0 | 0 | 0% |
| `search_code` | 54 | 0 | 0 | 0% |
| `create_pr` | 45 | 4 | 0 | 8.9% |
| `get_pr_reviews` | 43 | 0 | 0 | 0% |
| `get_branch` | 37 | 0 | 0 | 0% |
| `get_pr_diff` | 34 | 1 | 0 | 2.9% |
| `request_close_issue` | 31 | 1 | 0 | 3.2% |
| `merge_pr` | 26 | 1 | 0 | 3.8% |
| `list_pr_review_comments` | 23 | 0 | 0 | 0% |
| `update_pr` | 23 | 4 | 0 | 17.4% |
| `create_sub_issue` | 16 | 2 | 0 | 12.5% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `launch_sub_agent` | 9 | 0 | 0 | 0% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,415 | 71.6% |
| `edit` | 270 | 13.7% |
| `search` | 182 | 9.2% |
| `open` | 76 | 3.8% |
| `verify` | 33 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 67 | 90.5% |
| `environment` | 3 | 4.1% |
| `web-search` | 2 | 2.7% |
| `invariant-shape` | 1 | 1.4% |
| `pipeline-setup` | 1 | 1.4% |

## All time

106 sessions.

**Ran to an end without a report:** 27 of 105 sessions whose last run the core recorded as `completed` — 25.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 1 session with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**128,161,398 tokens** over 95 runs that reported them, **98.6% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 898,621 | 3,092,031 | 6,740,847 | 6,740,847 | 128,161,398 |
| messages per session | 87 | 193 | 255 | 311 | 10,516 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 46 | 43.4% |
| `reviewer` | 38 | 35.8% |
| `engineer` | 22 | 20.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,976 | 77 | 48 | 3.9% |
| `read` | 1,165 | 13 | 1 | 1.1% |
| `grep` | 774 | 14 | 1 | 1.8% |
| `edit` | 334 | 8 | 0 | 2.4% |
| `list` | 178 | 1 | 0 | 0.6% |
| `get_pr` | 86 | 2 | 0 | 2.3% |
| `get_issue_comments` | 82 | 0 | 0 | 0% |
| `fetch` | 81 | 8 | 0 | 9.9% |
| `load_skill` | 74 | 0 | 0 | 0% |
| `write` | 72 | 5 | 0 | 6.9% |
| `get_check_runs` | 66 | 3 | 0 | 4.5% |
| `glob` | 66 | 0 | 0 | 0% |
| `get_issue` | 65 | 0 | 0 | 0% |
| `commit_and_push` | 63 | 5 | 0 | 7.9% |
| `check_merge_readiness` | 56 | 0 | 0 | 0% |
| `search_code` | 54 | 0 | 0 | 0% |
| `create_pr` | 45 | 4 | 0 | 8.9% |
| `get_pr_reviews` | 43 | 0 | 0 | 0% |
| `get_branch` | 37 | 0 | 0 | 0% |
| `get_pr_diff` | 34 | 1 | 0 | 2.9% |
| `request_close_issue` | 31 | 1 | 0 | 3.2% |
| `merge_pr` | 26 | 1 | 0 | 3.8% |
| `list_pr_review_comments` | 23 | 0 | 0 | 0% |
| `update_pr` | 23 | 4 | 0 | 17.4% |
| `create_sub_issue` | 16 | 2 | 0 | 12.5% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `launch_sub_agent` | 9 | 0 | 0 | 0% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,415 | 71.6% |
| `edit` | 270 | 13.7% |
| `search` | 182 | 9.2% |
| `open` | 76 | 3.8% |
| `verify` | 33 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 67 | 90.5% |
| `environment` | 3 | 4.1% |
| `web-search` | 2 | 2.7% |
| `invariant-shape` | 1 | 1.4% |
| `pipeline-setup` | 1 | 1.4% |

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

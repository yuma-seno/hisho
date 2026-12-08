# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-08.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 154 | 3.2% | 165 | 4,313 | 13 | 11.1 |
| Last 30 days | 154 | 3.2% | 165 | 4,313 | 13 | 11.1 |
| Last year | 154 | 3.2% | 165 | 4,313 | 13 | 11.1 |
| All time | 154 | 3.2% | 165 | 4,313 | 13 | 11.1 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 149 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

79 sessions.

**Ran to an end without a report:** 16 of 79 sessions whose last run the core recorded as `completed` — 20.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**106,609,599 tokens** over 81 runs that reported them, **98.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 882,662 | 2,982,407 | 6,740,847 | 6,740,847 | 106,609,599 |
| messages per session | 86 | 218 | 255 | 255 | 8,021 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 33 | 41.8% |
| `atomaton` | 30 | 38% |
| `engineer` | 16 | 20.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,496 | 61 | 40 | 4.1% |
| `read` | 859 | 11 | 1 | 1.3% |
| `grep` | 563 | 8 | 1 | 1.4% |
| `edit` | 272 | 6 | 0 | 2.2% |
| `list` | 139 | 1 | 0 | 0.7% |
| `fetch` | 77 | 8 | 0 | 10.4% |
| `get_pr` | 76 | 2 | 0 | 2.6% |
| `write` | 66 | 5 | 0 | 7.6% |
| `get_issue_comments` | 62 | 0 | 0 | 0% |
| `glob` | 58 | 0 | 0 | 0% |
| `load_skill` | 58 | 0 | 0 | 0% |
| `get_check_runs` | 57 | 3 | 0 | 5.3% |
| `commit_and_push` | 56 | 5 | 0 | 8.9% |
| `check_merge_readiness` | 50 | 0 | 0 | 0% |
| `get_issue` | 45 | 0 | 0 | 0% |
| `create_pr` | 36 | 3 | 0 | 8.3% |
| `get_pr_reviews` | 35 | 0 | 0 | 0% |
| `get_branch` | 31 | 0 | 0 | 0% |
| `get_pr_diff` | 31 | 1 | 0 | 3.2% |
| `request_close_issue` | 26 | 1 | 0 | 3.8% |
| `update_pr` | 23 | 4 | 0 | 17.4% |
| `merge_pr` | 22 | 1 | 0 | 4.5% |
| `list_pr_review_comments` | 20 | 0 | 0 | 0% |
| `search_code` | 15 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `create_sub_issue` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `launch_sub_agent` | 4 | 0 | 0 | 0% |
| `sync_branch` | 4 | 1 | 0 | 25% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,133 | 75.7% |
| `edit` | 202 | 13.5% |
| `search` | 90 | 6% |
| `open` | 40 | 2.7% |
| `verify` | 31 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 52 | 89.7% |
| `environment` | 3 | 5.2% |
| `web-search` | 2 | 3.4% |
| `pipeline-setup` | 1 | 1.7% |

## Last 30 days

79 sessions.

**Ran to an end without a report:** 16 of 79 sessions whose last run the core recorded as `completed` — 20.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**106,609,599 tokens** over 81 runs that reported them, **98.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 882,662 | 2,982,407 | 6,740,847 | 6,740,847 | 106,609,599 |
| messages per session | 86 | 218 | 255 | 255 | 8,021 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 33 | 41.8% |
| `atomaton` | 30 | 38% |
| `engineer` | 16 | 20.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,496 | 61 | 40 | 4.1% |
| `read` | 859 | 11 | 1 | 1.3% |
| `grep` | 563 | 8 | 1 | 1.4% |
| `edit` | 272 | 6 | 0 | 2.2% |
| `list` | 139 | 1 | 0 | 0.7% |
| `fetch` | 77 | 8 | 0 | 10.4% |
| `get_pr` | 76 | 2 | 0 | 2.6% |
| `write` | 66 | 5 | 0 | 7.6% |
| `get_issue_comments` | 62 | 0 | 0 | 0% |
| `glob` | 58 | 0 | 0 | 0% |
| `load_skill` | 58 | 0 | 0 | 0% |
| `get_check_runs` | 57 | 3 | 0 | 5.3% |
| `commit_and_push` | 56 | 5 | 0 | 8.9% |
| `check_merge_readiness` | 50 | 0 | 0 | 0% |
| `get_issue` | 45 | 0 | 0 | 0% |
| `create_pr` | 36 | 3 | 0 | 8.3% |
| `get_pr_reviews` | 35 | 0 | 0 | 0% |
| `get_branch` | 31 | 0 | 0 | 0% |
| `get_pr_diff` | 31 | 1 | 0 | 3.2% |
| `request_close_issue` | 26 | 1 | 0 | 3.8% |
| `update_pr` | 23 | 4 | 0 | 17.4% |
| `merge_pr` | 22 | 1 | 0 | 4.5% |
| `list_pr_review_comments` | 20 | 0 | 0 | 0% |
| `search_code` | 15 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `create_sub_issue` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `launch_sub_agent` | 4 | 0 | 0 | 0% |
| `sync_branch` | 4 | 1 | 0 | 25% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,133 | 75.7% |
| `edit` | 202 | 13.5% |
| `search` | 90 | 6% |
| `open` | 40 | 2.7% |
| `verify` | 31 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 52 | 89.7% |
| `environment` | 3 | 5.2% |
| `web-search` | 2 | 3.4% |
| `pipeline-setup` | 1 | 1.7% |

## Last year

79 sessions.

**Ran to an end without a report:** 16 of 79 sessions whose last run the core recorded as `completed` — 20.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**106,609,599 tokens** over 81 runs that reported them, **98.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 882,662 | 2,982,407 | 6,740,847 | 6,740,847 | 106,609,599 |
| messages per session | 86 | 218 | 255 | 255 | 8,021 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 33 | 41.8% |
| `atomaton` | 30 | 38% |
| `engineer` | 16 | 20.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,496 | 61 | 40 | 4.1% |
| `read` | 859 | 11 | 1 | 1.3% |
| `grep` | 563 | 8 | 1 | 1.4% |
| `edit` | 272 | 6 | 0 | 2.2% |
| `list` | 139 | 1 | 0 | 0.7% |
| `fetch` | 77 | 8 | 0 | 10.4% |
| `get_pr` | 76 | 2 | 0 | 2.6% |
| `write` | 66 | 5 | 0 | 7.6% |
| `get_issue_comments` | 62 | 0 | 0 | 0% |
| `glob` | 58 | 0 | 0 | 0% |
| `load_skill` | 58 | 0 | 0 | 0% |
| `get_check_runs` | 57 | 3 | 0 | 5.3% |
| `commit_and_push` | 56 | 5 | 0 | 8.9% |
| `check_merge_readiness` | 50 | 0 | 0 | 0% |
| `get_issue` | 45 | 0 | 0 | 0% |
| `create_pr` | 36 | 3 | 0 | 8.3% |
| `get_pr_reviews` | 35 | 0 | 0 | 0% |
| `get_branch` | 31 | 0 | 0 | 0% |
| `get_pr_diff` | 31 | 1 | 0 | 3.2% |
| `request_close_issue` | 26 | 1 | 0 | 3.8% |
| `update_pr` | 23 | 4 | 0 | 17.4% |
| `merge_pr` | 22 | 1 | 0 | 4.5% |
| `list_pr_review_comments` | 20 | 0 | 0 | 0% |
| `search_code` | 15 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `create_sub_issue` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `launch_sub_agent` | 4 | 0 | 0 | 0% |
| `sync_branch` | 4 | 1 | 0 | 25% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,133 | 75.7% |
| `edit` | 202 | 13.5% |
| `search` | 90 | 6% |
| `open` | 40 | 2.7% |
| `verify` | 31 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 52 | 89.7% |
| `environment` | 3 | 5.2% |
| `web-search` | 2 | 3.4% |
| `pipeline-setup` | 1 | 1.7% |

## All time

80 sessions.

**Ran to an end without a report:** 16 of 79 sessions whose last run the core recorded as `completed` — 20.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 1 session with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**106,609,599 tokens** over 81 runs that reported them, **98.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 882,662 | 2,982,407 | 6,740,847 | 6,740,847 | 106,609,599 |
| messages per session | 86 | 218 | 255 | 255 | 8,024 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 33 | 41.3% |
| `atomaton` | 30 | 37.5% |
| `engineer` | 17 | 21.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,496 | 61 | 40 | 4.1% |
| `read` | 859 | 11 | 1 | 1.3% |
| `grep` | 563 | 8 | 1 | 1.4% |
| `edit` | 272 | 6 | 0 | 2.2% |
| `list` | 139 | 1 | 0 | 0.7% |
| `fetch` | 77 | 8 | 0 | 10.4% |
| `get_pr` | 76 | 2 | 0 | 2.6% |
| `write` | 66 | 5 | 0 | 7.6% |
| `get_issue_comments` | 62 | 0 | 0 | 0% |
| `glob` | 58 | 0 | 0 | 0% |
| `load_skill` | 58 | 0 | 0 | 0% |
| `get_check_runs` | 57 | 3 | 0 | 5.3% |
| `commit_and_push` | 56 | 5 | 0 | 8.9% |
| `check_merge_readiness` | 50 | 0 | 0 | 0% |
| `get_issue` | 45 | 0 | 0 | 0% |
| `create_pr` | 36 | 3 | 0 | 8.3% |
| `get_pr_reviews` | 35 | 0 | 0 | 0% |
| `get_branch` | 31 | 0 | 0 | 0% |
| `get_pr_diff` | 31 | 1 | 0 | 3.2% |
| `request_close_issue` | 26 | 1 | 0 | 3.8% |
| `update_pr` | 23 | 4 | 0 | 17.4% |
| `merge_pr` | 22 | 1 | 0 | 4.5% |
| `list_pr_review_comments` | 20 | 0 | 0 | 0% |
| `search_code` | 15 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `create_sub_issue` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `launch_sub_agent` | 4 | 0 | 0 | 0% |
| `sync_branch` | 4 | 1 | 0 | 25% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,133 | 75.7% |
| `edit` | 202 | 13.5% |
| `search` | 90 | 6% |
| `open` | 40 | 2.7% |
| `verify` | 31 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 52 | 89.7% |
| `environment` | 3 | 5.2% |
| `web-search` | 2 | 3.4% |
| `pipeline-setup` | 1 | 1.7% |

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
- `secrets-in-a-check`
- `vector-design`
- `visual-design`

# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-09.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 135 | 3.7% | 153 | 1,466 | 12 | 11.1 |
| Last 30 days | 163 | 3.1% | 155 | 4,313 | 13 | 10.9 |
| Last year | 163 | 3.1% | 155 | 4,313 | 13 | 10.9 |
| All time | 163 | 3.1% | 155 | 4,313 | 13 | 10.9 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 158 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

70 sessions.

**Ran to an end without a report:** 16 of 70 sessions whose last run the core recorded as `completed` — 22.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**92,731,450 tokens** over 69 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 882,662 | 3,092,031 | 6,740,847 | 6,740,847 | 92,731,450 |
| messages per session | 89 | 218 | 255 | 255 | 7,195 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 28 | 40% |
| `reviewer` | 28 | 40% |
| `engineer` | 14 | 20% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,324 | 47 | 35 | 3.5% |
| `read` | 759 | 11 | 1 | 1.4% |
| `grep` | 534 | 9 | 1 | 1.7% |
| `edit` | 230 | 4 | 0 | 1.7% |
| `list` | 124 | 1 | 0 | 0.8% |
| `get_pr` | 67 | 2 | 0 | 3% |
| `write` | 54 | 1 | 0 | 1.9% |
| `commit_and_push` | 52 | 5 | 0 | 9.6% |
| `get_issue_comments` | 52 | 0 | 0 | 0% |
| `load_skill` | 48 | 0 | 0 | 0% |
| `check_merge_readiness` | 46 | 0 | 0 | 0% |
| `glob` | 46 | 0 | 0 | 0% |
| `get_check_runs` | 44 | 2 | 0 | 4.5% |
| `get_issue` | 42 | 0 | 0 | 0% |
| `fetch` | 37 | 4 | 0 | 10.8% |
| `create_pr` | 35 | 4 | 0 | 11.4% |
| `get_pr_diff` | 33 | 1 | 0 | 3% |
| `get_pr_reviews` | 32 | 0 | 0 | 0% |
| `get_branch` | 26 | 0 | 0 | 0% |
| `request_close_issue` | 26 | 1 | 0 | 3.8% |
| `merge_pr` | 22 | 1 | 0 | 4.5% |
| `update_pr` | 21 | 4 | 0 | 19% |
| `search_code` | 19 | 0 | 0 | 0% |
| `list_pr_review_comments` | 16 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `create_sub_issue` | 8 | 2 | 0 | 25% |
| `list_prs` | 8 | 0 | 0 | 0% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `launch_sub_agent` | 5 | 0 | 0 | 0% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `search_remote_code` | 4 | 1 | 0 | 25% |
| `sync_branch` | 4 | 1 | 0 | 25% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `delegate` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 997 | 75.3% |
| `edit` | 187 | 14.1% |
| `search` | 82 | 6.2% |
| `open` | 35 | 2.6% |
| `verify` | 23 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 43 | 89.6% |
| `environment` | 2 | 4.2% |
| `web-search` | 2 | 4.2% |
| `pipeline-setup` | 1 | 2.1% |

## Last 30 days

85 sessions.

**Ran to an end without a report:** 18 of 85 sessions whose last run the core recorded as `completed` — 21.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**110,844,029 tokens** over 84 runs that reported them, **98.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 886,558 | 2,982,407 | 6,740,847 | 6,740,847 | 110,844,029 |
| messages per session | 84 | 210 | 255 | 255 | 8,396 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 36 | 42.4% |
| `atomaton` | 32 | 37.6% |
| `engineer` | 17 | 20% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,522 | 62 | 41 | 4.1% |
| `read` | 910 | 12 | 1 | 1.3% |
| `grep` | 612 | 9 | 1 | 1.5% |
| `edit` | 278 | 6 | 0 | 2.2% |
| `list` | 143 | 1 | 0 | 0.7% |
| `get_pr` | 81 | 2 | 0 | 2.5% |
| `fetch` | 77 | 8 | 0 | 10.4% |
| `write` | 66 | 5 | 0 | 7.6% |
| `get_issue_comments` | 65 | 0 | 0 | 0% |
| `load_skill` | 63 | 0 | 0 | 0% |
| `get_check_runs` | 62 | 3 | 0 | 4.8% |
| `glob` | 59 | 0 | 0 | 0% |
| `commit_and_push` | 58 | 5 | 0 | 8.6% |
| `check_merge_readiness` | 54 | 0 | 0 | 0% |
| `get_issue` | 48 | 0 | 0 | 0% |
| `create_pr` | 39 | 4 | 0 | 10.3% |
| `get_pr_reviews` | 39 | 0 | 0 | 0% |
| `get_pr_diff` | 34 | 1 | 0 | 2.9% |
| `get_branch` | 31 | 0 | 0 | 0% |
| `request_close_issue` | 29 | 1 | 0 | 3.4% |
| `merge_pr` | 24 | 1 | 0 | 4.2% |
| `update_pr` | 23 | 4 | 0 | 17.4% |
| `list_pr_review_comments` | 22 | 0 | 0 | 0% |
| `search_code` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `create_sub_issue` | 8 | 2 | 0 | 25% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `launch_sub_agent` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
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
| `other` | 1,155 | 75.9% |
| `edit` | 202 | 13.3% |
| `search` | 93 | 6.1% |
| `open` | 41 | 2.7% |
| `verify` | 31 | 2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 57 | 90.5% |
| `environment` | 3 | 4.8% |
| `web-search` | 2 | 3.2% |
| `pipeline-setup` | 1 | 1.6% |

## Last year

85 sessions.

**Ran to an end without a report:** 18 of 85 sessions whose last run the core recorded as `completed` — 21.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**110,844,029 tokens** over 84 runs that reported them, **98.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 886,558 | 2,982,407 | 6,740,847 | 6,740,847 | 110,844,029 |
| messages per session | 84 | 210 | 255 | 255 | 8,396 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 36 | 42.4% |
| `atomaton` | 32 | 37.6% |
| `engineer` | 17 | 20% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,522 | 62 | 41 | 4.1% |
| `read` | 910 | 12 | 1 | 1.3% |
| `grep` | 612 | 9 | 1 | 1.5% |
| `edit` | 278 | 6 | 0 | 2.2% |
| `list` | 143 | 1 | 0 | 0.7% |
| `get_pr` | 81 | 2 | 0 | 2.5% |
| `fetch` | 77 | 8 | 0 | 10.4% |
| `write` | 66 | 5 | 0 | 7.6% |
| `get_issue_comments` | 65 | 0 | 0 | 0% |
| `load_skill` | 63 | 0 | 0 | 0% |
| `get_check_runs` | 62 | 3 | 0 | 4.8% |
| `glob` | 59 | 0 | 0 | 0% |
| `commit_and_push` | 58 | 5 | 0 | 8.6% |
| `check_merge_readiness` | 54 | 0 | 0 | 0% |
| `get_issue` | 48 | 0 | 0 | 0% |
| `create_pr` | 39 | 4 | 0 | 10.3% |
| `get_pr_reviews` | 39 | 0 | 0 | 0% |
| `get_pr_diff` | 34 | 1 | 0 | 2.9% |
| `get_branch` | 31 | 0 | 0 | 0% |
| `request_close_issue` | 29 | 1 | 0 | 3.4% |
| `merge_pr` | 24 | 1 | 0 | 4.2% |
| `update_pr` | 23 | 4 | 0 | 17.4% |
| `list_pr_review_comments` | 22 | 0 | 0 | 0% |
| `search_code` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `create_sub_issue` | 8 | 2 | 0 | 25% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `launch_sub_agent` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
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
| `other` | 1,155 | 75.9% |
| `edit` | 202 | 13.3% |
| `search` | 93 | 6.1% |
| `open` | 41 | 2.7% |
| `verify` | 31 | 2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 57 | 90.5% |
| `environment` | 3 | 4.8% |
| `web-search` | 2 | 3.2% |
| `pipeline-setup` | 1 | 1.6% |

## All time

86 sessions.

**Ran to an end without a report:** 18 of 85 sessions whose last run the core recorded as `completed` — 21.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 1 session with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**110,844,029 tokens** over 84 runs that reported them, **98.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 886,558 | 2,982,407 | 6,740,847 | 6,740,847 | 110,844,029 |
| messages per session | 84 | 210 | 255 | 255 | 8,399 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 36 | 41.9% |
| `atomaton` | 32 | 37.2% |
| `engineer` | 18 | 20.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,522 | 62 | 41 | 4.1% |
| `read` | 910 | 12 | 1 | 1.3% |
| `grep` | 612 | 9 | 1 | 1.5% |
| `edit` | 278 | 6 | 0 | 2.2% |
| `list` | 143 | 1 | 0 | 0.7% |
| `get_pr` | 81 | 2 | 0 | 2.5% |
| `fetch` | 77 | 8 | 0 | 10.4% |
| `write` | 66 | 5 | 0 | 7.6% |
| `get_issue_comments` | 65 | 0 | 0 | 0% |
| `load_skill` | 63 | 0 | 0 | 0% |
| `get_check_runs` | 62 | 3 | 0 | 4.8% |
| `glob` | 59 | 0 | 0 | 0% |
| `commit_and_push` | 58 | 5 | 0 | 8.6% |
| `check_merge_readiness` | 54 | 0 | 0 | 0% |
| `get_issue` | 48 | 0 | 0 | 0% |
| `create_pr` | 39 | 4 | 0 | 10.3% |
| `get_pr_reviews` | 39 | 0 | 0 | 0% |
| `get_pr_diff` | 34 | 1 | 0 | 2.9% |
| `get_branch` | 31 | 0 | 0 | 0% |
| `request_close_issue` | 29 | 1 | 0 | 3.4% |
| `merge_pr` | 24 | 1 | 0 | 4.2% |
| `update_pr` | 23 | 4 | 0 | 17.4% |
| `list_pr_review_comments` | 22 | 0 | 0 | 0% |
| `search_code` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `create_sub_issue` | 8 | 2 | 0 | 25% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `launch_sub_agent` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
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
| `other` | 1,155 | 75.9% |
| `edit` | 202 | 13.3% |
| `search` | 93 | 6.1% |
| `open` | 41 | 2.7% |
| `verify` | 31 | 2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 57 | 90.5% |
| `environment` | 3 | 4.8% |
| `web-search` | 2 | 3.2% |
| `pipeline-setup` | 1 | 1.6% |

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

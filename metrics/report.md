# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-10.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 178 | 2.2% | 162 | 1,518 | 15 | 8.8 |
| Last 30 days | 230 | 2.2% | 177 | 4,313 | 16 | 9.0 |
| Last year | 230 | 2.2% | 177 | 4,313 | 16 | 9.0 |
| All time | 230 | 2.2% | 177 | 4,313 | 16 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 225 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

106 sessions.

**Ran to an end without a report:** 41 of 106 sessions whose last run the core recorded as `completed` — 38.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**129,367,651 tokens** over 87 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 965,020 | 3,221,844 | 8,817,782 | 8,817,782 | 129,367,651 |
| messages per session | 103 | 198 | 311 | 355 | 12,024 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 41 | 38.7% |
| `engineer` | 33 | 31.1% |
| `reviewer` | 32 | 30.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 2,612 | 74 | 35 | 2.8% |
| `read` | 1,294 | 12 | 0 | 0.9% |
| `grep` | 749 | 10 | 0 | 1.3% |
| `edit` | 435 | 7 | 0 | 1.6% |
| `list` | 138 | 1 | 0 | 0.7% |
| `write` | 92 | 3 | 0 | 3.3% |
| `get_issue_comments` | 74 | 0 | 0 | 0% |
| `get_pr` | 72 | 1 | 0 | 1.4% |
| `commit_and_push` | 70 | 4 | 0 | 5.7% |
| `get_issue` | 67 | 0 | 0 | 0% |
| `load_skill` | 61 | 0 | 0 | 0% |
| `search_code` | 56 | 0 | 0 | 0% |
| `get_check_runs` | 54 | 1 | 0 | 1.9% |
| `create_pr` | 53 | 4 | 0 | 7.5% |
| `glob` | 51 | 0 | 0 | 0% |
| `check_merge_readiness` | 49 | 0 | 0 | 0% |
| `fetch` | 41 | 3 | 0 | 7.3% |
| `get_pr_diff` | 36 | 1 | 0 | 2.8% |
| `get_pr_reviews` | 36 | 0 | 0 | 0% |
| `get_branch` | 32 | 0 | 0 | 0% |
| `request_close_issue` | 28 | 0 | 0 | 0% |
| `merge_pr` | 27 | 1 | 0 | 3.7% |
| `update_pr` | 21 | 1 | 0 | 4.8% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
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
| `other` | 1,919 | 73.5% |
| `edit` | 406 | 15.5% |
| `search` | 187 | 7.2% |
| `open` | 70 | 2.7% |
| `verify` | 30 | 1.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 56 | 91.8% |
| `web-search` | 3 | 4.9% |
| `invariant-shape` | 1 | 1.6% |
| `pipeline-setup` | 1 | 1.6% |

## Last 30 days

133 sessions.

**Ran to an end without a report:** 44 of 133 sessions whose last run the core recorded as `completed` — 33.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**171,479,019 tokens** over 114 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,008,374 | 3,221,844 | 6,740,847 | 8,817,782 | 171,479,019 |
| messages per session | 96 | 198 | 311 | 355 | 14,595 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 52 | 39.1% |
| `reviewer` | 43 | 32.3% |
| `engineer` | 38 | 28.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,106 | 101 | 54 | 3.3% |
| `read` | 1,562 | 15 | 1 | 1% |
| `grep` | 942 | 14 | 1 | 1.5% |
| `edit` | 532 | 10 | 0 | 1.9% |
| `list` | 183 | 1 | 0 | 0.5% |
| `write` | 116 | 7 | 0 | 6% |
| `get_pr` | 101 | 2 | 0 | 2% |
| `get_issue_comments` | 94 | 0 | 0 | 0% |
| `fetch` | 90 | 9 | 0 | 10% |
| `commit_and_push` | 87 | 5 | 0 | 5.7% |
| `load_skill` | 83 | 0 | 0 | 0% |
| `get_issue` | 81 | 0 | 0 | 0% |
| `get_check_runs` | 80 | 3 | 0 | 3.8% |
| `glob` | 70 | 0 | 0 | 0% |
| `create_pr` | 63 | 4 | 0 | 6.3% |
| `check_merge_readiness` | 62 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_pr_reviews` | 47 | 0 | 0 | 0% |
| `get_branch` | 43 | 0 | 0 | 0% |
| `get_pr_diff` | 40 | 1 | 0 | 2.5% |
| `request_close_issue` | 35 | 1 | 0 | 2.9% |
| `merge_pr` | 30 | 1 | 0 | 3.3% |
| `update_pr` | 30 | 4 | 0 | 13.3% |
| `list_pr_review_comments` | 26 | 0 | 0 | 0% |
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
| `other` | 2,312 | 74.4% |
| `edit` | 450 | 14.5% |
| `search` | 213 | 6.9% |
| `open` | 89 | 2.9% |
| `verify` | 42 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 75 | 90.4% |
| `environment` | 3 | 3.6% |
| `web-search` | 3 | 3.6% |
| `invariant-shape` | 1 | 1.2% |
| `pipeline-setup` | 1 | 1.2% |

## Last year

133 sessions.

**Ran to an end without a report:** 44 of 133 sessions whose last run the core recorded as `completed` — 33.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**171,479,019 tokens** over 114 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,008,374 | 3,221,844 | 6,740,847 | 8,817,782 | 171,479,019 |
| messages per session | 96 | 198 | 311 | 355 | 14,595 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 52 | 39.1% |
| `reviewer` | 43 | 32.3% |
| `engineer` | 38 | 28.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,106 | 101 | 54 | 3.3% |
| `read` | 1,562 | 15 | 1 | 1% |
| `grep` | 942 | 14 | 1 | 1.5% |
| `edit` | 532 | 10 | 0 | 1.9% |
| `list` | 183 | 1 | 0 | 0.5% |
| `write` | 116 | 7 | 0 | 6% |
| `get_pr` | 101 | 2 | 0 | 2% |
| `get_issue_comments` | 94 | 0 | 0 | 0% |
| `fetch` | 90 | 9 | 0 | 10% |
| `commit_and_push` | 87 | 5 | 0 | 5.7% |
| `load_skill` | 83 | 0 | 0 | 0% |
| `get_issue` | 81 | 0 | 0 | 0% |
| `get_check_runs` | 80 | 3 | 0 | 3.8% |
| `glob` | 70 | 0 | 0 | 0% |
| `create_pr` | 63 | 4 | 0 | 6.3% |
| `check_merge_readiness` | 62 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_pr_reviews` | 47 | 0 | 0 | 0% |
| `get_branch` | 43 | 0 | 0 | 0% |
| `get_pr_diff` | 40 | 1 | 0 | 2.5% |
| `request_close_issue` | 35 | 1 | 0 | 2.9% |
| `merge_pr` | 30 | 1 | 0 | 3.3% |
| `update_pr` | 30 | 4 | 0 | 13.3% |
| `list_pr_review_comments` | 26 | 0 | 0 | 0% |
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
| `other` | 2,312 | 74.4% |
| `edit` | 450 | 14.5% |
| `search` | 213 | 6.9% |
| `open` | 89 | 2.9% |
| `verify` | 42 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 75 | 90.4% |
| `environment` | 3 | 3.6% |
| `web-search` | 3 | 3.6% |
| `invariant-shape` | 1 | 1.2% |
| `pipeline-setup` | 1 | 1.2% |

## All time

142 sessions.

**Ran to an end without a report:** 44 of 133 sessions whose last run the core recorded as `completed` — 33.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 9 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**171,479,019 tokens** over 114 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,008,374 | 3,221,844 | 6,740,847 | 8,817,782 | 171,479,019 |
| messages per session | 91 | 197 | 311 | 355 | 14,629 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 52 | 36.6% |
| `engineer` | 45 | 31.7% |
| `reviewer` | 44 | 31% |
| `automaton` | 1 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,106 | 101 | 54 | 3.3% |
| `read` | 1,562 | 15 | 1 | 1% |
| `grep` | 942 | 14 | 1 | 1.5% |
| `edit` | 532 | 10 | 0 | 1.9% |
| `list` | 183 | 1 | 0 | 0.5% |
| `write` | 116 | 7 | 0 | 6% |
| `get_pr` | 101 | 2 | 0 | 2% |
| `get_issue_comments` | 94 | 0 | 0 | 0% |
| `fetch` | 90 | 9 | 0 | 10% |
| `commit_and_push` | 87 | 5 | 0 | 5.7% |
| `load_skill` | 83 | 0 | 0 | 0% |
| `get_issue` | 81 | 0 | 0 | 0% |
| `get_check_runs` | 80 | 3 | 0 | 3.8% |
| `glob` | 70 | 0 | 0 | 0% |
| `create_pr` | 63 | 4 | 0 | 6.3% |
| `check_merge_readiness` | 62 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_pr_reviews` | 47 | 0 | 0 | 0% |
| `get_branch` | 43 | 0 | 0 | 0% |
| `get_pr_diff` | 40 | 1 | 0 | 2.5% |
| `request_close_issue` | 35 | 1 | 0 | 2.9% |
| `merge_pr` | 30 | 1 | 0 | 3.3% |
| `update_pr` | 30 | 4 | 0 | 13.3% |
| `list_pr_review_comments` | 26 | 0 | 0 | 0% |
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
| `other` | 2,312 | 74.4% |
| `edit` | 450 | 14.5% |
| `search` | 213 | 6.9% |
| `open` | 89 | 2.9% |
| `verify` | 42 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 75 | 90.4% |
| `environment` | 3 | 3.6% |
| `web-search` | 3 | 3.6% |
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

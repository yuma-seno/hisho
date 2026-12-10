# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-10.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 235 | 1.7% | 146 | 1,518 | 17 | 8.3 |
| Last 30 days | 303 | 1.7% | 162 | 4,313 | 16 | 8.8 |
| Last year | 303 | 1.7% | 162 | 4,313 | 16 | 8.8 |
| All time | 303 | 1.7% | 162 | 4,313 | 16 | 8.8 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 298 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

125 sessions.

**Ran to an end without a report:** 43 of 125 sessions whose last run the core recorded as `completed` — 34.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**207,033,880 tokens** over 118 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,452,719 | 3,326,074 | 8,817,782 | 12,266,063 | 207,033,880 |
| messages per session | 100 | 218 | 326 | 355 | 14,679 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 46 | 36.8% |
| `atomaton` | 42 | 33.6% |
| `engineer` | 37 | 29.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,063 | 86 | 37 | 2.8% |
| `read` | 1,603 | 10 | 0 | 0.6% |
| `grep` | 998 | 11 | 0 | 1.1% |
| `edit` | 481 | 7 | 0 | 1.5% |
| `list` | 112 | 0 | 0 | 0% |
| `get_pr` | 100 | 0 | 0 | 0% |
| `get_check_runs` | 89 | 0 | 0 | 0% |
| `get_issue_comments` | 89 | 0 | 0 | 0% |
| `check_merge_readiness` | 86 | 0 | 0 | 0% |
| `write` | 85 | 4 | 0 | 4.7% |
| `commit_and_push` | 79 | 2 | 0 | 2.5% |
| `get_issue` | 75 | 0 | 0 | 0% |
| `load_skill` | 75 | 0 | 0 | 0% |
| `glob` | 66 | 0 | 0 | 0% |
| `get_pr_diff` | 62 | 1 | 0 | 1.6% |
| `create_pr` | 58 | 4 | 0 | 6.9% |
| `search_code` | 56 | 0 | 0 | 0% |
| `get_pr_reviews` | 51 | 0 | 0 | 0% |
| `get_branch` | 50 | 0 | 0 | 0% |
| `fetch` | 45 | 1 | 0 | 2.2% |
| `merge_pr` | 43 | 1 | 0 | 2.3% |
| `request_close_issue` | 43 | 0 | 0 | 0% |
| `list_pr_review_comments` | 24 | 0 | 0 | 0% |
| `update_pr` | 24 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `merge_base_into_branch` | 12 | 1 | 0 | 8.3% |
| `launch_sub_agent` | 11 | 0 | 0 | 0% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `search_remote_code` | 7 | 4 | 0 | 57.1% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `create_root_issue` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `sync_branch` | 4 | 2 | 0 | 50% |
| `attach_file` | 3 | 3 | 0 | 100% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,213 | 72.2% |
| `edit` | 511 | 16.7% |
| `search` | 217 | 7.1% |
| `open` | 88 | 2.9% |
| `verify` | 34 | 1.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 72 | 96% |
| `invariant-shape` | 1 | 1.3% |
| `pipeline-setup` | 1 | 1.3% |
| `web-search` | 1 | 1.3% |

## Last 30 days

162 sessions.

**Ran to an end without a report:** 46 of 162 sessions whose last run the core recorded as `completed` — 28.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**260,441,381 tokens** over 155 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,331,153 | 3,300,011 | 8,817,782 | 12,266,063 | 260,441,381 |
| messages per session | 95 | 211 | 326 | 355 | 18,439 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 62 | 38.3% |
| `atomaton` | 57 | 35.2% |
| `engineer` | 43 | 26.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,758 | 116 | 66 | 3.1% |
| `read` | 2,004 | 18 | 1 | 0.9% |
| `grep` | 1,265 | 16 | 1 | 1.3% |
| `edit` | 618 | 11 | 0 | 1.8% |
| `list` | 194 | 1 | 0 | 0.5% |
| `get_pr` | 144 | 2 | 0 | 1.4% |
| `get_check_runs` | 125 | 3 | 0 | 2.4% |
| `write` | 125 | 9 | 0 | 7.2% |
| `get_issue_comments` | 119 | 0 | 0 | 0% |
| `fetch` | 111 | 9 | 0 | 8.1% |
| `commit_and_push` | 108 | 7 | 0 | 6.5% |
| `check_merge_readiness` | 107 | 0 | 0 | 0% |
| `load_skill` | 106 | 0 | 0 | 0% |
| `get_issue` | 96 | 0 | 0 | 0% |
| `glob` | 85 | 0 | 0 | 0% |
| `create_pr` | 72 | 4 | 0 | 5.6% |
| `get_pr_diff` | 71 | 1 | 0 | 1.4% |
| `get_pr_reviews` | 68 | 0 | 0 | 0% |
| `get_branch` | 65 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `request_close_issue` | 53 | 1 | 0 | 1.9% |
| `merge_pr` | 48 | 1 | 0 | 2.1% |
| `update_pr` | 39 | 4 | 0 | 10.3% |
| `list_pr_review_comments` | 34 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 15 | 0 | 0 | 0% |
| `merge_base_into_branch` | 14 | 1 | 0 | 7.1% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `sync_branch` | 6 | 2 | 0 | 33.3% |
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
| `other` | 2,756 | 73.3% |
| `edit` | 579 | 15.4% |
| `search` | 256 | 6.8% |
| `open` | 114 | 3% |
| `verify` | 53 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 98 | 92.5% |
| `environment` | 3 | 2.8% |
| `web-search` | 3 | 2.8% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |

## Last year

162 sessions.

**Ran to an end without a report:** 46 of 162 sessions whose last run the core recorded as `completed` — 28.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**260,441,381 tokens** over 155 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,331,153 | 3,300,011 | 8,817,782 | 12,266,063 | 260,441,381 |
| messages per session | 95 | 211 | 326 | 355 | 18,439 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 62 | 38.3% |
| `atomaton` | 57 | 35.2% |
| `engineer` | 43 | 26.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,758 | 116 | 66 | 3.1% |
| `read` | 2,004 | 18 | 1 | 0.9% |
| `grep` | 1,265 | 16 | 1 | 1.3% |
| `edit` | 618 | 11 | 0 | 1.8% |
| `list` | 194 | 1 | 0 | 0.5% |
| `get_pr` | 144 | 2 | 0 | 1.4% |
| `get_check_runs` | 125 | 3 | 0 | 2.4% |
| `write` | 125 | 9 | 0 | 7.2% |
| `get_issue_comments` | 119 | 0 | 0 | 0% |
| `fetch` | 111 | 9 | 0 | 8.1% |
| `commit_and_push` | 108 | 7 | 0 | 6.5% |
| `check_merge_readiness` | 107 | 0 | 0 | 0% |
| `load_skill` | 106 | 0 | 0 | 0% |
| `get_issue` | 96 | 0 | 0 | 0% |
| `glob` | 85 | 0 | 0 | 0% |
| `create_pr` | 72 | 4 | 0 | 5.6% |
| `get_pr_diff` | 71 | 1 | 0 | 1.4% |
| `get_pr_reviews` | 68 | 0 | 0 | 0% |
| `get_branch` | 65 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `request_close_issue` | 53 | 1 | 0 | 1.9% |
| `merge_pr` | 48 | 1 | 0 | 2.1% |
| `update_pr` | 39 | 4 | 0 | 10.3% |
| `list_pr_review_comments` | 34 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 15 | 0 | 0 | 0% |
| `merge_base_into_branch` | 14 | 1 | 0 | 7.1% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `sync_branch` | 6 | 2 | 0 | 33.3% |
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
| `other` | 2,756 | 73.3% |
| `edit` | 579 | 15.4% |
| `search` | 256 | 6.8% |
| `open` | 114 | 3% |
| `verify` | 53 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 98 | 92.5% |
| `environment` | 3 | 2.8% |
| `web-search` | 3 | 2.8% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |

## All time

172 sessions.

**Ran to an end without a report:** 46 of 162 sessions whose last run the core recorded as `completed` — 28.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 10 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**260,441,381 tokens** over 155 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,331,153 | 3,300,011 | 8,817,782 | 12,266,063 | 260,441,381 |
| messages per session | 91 | 210 | 326 | 355 | 18,476 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 63 | 36.6% |
| `atomaton` | 57 | 33.1% |
| `engineer` | 51 | 29.7% |
| `automaton` | 1 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,758 | 116 | 66 | 3.1% |
| `read` | 2,004 | 18 | 1 | 0.9% |
| `grep` | 1,265 | 16 | 1 | 1.3% |
| `edit` | 618 | 11 | 0 | 1.8% |
| `list` | 194 | 1 | 0 | 0.5% |
| `get_pr` | 144 | 2 | 0 | 1.4% |
| `get_check_runs` | 125 | 3 | 0 | 2.4% |
| `write` | 125 | 9 | 0 | 7.2% |
| `get_issue_comments` | 119 | 0 | 0 | 0% |
| `fetch` | 111 | 9 | 0 | 8.1% |
| `commit_and_push` | 108 | 7 | 0 | 6.5% |
| `check_merge_readiness` | 107 | 0 | 0 | 0% |
| `load_skill` | 106 | 0 | 0 | 0% |
| `get_issue` | 96 | 0 | 0 | 0% |
| `glob` | 85 | 0 | 0 | 0% |
| `create_pr` | 72 | 4 | 0 | 5.6% |
| `get_pr_diff` | 71 | 1 | 0 | 1.4% |
| `get_pr_reviews` | 68 | 0 | 0 | 0% |
| `get_branch` | 65 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `request_close_issue` | 53 | 1 | 0 | 1.9% |
| `merge_pr` | 48 | 1 | 0 | 2.1% |
| `update_pr` | 39 | 4 | 0 | 10.3% |
| `list_pr_review_comments` | 34 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 15 | 0 | 0 | 0% |
| `merge_base_into_branch` | 14 | 1 | 0 | 7.1% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `sync_branch` | 6 | 2 | 0 | 33.3% |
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
| `other` | 2,756 | 73.3% |
| `edit` | 579 | 15.4% |
| `search` | 256 | 6.8% |
| `open` | 114 | 3% |
| `verify` | 53 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 98 | 92.5% |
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

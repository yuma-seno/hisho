# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-10.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 229 | 1.7% | 151 | 1,518 | 17 | 8.3 |
| Last 30 days | 297 | 1.7% | 162 | 4,313 | 16 | 8.8 |
| Last year | 297 | 1.7% | 162 | 4,313 | 16 | 8.8 |
| All time | 297 | 1.7% | 162 | 4,313 | 16 | 8.8 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 292 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

124 sessions.

**Ran to an end without a report:** 42 of 124 sessions whose last run the core recorded as `completed` — 33.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**203,150,921 tokens** over 113 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,486,857 | 3,326,074 | 8,817,782 | 12,266,063 | 203,150,921 |
| messages per session | 102 | 218 | 326 | 355 | 14,519 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 46 | 37.1% |
| `atomaton` | 41 | 33.1% |
| `engineer` | 37 | 29.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,032 | 86 | 36 | 2.8% |
| `read` | 1,594 | 10 | 0 | 0.6% |
| `grep` | 992 | 11 | 0 | 1.1% |
| `edit` | 481 | 7 | 0 | 1.5% |
| `list` | 108 | 0 | 0 | 0% |
| `get_pr` | 97 | 0 | 0 | 0% |
| `get_check_runs` | 86 | 0 | 0 | 0% |
| `get_issue_comments` | 86 | 0 | 0 | 0% |
| `write` | 85 | 4 | 0 | 4.7% |
| `check_merge_readiness` | 82 | 0 | 0 | 0% |
| `commit_and_push` | 78 | 2 | 0 | 2.6% |
| `load_skill` | 74 | 0 | 0 | 0% |
| `get_issue` | 72 | 0 | 0 | 0% |
| `glob` | 66 | 0 | 0 | 0% |
| `get_pr_diff` | 61 | 1 | 0 | 1.6% |
| `create_pr` | 58 | 4 | 0 | 6.9% |
| `search_code` | 56 | 0 | 0 | 0% |
| `get_pr_reviews` | 51 | 0 | 0 | 0% |
| `get_branch` | 48 | 0 | 0 | 0% |
| `fetch` | 45 | 1 | 0 | 2.2% |
| `merge_pr` | 42 | 1 | 0 | 2.4% |
| `request_close_issue` | 42 | 0 | 0 | 0% |
| `list_pr_review_comments` | 24 | 0 | 0 | 0% |
| `update_pr` | 23 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `launch_sub_agent` | 11 | 0 | 0 | 0% |
| `merge_base_into_branch` | 11 | 1 | 0 | 9.1% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 6 | 4 | 0 | 66.7% |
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
| `other` | 2,197 | 72.5% |
| `edit` | 508 | 16.8% |
| `search` | 210 | 6.9% |
| `open` | 83 | 2.7% |
| `verify` | 34 | 1.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 71 | 95.9% |
| `invariant-shape` | 1 | 1.4% |
| `pipeline-setup` | 1 | 1.4% |
| `web-search` | 1 | 1.4% |

## Last 30 days

161 sessions.

**Ran to an end without a report:** 45 of 161 sessions whose last run the core recorded as `completed` — 28%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**256,558,422 tokens** over 150 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,360,310 | 3,326,074 | 8,817,782 | 12,266,063 | 256,558,422 |
| messages per session | 95 | 211 | 326 | 355 | 18,279 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 62 | 38.5% |
| `atomaton` | 56 | 34.8% |
| `engineer` | 43 | 26.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,727 | 116 | 65 | 3.1% |
| `read` | 1,995 | 18 | 1 | 0.9% |
| `grep` | 1,259 | 16 | 1 | 1.3% |
| `edit` | 618 | 11 | 0 | 1.8% |
| `list` | 190 | 1 | 0 | 0.5% |
| `get_pr` | 141 | 2 | 0 | 1.4% |
| `write` | 125 | 9 | 0 | 7.2% |
| `get_check_runs` | 122 | 3 | 0 | 2.5% |
| `get_issue_comments` | 116 | 0 | 0 | 0% |
| `fetch` | 111 | 9 | 0 | 8.1% |
| `commit_and_push` | 107 | 7 | 0 | 6.5% |
| `load_skill` | 105 | 0 | 0 | 0% |
| `check_merge_readiness` | 103 | 0 | 0 | 0% |
| `get_issue` | 93 | 0 | 0 | 0% |
| `glob` | 85 | 0 | 0 | 0% |
| `create_pr` | 72 | 4 | 0 | 5.6% |
| `get_pr_diff` | 70 | 1 | 0 | 1.4% |
| `get_pr_reviews` | 68 | 0 | 0 | 0% |
| `get_branch` | 63 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `request_close_issue` | 52 | 1 | 0 | 1.9% |
| `merge_pr` | 47 | 1 | 0 | 2.1% |
| `update_pr` | 38 | 4 | 0 | 10.5% |
| `list_pr_review_comments` | 34 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 15 | 0 | 0 | 0% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `merge_base_into_branch` | 13 | 1 | 0 | 7.7% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 8 | 5 | 0 | 62.5% |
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
| `other` | 2,740 | 73.5% |
| `edit` | 576 | 15.5% |
| `search` | 249 | 6.7% |
| `open` | 109 | 2.9% |
| `verify` | 53 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 97 | 92.4% |
| `environment` | 3 | 2.9% |
| `web-search` | 3 | 2.9% |
| `invariant-shape` | 1 | 1% |
| `pipeline-setup` | 1 | 1% |

## Last year

161 sessions.

**Ran to an end without a report:** 45 of 161 sessions whose last run the core recorded as `completed` — 28%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**256,558,422 tokens** over 150 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,360,310 | 3,326,074 | 8,817,782 | 12,266,063 | 256,558,422 |
| messages per session | 95 | 211 | 326 | 355 | 18,279 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 62 | 38.5% |
| `atomaton` | 56 | 34.8% |
| `engineer` | 43 | 26.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,727 | 116 | 65 | 3.1% |
| `read` | 1,995 | 18 | 1 | 0.9% |
| `grep` | 1,259 | 16 | 1 | 1.3% |
| `edit` | 618 | 11 | 0 | 1.8% |
| `list` | 190 | 1 | 0 | 0.5% |
| `get_pr` | 141 | 2 | 0 | 1.4% |
| `write` | 125 | 9 | 0 | 7.2% |
| `get_check_runs` | 122 | 3 | 0 | 2.5% |
| `get_issue_comments` | 116 | 0 | 0 | 0% |
| `fetch` | 111 | 9 | 0 | 8.1% |
| `commit_and_push` | 107 | 7 | 0 | 6.5% |
| `load_skill` | 105 | 0 | 0 | 0% |
| `check_merge_readiness` | 103 | 0 | 0 | 0% |
| `get_issue` | 93 | 0 | 0 | 0% |
| `glob` | 85 | 0 | 0 | 0% |
| `create_pr` | 72 | 4 | 0 | 5.6% |
| `get_pr_diff` | 70 | 1 | 0 | 1.4% |
| `get_pr_reviews` | 68 | 0 | 0 | 0% |
| `get_branch` | 63 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `request_close_issue` | 52 | 1 | 0 | 1.9% |
| `merge_pr` | 47 | 1 | 0 | 2.1% |
| `update_pr` | 38 | 4 | 0 | 10.5% |
| `list_pr_review_comments` | 34 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 15 | 0 | 0 | 0% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `merge_base_into_branch` | 13 | 1 | 0 | 7.7% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 8 | 5 | 0 | 62.5% |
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
| `other` | 2,740 | 73.5% |
| `edit` | 576 | 15.5% |
| `search` | 249 | 6.7% |
| `open` | 109 | 2.9% |
| `verify` | 53 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 97 | 92.4% |
| `environment` | 3 | 2.9% |
| `web-search` | 3 | 2.9% |
| `invariant-shape` | 1 | 1% |
| `pipeline-setup` | 1 | 1% |

## All time

171 sessions.

**Ran to an end without a report:** 45 of 161 sessions whose last run the core recorded as `completed` — 28%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 10 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**256,558,422 tokens** over 150 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,360,310 | 3,326,074 | 8,817,782 | 12,266,063 | 256,558,422 |
| messages per session | 90 | 210 | 326 | 355 | 18,316 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 63 | 36.8% |
| `atomaton` | 56 | 32.7% |
| `engineer` | 51 | 29.8% |
| `automaton` | 1 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,727 | 116 | 65 | 3.1% |
| `read` | 1,995 | 18 | 1 | 0.9% |
| `grep` | 1,259 | 16 | 1 | 1.3% |
| `edit` | 618 | 11 | 0 | 1.8% |
| `list` | 190 | 1 | 0 | 0.5% |
| `get_pr` | 141 | 2 | 0 | 1.4% |
| `write` | 125 | 9 | 0 | 7.2% |
| `get_check_runs` | 122 | 3 | 0 | 2.5% |
| `get_issue_comments` | 116 | 0 | 0 | 0% |
| `fetch` | 111 | 9 | 0 | 8.1% |
| `commit_and_push` | 107 | 7 | 0 | 6.5% |
| `load_skill` | 105 | 0 | 0 | 0% |
| `check_merge_readiness` | 103 | 0 | 0 | 0% |
| `get_issue` | 93 | 0 | 0 | 0% |
| `glob` | 85 | 0 | 0 | 0% |
| `create_pr` | 72 | 4 | 0 | 5.6% |
| `get_pr_diff` | 70 | 1 | 0 | 1.4% |
| `get_pr_reviews` | 68 | 0 | 0 | 0% |
| `get_branch` | 63 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `request_close_issue` | 52 | 1 | 0 | 1.9% |
| `merge_pr` | 47 | 1 | 0 | 2.1% |
| `update_pr` | 38 | 4 | 0 | 10.5% |
| `list_pr_review_comments` | 34 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 15 | 0 | 0 | 0% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `merge_base_into_branch` | 13 | 1 | 0 | 7.7% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 8 | 5 | 0 | 62.5% |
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
| `other` | 2,740 | 73.5% |
| `edit` | 576 | 15.5% |
| `search` | 249 | 6.7% |
| `open` | 109 | 2.9% |
| `verify` | 53 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 97 | 92.4% |
| `environment` | 3 | 2.9% |
| `web-search` | 3 | 2.9% |
| `invariant-shape` | 1 | 1% |
| `pipeline-setup` | 1 | 1% |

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

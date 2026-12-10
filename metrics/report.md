# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-10.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 262 | 1.5% | 129 | 1,518 | 15 | 8.4 |
| Last 30 days | 331 | 1.5% | 151 | 4,313 | 15 | 8.8 |
| Last year | 331 | 1.5% | 151 | 4,313 | 15 | 8.8 |
| All time | 331 | 1.5% | 151 | 4,313 | 15 | 8.8 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 326 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

128 sessions.

**Ran to an end without a report:** 47 of 128 sessions whose last run the core recorded as `completed` — 36.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**220,342,371 tokens** over 128 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,452,719 | 3,326,074 | 8,817,782 | 12,266,063 | 220,342,371 |
| messages per session | 103 | 229 | 326 | 355 | 15,485 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 47 | 36.7% |
| `atomaton` | 42 | 32.8% |
| `engineer` | 39 | 30.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,264 | 91 | 40 | 2.8% |
| `read` | 1,655 | 10 | 0 | 0.6% |
| `grep` | 1,020 | 11 | 0 | 1.1% |
| `edit` | 529 | 7 | 0 | 1.3% |
| `list` | 105 | 0 | 0 | 0% |
| `get_pr` | 104 | 0 | 0 | 0% |
| `get_check_runs` | 103 | 0 | 0 | 0% |
| `check_merge_readiness` | 99 | 0 | 0 | 0% |
| `get_issue_comments` | 92 | 0 | 0 | 0% |
| `commit_and_push` | 88 | 2 | 0 | 2.3% |
| `write` | 87 | 4 | 0 | 4.6% |
| `load_skill` | 77 | 0 | 0 | 0% |
| `get_issue` | 76 | 0 | 0 | 0% |
| `get_pr_diff` | 69 | 0 | 0 | 0% |
| `glob` | 67 | 0 | 0 | 0% |
| `create_pr` | 62 | 4 | 0 | 6.5% |
| `search_code` | 56 | 0 | 0 | 0% |
| `get_pr_reviews` | 52 | 0 | 0 | 0% |
| `get_branch` | 51 | 0 | 0 | 0% |
| `request_close_issue` | 48 | 0 | 0 | 0% |
| `merge_pr` | 46 | 1 | 0 | 2.2% |
| `fetch` | 42 | 1 | 0 | 2.4% |
| `update_pr` | 28 | 0 | 0 | 0% |
| `list_pr_review_comments` | 25 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `merge_base_into_branch` | 15 | 1 | 0 | 6.7% |
| `launch_sub_agent` | 11 | 0 | 0 | 0% |
| `list_prs` | 8 | 0 | 0 | 0% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 6 | 4 | 0 | 66.7% |
| `sync_branch` | 5 | 2 | 0 | 40% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `attach_file` | 3 | 3 | 0 | 100% |
| `create_root_issue` | 3 | 0 | 0 | 0% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,371 | 72.6% |
| `edit` | 531 | 16.3% |
| `search` | 226 | 6.9% |
| `open` | 95 | 2.9% |
| `verify` | 41 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 74 | 96.1% |
| `invariant-shape` | 1 | 1.3% |
| `pipeline-setup` | 1 | 1.3% |
| `web-search` | 1 | 1.3% |

## Last 30 days

166 sessions.

**Ran to an end without a report:** 50 of 166 sessions whose last run the core recorded as `completed` — 30.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**274,282,658 tokens** over 166 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,331,153 | 3,300,011 | 8,817,782 | 12,266,063 | 274,282,658 |
| messages per session | 96 | 218 | 326 | 355 | 19,361 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 64 | 38.6% |
| `atomaton` | 57 | 34.3% |
| `engineer` | 45 | 27.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,959 | 121 | 69 | 3.1% |
| `read` | 2,076 | 18 | 1 | 0.9% |
| `grep` | 1,306 | 16 | 1 | 1.2% |
| `edit` | 666 | 11 | 0 | 1.7% |
| `list` | 194 | 1 | 0 | 0.5% |
| `get_pr` | 150 | 2 | 0 | 1.3% |
| `get_check_runs` | 141 | 3 | 0 | 2.1% |
| `write` | 127 | 9 | 0 | 7.1% |
| `get_issue_comments` | 124 | 0 | 0 | 0% |
| `check_merge_readiness` | 122 | 0 | 0 | 0% |
| `commit_and_push` | 117 | 7 | 0 | 6% |
| `fetch` | 117 | 9 | 0 | 7.7% |
| `load_skill` | 108 | 0 | 0 | 0% |
| `get_issue` | 97 | 0 | 0 | 0% |
| `glob` | 87 | 0 | 0 | 0% |
| `get_pr_diff` | 79 | 1 | 0 | 1.3% |
| `create_pr` | 76 | 4 | 0 | 5.3% |
| `get_pr_reviews` | 70 | 0 | 0 | 0% |
| `get_branch` | 69 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `request_close_issue` | 58 | 1 | 0 | 1.7% |
| `merge_pr` | 51 | 1 | 0 | 2% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `merge_base_into_branch` | 17 | 1 | 0 | 5.9% |
| `list_prs` | 15 | 0 | 0 | 0% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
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
| `other` | 2,914 | 73.6% |
| `edit` | 599 | 15.1% |
| `search` | 265 | 6.7% |
| `open` | 121 | 3.1% |
| `verify` | 60 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 100 | 92.6% |
| `environment` | 3 | 2.8% |
| `web-search` | 3 | 2.8% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |

## Last year

166 sessions.

**Ran to an end without a report:** 50 of 166 sessions whose last run the core recorded as `completed` — 30.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**274,282,658 tokens** over 166 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,331,153 | 3,300,011 | 8,817,782 | 12,266,063 | 274,282,658 |
| messages per session | 96 | 218 | 326 | 355 | 19,361 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 64 | 38.6% |
| `atomaton` | 57 | 34.3% |
| `engineer` | 45 | 27.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,959 | 121 | 69 | 3.1% |
| `read` | 2,076 | 18 | 1 | 0.9% |
| `grep` | 1,306 | 16 | 1 | 1.2% |
| `edit` | 666 | 11 | 0 | 1.7% |
| `list` | 194 | 1 | 0 | 0.5% |
| `get_pr` | 150 | 2 | 0 | 1.3% |
| `get_check_runs` | 141 | 3 | 0 | 2.1% |
| `write` | 127 | 9 | 0 | 7.1% |
| `get_issue_comments` | 124 | 0 | 0 | 0% |
| `check_merge_readiness` | 122 | 0 | 0 | 0% |
| `commit_and_push` | 117 | 7 | 0 | 6% |
| `fetch` | 117 | 9 | 0 | 7.7% |
| `load_skill` | 108 | 0 | 0 | 0% |
| `get_issue` | 97 | 0 | 0 | 0% |
| `glob` | 87 | 0 | 0 | 0% |
| `get_pr_diff` | 79 | 1 | 0 | 1.3% |
| `create_pr` | 76 | 4 | 0 | 5.3% |
| `get_pr_reviews` | 70 | 0 | 0 | 0% |
| `get_branch` | 69 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `request_close_issue` | 58 | 1 | 0 | 1.7% |
| `merge_pr` | 51 | 1 | 0 | 2% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `merge_base_into_branch` | 17 | 1 | 0 | 5.9% |
| `list_prs` | 15 | 0 | 0 | 0% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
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
| `other` | 2,914 | 73.6% |
| `edit` | 599 | 15.1% |
| `search` | 265 | 6.7% |
| `open` | 121 | 3.1% |
| `verify` | 60 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 100 | 92.6% |
| `environment` | 3 | 2.8% |
| `web-search` | 3 | 2.8% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |

## All time

176 sessions.

**Ran to an end without a report:** 50 of 166 sessions whose last run the core recorded as `completed` — 30.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 10 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**274,282,658 tokens** over 166 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,331,153 | 3,300,011 | 8,817,782 | 12,266,063 | 274,282,658 |
| messages per session | 92 | 218 | 326 | 355 | 19,398 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 65 | 36.9% |
| `atomaton` | 57 | 32.4% |
| `engineer` | 53 | 30.1% |
| `automaton` | 1 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,959 | 121 | 69 | 3.1% |
| `read` | 2,076 | 18 | 1 | 0.9% |
| `grep` | 1,306 | 16 | 1 | 1.2% |
| `edit` | 666 | 11 | 0 | 1.7% |
| `list` | 194 | 1 | 0 | 0.5% |
| `get_pr` | 150 | 2 | 0 | 1.3% |
| `get_check_runs` | 141 | 3 | 0 | 2.1% |
| `write` | 127 | 9 | 0 | 7.1% |
| `get_issue_comments` | 124 | 0 | 0 | 0% |
| `check_merge_readiness` | 122 | 0 | 0 | 0% |
| `commit_and_push` | 117 | 7 | 0 | 6% |
| `fetch` | 117 | 9 | 0 | 7.7% |
| `load_skill` | 108 | 0 | 0 | 0% |
| `get_issue` | 97 | 0 | 0 | 0% |
| `glob` | 87 | 0 | 0 | 0% |
| `get_pr_diff` | 79 | 1 | 0 | 1.3% |
| `create_pr` | 76 | 4 | 0 | 5.3% |
| `get_pr_reviews` | 70 | 0 | 0 | 0% |
| `get_branch` | 69 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `request_close_issue` | 58 | 1 | 0 | 1.7% |
| `merge_pr` | 51 | 1 | 0 | 2% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `merge_base_into_branch` | 17 | 1 | 0 | 5.9% |
| `list_prs` | 15 | 0 | 0 | 0% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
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
| `other` | 2,914 | 73.6% |
| `edit` | 599 | 15.1% |
| `search` | 265 | 6.7% |
| `open` | 121 | 3.1% |
| `verify` | 60 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 100 | 92.6% |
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

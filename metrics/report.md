# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-11.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 332 | 1.2% | 130 | 2,104 | 15 | 8.8 |
| Last 30 days | 401 | 1.2% | 150 | 4,313 | 15 | 9.0 |
| Last year | 401 | 1.2% | 150 | 4,313 | 15 | 9.0 |
| All time | 401 | 1.2% | 150 | 4,313 | 15 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 396 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

164 sessions.

**Ran to an end without a report:** 58 of 164 sessions whose last run the core recorded as `completed` — 35.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**281,529,954 tokens** over 165 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,345,675 | 3,260,695 | 12,266,063 | 17,885,547 | 281,529,954 |
| messages per session | 100 | 218 | 326 | 355 | 19,205 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 59 | 36% |
| `atomaton` | 53 | 32.3% |
| `engineer` | 52 | 31.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,018 | 115 | 48 | 2.9% |
| `read` | 2,028 | 13 | 0 | 0.6% |
| `grep` | 1,216 | 11 | 0 | 0.9% |
| `edit` | 763 | 12 | 0 | 1.6% |
| `get_check_runs` | 134 | 2 | 0 | 1.5% |
| `get_pr` | 131 | 0 | 0 | 0% |
| `check_merge_readiness` | 127 | 0 | 0 | 0% |
| `get_issue_comments` | 126 | 0 | 0 | 0% |
| `list` | 116 | 0 | 0 | 0% |
| `commit_and_push` | 111 | 2 | 0 | 1.8% |
| `write` | 101 | 4 | 0 | 4% |
| `load_skill` | 97 | 0 | 0 | 0% |
| `get_issue` | 96 | 0 | 0 | 0% |
| `get_pr_diff` | 86 | 0 | 0 | 0% |
| `create_pr` | 78 | 4 | 0 | 5.1% |
| `glob` | 78 | 0 | 0 | 0% |
| `get_branch` | 66 | 0 | 0 | 0% |
| `get_pr_reviews` | 65 | 0 | 0 | 0% |
| `fetch` | 64 | 4 | 0 | 6.3% |
| `search_code` | 62 | 0 | 0 | 0% |
| `merge_pr` | 60 | 1 | 0 | 1.7% |
| `request_close_issue` | 60 | 0 | 0 | 0% |
| `update_pr` | 34 | 0 | 0 | 0% |
| `list_pr_review_comments` | 30 | 0 | 0 | 0% |
| `create_sub_issue` | 23 | 2 | 0 | 8.7% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `search_issues` | 15 | 0 | 0 | 0% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 6 | 4 | 0 | 66.7% |
| `attach_file` | 5 | 5 | 0 | 100% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `publish_draft` | 4 | 0 | 0 | 0% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,847 | 70.9% |
| `edit` | 629 | 15.7% |
| `search` | 319 | 7.9% |
| `open` | 160 | 4% |
| `verify` | 63 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 94 | 96.9% |
| `invariant-shape` | 1 | 1% |
| `pipeline-setup` | 1 | 1% |
| `web-search` | 1 | 1% |

## Last 30 days

202 sessions.

**Ran to an end without a report:** 61 of 202 sessions whose last run the core recorded as `completed` — 30.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**335,470,241 tokens** over 203 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,210,589 | 3,234,022 | 8,817,782 | 17,885,547 | 335,470,241 |
| messages per session | 94 | 214 | 307 | 355 | 23,081 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 76 | 37.6% |
| `atomaton` | 68 | 33.7% |
| `engineer` | 58 | 28.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,713 | 145 | 77 | 3.1% |
| `read` | 2,449 | 21 | 1 | 0.9% |
| `grep` | 1,502 | 16 | 1 | 1.1% |
| `edit` | 900 | 16 | 0 | 1.8% |
| `list` | 205 | 1 | 0 | 0.5% |
| `get_pr` | 177 | 2 | 0 | 1.1% |
| `get_check_runs` | 172 | 5 | 0 | 2.9% |
| `get_issue_comments` | 158 | 0 | 0 | 0% |
| `check_merge_readiness` | 150 | 0 | 0 | 0% |
| `write` | 141 | 9 | 0 | 6.4% |
| `commit_and_push` | 140 | 7 | 0 | 5% |
| `fetch` | 139 | 12 | 0 | 8.6% |
| `load_skill` | 128 | 0 | 0 | 0% |
| `get_issue` | 117 | 0 | 0 | 0% |
| `glob` | 98 | 0 | 0 | 0% |
| `get_pr_diff` | 96 | 1 | 0 | 1% |
| `create_pr` | 92 | 4 | 0 | 4.3% |
| `get_branch` | 84 | 0 | 0 | 0% |
| `get_pr_reviews` | 83 | 0 | 0 | 0% |
| `request_close_issue` | 70 | 1 | 0 | 1.4% |
| `merge_pr` | 65 | 1 | 0 | 1.5% |
| `search_code` | 65 | 0 | 0 | 0% |
| `update_pr` | 49 | 4 | 0 | 8.2% |
| `list_pr_review_comments` | 40 | 0 | 0 | 0% |
| `create_sub_issue` | 25 | 2 | 0 | 8% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 15 | 2 | 0 | 13.3% |
| `launch_sub_agent` | 14 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `publish_draft` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,390 | 71.9% |
| `edit` | 697 | 14.8% |
| `search` | 358 | 7.6% |
| `open` | 186 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 120 | 93.8% |
| `environment` | 3 | 2.3% |
| `web-search` | 3 | 2.3% |
| `invariant-shape` | 1 | 0.8% |
| `pipeline-setup` | 1 | 0.8% |

## Last year

202 sessions.

**Ran to an end without a report:** 61 of 202 sessions whose last run the core recorded as `completed` — 30.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**335,470,241 tokens** over 203 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,210,589 | 3,234,022 | 8,817,782 | 17,885,547 | 335,470,241 |
| messages per session | 94 | 214 | 307 | 355 | 23,081 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 76 | 37.6% |
| `atomaton` | 68 | 33.7% |
| `engineer` | 58 | 28.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,713 | 145 | 77 | 3.1% |
| `read` | 2,449 | 21 | 1 | 0.9% |
| `grep` | 1,502 | 16 | 1 | 1.1% |
| `edit` | 900 | 16 | 0 | 1.8% |
| `list` | 205 | 1 | 0 | 0.5% |
| `get_pr` | 177 | 2 | 0 | 1.1% |
| `get_check_runs` | 172 | 5 | 0 | 2.9% |
| `get_issue_comments` | 158 | 0 | 0 | 0% |
| `check_merge_readiness` | 150 | 0 | 0 | 0% |
| `write` | 141 | 9 | 0 | 6.4% |
| `commit_and_push` | 140 | 7 | 0 | 5% |
| `fetch` | 139 | 12 | 0 | 8.6% |
| `load_skill` | 128 | 0 | 0 | 0% |
| `get_issue` | 117 | 0 | 0 | 0% |
| `glob` | 98 | 0 | 0 | 0% |
| `get_pr_diff` | 96 | 1 | 0 | 1% |
| `create_pr` | 92 | 4 | 0 | 4.3% |
| `get_branch` | 84 | 0 | 0 | 0% |
| `get_pr_reviews` | 83 | 0 | 0 | 0% |
| `request_close_issue` | 70 | 1 | 0 | 1.4% |
| `merge_pr` | 65 | 1 | 0 | 1.5% |
| `search_code` | 65 | 0 | 0 | 0% |
| `update_pr` | 49 | 4 | 0 | 8.2% |
| `list_pr_review_comments` | 40 | 0 | 0 | 0% |
| `create_sub_issue` | 25 | 2 | 0 | 8% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 15 | 2 | 0 | 13.3% |
| `launch_sub_agent` | 14 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `publish_draft` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,390 | 71.9% |
| `edit` | 697 | 14.8% |
| `search` | 358 | 7.6% |
| `open` | 186 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 120 | 93.8% |
| `environment` | 3 | 2.3% |
| `web-search` | 3 | 2.3% |
| `invariant-shape` | 1 | 0.8% |
| `pipeline-setup` | 1 | 0.8% |

## All time

213 sessions.

**Ran to an end without a report:** 61 of 202 sessions whose last run the core recorded as `completed` — 30.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 11 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**335,470,241 tokens** over 203 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,210,589 | 3,234,022 | 8,817,782 | 17,885,547 | 335,470,241 |
| messages per session | 91 | 211 | 307 | 355 | 23,121 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 77 | 36.2% |
| `atomaton` | 68 | 31.9% |
| `engineer` | 67 | 31.5% |
| `automaton` | 1 | 0.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,713 | 145 | 77 | 3.1% |
| `read` | 2,449 | 21 | 1 | 0.9% |
| `grep` | 1,502 | 16 | 1 | 1.1% |
| `edit` | 900 | 16 | 0 | 1.8% |
| `list` | 205 | 1 | 0 | 0.5% |
| `get_pr` | 177 | 2 | 0 | 1.1% |
| `get_check_runs` | 172 | 5 | 0 | 2.9% |
| `get_issue_comments` | 158 | 0 | 0 | 0% |
| `check_merge_readiness` | 150 | 0 | 0 | 0% |
| `write` | 141 | 9 | 0 | 6.4% |
| `commit_and_push` | 140 | 7 | 0 | 5% |
| `fetch` | 139 | 12 | 0 | 8.6% |
| `load_skill` | 128 | 0 | 0 | 0% |
| `get_issue` | 117 | 0 | 0 | 0% |
| `glob` | 98 | 0 | 0 | 0% |
| `get_pr_diff` | 96 | 1 | 0 | 1% |
| `create_pr` | 92 | 4 | 0 | 4.3% |
| `get_branch` | 84 | 0 | 0 | 0% |
| `get_pr_reviews` | 83 | 0 | 0 | 0% |
| `request_close_issue` | 70 | 1 | 0 | 1.4% |
| `merge_pr` | 65 | 1 | 0 | 1.5% |
| `search_code` | 65 | 0 | 0 | 0% |
| `update_pr` | 49 | 4 | 0 | 8.2% |
| `list_pr_review_comments` | 40 | 0 | 0 | 0% |
| `create_sub_issue` | 25 | 2 | 0 | 8% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 15 | 2 | 0 | 13.3% |
| `launch_sub_agent` | 14 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `publish_draft` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,390 | 71.9% |
| `edit` | 697 | 14.8% |
| `search` | 358 | 7.6% |
| `open` | 186 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 120 | 93.8% |
| `environment` | 3 | 2.3% |
| `web-search` | 3 | 2.3% |
| `invariant-shape` | 1 | 0.8% |
| `pipeline-setup` | 1 | 0.8% |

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

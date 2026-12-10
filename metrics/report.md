# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-10.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 226 | 1.8% | 146 | 1,518 | 15 | 8.4 |
| Last 30 days | 278 | 1.8% | 163 | 4,313 | 16 | 8.8 |
| Last year | 278 | 1.8% | 163 | 4,313 | 16 | 8.8 |
| All time | 278 | 1.8% | 163 | 4,313 | 16 | 8.8 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 273 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

126 sessions.

**Ran to an end without a report:** 40 of 126 sessions whose last run the core recorded as `completed` — 31.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**189,704,886 tokens** over 115 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,331,153 | 3,219,574 | 8,817,782 | 12,266,063 | 189,704,886 |
| messages per session | 100 | 210 | 326 | 355 | 14,468 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 47 | 37.3% |
| `atomaton` | 44 | 34.9% |
| `engineer` | 35 | 27.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 2,979 | 84 | 43 | 2.8% |
| `read` | 1,593 | 15 | 0 | 0.9% |
| `grep` | 992 | 11 | 0 | 1.1% |
| `edit` | 458 | 7 | 0 | 1.5% |
| `list` | 143 | 1 | 0 | 0.7% |
| `get_pr` | 107 | 1 | 0 | 0.9% |
| `write` | 97 | 5 | 0 | 5.2% |
| `get_issue_comments` | 92 | 0 | 0 | 0% |
| `get_check_runs` | 88 | 1 | 0 | 1.1% |
| `check_merge_readiness` | 83 | 0 | 0 | 0% |
| `commit_and_push` | 81 | 4 | 0 | 4.9% |
| `load_skill` | 78 | 0 | 0 | 0% |
| `get_issue` | 76 | 0 | 0 | 0% |
| `glob` | 65 | 0 | 0 | 0% |
| `get_pr_diff` | 58 | 1 | 0 | 1.7% |
| `create_pr` | 57 | 4 | 0 | 7% |
| `fetch` | 57 | 3 | 0 | 5.3% |
| `search_code` | 56 | 0 | 0 | 0% |
| `get_pr_reviews` | 53 | 0 | 0 | 0% |
| `get_branch` | 45 | 0 | 0 | 0% |
| `merge_pr` | 42 | 1 | 0 | 2.4% |
| `request_close_issue` | 40 | 0 | 0 | 0% |
| `update_pr` | 27 | 1 | 0 | 3.7% |
| `list_pr_review_comments` | 26 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `merge_base_into_branch` | 9 | 1 | 0 | 11.1% |
| `search_issues` | 9 | 0 | 0 | 0% |
| `create_root_issue` | 7 | 1 | 0 | 14.3% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 6 | 4 | 0 | 66.7% |
| `sync_branch` | 5 | 2 | 0 | 40% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,189 | 73.5% |
| `edit` | 461 | 15.5% |
| `search` | 208 | 7% |
| `open` | 89 | 3% |
| `verify` | 32 | 1.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 73 | 93.6% |
| `web-search` | 3 | 3.8% |
| `invariant-shape` | 1 | 1.3% |
| `pipeline-setup` | 1 | 1.3% |

## Last 30 days

153 sessions.

**Ran to an end without a report:** 43 of 153 sessions whose last run the core recorded as `completed` — 28.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**231,816,254 tokens** over 142 runs that reported them, **98.8% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,265,621 | 3,219,574 | 8,817,782 | 12,266,063 | 231,816,254 |
| messages per session | 93 | 210 | 326 | 355 | 17,039 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 58 | 37.9% |
| `atomaton` | 55 | 35.9% |
| `engineer` | 40 | 26.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,473 | 111 | 62 | 3.2% |
| `read` | 1,861 | 18 | 1 | 1% |
| `grep` | 1,185 | 15 | 1 | 1.3% |
| `edit` | 555 | 10 | 0 | 1.8% |
| `list` | 188 | 1 | 0 | 0.5% |
| `get_pr` | 136 | 2 | 0 | 1.5% |
| `write` | 121 | 9 | 0 | 7.4% |
| `get_check_runs` | 114 | 3 | 0 | 2.6% |
| `get_issue_comments` | 112 | 0 | 0 | 0% |
| `fetch` | 106 | 9 | 0 | 8.5% |
| `load_skill` | 100 | 0 | 0 | 0% |
| `commit_and_push` | 98 | 5 | 0 | 5.1% |
| `check_merge_readiness` | 96 | 0 | 0 | 0% |
| `get_issue` | 90 | 0 | 0 | 0% |
| `glob` | 84 | 0 | 0 | 0% |
| `create_pr` | 67 | 4 | 0 | 6% |
| `get_pr_reviews` | 64 | 0 | 0 | 0% |
| `get_pr_diff` | 62 | 1 | 0 | 1.6% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_branch` | 56 | 0 | 0 | 0% |
| `request_close_issue` | 47 | 1 | 0 | 2.1% |
| `merge_pr` | 45 | 1 | 0 | 2.2% |
| `update_pr` | 36 | 4 | 0 | 11.1% |
| `list_pr_review_comments` | 33 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `merge_base_into_branch` | 10 | 1 | 0 | 10% |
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
| `other` | 2,582 | 74.3% |
| `edit` | 505 | 14.5% |
| `search` | 234 | 6.7% |
| `open` | 108 | 3.1% |
| `verify` | 44 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 92 | 92% |
| `environment` | 3 | 3% |
| `web-search` | 3 | 3% |
| `invariant-shape` | 1 | 1% |
| `pipeline-setup` | 1 | 1% |

## Last year

153 sessions.

**Ran to an end without a report:** 43 of 153 sessions whose last run the core recorded as `completed` — 28.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**231,816,254 tokens** over 142 runs that reported them, **98.8% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,265,621 | 3,219,574 | 8,817,782 | 12,266,063 | 231,816,254 |
| messages per session | 93 | 210 | 326 | 355 | 17,039 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 58 | 37.9% |
| `atomaton` | 55 | 35.9% |
| `engineer` | 40 | 26.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,473 | 111 | 62 | 3.2% |
| `read` | 1,861 | 18 | 1 | 1% |
| `grep` | 1,185 | 15 | 1 | 1.3% |
| `edit` | 555 | 10 | 0 | 1.8% |
| `list` | 188 | 1 | 0 | 0.5% |
| `get_pr` | 136 | 2 | 0 | 1.5% |
| `write` | 121 | 9 | 0 | 7.4% |
| `get_check_runs` | 114 | 3 | 0 | 2.6% |
| `get_issue_comments` | 112 | 0 | 0 | 0% |
| `fetch` | 106 | 9 | 0 | 8.5% |
| `load_skill` | 100 | 0 | 0 | 0% |
| `commit_and_push` | 98 | 5 | 0 | 5.1% |
| `check_merge_readiness` | 96 | 0 | 0 | 0% |
| `get_issue` | 90 | 0 | 0 | 0% |
| `glob` | 84 | 0 | 0 | 0% |
| `create_pr` | 67 | 4 | 0 | 6% |
| `get_pr_reviews` | 64 | 0 | 0 | 0% |
| `get_pr_diff` | 62 | 1 | 0 | 1.6% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_branch` | 56 | 0 | 0 | 0% |
| `request_close_issue` | 47 | 1 | 0 | 2.1% |
| `merge_pr` | 45 | 1 | 0 | 2.2% |
| `update_pr` | 36 | 4 | 0 | 11.1% |
| `list_pr_review_comments` | 33 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `merge_base_into_branch` | 10 | 1 | 0 | 10% |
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
| `other` | 2,582 | 74.3% |
| `edit` | 505 | 14.5% |
| `search` | 234 | 6.7% |
| `open` | 108 | 3.1% |
| `verify` | 44 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 92 | 92% |
| `environment` | 3 | 3% |
| `web-search` | 3 | 3% |
| `invariant-shape` | 1 | 1% |
| `pipeline-setup` | 1 | 1% |

## All time

162 sessions.

**Ran to an end without a report:** 43 of 153 sessions whose last run the core recorded as `completed` — 28.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 9 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**231,816,254 tokens** over 142 runs that reported them, **98.8% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,265,621 | 3,219,574 | 8,817,782 | 12,266,063 | 231,816,254 |
| messages per session | 89 | 207 | 326 | 355 | 17,073 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 59 | 36.4% |
| `atomaton` | 55 | 34% |
| `engineer` | 47 | 29% |
| `automaton` | 1 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,473 | 111 | 62 | 3.2% |
| `read` | 1,861 | 18 | 1 | 1% |
| `grep` | 1,185 | 15 | 1 | 1.3% |
| `edit` | 555 | 10 | 0 | 1.8% |
| `list` | 188 | 1 | 0 | 0.5% |
| `get_pr` | 136 | 2 | 0 | 1.5% |
| `write` | 121 | 9 | 0 | 7.4% |
| `get_check_runs` | 114 | 3 | 0 | 2.6% |
| `get_issue_comments` | 112 | 0 | 0 | 0% |
| `fetch` | 106 | 9 | 0 | 8.5% |
| `load_skill` | 100 | 0 | 0 | 0% |
| `commit_and_push` | 98 | 5 | 0 | 5.1% |
| `check_merge_readiness` | 96 | 0 | 0 | 0% |
| `get_issue` | 90 | 0 | 0 | 0% |
| `glob` | 84 | 0 | 0 | 0% |
| `create_pr` | 67 | 4 | 0 | 6% |
| `get_pr_reviews` | 64 | 0 | 0 | 0% |
| `get_pr_diff` | 62 | 1 | 0 | 1.6% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_branch` | 56 | 0 | 0 | 0% |
| `request_close_issue` | 47 | 1 | 0 | 2.1% |
| `merge_pr` | 45 | 1 | 0 | 2.2% |
| `update_pr` | 36 | 4 | 0 | 11.1% |
| `list_pr_review_comments` | 33 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `merge_base_into_branch` | 10 | 1 | 0 | 10% |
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
| `other` | 2,582 | 74.3% |
| `edit` | 505 | 14.5% |
| `search` | 234 | 6.7% |
| `open` | 108 | 3.1% |
| `verify` | 44 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 92 | 92% |
| `environment` | 3 | 3% |
| `web-search` | 3 | 3% |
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

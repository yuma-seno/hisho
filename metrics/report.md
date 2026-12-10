# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-10.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 200 | 2% | 151 | 1,518 | 15 | 8.6 |
| Last 30 days | 252 | 2% | 166 | 4,313 | 16 | 8.9 |
| Last year | 252 | 2% | 166 | 4,313 | 16 | 8.9 |
| All time | 252 | 2% | 166 | 4,313 | 16 | 8.9 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 247 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

118 sessions.

**Ran to an end without a report:** 38 of 118 sessions whose last run the core recorded as `completed` — 32.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**156,746,977 tokens** over 103 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,069,119 | 3,219,574 | 6,036,861 | 8,817,782 | 156,746,977 |
| messages per session | 93 | 210 | 326 | 355 | 13,171 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 43 | 36.4% |
| `atomaton` | 42 | 35.6% |
| `engineer` | 33 | 28% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 2,717 | 75 | 39 | 2.8% |
| `read` | 1,461 | 13 | 0 | 0.9% |
| `grep` | 890 | 11 | 0 | 1.2% |
| `edit` | 443 | 7 | 0 | 1.6% |
| `list` | 141 | 1 | 0 | 0.7% |
| `write` | 92 | 3 | 0 | 3.3% |
| `get_pr` | 90 | 1 | 0 | 1.1% |
| `get_issue_comments` | 86 | 0 | 0 | 0% |
| `get_check_runs` | 77 | 1 | 0 | 1.3% |
| `commit_and_push` | 74 | 4 | 0 | 5.4% |
| `load_skill` | 73 | 0 | 0 | 0% |
| `get_issue` | 70 | 0 | 0 | 0% |
| `check_merge_readiness` | 68 | 0 | 0 | 0% |
| `glob` | 60 | 0 | 0 | 0% |
| `fetch` | 57 | 3 | 0 | 5.3% |
| `search_code` | 56 | 0 | 0 | 0% |
| `create_pr` | 53 | 4 | 0 | 7.5% |
| `get_pr_diff` | 48 | 1 | 0 | 2.1% |
| `get_pr_reviews` | 48 | 0 | 0 | 0% |
| `get_branch` | 41 | 0 | 0 | 0% |
| `merge_pr` | 36 | 1 | 0 | 2.8% |
| `request_close_issue` | 33 | 0 | 0 | 0% |
| `list_pr_review_comments` | 25 | 0 | 0 | 0% |
| `update_pr` | 24 | 1 | 0 | 4.2% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `launch_sub_agent` | 10 | 0 | 0 | 0% |
| `list_prs` | 9 | 0 | 0 | 0% |
| `search_issues` | 9 | 0 | 0 | 0% |
| `create_root_issue` | 7 | 1 | 0 | 14.3% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 5 | 3 | 0 | 60% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `merge_base_into_branch` | 4 | 0 | 0 | 0% |
| `sync_branch` | 4 | 1 | 0 | 25% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,995 | 73.4% |
| `edit` | 422 | 15.5% |
| `search` | 193 | 7.1% |
| `open` | 76 | 2.8% |
| `verify` | 31 | 1.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 68 | 93.2% |
| `web-search` | 3 | 4.1% |
| `invariant-shape` | 1 | 1.4% |
| `pipeline-setup` | 1 | 1.4% |

## Last 30 days

145 sessions.

**Ran to an end without a report:** 41 of 145 sessions whose last run the core recorded as `completed` — 28.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**198,858,345 tokens** over 130 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,069,119 | 3,221,844 | 6,740,847 | 8,817,782 | 198,858,345 |
| messages per session | 91 | 210 | 326 | 355 | 15,742 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 54 | 37.2% |
| `atomaton` | 53 | 36.6% |
| `engineer` | 38 | 26.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,211 | 102 | 58 | 3.2% |
| `read` | 1,729 | 16 | 1 | 0.9% |
| `grep` | 1,083 | 15 | 1 | 1.4% |
| `edit` | 540 | 10 | 0 | 1.9% |
| `list` | 186 | 1 | 0 | 0.5% |
| `get_pr` | 119 | 2 | 0 | 1.7% |
| `write` | 116 | 7 | 0 | 6% |
| `fetch` | 106 | 9 | 0 | 8.5% |
| `get_issue_comments` | 106 | 0 | 0 | 0% |
| `get_check_runs` | 103 | 3 | 0 | 2.9% |
| `load_skill` | 95 | 0 | 0 | 0% |
| `commit_and_push` | 91 | 5 | 0 | 5.5% |
| `get_issue` | 84 | 0 | 0 | 0% |
| `check_merge_readiness` | 81 | 0 | 0 | 0% |
| `glob` | 79 | 0 | 0 | 0% |
| `create_pr` | 63 | 4 | 0 | 6.3% |
| `get_pr_reviews` | 59 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_branch` | 52 | 0 | 0 | 0% |
| `get_pr_diff` | 52 | 1 | 0 | 1.9% |
| `request_close_issue` | 40 | 1 | 0 | 2.5% |
| `merge_pr` | 39 | 1 | 0 | 2.6% |
| `update_pr` | 33 | 4 | 0 | 12.1% |
| `list_pr_review_comments` | 32 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `list_prs` | 13 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `launch_sub_agent` | 10 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `search_remote_code` | 7 | 4 | 0 | 57.1% |
| `merge_base_into_branch` | 5 | 0 | 0 | 0% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,388 | 74.4% |
| `edit` | 466 | 14.5% |
| `search` | 219 | 6.8% |
| `open` | 95 | 3% |
| `verify` | 43 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 87 | 91.6% |
| `environment` | 3 | 3.2% |
| `web-search` | 3 | 3.2% |
| `invariant-shape` | 1 | 1.1% |
| `pipeline-setup` | 1 | 1.1% |

## Last year

145 sessions.

**Ran to an end without a report:** 41 of 145 sessions whose last run the core recorded as `completed` — 28.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**198,858,345 tokens** over 130 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,069,119 | 3,221,844 | 6,740,847 | 8,817,782 | 198,858,345 |
| messages per session | 91 | 210 | 326 | 355 | 15,742 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 54 | 37.2% |
| `atomaton` | 53 | 36.6% |
| `engineer` | 38 | 26.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,211 | 102 | 58 | 3.2% |
| `read` | 1,729 | 16 | 1 | 0.9% |
| `grep` | 1,083 | 15 | 1 | 1.4% |
| `edit` | 540 | 10 | 0 | 1.9% |
| `list` | 186 | 1 | 0 | 0.5% |
| `get_pr` | 119 | 2 | 0 | 1.7% |
| `write` | 116 | 7 | 0 | 6% |
| `fetch` | 106 | 9 | 0 | 8.5% |
| `get_issue_comments` | 106 | 0 | 0 | 0% |
| `get_check_runs` | 103 | 3 | 0 | 2.9% |
| `load_skill` | 95 | 0 | 0 | 0% |
| `commit_and_push` | 91 | 5 | 0 | 5.5% |
| `get_issue` | 84 | 0 | 0 | 0% |
| `check_merge_readiness` | 81 | 0 | 0 | 0% |
| `glob` | 79 | 0 | 0 | 0% |
| `create_pr` | 63 | 4 | 0 | 6.3% |
| `get_pr_reviews` | 59 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_branch` | 52 | 0 | 0 | 0% |
| `get_pr_diff` | 52 | 1 | 0 | 1.9% |
| `request_close_issue` | 40 | 1 | 0 | 2.5% |
| `merge_pr` | 39 | 1 | 0 | 2.6% |
| `update_pr` | 33 | 4 | 0 | 12.1% |
| `list_pr_review_comments` | 32 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `list_prs` | 13 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `launch_sub_agent` | 10 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `search_remote_code` | 7 | 4 | 0 | 57.1% |
| `merge_base_into_branch` | 5 | 0 | 0 | 0% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,388 | 74.4% |
| `edit` | 466 | 14.5% |
| `search` | 219 | 6.8% |
| `open` | 95 | 3% |
| `verify` | 43 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 87 | 91.6% |
| `environment` | 3 | 3.2% |
| `web-search` | 3 | 3.2% |
| `invariant-shape` | 1 | 1.1% |
| `pipeline-setup` | 1 | 1.1% |

## All time

154 sessions.

**Ran to an end without a report:** 41 of 145 sessions whose last run the core recorded as `completed` — 28.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 9 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**198,858,345 tokens** over 130 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,069,119 | 3,221,844 | 6,740,847 | 8,817,782 | 198,858,345 |
| messages per session | 87 | 204 | 326 | 355 | 15,776 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 55 | 35.7% |
| `atomaton` | 53 | 34.4% |
| `engineer` | 45 | 29.2% |
| `automaton` | 1 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,211 | 102 | 58 | 3.2% |
| `read` | 1,729 | 16 | 1 | 0.9% |
| `grep` | 1,083 | 15 | 1 | 1.4% |
| `edit` | 540 | 10 | 0 | 1.9% |
| `list` | 186 | 1 | 0 | 0.5% |
| `get_pr` | 119 | 2 | 0 | 1.7% |
| `write` | 116 | 7 | 0 | 6% |
| `fetch` | 106 | 9 | 0 | 8.5% |
| `get_issue_comments` | 106 | 0 | 0 | 0% |
| `get_check_runs` | 103 | 3 | 0 | 2.9% |
| `load_skill` | 95 | 0 | 0 | 0% |
| `commit_and_push` | 91 | 5 | 0 | 5.5% |
| `get_issue` | 84 | 0 | 0 | 0% |
| `check_merge_readiness` | 81 | 0 | 0 | 0% |
| `glob` | 79 | 0 | 0 | 0% |
| `create_pr` | 63 | 4 | 0 | 6.3% |
| `get_pr_reviews` | 59 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_branch` | 52 | 0 | 0 | 0% |
| `get_pr_diff` | 52 | 1 | 0 | 1.9% |
| `request_close_issue` | 40 | 1 | 0 | 2.5% |
| `merge_pr` | 39 | 1 | 0 | 2.6% |
| `update_pr` | 33 | 4 | 0 | 12.1% |
| `list_pr_review_comments` | 32 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `list_prs` | 13 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `launch_sub_agent` | 10 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `search_remote_code` | 7 | 4 | 0 | 57.1% |
| `merge_base_into_branch` | 5 | 0 | 0 | 0% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,388 | 74.4% |
| `edit` | 466 | 14.5% |
| `search` | 219 | 6.8% |
| `open` | 95 | 3% |
| `verify` | 43 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 87 | 91.6% |
| `environment` | 3 | 3.2% |
| `web-search` | 3 | 3.2% |
| `invariant-shape` | 1 | 1.1% |
| `pipeline-setup` | 1 | 1.1% |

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

# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-10.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 216 | 1.9% | 151 | 1,518 | 15 | 8.5 |
| Last 30 days | 268 | 1.9% | 165 | 4,313 | 16 | 8.8 |
| Last year | 268 | 1.9% | 165 | 4,313 | 16 | 8.8 |
| All time | 268 | 1.9% | 165 | 4,313 | 16 | 8.8 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 263 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

124 sessions.

**Ran to an end without a report:** 41 of 124 sessions whose last run the core recorded as `completed` — 33.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**167,649,726 tokens** over 109 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,176,788 | 3,219,574 | 6,036,861 | 8,817,782 | 167,649,726 |
| messages per session | 97 | 210 | 326 | 355 | 14,175 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 46 | 37.1% |
| `atomaton` | 43 | 34.7% |
| `engineer` | 35 | 28.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 2,938 | 80 | 42 | 2.7% |
| `read` | 1,570 | 15 | 0 | 1% |
| `grep` | 970 | 11 | 0 | 1.1% |
| `edit` | 460 | 7 | 0 | 1.5% |
| `list` | 143 | 1 | 0 | 0.7% |
| `get_pr` | 100 | 1 | 0 | 1% |
| `write` | 100 | 5 | 0 | 5% |
| `get_issue_comments` | 90 | 0 | 0 | 0% |
| `get_check_runs` | 84 | 1 | 0 | 1.2% |
| `commit_and_push` | 77 | 4 | 0 | 5.2% |
| `check_merge_readiness` | 76 | 0 | 0 | 0% |
| `load_skill` | 76 | 0 | 0 | 0% |
| `get_issue` | 74 | 0 | 0 | 0% |
| `glob` | 61 | 0 | 0 | 0% |
| `fetch` | 59 | 4 | 0 | 6.8% |
| `create_pr` | 56 | 4 | 0 | 7.1% |
| `search_code` | 56 | 0 | 0 | 0% |
| `get_pr_diff` | 55 | 1 | 0 | 1.8% |
| `get_pr_reviews` | 51 | 0 | 0 | 0% |
| `get_branch` | 43 | 0 | 0 | 0% |
| `merge_pr` | 39 | 1 | 0 | 2.6% |
| `request_close_issue` | 37 | 0 | 0 | 0% |
| `list_pr_review_comments` | 26 | 0 | 0 | 0% |
| `update_pr` | 25 | 1 | 0 | 4% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `search_issues` | 9 | 0 | 0 | 0% |
| `create_root_issue` | 7 | 1 | 0 | 14.3% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `merge_base_into_branch` | 6 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 3 | 0 | 60% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `sync_branch` | 4 | 1 | 0 | 25% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,165 | 73.7% |
| `edit` | 464 | 15.8% |
| `search` | 200 | 6.8% |
| `open` | 78 | 2.7% |
| `verify` | 31 | 1.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 71 | 93.4% |
| `web-search` | 3 | 3.9% |
| `invariant-shape` | 1 | 1.3% |
| `pipeline-setup` | 1 | 1.3% |

## Last 30 days

151 sessions.

**Ran to an end without a report:** 44 of 151 sessions whose last run the core recorded as `completed` — 29.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**209,761,094 tokens** over 136 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,151,911 | 3,219,574 | 6,740,847 | 8,817,782 | 209,761,094 |
| messages per session | 91 | 210 | 326 | 355 | 16,746 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 57 | 37.7% |
| `atomaton` | 54 | 35.8% |
| `engineer` | 40 | 26.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,432 | 107 | 61 | 3.1% |
| `read` | 1,838 | 18 | 1 | 1% |
| `grep` | 1,163 | 15 | 1 | 1.3% |
| `edit` | 557 | 10 | 0 | 1.8% |
| `list` | 188 | 1 | 0 | 0.5% |
| `get_pr` | 129 | 2 | 0 | 1.6% |
| `write` | 124 | 9 | 0 | 7.3% |
| `get_check_runs` | 110 | 3 | 0 | 2.7% |
| `get_issue_comments` | 110 | 0 | 0 | 0% |
| `fetch` | 108 | 10 | 0 | 9.3% |
| `load_skill` | 98 | 0 | 0 | 0% |
| `commit_and_push` | 94 | 5 | 0 | 5.3% |
| `check_merge_readiness` | 89 | 0 | 0 | 0% |
| `get_issue` | 88 | 0 | 0 | 0% |
| `glob` | 80 | 0 | 0 | 0% |
| `create_pr` | 66 | 4 | 0 | 6.1% |
| `get_pr_reviews` | 62 | 0 | 0 | 0% |
| `get_pr_diff` | 59 | 1 | 0 | 1.7% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_branch` | 54 | 0 | 0 | 0% |
| `request_close_issue` | 44 | 1 | 0 | 2.3% |
| `merge_pr` | 42 | 1 | 0 | 2.4% |
| `update_pr` | 34 | 4 | 0 | 11.8% |
| `list_pr_review_comments` | 33 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `merge_base_into_branch` | 7 | 0 | 0 | 0% |
| `search_remote_code` | 7 | 4 | 0 | 57.1% |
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
| `other` | 2,558 | 74.5% |
| `edit` | 508 | 14.8% |
| `search` | 226 | 6.6% |
| `open` | 97 | 2.8% |
| `verify` | 43 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 90 | 91.8% |
| `environment` | 3 | 3.1% |
| `web-search` | 3 | 3.1% |
| `invariant-shape` | 1 | 1% |
| `pipeline-setup` | 1 | 1% |

## Last year

151 sessions.

**Ran to an end without a report:** 44 of 151 sessions whose last run the core recorded as `completed` — 29.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**209,761,094 tokens** over 136 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,151,911 | 3,219,574 | 6,740,847 | 8,817,782 | 209,761,094 |
| messages per session | 91 | 210 | 326 | 355 | 16,746 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 57 | 37.7% |
| `atomaton` | 54 | 35.8% |
| `engineer` | 40 | 26.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,432 | 107 | 61 | 3.1% |
| `read` | 1,838 | 18 | 1 | 1% |
| `grep` | 1,163 | 15 | 1 | 1.3% |
| `edit` | 557 | 10 | 0 | 1.8% |
| `list` | 188 | 1 | 0 | 0.5% |
| `get_pr` | 129 | 2 | 0 | 1.6% |
| `write` | 124 | 9 | 0 | 7.3% |
| `get_check_runs` | 110 | 3 | 0 | 2.7% |
| `get_issue_comments` | 110 | 0 | 0 | 0% |
| `fetch` | 108 | 10 | 0 | 9.3% |
| `load_skill` | 98 | 0 | 0 | 0% |
| `commit_and_push` | 94 | 5 | 0 | 5.3% |
| `check_merge_readiness` | 89 | 0 | 0 | 0% |
| `get_issue` | 88 | 0 | 0 | 0% |
| `glob` | 80 | 0 | 0 | 0% |
| `create_pr` | 66 | 4 | 0 | 6.1% |
| `get_pr_reviews` | 62 | 0 | 0 | 0% |
| `get_pr_diff` | 59 | 1 | 0 | 1.7% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_branch` | 54 | 0 | 0 | 0% |
| `request_close_issue` | 44 | 1 | 0 | 2.3% |
| `merge_pr` | 42 | 1 | 0 | 2.4% |
| `update_pr` | 34 | 4 | 0 | 11.8% |
| `list_pr_review_comments` | 33 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `merge_base_into_branch` | 7 | 0 | 0 | 0% |
| `search_remote_code` | 7 | 4 | 0 | 57.1% |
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
| `other` | 2,558 | 74.5% |
| `edit` | 508 | 14.8% |
| `search` | 226 | 6.6% |
| `open` | 97 | 2.8% |
| `verify` | 43 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 90 | 91.8% |
| `environment` | 3 | 3.1% |
| `web-search` | 3 | 3.1% |
| `invariant-shape` | 1 | 1% |
| `pipeline-setup` | 1 | 1% |

## All time

160 sessions.

**Ran to an end without a report:** 44 of 151 sessions whose last run the core recorded as `completed` — 29.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 9 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**209,761,094 tokens** over 136 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,151,911 | 3,219,574 | 6,740,847 | 8,817,782 | 209,761,094 |
| messages per session | 89 | 210 | 326 | 355 | 16,780 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 58 | 36.3% |
| `atomaton` | 54 | 33.8% |
| `engineer` | 47 | 29.4% |
| `automaton` | 1 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,432 | 107 | 61 | 3.1% |
| `read` | 1,838 | 18 | 1 | 1% |
| `grep` | 1,163 | 15 | 1 | 1.3% |
| `edit` | 557 | 10 | 0 | 1.8% |
| `list` | 188 | 1 | 0 | 0.5% |
| `get_pr` | 129 | 2 | 0 | 1.6% |
| `write` | 124 | 9 | 0 | 7.3% |
| `get_check_runs` | 110 | 3 | 0 | 2.7% |
| `get_issue_comments` | 110 | 0 | 0 | 0% |
| `fetch` | 108 | 10 | 0 | 9.3% |
| `load_skill` | 98 | 0 | 0 | 0% |
| `commit_and_push` | 94 | 5 | 0 | 5.3% |
| `check_merge_readiness` | 89 | 0 | 0 | 0% |
| `get_issue` | 88 | 0 | 0 | 0% |
| `glob` | 80 | 0 | 0 | 0% |
| `create_pr` | 66 | 4 | 0 | 6.1% |
| `get_pr_reviews` | 62 | 0 | 0 | 0% |
| `get_pr_diff` | 59 | 1 | 0 | 1.7% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_branch` | 54 | 0 | 0 | 0% |
| `request_close_issue` | 44 | 1 | 0 | 2.3% |
| `merge_pr` | 42 | 1 | 0 | 2.4% |
| `update_pr` | 34 | 4 | 0 | 11.8% |
| `list_pr_review_comments` | 33 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `merge_base_into_branch` | 7 | 0 | 0 | 0% |
| `search_remote_code` | 7 | 4 | 0 | 57.1% |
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
| `other` | 2,558 | 74.5% |
| `edit` | 508 | 14.8% |
| `search` | 226 | 6.6% |
| `open` | 97 | 2.8% |
| `verify` | 43 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 90 | 91.8% |
| `environment` | 3 | 3.1% |
| `web-search` | 3 | 3.1% |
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

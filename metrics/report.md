# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-10.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 206 | 1.9% | 151 | 1,518 | 15 | 8.6 |
| Last 30 days | 258 | 1.9% | 166 | 4,313 | 16 | 8.9 |
| Last year | 258 | 1.9% | 166 | 4,313 | 16 | 8.9 |
| All time | 258 | 1.9% | 166 | 4,313 | 16 | 8.9 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 253 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

122 sessions.

**Ran to an end without a report:** 40 of 122 sessions whose last run the core recorded as `completed` — 32.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**165,385,590 tokens** over 107 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,176,788 | 3,219,574 | 6,036,861 | 8,817,782 | 165,385,590 |
| messages per session | 93 | 204 | 326 | 355 | 13,598 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 46 | 37.7% |
| `atomaton` | 43 | 35.2% |
| `engineer` | 33 | 27% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 2,736 | 76 | 39 | 2.8% |
| `read` | 1,552 | 13 | 0 | 0.8% |
| `grep` | 980 | 11 | 0 | 1.1% |
| `edit` | 443 | 7 | 0 | 1.6% |
| `list` | 143 | 1 | 0 | 0.7% |
| `get_pr` | 93 | 1 | 0 | 1.1% |
| `write` | 92 | 3 | 0 | 3.3% |
| `get_issue_comments` | 90 | 0 | 0 | 0% |
| `get_check_runs` | 80 | 1 | 0 | 1.3% |
| `load_skill` | 75 | 0 | 0 | 0% |
| `commit_and_push` | 74 | 4 | 0 | 5.4% |
| `check_merge_readiness` | 71 | 0 | 0 | 0% |
| `get_issue` | 71 | 0 | 0 | 0% |
| `glob` | 61 | 0 | 0 | 0% |
| `search_code` | 58 | 0 | 0 | 0% |
| `fetch` | 57 | 3 | 0 | 5.3% |
| `create_pr` | 53 | 4 | 0 | 7.5% |
| `get_pr_diff` | 53 | 1 | 0 | 1.9% |
| `get_pr_reviews` | 51 | 0 | 0 | 0% |
| `get_branch` | 41 | 0 | 0 | 0% |
| `merge_pr` | 37 | 1 | 0 | 2.7% |
| `request_close_issue` | 34 | 0 | 0 | 0% |
| `list_pr_review_comments` | 26 | 0 | 0 | 0% |
| `update_pr` | 24 | 1 | 0 | 4.2% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `launch_sub_agent` | 11 | 0 | 0 | 0% |
| `list_prs` | 10 | 0 | 0 | 0% |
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
| `other` | 2,004 | 73.2% |
| `edit` | 423 | 15.5% |
| `search` | 200 | 7.3% |
| `open` | 78 | 2.9% |
| `verify` | 31 | 1.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 70 | 93.3% |
| `web-search` | 3 | 4% |
| `invariant-shape` | 1 | 1.3% |
| `pipeline-setup` | 1 | 1.3% |

## Last 30 days

149 sessions.

**Ran to an end without a report:** 43 of 149 sessions whose last run the core recorded as `completed` — 28.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**207,496,958 tokens** over 134 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,151,911 | 3,219,574 | 6,740,847 | 8,817,782 | 207,496,958 |
| messages per session | 90 | 210 | 326 | 355 | 16,169 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 57 | 38.3% |
| `atomaton` | 54 | 36.2% |
| `engineer` | 38 | 25.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,230 | 103 | 58 | 3.2% |
| `read` | 1,820 | 16 | 1 | 0.9% |
| `grep` | 1,173 | 15 | 1 | 1.3% |
| `edit` | 540 | 10 | 0 | 1.9% |
| `list` | 188 | 1 | 0 | 0.5% |
| `get_pr` | 122 | 2 | 0 | 1.6% |
| `write` | 116 | 7 | 0 | 6% |
| `get_issue_comments` | 110 | 0 | 0 | 0% |
| `fetch` | 106 | 9 | 0 | 8.5% |
| `get_check_runs` | 106 | 3 | 0 | 2.8% |
| `load_skill` | 97 | 0 | 0 | 0% |
| `commit_and_push` | 91 | 5 | 0 | 5.5% |
| `get_issue` | 85 | 0 | 0 | 0% |
| `check_merge_readiness` | 84 | 0 | 0 | 0% |
| `glob` | 80 | 0 | 0 | 0% |
| `create_pr` | 63 | 4 | 0 | 6.3% |
| `get_pr_reviews` | 62 | 0 | 0 | 0% |
| `search_code` | 61 | 0 | 0 | 0% |
| `get_pr_diff` | 57 | 1 | 0 | 1.8% |
| `get_branch` | 52 | 0 | 0 | 0% |
| `request_close_issue` | 41 | 1 | 0 | 2.4% |
| `merge_pr` | 40 | 1 | 0 | 2.5% |
| `list_pr_review_comments` | 33 | 0 | 0 | 0% |
| `update_pr` | 33 | 4 | 0 | 12.1% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `launch_sub_agent` | 11 | 0 | 0 | 0% |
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
| `other` | 2,397 | 74.2% |
| `edit` | 467 | 14.5% |
| `search` | 226 | 7% |
| `open` | 97 | 3% |
| `verify` | 43 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 89 | 91.8% |
| `environment` | 3 | 3.1% |
| `web-search` | 3 | 3.1% |
| `invariant-shape` | 1 | 1% |
| `pipeline-setup` | 1 | 1% |

## Last year

149 sessions.

**Ran to an end without a report:** 43 of 149 sessions whose last run the core recorded as `completed` — 28.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**207,496,958 tokens** over 134 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,151,911 | 3,219,574 | 6,740,847 | 8,817,782 | 207,496,958 |
| messages per session | 90 | 210 | 326 | 355 | 16,169 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 57 | 38.3% |
| `atomaton` | 54 | 36.2% |
| `engineer` | 38 | 25.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,230 | 103 | 58 | 3.2% |
| `read` | 1,820 | 16 | 1 | 0.9% |
| `grep` | 1,173 | 15 | 1 | 1.3% |
| `edit` | 540 | 10 | 0 | 1.9% |
| `list` | 188 | 1 | 0 | 0.5% |
| `get_pr` | 122 | 2 | 0 | 1.6% |
| `write` | 116 | 7 | 0 | 6% |
| `get_issue_comments` | 110 | 0 | 0 | 0% |
| `fetch` | 106 | 9 | 0 | 8.5% |
| `get_check_runs` | 106 | 3 | 0 | 2.8% |
| `load_skill` | 97 | 0 | 0 | 0% |
| `commit_and_push` | 91 | 5 | 0 | 5.5% |
| `get_issue` | 85 | 0 | 0 | 0% |
| `check_merge_readiness` | 84 | 0 | 0 | 0% |
| `glob` | 80 | 0 | 0 | 0% |
| `create_pr` | 63 | 4 | 0 | 6.3% |
| `get_pr_reviews` | 62 | 0 | 0 | 0% |
| `search_code` | 61 | 0 | 0 | 0% |
| `get_pr_diff` | 57 | 1 | 0 | 1.8% |
| `get_branch` | 52 | 0 | 0 | 0% |
| `request_close_issue` | 41 | 1 | 0 | 2.4% |
| `merge_pr` | 40 | 1 | 0 | 2.5% |
| `list_pr_review_comments` | 33 | 0 | 0 | 0% |
| `update_pr` | 33 | 4 | 0 | 12.1% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `launch_sub_agent` | 11 | 0 | 0 | 0% |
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
| `other` | 2,397 | 74.2% |
| `edit` | 467 | 14.5% |
| `search` | 226 | 7% |
| `open` | 97 | 3% |
| `verify` | 43 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 89 | 91.8% |
| `environment` | 3 | 3.1% |
| `web-search` | 3 | 3.1% |
| `invariant-shape` | 1 | 1% |
| `pipeline-setup` | 1 | 1% |

## All time

158 sessions.

**Ran to an end without a report:** 43 of 149 sessions whose last run the core recorded as `completed` — 28.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 9 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**207,496,958 tokens** over 134 runs that reported them, **98.7% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,151,911 | 3,219,574 | 6,740,847 | 8,817,782 | 207,496,958 |
| messages per session | 87 | 204 | 326 | 355 | 16,203 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 58 | 36.7% |
| `atomaton` | 54 | 34.2% |
| `engineer` | 45 | 28.5% |
| `automaton` | 1 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,230 | 103 | 58 | 3.2% |
| `read` | 1,820 | 16 | 1 | 0.9% |
| `grep` | 1,173 | 15 | 1 | 1.3% |
| `edit` | 540 | 10 | 0 | 1.9% |
| `list` | 188 | 1 | 0 | 0.5% |
| `get_pr` | 122 | 2 | 0 | 1.6% |
| `write` | 116 | 7 | 0 | 6% |
| `get_issue_comments` | 110 | 0 | 0 | 0% |
| `fetch` | 106 | 9 | 0 | 8.5% |
| `get_check_runs` | 106 | 3 | 0 | 2.8% |
| `load_skill` | 97 | 0 | 0 | 0% |
| `commit_and_push` | 91 | 5 | 0 | 5.5% |
| `get_issue` | 85 | 0 | 0 | 0% |
| `check_merge_readiness` | 84 | 0 | 0 | 0% |
| `glob` | 80 | 0 | 0 | 0% |
| `create_pr` | 63 | 4 | 0 | 6.3% |
| `get_pr_reviews` | 62 | 0 | 0 | 0% |
| `search_code` | 61 | 0 | 0 | 0% |
| `get_pr_diff` | 57 | 1 | 0 | 1.8% |
| `get_branch` | 52 | 0 | 0 | 0% |
| `request_close_issue` | 41 | 1 | 0 | 2.4% |
| `merge_pr` | 40 | 1 | 0 | 2.5% |
| `list_pr_review_comments` | 33 | 0 | 0 | 0% |
| `update_pr` | 33 | 4 | 0 | 12.1% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `create_root_issue` | 12 | 2 | 0 | 16.7% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `launch_sub_agent` | 11 | 0 | 0 | 0% |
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
| `other` | 2,397 | 74.2% |
| `edit` | 467 | 14.5% |
| `search` | 226 | 7% |
| `open` | 97 | 3% |
| `verify` | 43 | 1.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 89 | 91.8% |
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

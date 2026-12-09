# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-09.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 130 | 3.1% | 146 | 1,250 | 12 | 10.5 |
| Last 30 days | 182 | 2.7% | 171 | 4,313 | 14 | 10.8 |
| Last year | 182 | 2.7% | 171 | 4,313 | 14 | 10.8 |
| All time | 182 | 2.7% | 171 | 4,313 | 14 | 10.8 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 177 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

74 sessions.

**Ran to an end without a report:** 21 of 74 sessions whose last run the core recorded as `completed` — 28.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**82,122,831 tokens** over 67 runs that reported them, **98.8% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 852,482 | 2,963,313 | 4,270,334 | 4,270,334 | 82,122,831 |
| messages per session | 89 | 190 | 255 | 255 | 7,203 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 32 | 43.2% |
| `reviewer` | 27 | 36.5% |
| `engineer` | 15 | 20.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,302 | 42 | 28 | 3.2% |
| `read` | 817 | 10 | 0 | 1.2% |
| `grep` | 524 | 8 | 0 | 1.5% |
| `edit` | 218 | 5 | 0 | 2.3% |
| `list` | 123 | 1 | 0 | 0.8% |
| `get_issue_comments` | 59 | 0 | 0 | 0% |
| `get_pr` | 57 | 1 | 0 | 1.8% |
| `load_skill` | 49 | 0 | 0 | 0% |
| `get_issue` | 48 | 0 | 0 | 0% |
| `commit_and_push` | 44 | 4 | 0 | 9.1% |
| `glob` | 44 | 0 | 0 | 0% |
| `write` | 44 | 1 | 0 | 2.3% |
| `check_merge_readiness` | 43 | 0 | 0 | 0% |
| `get_check_runs` | 40 | 1 | 0 | 2.5% |
| `search_code` | 34 | 0 | 0 | 0% |
| `create_pr` | 33 | 4 | 0 | 12.1% |
| `fetch` | 32 | 2 | 0 | 6.3% |
| `get_pr_reviews` | 32 | 0 | 0 | 0% |
| `get_pr_diff` | 30 | 1 | 0 | 3.3% |
| `get_branch` | 26 | 0 | 0 | 0% |
| `request_close_issue` | 24 | 0 | 0 | 0% |
| `merge_pr` | 23 | 1 | 0 | 4.3% |
| `list_pr_review_comments` | 16 | 0 | 0 | 0% |
| `create_sub_issue` | 14 | 2 | 0 | 14.3% |
| `update_pr` | 14 | 1 | 0 | 7.1% |
| `launch_sub_agent` | 8 | 0 | 0 | 0% |
| `search_issues` | 7 | 0 | 0 | 0% |
| `create_root_issue` | 6 | 1 | 0 | 16.7% |
| `list_prs` | 6 | 0 | 0 | 0% |
| `delegate` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `sync_branch` | 4 | 1 | 0 | 25% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 3 | 1 | 0 | 33.3% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `merge_base_into_branch` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 916 | 70.4% |
| `edit` | 171 | 13.1% |
| `search` | 142 | 10.9% |
| `open` | 52 | 4% |
| `verify` | 21 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 46 | 93.9% |
| `web-search` | 2 | 4.1% |
| `pipeline-setup` | 1 | 2% |

## Last 30 days

101 sessions.

**Ran to an end without a report:** 24 of 101 sessions whose last run the core recorded as `completed` — 23.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**124,234,199 tokens** over 94 runs that reported them, **98.6% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 898,621 | 2,982,407 | 6,740,847 | 6,740,847 | 124,234,199 |
| messages per session | 86 | 190 | 242 | 255 | 9,774 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 43 | 42.6% |
| `reviewer` | 38 | 37.6% |
| `engineer` | 20 | 19.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,796 | 69 | 47 | 3.8% |
| `read` | 1,085 | 13 | 1 | 1.2% |
| `grep` | 717 | 12 | 1 | 1.7% |
| `edit` | 315 | 8 | 0 | 2.5% |
| `list` | 168 | 1 | 0 | 0.6% |
| `get_pr` | 86 | 2 | 0 | 2.3% |
| `fetch` | 81 | 8 | 0 | 9.9% |
| `get_issue_comments` | 79 | 0 | 0 | 0% |
| `load_skill` | 71 | 0 | 0 | 0% |
| `write` | 68 | 5 | 0 | 7.4% |
| `get_check_runs` | 66 | 3 | 0 | 4.5% |
| `glob` | 63 | 0 | 0 | 0% |
| `get_issue` | 62 | 0 | 0 | 0% |
| `commit_and_push` | 61 | 5 | 0 | 8.2% |
| `check_merge_readiness` | 56 | 0 | 0 | 0% |
| `create_pr` | 43 | 4 | 0 | 9.3% |
| `get_pr_reviews` | 43 | 0 | 0 | 0% |
| `get_branch` | 37 | 0 | 0 | 0% |
| `search_code` | 37 | 0 | 0 | 0% |
| `get_pr_diff` | 34 | 1 | 0 | 2.9% |
| `request_close_issue` | 31 | 1 | 0 | 3.2% |
| `merge_pr` | 26 | 1 | 0 | 3.8% |
| `list_pr_review_comments` | 23 | 0 | 0 | 0% |
| `update_pr` | 23 | 4 | 0 | 17.4% |
| `create_sub_issue` | 14 | 2 | 0 | 14.3% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `search_issues` | 10 | 0 | 0 | 0% |
| `launch_sub_agent` | 8 | 0 | 0 | 0% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,309 | 72.9% |
| `edit` | 215 | 12% |
| `search` | 168 | 9.4% |
| `open` | 71 | 4% |
| `verify` | 33 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 65 | 91.5% |
| `environment` | 3 | 4.2% |
| `web-search` | 2 | 2.8% |
| `pipeline-setup` | 1 | 1.4% |

## Last year

101 sessions.

**Ran to an end without a report:** 24 of 101 sessions whose last run the core recorded as `completed` — 23.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**124,234,199 tokens** over 94 runs that reported them, **98.6% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 898,621 | 2,982,407 | 6,740,847 | 6,740,847 | 124,234,199 |
| messages per session | 86 | 190 | 242 | 255 | 9,774 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 43 | 42.6% |
| `reviewer` | 38 | 37.6% |
| `engineer` | 20 | 19.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,796 | 69 | 47 | 3.8% |
| `read` | 1,085 | 13 | 1 | 1.2% |
| `grep` | 717 | 12 | 1 | 1.7% |
| `edit` | 315 | 8 | 0 | 2.5% |
| `list` | 168 | 1 | 0 | 0.6% |
| `get_pr` | 86 | 2 | 0 | 2.3% |
| `fetch` | 81 | 8 | 0 | 9.9% |
| `get_issue_comments` | 79 | 0 | 0 | 0% |
| `load_skill` | 71 | 0 | 0 | 0% |
| `write` | 68 | 5 | 0 | 7.4% |
| `get_check_runs` | 66 | 3 | 0 | 4.5% |
| `glob` | 63 | 0 | 0 | 0% |
| `get_issue` | 62 | 0 | 0 | 0% |
| `commit_and_push` | 61 | 5 | 0 | 8.2% |
| `check_merge_readiness` | 56 | 0 | 0 | 0% |
| `create_pr` | 43 | 4 | 0 | 9.3% |
| `get_pr_reviews` | 43 | 0 | 0 | 0% |
| `get_branch` | 37 | 0 | 0 | 0% |
| `search_code` | 37 | 0 | 0 | 0% |
| `get_pr_diff` | 34 | 1 | 0 | 2.9% |
| `request_close_issue` | 31 | 1 | 0 | 3.2% |
| `merge_pr` | 26 | 1 | 0 | 3.8% |
| `list_pr_review_comments` | 23 | 0 | 0 | 0% |
| `update_pr` | 23 | 4 | 0 | 17.4% |
| `create_sub_issue` | 14 | 2 | 0 | 14.3% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `search_issues` | 10 | 0 | 0 | 0% |
| `launch_sub_agent` | 8 | 0 | 0 | 0% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,309 | 72.9% |
| `edit` | 215 | 12% |
| `search` | 168 | 9.4% |
| `open` | 71 | 4% |
| `verify` | 33 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 65 | 91.5% |
| `environment` | 3 | 4.2% |
| `web-search` | 2 | 2.8% |
| `pipeline-setup` | 1 | 1.4% |

## All time

102 sessions.

**Ran to an end without a report:** 24 of 101 sessions whose last run the core recorded as `completed` — 23.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 1 session with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**124,234,199 tokens** over 94 runs that reported them, **98.6% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 898,621 | 2,982,407 | 6,740,847 | 6,740,847 | 124,234,199 |
| messages per session | 86 | 190 | 242 | 255 | 9,777 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 43 | 42.2% |
| `reviewer` | 38 | 37.3% |
| `engineer` | 21 | 20.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,796 | 69 | 47 | 3.8% |
| `read` | 1,085 | 13 | 1 | 1.2% |
| `grep` | 717 | 12 | 1 | 1.7% |
| `edit` | 315 | 8 | 0 | 2.5% |
| `list` | 168 | 1 | 0 | 0.6% |
| `get_pr` | 86 | 2 | 0 | 2.3% |
| `fetch` | 81 | 8 | 0 | 9.9% |
| `get_issue_comments` | 79 | 0 | 0 | 0% |
| `load_skill` | 71 | 0 | 0 | 0% |
| `write` | 68 | 5 | 0 | 7.4% |
| `get_check_runs` | 66 | 3 | 0 | 4.5% |
| `glob` | 63 | 0 | 0 | 0% |
| `get_issue` | 62 | 0 | 0 | 0% |
| `commit_and_push` | 61 | 5 | 0 | 8.2% |
| `check_merge_readiness` | 56 | 0 | 0 | 0% |
| `create_pr` | 43 | 4 | 0 | 9.3% |
| `get_pr_reviews` | 43 | 0 | 0 | 0% |
| `get_branch` | 37 | 0 | 0 | 0% |
| `search_code` | 37 | 0 | 0 | 0% |
| `get_pr_diff` | 34 | 1 | 0 | 2.9% |
| `request_close_issue` | 31 | 1 | 0 | 3.2% |
| `merge_pr` | 26 | 1 | 0 | 3.8% |
| `list_pr_review_comments` | 23 | 0 | 0 | 0% |
| `update_pr` | 23 | 4 | 0 | 17.4% |
| `create_sub_issue` | 14 | 2 | 0 | 14.3% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `search_issues` | 10 | 0 | 0 | 0% |
| `launch_sub_agent` | 8 | 0 | 0 | 0% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `sync_branch` | 5 | 1 | 0 | 20% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,309 | 72.9% |
| `edit` | 215 | 12% |
| `search` | 168 | 9.4% |
| `open` | 71 | 4% |
| `verify` | 33 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 65 | 91.5% |
| `environment` | 3 | 4.2% |
| `web-search` | 2 | 2.8% |
| `pipeline-setup` | 1 | 1.4% |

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

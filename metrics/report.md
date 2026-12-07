# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-07.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 119 | 2.5% | 186 | 4,313 | 13 | 11.5 |
| Last 30 days | 119 | 2.5% | 186 | 4,313 | 13 | 11.5 |
| Last year | 119 | 2.5% | 186 | 4,313 | 13 | 11.5 |
| All time | 119 | 2.5% | 186 | 4,313 | 13 | 11.5 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 116 |
| `failed` | 2 |
| `stopped` | 1 |

## Last 7 days

60 sessions.

**Ran to an end without a report:** 12 of 60 sessions whose last run the core recorded as `completed` — 20%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**91,623,817 tokens** over 66 runs that reported them, **98.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 3,092,031 | 6,740,847 | 6,740,847 | 91,623,817 |
| messages per session | 91 | 218 | 255 | 255 | 6,269 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 25 | 41.7% |
| `atomaton` | 24 | 40% |
| `engineer` | 11 | 18.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,180 | 48 | 34 | 4.1% |
| `read` | 679 | 9 | 1 | 1.3% |
| `grep` | 442 | 5 | 1 | 1.1% |
| `edit` | 203 | 4 | 0 | 2% |
| `list` | 120 | 1 | 0 | 0.8% |
| `fetch` | 76 | 8 | 0 | 10.5% |
| `get_pr` | 62 | 2 | 0 | 3.2% |
| `glob` | 51 | 0 | 0 | 0% |
| `write` | 51 | 5 | 0 | 9.8% |
| `get_issue_comments` | 48 | 0 | 0 | 0% |
| `load_skill` | 48 | 0 | 0 | 0% |
| `commit_and_push` | 46 | 5 | 0 | 10.9% |
| `get_check_runs` | 46 | 3 | 0 | 6.5% |
| `check_merge_readiness` | 37 | 0 | 0 | 0% |
| `get_issue` | 29 | 0 | 0 | 0% |
| `get_pr_reviews` | 28 | 0 | 0 | 0% |
| `create_pr` | 26 | 1 | 0 | 3.8% |
| `get_branch` | 23 | 0 | 0 | 0% |
| `get_pr_diff` | 22 | 1 | 0 | 4.5% |
| `update_pr` | 20 | 4 | 0 | 20% |
| `request_close_issue` | 18 | 1 | 0 | 5.6% |
| `list_pr_review_comments` | 14 | 0 | 0 | 0% |
| `merge_pr` | 13 | 1 | 0 | 7.7% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 8 | 0 | 0 | 0% |
| `search_code` | 8 | 0 | 0 | 0% |
| `search_issues` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `create_sub_issue` | 4 | 1 | 0 | 25% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `launch_sub_agent` | 3 | 0 | 0 | 0% |
| `sync_branch` | 3 | 0 | 0 | 0% |
| `attach_file` | 2 | 2 | 0 | 100% |
| `delegate` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `publish_draft` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 892 | 75.6% |
| `edit` | 155 | 13.1% |
| `search` | 67 | 5.7% |
| `open` | 35 | 3% |
| `verify` | 31 | 2.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 42 | 87.5% |
| `environment` | 3 | 6.3% |
| `web-search` | 2 | 4.2% |
| `pipeline-setup` | 1 | 2.1% |

## Last 30 days

60 sessions.

**Ran to an end without a report:** 12 of 60 sessions whose last run the core recorded as `completed` — 20%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**91,623,817 tokens** over 66 runs that reported them, **98.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 3,092,031 | 6,740,847 | 6,740,847 | 91,623,817 |
| messages per session | 91 | 218 | 255 | 255 | 6,269 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 25 | 41.7% |
| `atomaton` | 24 | 40% |
| `engineer` | 11 | 18.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,180 | 48 | 34 | 4.1% |
| `read` | 679 | 9 | 1 | 1.3% |
| `grep` | 442 | 5 | 1 | 1.1% |
| `edit` | 203 | 4 | 0 | 2% |
| `list` | 120 | 1 | 0 | 0.8% |
| `fetch` | 76 | 8 | 0 | 10.5% |
| `get_pr` | 62 | 2 | 0 | 3.2% |
| `glob` | 51 | 0 | 0 | 0% |
| `write` | 51 | 5 | 0 | 9.8% |
| `get_issue_comments` | 48 | 0 | 0 | 0% |
| `load_skill` | 48 | 0 | 0 | 0% |
| `commit_and_push` | 46 | 5 | 0 | 10.9% |
| `get_check_runs` | 46 | 3 | 0 | 6.5% |
| `check_merge_readiness` | 37 | 0 | 0 | 0% |
| `get_issue` | 29 | 0 | 0 | 0% |
| `get_pr_reviews` | 28 | 0 | 0 | 0% |
| `create_pr` | 26 | 1 | 0 | 3.8% |
| `get_branch` | 23 | 0 | 0 | 0% |
| `get_pr_diff` | 22 | 1 | 0 | 4.5% |
| `update_pr` | 20 | 4 | 0 | 20% |
| `request_close_issue` | 18 | 1 | 0 | 5.6% |
| `list_pr_review_comments` | 14 | 0 | 0 | 0% |
| `merge_pr` | 13 | 1 | 0 | 7.7% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 8 | 0 | 0 | 0% |
| `search_code` | 8 | 0 | 0 | 0% |
| `search_issues` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `create_sub_issue` | 4 | 1 | 0 | 25% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `launch_sub_agent` | 3 | 0 | 0 | 0% |
| `sync_branch` | 3 | 0 | 0 | 0% |
| `attach_file` | 2 | 2 | 0 | 100% |
| `delegate` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `publish_draft` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 892 | 75.6% |
| `edit` | 155 | 13.1% |
| `search` | 67 | 5.7% |
| `open` | 35 | 3% |
| `verify` | 31 | 2.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 42 | 87.5% |
| `environment` | 3 | 6.3% |
| `web-search` | 2 | 4.2% |
| `pipeline-setup` | 1 | 2.1% |

## Last year

60 sessions.

**Ran to an end without a report:** 12 of 60 sessions whose last run the core recorded as `completed` — 20%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**91,623,817 tokens** over 66 runs that reported them, **98.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 3,092,031 | 6,740,847 | 6,740,847 | 91,623,817 |
| messages per session | 91 | 218 | 255 | 255 | 6,269 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 25 | 41.7% |
| `atomaton` | 24 | 40% |
| `engineer` | 11 | 18.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,180 | 48 | 34 | 4.1% |
| `read` | 679 | 9 | 1 | 1.3% |
| `grep` | 442 | 5 | 1 | 1.1% |
| `edit` | 203 | 4 | 0 | 2% |
| `list` | 120 | 1 | 0 | 0.8% |
| `fetch` | 76 | 8 | 0 | 10.5% |
| `get_pr` | 62 | 2 | 0 | 3.2% |
| `glob` | 51 | 0 | 0 | 0% |
| `write` | 51 | 5 | 0 | 9.8% |
| `get_issue_comments` | 48 | 0 | 0 | 0% |
| `load_skill` | 48 | 0 | 0 | 0% |
| `commit_and_push` | 46 | 5 | 0 | 10.9% |
| `get_check_runs` | 46 | 3 | 0 | 6.5% |
| `check_merge_readiness` | 37 | 0 | 0 | 0% |
| `get_issue` | 29 | 0 | 0 | 0% |
| `get_pr_reviews` | 28 | 0 | 0 | 0% |
| `create_pr` | 26 | 1 | 0 | 3.8% |
| `get_branch` | 23 | 0 | 0 | 0% |
| `get_pr_diff` | 22 | 1 | 0 | 4.5% |
| `update_pr` | 20 | 4 | 0 | 20% |
| `request_close_issue` | 18 | 1 | 0 | 5.6% |
| `list_pr_review_comments` | 14 | 0 | 0 | 0% |
| `merge_pr` | 13 | 1 | 0 | 7.7% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 8 | 0 | 0 | 0% |
| `search_code` | 8 | 0 | 0 | 0% |
| `search_issues` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `create_sub_issue` | 4 | 1 | 0 | 25% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `launch_sub_agent` | 3 | 0 | 0 | 0% |
| `sync_branch` | 3 | 0 | 0 | 0% |
| `attach_file` | 2 | 2 | 0 | 100% |
| `delegate` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `publish_draft` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 892 | 75.6% |
| `edit` | 155 | 13.1% |
| `search` | 67 | 5.7% |
| `open` | 35 | 3% |
| `verify` | 31 | 2.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 42 | 87.5% |
| `environment` | 3 | 6.3% |
| `web-search` | 2 | 4.2% |
| `pipeline-setup` | 1 | 2.1% |

## All time

61 sessions.

**Ran to an end without a report:** 12 of 60 sessions whose last run the core recorded as `completed` — 20%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 1 session with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**91,623,817 tokens** over 66 runs that reported them, **98.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**89.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 3,092,031 | 6,740,847 | 6,740,847 | 91,623,817 |
| messages per session | 89 | 210 | 255 | 255 | 6,272 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 25 | 41% |
| `atomaton` | 24 | 39.3% |
| `engineer` | 12 | 19.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 1,180 | 48 | 34 | 4.1% |
| `read` | 679 | 9 | 1 | 1.3% |
| `grep` | 442 | 5 | 1 | 1.1% |
| `edit` | 203 | 4 | 0 | 2% |
| `list` | 120 | 1 | 0 | 0.8% |
| `fetch` | 76 | 8 | 0 | 10.5% |
| `get_pr` | 62 | 2 | 0 | 3.2% |
| `glob` | 51 | 0 | 0 | 0% |
| `write` | 51 | 5 | 0 | 9.8% |
| `get_issue_comments` | 48 | 0 | 0 | 0% |
| `load_skill` | 48 | 0 | 0 | 0% |
| `commit_and_push` | 46 | 5 | 0 | 10.9% |
| `get_check_runs` | 46 | 3 | 0 | 6.5% |
| `check_merge_readiness` | 37 | 0 | 0 | 0% |
| `get_issue` | 29 | 0 | 0 | 0% |
| `get_pr_reviews` | 28 | 0 | 0 | 0% |
| `create_pr` | 26 | 1 | 0 | 3.8% |
| `get_branch` | 23 | 0 | 0 | 0% |
| `get_pr_diff` | 22 | 1 | 0 | 4.5% |
| `update_pr` | 20 | 4 | 0 | 20% |
| `request_close_issue` | 18 | 1 | 0 | 5.6% |
| `list_pr_review_comments` | 14 | 0 | 0 | 0% |
| `merge_pr` | 13 | 1 | 0 | 7.7% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `list_prs` | 8 | 0 | 0 | 0% |
| `search_code` | 8 | 0 | 0 | 0% |
| `search_issues` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 2 | 0 | 40% |
| `create_sub_issue` | 4 | 1 | 0 | 25% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `launch_sub_agent` | 3 | 0 | 0 | 0% |
| `sync_branch` | 3 | 0 | 0 | 0% |
| `attach_file` | 2 | 2 | 0 | 100% |
| `delegate` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `merge_base_into_branch` | 2 | 0 | 0 | 0% |
| `delegate_large` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |
| `publish_draft` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 892 | 75.6% |
| `edit` | 155 | 13.1% |
| `search` | 67 | 5.7% |
| `open` | 35 | 3% |
| `verify` | 31 | 2.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 42 | 87.5% |
| `environment` | 3 | 6.3% |
| `web-search` | 2 | 4.2% |
| `pipeline-setup` | 1 | 2.1% |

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

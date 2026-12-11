# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-11.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 360 | 1.1% | 130 | 2,104 | 15 | 9.0 |
| Last 30 days | 429 | 1.2% | 149 | 4,313 | 15 | 9.0 |
| Last year | 429 | 1.2% | 149 | 4,313 | 15 | 9.0 |
| All time | 429 | 1.2% | 149 | 4,313 | 15 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 424 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

174 sessions.

**Ran to an end without a report:** 59 of 174 sessions whose last run the core recorded as `completed` — 33.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**323,961,583 tokens** over 183 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,210,589 | 3,326,074 | 15,220,824 | 17,885,547 | 323,961,583 |
| messages per session | 97 | 218 | 326 | 355 | 20,155 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 61 | 35.1% |
| `atomaton` | 58 | 33.3% |
| `engineer` | 55 | 31.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,180 | 125 | 49 | 3% |
| `read` | 2,139 | 13 | 0 | 0.6% |
| `grep` | 1,265 | 11 | 0 | 0.9% |
| `edit` | 792 | 13 | 0 | 1.6% |
| `get_check_runs` | 141 | 3 | 0 | 2.1% |
| `get_pr` | 135 | 0 | 0 | 0% |
| `check_merge_readiness` | 130 | 0 | 0 | 0% |
| `get_issue_comments` | 130 | 0 | 0 | 0% |
| `list` | 127 | 0 | 0 | 0% |
| `commit_and_push` | 116 | 2 | 0 | 1.7% |
| `write` | 108 | 7 | 0 | 6.5% |
| `load_skill` | 107 | 0 | 0 | 0% |
| `get_issue` | 102 | 0 | 0 | 0% |
| `get_pr_diff` | 88 | 0 | 0 | 0% |
| `fetch` | 80 | 9 | 0 | 11.3% |
| `glob` | 80 | 0 | 0 | 0% |
| `create_pr` | 79 | 4 | 0 | 5.1% |
| `get_branch` | 71 | 0 | 0 | 0% |
| `get_pr_reviews` | 67 | 0 | 0 | 0% |
| `search_code` | 64 | 0 | 0 | 0% |
| `request_close_issue` | 63 | 1 | 0 | 1.6% |
| `merge_pr` | 61 | 1 | 0 | 1.6% |
| `update_pr` | 35 | 0 | 0 | 0% |
| `list_pr_review_comments` | 32 | 0 | 0 | 0% |
| `create_sub_issue` | 24 | 2 | 0 | 8.3% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `search_issues` | 16 | 0 | 0 | 0% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `publish_draft` | 14 | 0 | 0 | 0% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `attach_file` | 7 | 7 | 0 | 100% |
| `create_root_issue` | 7 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `search_remote_code` | 7 | 5 | 0 | 71.4% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,976 | 71.2% |
| `edit` | 651 | 15.6% |
| `search` | 326 | 7.8% |
| `open` | 164 | 3.9% |
| `verify` | 63 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 102 | 95.3% |
| `web-search` | 2 | 1.9% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |
| `secrets-in-a-check` | 1 | 0.9% |

## Last 30 days

212 sessions.

**Ran to an end without a report:** 62 of 212 sessions whose last run the core recorded as `completed` — 29.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**377,901,870 tokens** over 221 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,300,011 | 12,266,063 | 17,885,547 | 377,901,870 |
| messages per session | 93 | 214 | 307 | 355 | 24,031 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 78 | 36.8% |
| `atomaton` | 73 | 34.4% |
| `engineer` | 61 | 28.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,875 | 155 | 78 | 3.2% |
| `read` | 2,560 | 21 | 1 | 0.8% |
| `grep` | 1,551 | 16 | 1 | 1% |
| `edit` | 929 | 17 | 0 | 1.8% |
| `list` | 216 | 1 | 0 | 0.5% |
| `get_pr` | 181 | 2 | 0 | 1.1% |
| `get_check_runs` | 179 | 6 | 0 | 3.4% |
| `get_issue_comments` | 162 | 0 | 0 | 0% |
| `fetch` | 155 | 17 | 0 | 11% |
| `check_merge_readiness` | 153 | 0 | 0 | 0% |
| `write` | 148 | 12 | 0 | 8.1% |
| `commit_and_push` | 145 | 7 | 0 | 4.8% |
| `load_skill` | 138 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `glob` | 100 | 0 | 0 | 0% |
| `get_pr_diff` | 98 | 1 | 0 | 1% |
| `create_pr` | 93 | 4 | 0 | 4.3% |
| `get_branch` | 89 | 0 | 0 | 0% |
| `get_pr_reviews` | 85 | 0 | 0 | 0% |
| `request_close_issue` | 73 | 2 | 0 | 2.7% |
| `search_code` | 67 | 0 | 0 | 0% |
| `merge_pr` | 66 | 1 | 0 | 1.5% |
| `update_pr` | 50 | 4 | 0 | 8% |
| `list_pr_review_comments` | 42 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `publish_draft` | 14 | 0 | 0 | 0% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate` | 8 | 1 | 0 | 12.5% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,519 | 72.2% |
| `edit` | 719 | 14.7% |
| `search` | 365 | 7.5% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 128 | 92.8% |
| `web-search` | 4 | 2.9% |
| `environment` | 3 | 2.2% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## Last year

212 sessions.

**Ran to an end without a report:** 62 of 212 sessions whose last run the core recorded as `completed` — 29.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**377,901,870 tokens** over 221 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,300,011 | 12,266,063 | 17,885,547 | 377,901,870 |
| messages per session | 93 | 214 | 307 | 355 | 24,031 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 78 | 36.8% |
| `atomaton` | 73 | 34.4% |
| `engineer` | 61 | 28.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,875 | 155 | 78 | 3.2% |
| `read` | 2,560 | 21 | 1 | 0.8% |
| `grep` | 1,551 | 16 | 1 | 1% |
| `edit` | 929 | 17 | 0 | 1.8% |
| `list` | 216 | 1 | 0 | 0.5% |
| `get_pr` | 181 | 2 | 0 | 1.1% |
| `get_check_runs` | 179 | 6 | 0 | 3.4% |
| `get_issue_comments` | 162 | 0 | 0 | 0% |
| `fetch` | 155 | 17 | 0 | 11% |
| `check_merge_readiness` | 153 | 0 | 0 | 0% |
| `write` | 148 | 12 | 0 | 8.1% |
| `commit_and_push` | 145 | 7 | 0 | 4.8% |
| `load_skill` | 138 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `glob` | 100 | 0 | 0 | 0% |
| `get_pr_diff` | 98 | 1 | 0 | 1% |
| `create_pr` | 93 | 4 | 0 | 4.3% |
| `get_branch` | 89 | 0 | 0 | 0% |
| `get_pr_reviews` | 85 | 0 | 0 | 0% |
| `request_close_issue` | 73 | 2 | 0 | 2.7% |
| `search_code` | 67 | 0 | 0 | 0% |
| `merge_pr` | 66 | 1 | 0 | 1.5% |
| `update_pr` | 50 | 4 | 0 | 8% |
| `list_pr_review_comments` | 42 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `publish_draft` | 14 | 0 | 0 | 0% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate` | 8 | 1 | 0 | 12.5% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,519 | 72.2% |
| `edit` | 719 | 14.7% |
| `search` | 365 | 7.5% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 128 | 92.8% |
| `web-search` | 4 | 2.9% |
| `environment` | 3 | 2.2% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## All time

224 sessions.

**Ran to an end without a report:** 62 of 212 sessions whose last run the core recorded as `completed` — 29.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 12 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**377,901,870 tokens** over 221 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,300,011 | 12,266,063 | 17,885,547 | 377,901,870 |
| messages per session | 89 | 211 | 307 | 355 | 24,074 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 79 | 35.3% |
| `atomaton` | 73 | 32.6% |
| `engineer` | 71 | 31.7% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,875 | 155 | 78 | 3.2% |
| `read` | 2,560 | 21 | 1 | 0.8% |
| `grep` | 1,551 | 16 | 1 | 1% |
| `edit` | 929 | 17 | 0 | 1.8% |
| `list` | 216 | 1 | 0 | 0.5% |
| `get_pr` | 181 | 2 | 0 | 1.1% |
| `get_check_runs` | 179 | 6 | 0 | 3.4% |
| `get_issue_comments` | 162 | 0 | 0 | 0% |
| `fetch` | 155 | 17 | 0 | 11% |
| `check_merge_readiness` | 153 | 0 | 0 | 0% |
| `write` | 148 | 12 | 0 | 8.1% |
| `commit_and_push` | 145 | 7 | 0 | 4.8% |
| `load_skill` | 138 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `glob` | 100 | 0 | 0 | 0% |
| `get_pr_diff` | 98 | 1 | 0 | 1% |
| `create_pr` | 93 | 4 | 0 | 4.3% |
| `get_branch` | 89 | 0 | 0 | 0% |
| `get_pr_reviews` | 85 | 0 | 0 | 0% |
| `request_close_issue` | 73 | 2 | 0 | 2.7% |
| `search_code` | 67 | 0 | 0 | 0% |
| `merge_pr` | 66 | 1 | 0 | 1.5% |
| `update_pr` | 50 | 4 | 0 | 8% |
| `list_pr_review_comments` | 42 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `publish_draft` | 14 | 0 | 0 | 0% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate` | 8 | 1 | 0 | 12.5% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,519 | 72.2% |
| `edit` | 719 | 14.7% |
| `search` | 365 | 7.5% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 128 | 92.8% |
| `web-search` | 4 | 2.9% |
| `environment` | 3 | 2.2% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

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
- `vector-design`
- `visual-design`

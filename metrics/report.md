# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-12.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 344 | 0.6% | 122 | 2,104 | 15 | 8.9 |
| Last 30 days | 461 | 1.1% | 144 | 4,313 | 15 | 9.0 |
| Last year | 461 | 1.1% | 144 | 4,313 | 15 | 9.0 |
| All time | 461 | 1.1% | 144 | 4,313 | 15 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 456 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

164 sessions.

**Ran to an end without a report:** 56 of 164 sessions whose last run the core recorded as `completed` — 34.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**301,777,342 tokens** over 167 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,210,589 | 3,407,299 | 15,220,824 | 17,885,547 | 301,777,342 |
| messages per session | 94 | 214 | 326 | 355 | 18,774 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 58 | 35.4% |
| `atomaton` | 53 | 32.3% |
| `engineer` | 52 | 31.7% |
| `designer` | 1 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,832 | 113 | 47 | 2.9% |
| `read` | 1,993 | 12 | 0 | 0.6% |
| `grep` | 1,186 | 11 | 0 | 0.9% |
| `edit` | 749 | 15 | 0 | 2% |
| `get_check_runs` | 143 | 3 | 0 | 2.1% |
| `get_pr` | 129 | 0 | 0 | 0% |
| `check_merge_readiness` | 125 | 0 | 0 | 0% |
| `get_issue_comments` | 125 | 0 | 0 | 0% |
| `commit_and_push` | 108 | 2 | 0 | 1.9% |
| `write` | 102 | 7 | 0 | 6.9% |
| `load_skill` | 100 | 0 | 0 | 0% |
| `list` | 99 | 0 | 0 | 0% |
| `get_issue` | 98 | 0 | 0 | 0% |
| `fetch` | 84 | 10 | 0 | 11.9% |
| `get_pr_diff` | 81 | 0 | 0 | 0% |
| `create_pr` | 74 | 3 | 0 | 4.1% |
| `get_branch` | 71 | 0 | 0 | 0% |
| `get_pr_reviews` | 60 | 0 | 0 | 0% |
| `request_close_issue` | 60 | 2 | 0 | 3.3% |
| `search_code` | 60 | 0 | 0 | 0% |
| `merge_pr` | 57 | 0 | 0 | 0% |
| `glob` | 54 | 0 | 0 | 0% |
| `update_pr` | 33 | 0 | 0 | 0% |
| `list_pr_review_comments` | 30 | 0 | 0 | 0% |
| `create_sub_issue` | 22 | 1 | 0 | 4.5% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `publish_draft` | 15 | 0 | 0 | 0% |
| `search_issues` | 15 | 0 | 0 | 0% |
| `list_prs` | 13 | 0 | 0 | 0% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `sync_branch` | 6 | 2 | 0 | 33.3% |
| `create_root_issue` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 4 | 0 | 80% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,735 | 71.4% |
| `edit` | 579 | 15.1% |
| `search` | 306 | 8% |
| `open` | 157 | 4.1% |
| `verify` | 55 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 95 | 95% |
| `web-search` | 2 | 2% |
| `invariant-shape` | 1 | 1% |
| `secrets-in-a-check` | 1 | 1% |
| `visual-design` | 1 | 1% |

## Last 30 days

222 sessions.

**Ran to an end without a report:** 66 of 222 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**393,401,159 tokens** over 233 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,080,972 | 3,326,074 | 12,266,063 | 17,885,547 | 393,401,159 |
| messages per session | 93 | 214 | 307 | 355 | 24,984 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 83 | 37.4% |
| `atomaton` | 75 | 33.8% |
| `engineer` | 63 | 28.4% |
| `designer` | 1 | 0.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,001 | 160 | 80 | 3.2% |
| `read` | 2,669 | 21 | 1 | 0.8% |
| `grep` | 1,623 | 16 | 1 | 1% |
| `edit` | 949 | 19 | 0 | 2% |
| `list` | 219 | 1 | 0 | 0.5% |
| `get_pr` | 191 | 2 | 0 | 1% |
| `get_check_runs` | 189 | 6 | 0 | 3.2% |
| `get_issue_comments` | 172 | 0 | 0 | 0% |
| `check_merge_readiness` | 162 | 0 | 0 | 0% |
| `fetch` | 160 | 18 | 0 | 11.3% |
| `write` | 153 | 12 | 0 | 7.8% |
| `commit_and_push` | 152 | 7 | 0 | 4.6% |
| `load_skill` | 147 | 0 | 0 | 0% |
| `get_issue` | 126 | 0 | 0 | 0% |
| `glob` | 105 | 0 | 0 | 0% |
| `get_pr_diff` | 103 | 1 | 0 | 1% |
| `create_pr` | 98 | 4 | 0 | 4.1% |
| `get_branch` | 94 | 0 | 0 | 0% |
| `get_pr_reviews` | 88 | 0 | 0 | 0% |
| `request_close_issue` | 78 | 3 | 0 | 3.8% |
| `merge_pr` | 70 | 1 | 0 | 1.4% |
| `search_code` | 68 | 0 | 0 | 0% |
| `update_pr` | 53 | 4 | 0 | 7.5% |
| `list_pr_review_comments` | 44 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `publish_draft` | 16 | 0 | 0 | 0% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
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
| `other` | 3,622 | 72.4% |
| `edit` | 733 | 14.7% |
| `search` | 373 | 7.5% |
| `open` | 191 | 3.8% |
| `verify` | 82 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 136 | 92.5% |
| `web-search` | 4 | 2.7% |
| `environment` | 3 | 2% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

## Last year

222 sessions.

**Ran to an end without a report:** 66 of 222 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**393,401,159 tokens** over 233 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,080,972 | 3,326,074 | 12,266,063 | 17,885,547 | 393,401,159 |
| messages per session | 93 | 214 | 307 | 355 | 24,984 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 83 | 37.4% |
| `atomaton` | 75 | 33.8% |
| `engineer` | 63 | 28.4% |
| `designer` | 1 | 0.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,001 | 160 | 80 | 3.2% |
| `read` | 2,669 | 21 | 1 | 0.8% |
| `grep` | 1,623 | 16 | 1 | 1% |
| `edit` | 949 | 19 | 0 | 2% |
| `list` | 219 | 1 | 0 | 0.5% |
| `get_pr` | 191 | 2 | 0 | 1% |
| `get_check_runs` | 189 | 6 | 0 | 3.2% |
| `get_issue_comments` | 172 | 0 | 0 | 0% |
| `check_merge_readiness` | 162 | 0 | 0 | 0% |
| `fetch` | 160 | 18 | 0 | 11.3% |
| `write` | 153 | 12 | 0 | 7.8% |
| `commit_and_push` | 152 | 7 | 0 | 4.6% |
| `load_skill` | 147 | 0 | 0 | 0% |
| `get_issue` | 126 | 0 | 0 | 0% |
| `glob` | 105 | 0 | 0 | 0% |
| `get_pr_diff` | 103 | 1 | 0 | 1% |
| `create_pr` | 98 | 4 | 0 | 4.1% |
| `get_branch` | 94 | 0 | 0 | 0% |
| `get_pr_reviews` | 88 | 0 | 0 | 0% |
| `request_close_issue` | 78 | 3 | 0 | 3.8% |
| `merge_pr` | 70 | 1 | 0 | 1.4% |
| `search_code` | 68 | 0 | 0 | 0% |
| `update_pr` | 53 | 4 | 0 | 7.5% |
| `list_pr_review_comments` | 44 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `publish_draft` | 16 | 0 | 0 | 0% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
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
| `other` | 3,622 | 72.4% |
| `edit` | 733 | 14.7% |
| `search` | 373 | 7.5% |
| `open` | 191 | 3.8% |
| `verify` | 82 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 136 | 92.5% |
| `web-search` | 4 | 2.7% |
| `environment` | 3 | 2% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

## All time

235 sessions.

**Ran to an end without a report:** 66 of 222 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 13 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**393,401,159 tokens** over 233 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,080,972 | 3,326,074 | 12,266,063 | 17,885,547 | 393,401,159 |
| messages per session | 89 | 211 | 307 | 355 | 25,030 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 84 | 35.7% |
| `atomaton` | 75 | 31.9% |
| `engineer` | 73 | 31.1% |
| `designer` | 2 | 0.9% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,001 | 160 | 80 | 3.2% |
| `read` | 2,669 | 21 | 1 | 0.8% |
| `grep` | 1,623 | 16 | 1 | 1% |
| `edit` | 949 | 19 | 0 | 2% |
| `list` | 219 | 1 | 0 | 0.5% |
| `get_pr` | 191 | 2 | 0 | 1% |
| `get_check_runs` | 189 | 6 | 0 | 3.2% |
| `get_issue_comments` | 172 | 0 | 0 | 0% |
| `check_merge_readiness` | 162 | 0 | 0 | 0% |
| `fetch` | 160 | 18 | 0 | 11.3% |
| `write` | 153 | 12 | 0 | 7.8% |
| `commit_and_push` | 152 | 7 | 0 | 4.6% |
| `load_skill` | 147 | 0 | 0 | 0% |
| `get_issue` | 126 | 0 | 0 | 0% |
| `glob` | 105 | 0 | 0 | 0% |
| `get_pr_diff` | 103 | 1 | 0 | 1% |
| `create_pr` | 98 | 4 | 0 | 4.1% |
| `get_branch` | 94 | 0 | 0 | 0% |
| `get_pr_reviews` | 88 | 0 | 0 | 0% |
| `request_close_issue` | 78 | 3 | 0 | 3.8% |
| `merge_pr` | 70 | 1 | 0 | 1.4% |
| `search_code` | 68 | 0 | 0 | 0% |
| `update_pr` | 53 | 4 | 0 | 7.5% |
| `list_pr_review_comments` | 44 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `publish_draft` | 16 | 0 | 0 | 0% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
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
| `other` | 3,622 | 72.4% |
| `edit` | 733 | 14.7% |
| `search` | 373 | 7.5% |
| `open` | 191 | 3.8% |
| `verify` | 82 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 136 | 92.5% |
| `web-search` | 4 | 2.7% |
| `environment` | 3 | 2% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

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

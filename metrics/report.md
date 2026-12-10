# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-10.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 274 | 1.5% | 132 | 1,518 | 15 | 8.6 |
| Last 30 days | 343 | 1.5% | 152 | 4,313 | 15 | 9.0 |
| Last year | 343 | 1.5% | 152 | 4,313 | 15 | 9.0 |
| All time | 343 | 1.5% | 152 | 4,313 | 15 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 338 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

134 sessions.

**Ran to an end without a report:** 50 of 134 sessions whose last run the core recorded as `completed` — 37.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**242,341,860 tokens** over 133 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,416,122 | 3,326,074 | 12,266,063 | 17,885,547 | 242,341,860 |
| messages per session | 105 | 229 | 326 | 355 | 16,259 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 47 | 35.1% |
| `atomaton` | 46 | 34.3% |
| `engineer` | 41 | 30.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,457 | 97 | 40 | 2.8% |
| `read` | 1,712 | 10 | 0 | 0.6% |
| `grep` | 1,037 | 11 | 0 | 1.1% |
| `edit` | 617 | 9 | 0 | 1.5% |
| `list` | 107 | 0 | 0 | 0% |
| `get_check_runs` | 105 | 0 | 0 | 0% |
| `get_pr` | 105 | 0 | 0 | 0% |
| `check_merge_readiness` | 102 | 0 | 0 | 0% |
| `get_issue_comments` | 96 | 0 | 0 | 0% |
| `write` | 92 | 4 | 0 | 4.3% |
| `commit_and_push` | 91 | 2 | 0 | 2.2% |
| `get_issue` | 80 | 0 | 0 | 0% |
| `load_skill` | 78 | 0 | 0 | 0% |
| `get_pr_diff` | 70 | 0 | 0 | 0% |
| `glob` | 67 | 0 | 0 | 0% |
| `create_pr` | 65 | 4 | 0 | 6.2% |
| `search_code` | 60 | 0 | 0 | 0% |
| `get_pr_reviews` | 52 | 0 | 0 | 0% |
| `get_branch` | 51 | 0 | 0 | 0% |
| `request_close_issue` | 49 | 0 | 0 | 0% |
| `merge_pr` | 47 | 1 | 0 | 2.1% |
| `fetch` | 42 | 1 | 0 | 2.4% |
| `update_pr` | 28 | 0 | 0 | 0% |
| `list_pr_review_comments` | 25 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `merge_base_into_branch` | 16 | 1 | 0 | 6.3% |
| `launch_sub_agent` | 11 | 0 | 0 | 0% |
| `list_prs` | 9 | 0 | 0 | 0% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 6 | 4 | 0 | 66.7% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `create_root_issue` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,447 | 70.8% |
| `edit` | 566 | 16.4% |
| `search` | 263 | 7.6% |
| `open` | 129 | 3.7% |
| `verify` | 52 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 75 | 96.2% |
| `invariant-shape` | 1 | 1.3% |
| `pipeline-setup` | 1 | 1.3% |
| `web-search` | 1 | 1.3% |

## Last 30 days

172 sessions.

**Ran to an end without a report:** 53 of 172 sessions whose last run the core recorded as `completed` — 30.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**296,282,147 tokens** over 171 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,300,011 | 12,266,063 | 17,885,547 | 296,282,147 |
| messages per session | 97 | 218 | 326 | 355 | 20,135 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 64 | 37.2% |
| `atomaton` | 61 | 35.5% |
| `engineer` | 47 | 27.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,152 | 127 | 69 | 3.1% |
| `read` | 2,133 | 18 | 1 | 0.8% |
| `grep` | 1,323 | 16 | 1 | 1.2% |
| `edit` | 754 | 13 | 0 | 1.7% |
| `list` | 196 | 1 | 0 | 0.5% |
| `get_pr` | 151 | 2 | 0 | 1.3% |
| `get_check_runs` | 143 | 3 | 0 | 2.1% |
| `write` | 132 | 9 | 0 | 6.8% |
| `get_issue_comments` | 128 | 0 | 0 | 0% |
| `check_merge_readiness` | 125 | 0 | 0 | 0% |
| `commit_and_push` | 120 | 7 | 0 | 5.8% |
| `fetch` | 117 | 9 | 0 | 7.7% |
| `load_skill` | 109 | 0 | 0 | 0% |
| `get_issue` | 101 | 0 | 0 | 0% |
| `glob` | 87 | 0 | 0 | 0% |
| `get_pr_diff` | 80 | 1 | 0 | 1.3% |
| `create_pr` | 79 | 4 | 0 | 5.1% |
| `get_pr_reviews` | 70 | 0 | 0 | 0% |
| `get_branch` | 69 | 0 | 0 | 0% |
| `search_code` | 63 | 0 | 0 | 0% |
| `request_close_issue` | 59 | 1 | 0 | 1.7% |
| `merge_pr` | 52 | 1 | 0 | 1.9% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `list_prs` | 16 | 0 | 0 | 0% |
| `create_root_issue` | 13 | 2 | 0 | 15.4% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 5 | 5 | 0 | 100% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,990 | 72% |
| `edit` | 634 | 15.3% |
| `search` | 302 | 7.3% |
| `open` | 155 | 3.7% |
| `verify` | 71 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 101 | 92.7% |
| `environment` | 3 | 2.8% |
| `web-search` | 3 | 2.8% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |

## Last year

172 sessions.

**Ran to an end without a report:** 53 of 172 sessions whose last run the core recorded as `completed` — 30.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**296,282,147 tokens** over 171 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,300,011 | 12,266,063 | 17,885,547 | 296,282,147 |
| messages per session | 97 | 218 | 326 | 355 | 20,135 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 64 | 37.2% |
| `atomaton` | 61 | 35.5% |
| `engineer` | 47 | 27.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,152 | 127 | 69 | 3.1% |
| `read` | 2,133 | 18 | 1 | 0.8% |
| `grep` | 1,323 | 16 | 1 | 1.2% |
| `edit` | 754 | 13 | 0 | 1.7% |
| `list` | 196 | 1 | 0 | 0.5% |
| `get_pr` | 151 | 2 | 0 | 1.3% |
| `get_check_runs` | 143 | 3 | 0 | 2.1% |
| `write` | 132 | 9 | 0 | 6.8% |
| `get_issue_comments` | 128 | 0 | 0 | 0% |
| `check_merge_readiness` | 125 | 0 | 0 | 0% |
| `commit_and_push` | 120 | 7 | 0 | 5.8% |
| `fetch` | 117 | 9 | 0 | 7.7% |
| `load_skill` | 109 | 0 | 0 | 0% |
| `get_issue` | 101 | 0 | 0 | 0% |
| `glob` | 87 | 0 | 0 | 0% |
| `get_pr_diff` | 80 | 1 | 0 | 1.3% |
| `create_pr` | 79 | 4 | 0 | 5.1% |
| `get_pr_reviews` | 70 | 0 | 0 | 0% |
| `get_branch` | 69 | 0 | 0 | 0% |
| `search_code` | 63 | 0 | 0 | 0% |
| `request_close_issue` | 59 | 1 | 0 | 1.7% |
| `merge_pr` | 52 | 1 | 0 | 1.9% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `list_prs` | 16 | 0 | 0 | 0% |
| `create_root_issue` | 13 | 2 | 0 | 15.4% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 5 | 5 | 0 | 100% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,990 | 72% |
| `edit` | 634 | 15.3% |
| `search` | 302 | 7.3% |
| `open` | 155 | 3.7% |
| `verify` | 71 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 101 | 92.7% |
| `environment` | 3 | 2.8% |
| `web-search` | 3 | 2.8% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |

## All time

183 sessions.

**Ran to an end without a report:** 53 of 172 sessions whose last run the core recorded as `completed` — 30.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 11 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**296,282,147 tokens** over 171 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,300,011 | 12,266,063 | 17,885,547 | 296,282,147 |
| messages per session | 92 | 218 | 326 | 355 | 20,175 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 65 | 35.5% |
| `atomaton` | 61 | 33.3% |
| `engineer` | 56 | 30.6% |
| `automaton` | 1 | 0.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,152 | 127 | 69 | 3.1% |
| `read` | 2,133 | 18 | 1 | 0.8% |
| `grep` | 1,323 | 16 | 1 | 1.2% |
| `edit` | 754 | 13 | 0 | 1.7% |
| `list` | 196 | 1 | 0 | 0.5% |
| `get_pr` | 151 | 2 | 0 | 1.3% |
| `get_check_runs` | 143 | 3 | 0 | 2.1% |
| `write` | 132 | 9 | 0 | 6.8% |
| `get_issue_comments` | 128 | 0 | 0 | 0% |
| `check_merge_readiness` | 125 | 0 | 0 | 0% |
| `commit_and_push` | 120 | 7 | 0 | 5.8% |
| `fetch` | 117 | 9 | 0 | 7.7% |
| `load_skill` | 109 | 0 | 0 | 0% |
| `get_issue` | 101 | 0 | 0 | 0% |
| `glob` | 87 | 0 | 0 | 0% |
| `get_pr_diff` | 80 | 1 | 0 | 1.3% |
| `create_pr` | 79 | 4 | 0 | 5.1% |
| `get_pr_reviews` | 70 | 0 | 0 | 0% |
| `get_branch` | 69 | 0 | 0 | 0% |
| `search_code` | 63 | 0 | 0 | 0% |
| `request_close_issue` | 59 | 1 | 0 | 1.7% |
| `merge_pr` | 52 | 1 | 0 | 1.9% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `list_prs` | 16 | 0 | 0 | 0% |
| `create_root_issue` | 13 | 2 | 0 | 15.4% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 5 | 5 | 0 | 100% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,990 | 72% |
| `edit` | 634 | 15.3% |
| `search` | 302 | 7.3% |
| `open` | 155 | 3.7% |
| `verify` | 71 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 101 | 92.7% |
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

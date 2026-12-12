# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-12.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 423 | 0.5% | 115 | 2,104 | 14 | 8.9 |
| Last 30 days | 540 | 0.9% | 129 | 4,313 | 14 | 9.0 |
| Last year | 540 | 0.9% | 129 | 4,313 | 14 | 9.0 |
| All time | 540 | 0.9% | 129 | 4,313 | 14 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 535 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

198 sessions.

**Ran to an end without a report:** 67 of 198 sessions whose last run the core recorded as `completed` — 33.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**349,629,749 tokens** over 201 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,210,589 | 3,300,011 | 12,266,063 | 17,885,547 | 349,629,749 |
| messages per session | 92 | 211 | 326 | 355 | 21,977 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 69 | 34.8% |
| `atomaton` | 66 | 33.3% |
| `engineer` | 59 | 29.8% |
| `architect` | 2 | 1% |
| `designer` | 2 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,377 | 133 | 55 | 3% |
| `read` | 2,400 | 15 | 0 | 0.6% |
| `grep` | 1,377 | 12 | 0 | 0.9% |
| `edit` | 827 | 15 | 0 | 1.8% |
| `get_issue_comments` | 177 | 1 | 0 | 0.6% |
| `get_check_runs` | 162 | 3 | 0 | 1.9% |
| `get_pr` | 155 | 0 | 0 | 0% |
| `check_merge_readiness` | 142 | 0 | 0 | 0% |
| `fetch` | 136 | 13 | 0 | 9.6% |
| `get_issue` | 131 | 0 | 0 | 0% |
| `write` | 125 | 7 | 0 | 5.6% |
| `commit_and_push` | 124 | 2 | 0 | 1.6% |
| `load_skill` | 123 | 0 | 0 | 0% |
| `list` | 116 | 0 | 0 | 0% |
| `get_pr_diff` | 95 | 0 | 0 | 0% |
| `create_pr` | 86 | 3 | 0 | 3.5% |
| `get_branch` | 85 | 0 | 0 | 0% |
| `get_pr_reviews` | 72 | 0 | 0 | 0% |
| `request_close_issue` | 72 | 3 | 0 | 4.2% |
| `search_code` | 67 | 0 | 0 | 0% |
| `merge_pr` | 66 | 0 | 0 | 0% |
| `glob` | 65 | 0 | 0 | 0% |
| `update_pr` | 38 | 0 | 0 | 0% |
| `list_pr_review_comments` | 37 | 0 | 0 | 0% |
| `create_sub_issue` | 32 | 1 | 0 | 3.1% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `launch_sub_agent` | 19 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `search_issues` | 18 | 0 | 0 | 0% |
| `list_prs` | 13 | 0 | 0 | 0% |
| `delegate` | 10 | 1 | 0 | 10% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `sync_branch` | 6 | 2 | 0 | 33.3% |
| `search_remote_code` | 5 | 4 | 0 | 80% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,121 | 71.3% |
| `edit` | 619 | 14.1% |
| `search` | 379 | 8.7% |
| `open` | 192 | 4.4% |
| `verify` | 66 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 111 | 90.2% |
| `web-search` | 7 | 5.7% |
| `invariant-shape` | 2 | 1.6% |
| `agent-prompt-surface` | 1 | 0.8% |
| `secrets-in-a-check` | 1 | 0.8% |
| `visual-design` | 1 | 0.8% |

## Last 30 days

256 sessions.

**Ran to an end without a report:** 77 of 256 sessions whose last run the core recorded as `completed` — 30.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**441,253,566 tokens** over 267 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,080,972 | 3,300,011 | 12,266,063 | 17,885,547 | 441,253,566 |
| messages per session | 92 | 211 | 307 | 355 | 28,187 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 94 | 36.7% |
| `atomaton` | 88 | 34.4% |
| `engineer` | 70 | 27.3% |
| `architect` | 2 | 0.8% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,546 | 180 | 88 | 3.2% |
| `read` | 3,076 | 24 | 1 | 0.8% |
| `grep` | 1,814 | 17 | 1 | 0.9% |
| `edit` | 1,027 | 19 | 0 | 1.9% |
| `list` | 236 | 1 | 0 | 0.4% |
| `get_issue_comments` | 224 | 1 | 0 | 0.4% |
| `get_pr` | 217 | 2 | 0 | 0.9% |
| `fetch` | 212 | 21 | 0 | 9.9% |
| `get_check_runs` | 208 | 6 | 0 | 2.9% |
| `check_merge_readiness` | 179 | 0 | 0 | 0% |
| `write` | 176 | 12 | 0 | 6.8% |
| `load_skill` | 170 | 0 | 0 | 0% |
| `commit_and_push` | 168 | 7 | 0 | 4.2% |
| `get_issue` | 159 | 0 | 0 | 0% |
| `get_pr_diff` | 117 | 1 | 0 | 0.9% |
| `glob` | 116 | 0 | 0 | 0% |
| `create_pr` | 110 | 4 | 0 | 3.6% |
| `get_branch` | 108 | 0 | 0 | 0% |
| `get_pr_reviews` | 100 | 0 | 0 | 0% |
| `request_close_issue` | 90 | 4 | 0 | 4.4% |
| `merge_pr` | 79 | 1 | 0 | 1.3% |
| `search_code` | 75 | 0 | 0 | 0% |
| `update_pr` | 58 | 4 | 0 | 6.9% |
| `list_pr_review_comments` | 51 | 0 | 0 | 0% |
| `create_sub_issue` | 36 | 2 | 0 | 5.6% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `search_issues` | 23 | 0 | 0 | 0% |
| `launch_sub_agent` | 22 | 0 | 0 | 0% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 12 | 1 | 0 | 8.3% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,008 | 72.3% |
| `edit` | 773 | 13.9% |
| `search` | 446 | 8% |
| `open` | 226 | 4.1% |
| `verify` | 93 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 152 | 89.4% |
| `web-search` | 9 | 5.3% |
| `environment` | 3 | 1.8% |
| `invariant-shape` | 2 | 1.2% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last year

256 sessions.

**Ran to an end without a report:** 77 of 256 sessions whose last run the core recorded as `completed` — 30.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**441,253,566 tokens** over 267 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,080,972 | 3,300,011 | 12,266,063 | 17,885,547 | 441,253,566 |
| messages per session | 92 | 211 | 307 | 355 | 28,187 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 94 | 36.7% |
| `atomaton` | 88 | 34.4% |
| `engineer` | 70 | 27.3% |
| `architect` | 2 | 0.8% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,546 | 180 | 88 | 3.2% |
| `read` | 3,076 | 24 | 1 | 0.8% |
| `grep` | 1,814 | 17 | 1 | 0.9% |
| `edit` | 1,027 | 19 | 0 | 1.9% |
| `list` | 236 | 1 | 0 | 0.4% |
| `get_issue_comments` | 224 | 1 | 0 | 0.4% |
| `get_pr` | 217 | 2 | 0 | 0.9% |
| `fetch` | 212 | 21 | 0 | 9.9% |
| `get_check_runs` | 208 | 6 | 0 | 2.9% |
| `check_merge_readiness` | 179 | 0 | 0 | 0% |
| `write` | 176 | 12 | 0 | 6.8% |
| `load_skill` | 170 | 0 | 0 | 0% |
| `commit_and_push` | 168 | 7 | 0 | 4.2% |
| `get_issue` | 159 | 0 | 0 | 0% |
| `get_pr_diff` | 117 | 1 | 0 | 0.9% |
| `glob` | 116 | 0 | 0 | 0% |
| `create_pr` | 110 | 4 | 0 | 3.6% |
| `get_branch` | 108 | 0 | 0 | 0% |
| `get_pr_reviews` | 100 | 0 | 0 | 0% |
| `request_close_issue` | 90 | 4 | 0 | 4.4% |
| `merge_pr` | 79 | 1 | 0 | 1.3% |
| `search_code` | 75 | 0 | 0 | 0% |
| `update_pr` | 58 | 4 | 0 | 6.9% |
| `list_pr_review_comments` | 51 | 0 | 0 | 0% |
| `create_sub_issue` | 36 | 2 | 0 | 5.6% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `search_issues` | 23 | 0 | 0 | 0% |
| `launch_sub_agent` | 22 | 0 | 0 | 0% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 12 | 1 | 0 | 8.3% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,008 | 72.3% |
| `edit` | 773 | 13.9% |
| `search` | 446 | 8% |
| `open` | 226 | 4.1% |
| `verify` | 93 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 152 | 89.4% |
| `web-search` | 9 | 5.3% |
| `environment` | 3 | 1.8% |
| `invariant-shape` | 2 | 1.2% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## All time

271 sessions.

**Ran to an end without a report:** 77 of 256 sessions whose last run the core recorded as `completed` — 30.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 15 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**441,253,566 tokens** over 267 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,080,972 | 3,300,011 | 12,266,063 | 17,885,547 | 441,253,566 |
| messages per session | 86 | 210 | 307 | 355 | 28,239 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 95 | 35.1% |
| `atomaton` | 88 | 32.5% |
| `engineer` | 82 | 30.3% |
| `designer` | 3 | 1.1% |
| `architect` | 2 | 0.7% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,546 | 180 | 88 | 3.2% |
| `read` | 3,076 | 24 | 1 | 0.8% |
| `grep` | 1,814 | 17 | 1 | 0.9% |
| `edit` | 1,027 | 19 | 0 | 1.9% |
| `list` | 236 | 1 | 0 | 0.4% |
| `get_issue_comments` | 224 | 1 | 0 | 0.4% |
| `get_pr` | 217 | 2 | 0 | 0.9% |
| `fetch` | 212 | 21 | 0 | 9.9% |
| `get_check_runs` | 208 | 6 | 0 | 2.9% |
| `check_merge_readiness` | 179 | 0 | 0 | 0% |
| `write` | 176 | 12 | 0 | 6.8% |
| `load_skill` | 170 | 0 | 0 | 0% |
| `commit_and_push` | 168 | 7 | 0 | 4.2% |
| `get_issue` | 159 | 0 | 0 | 0% |
| `get_pr_diff` | 117 | 1 | 0 | 0.9% |
| `glob` | 116 | 0 | 0 | 0% |
| `create_pr` | 110 | 4 | 0 | 3.6% |
| `get_branch` | 108 | 0 | 0 | 0% |
| `get_pr_reviews` | 100 | 0 | 0 | 0% |
| `request_close_issue` | 90 | 4 | 0 | 4.4% |
| `merge_pr` | 79 | 1 | 0 | 1.3% |
| `search_code` | 75 | 0 | 0 | 0% |
| `update_pr` | 58 | 4 | 0 | 6.9% |
| `list_pr_review_comments` | 51 | 0 | 0 | 0% |
| `create_sub_issue` | 36 | 2 | 0 | 5.6% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `search_issues` | 23 | 0 | 0 | 0% |
| `launch_sub_agent` | 22 | 0 | 0 | 0% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 12 | 1 | 0 | 8.3% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,008 | 72.3% |
| `edit` | 773 | 13.9% |
| `search` | 446 | 8% |
| `open` | 226 | 4.1% |
| `verify` | 93 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 152 | 89.4% |
| `web-search` | 9 | 5.3% |
| `environment` | 3 | 1.8% |
| `invariant-shape` | 2 | 1.2% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Degraded answers

A tool can answer and report that it answered badly — a search that came back unranked, a log that went nowhere. The call succeeded, so it is neither a failure nor a refusal, and it is easy for one of these to run for months with nobody reading it. **Read `last seen` before `reports`**: an old count is a fixed fault. That date is when the session file was last written, which is the run that touched it last and not necessarily the run that reported the problem — so it errs recent.

Nothing reported a problem alongside an answer.

## Never used

Over all time, because something used once a year is still used. Each of these sits in the prompt of every run and returns nothing.

Every declared server has been called at least once.

Skills never loaded:

- `customer-doc`
- `gh-actions-surface`
- `on-demand-audit`
- `post-send-review`
- `vector-design`

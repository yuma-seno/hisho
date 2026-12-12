# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-12.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 515 | 1.2% | 106 | 2,104 | 13 | 8.8 |
| Last 30 days | 632 | 1.4% | 118 | 4,313 | 14 | 9.0 |
| Last year | 632 | 1.4% | 118 | 4,313 | 14 | 9.0 |
| All time | 632 | 1.4% | 118 | 4,313 | 14 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 623 |
| `failed` | 8 |
| `stopped` | 1 |

## Last 7 days

229 sessions.

**Ran to an end without a report:** 77 of 227 sessions whose last run the core recorded as `completed` — 33.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**411,627,645 tokens** over 248 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,050,877 | 3,300,011 | 12,266,063 | 17,885,547 | 411,627,645 |
| messages per session | 98 | 218 | 307 | 355 | 26,313 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 79 | 34.5% |
| `atomaton` | 73 | 31.9% |
| `engineer` | 72 | 31.4% |
| `architect` | 3 | 1.3% |
| `designer` | 2 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,278 | 154 | 77 | 2.9% |
| `read` | 2,750 | 19 | 0 | 0.7% |
| `grep` | 1,538 | 12 | 0 | 0.8% |
| `edit` | 1,085 | 22 | 0 | 2% |
| `get_issue_comments` | 246 | 1 | 0 | 0.4% |
| `get_check_runs` | 191 | 3 | 0 | 1.6% |
| `get_pr` | 188 | 0 | 0 | 0% |
| `fetch` | 174 | 14 | 0 | 8% |
| `get_issue` | 169 | 0 | 0 | 0% |
| `check_merge_readiness` | 167 | 0 | 0 | 0% |
| `commit_and_push` | 152 | 4 | 0 | 2.6% |
| `write` | 149 | 7 | 0 | 4.7% |
| `load_skill` | 136 | 0 | 0 | 0% |
| `list` | 126 | 0 | 0 | 0% |
| `get_pr_diff` | 115 | 0 | 0 | 0% |
| `create_pr` | 104 | 5 | 0 | 4.8% |
| `get_branch` | 104 | 0 | 0 | 0% |
| `request_close_issue` | 84 | 3 | 0 | 3.6% |
| `get_pr_reviews` | 83 | 0 | 0 | 0% |
| `merge_pr` | 81 | 0 | 0 | 0% |
| `glob` | 73 | 0 | 0 | 0% |
| `search_code` | 70 | 0 | 0 | 0% |
| `update_pr` | 46 | 0 | 0 | 0% |
| `list_pr_review_comments` | 44 | 0 | 0 | 0% |
| `create_sub_issue` | 40 | 3 | 0 | 7.5% |
| `launch_sub_agent` | 23 | 0 | 0 | 0% |
| `search_issues` | 23 | 0 | 0 | 0% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `list_prs` | 18 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `sync_branch` | 9 | 3 | 0 | 33.3% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `search_remote_code` | 6 | 4 | 0 | 66.7% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,842 | 72.8% |
| `edit` | 683 | 12.9% |
| `search` | 442 | 8.4% |
| `open` | 225 | 4.3% |
| `verify` | 86 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 122 | 89.7% |
| `web-search` | 8 | 5.9% |
| `invariant-shape` | 3 | 2.2% |
| `agent-prompt-surface` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

## Last 30 days

287 sessions.

**Ran to an end without a report:** 87 of 285 sessions whose last run the core recorded as `completed` — 30.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**503,251,462 tokens** over 314 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,009,147 | 3,260,695 | 10,830,366 | 17,885,547 | 503,251,462 |
| messages per session | 96 | 218 | 307 | 355 | 32,523 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 104 | 36.2% |
| `atomaton` | 95 | 33.1% |
| `engineer` | 83 | 28.9% |
| `architect` | 3 | 1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,447 | 201 | 110 | 3.1% |
| `read` | 3,426 | 28 | 1 | 0.8% |
| `grep` | 1,975 | 17 | 1 | 0.9% |
| `edit` | 1,285 | 26 | 0 | 2% |
| `get_issue_comments` | 293 | 1 | 0 | 0.3% |
| `fetch` | 250 | 22 | 0 | 8.8% |
| `get_pr` | 250 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `get_check_runs` | 237 | 6 | 0 | 2.5% |
| `check_merge_readiness` | 204 | 0 | 0 | 0% |
| `write` | 200 | 12 | 0 | 6% |
| `get_issue` | 197 | 0 | 0 | 0% |
| `commit_and_push` | 196 | 9 | 0 | 4.6% |
| `load_skill` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 137 | 1 | 0 | 0.7% |
| `create_pr` | 128 | 6 | 0 | 4.7% |
| `get_branch` | 127 | 0 | 0 | 0% |
| `glob` | 124 | 0 | 0 | 0% |
| `get_pr_reviews` | 111 | 0 | 0 | 0% |
| `request_close_issue` | 102 | 4 | 0 | 3.9% |
| `merge_pr` | 94 | 1 | 0 | 1.1% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 66 | 4 | 0 | 6.1% |
| `list_pr_review_comments` | 58 | 0 | 0 | 0% |
| `create_sub_issue` | 44 | 4 | 0 | 9.1% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `list_prs` | 26 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `search_remote_code` | 11 | 6 | 0 | 54.5% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,729 | 73.4% |
| `edit` | 837 | 13% |
| `search` | 509 | 7.9% |
| `open` | 259 | 4% |
| `verify` | 113 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 163 | 89.1% |
| `web-search` | 10 | 5.5% |
| `environment` | 3 | 1.6% |
| `invariant-shape` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

287 sessions.

**Ran to an end without a report:** 87 of 285 sessions whose last run the core recorded as `completed` — 30.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**503,251,462 tokens** over 314 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,009,147 | 3,260,695 | 10,830,366 | 17,885,547 | 503,251,462 |
| messages per session | 96 | 218 | 307 | 355 | 32,523 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 104 | 36.2% |
| `atomaton` | 95 | 33.1% |
| `engineer` | 83 | 28.9% |
| `architect` | 3 | 1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,447 | 201 | 110 | 3.1% |
| `read` | 3,426 | 28 | 1 | 0.8% |
| `grep` | 1,975 | 17 | 1 | 0.9% |
| `edit` | 1,285 | 26 | 0 | 2% |
| `get_issue_comments` | 293 | 1 | 0 | 0.3% |
| `fetch` | 250 | 22 | 0 | 8.8% |
| `get_pr` | 250 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `get_check_runs` | 237 | 6 | 0 | 2.5% |
| `check_merge_readiness` | 204 | 0 | 0 | 0% |
| `write` | 200 | 12 | 0 | 6% |
| `get_issue` | 197 | 0 | 0 | 0% |
| `commit_and_push` | 196 | 9 | 0 | 4.6% |
| `load_skill` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 137 | 1 | 0 | 0.7% |
| `create_pr` | 128 | 6 | 0 | 4.7% |
| `get_branch` | 127 | 0 | 0 | 0% |
| `glob` | 124 | 0 | 0 | 0% |
| `get_pr_reviews` | 111 | 0 | 0 | 0% |
| `request_close_issue` | 102 | 4 | 0 | 3.9% |
| `merge_pr` | 94 | 1 | 0 | 1.1% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 66 | 4 | 0 | 6.1% |
| `list_pr_review_comments` | 58 | 0 | 0 | 0% |
| `create_sub_issue` | 44 | 4 | 0 | 9.1% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `list_prs` | 26 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `search_remote_code` | 11 | 6 | 0 | 54.5% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,729 | 73.4% |
| `edit` | 837 | 13% |
| `search` | 509 | 7.9% |
| `open` | 259 | 4% |
| `verify` | 113 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 163 | 89.1% |
| `web-search` | 10 | 5.5% |
| `environment` | 3 | 1.6% |
| `invariant-shape` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

302 sessions.

**Ran to an end without a report:** 87 of 285 sessions whose last run the core recorded as `completed` — 30.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 15 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**503,251,462 tokens** over 314 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,009,147 | 3,260,695 | 10,830,366 | 17,885,547 | 503,251,462 |
| messages per session | 92 | 216 | 295 | 355 | 32,575 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 105 | 34.8% |
| `atomaton` | 95 | 31.5% |
| `engineer` | 95 | 31.5% |
| `architect` | 3 | 1% |
| `designer` | 3 | 1% |
| `automaton` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,447 | 201 | 110 | 3.1% |
| `read` | 3,426 | 28 | 1 | 0.8% |
| `grep` | 1,975 | 17 | 1 | 0.9% |
| `edit` | 1,285 | 26 | 0 | 2% |
| `get_issue_comments` | 293 | 1 | 0 | 0.3% |
| `fetch` | 250 | 22 | 0 | 8.8% |
| `get_pr` | 250 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `get_check_runs` | 237 | 6 | 0 | 2.5% |
| `check_merge_readiness` | 204 | 0 | 0 | 0% |
| `write` | 200 | 12 | 0 | 6% |
| `get_issue` | 197 | 0 | 0 | 0% |
| `commit_and_push` | 196 | 9 | 0 | 4.6% |
| `load_skill` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 137 | 1 | 0 | 0.7% |
| `create_pr` | 128 | 6 | 0 | 4.7% |
| `get_branch` | 127 | 0 | 0 | 0% |
| `glob` | 124 | 0 | 0 | 0% |
| `get_pr_reviews` | 111 | 0 | 0 | 0% |
| `request_close_issue` | 102 | 4 | 0 | 3.9% |
| `merge_pr` | 94 | 1 | 0 | 1.1% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 66 | 4 | 0 | 6.1% |
| `list_pr_review_comments` | 58 | 0 | 0 | 0% |
| `create_sub_issue` | 44 | 4 | 0 | 9.1% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `list_prs` | 26 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `search_remote_code` | 11 | 6 | 0 | 54.5% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,729 | 73.4% |
| `edit` | 837 | 13% |
| `search` | 509 | 7.9% |
| `open` | 259 | 4% |
| `verify` | 113 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 163 | 89.1% |
| `web-search` | 10 | 5.5% |
| `environment` | 3 | 1.6% |
| `invariant-shape` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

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

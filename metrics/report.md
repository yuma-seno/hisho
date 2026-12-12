# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-12.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 444 | 1.1% | 110 | 2,104 | 14 | 9.0 |
| Last 30 days | 561 | 1.4% | 125 | 4,313 | 14 | 9.0 |
| Last year | 561 | 1.4% | 125 | 4,313 | 14 | 9.0 |
| All time | 561 | 1.4% | 125 | 4,313 | 14 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 553 |
| `failed` | 7 |
| `stopped` | 1 |

## Last 7 days

205 sessions.

**Ran to an end without a report:** 69 of 204 sessions whose last run the core recorded as `completed` — 33.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**353,561,859 tokens** over 208 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,300,011 | 12,266,063 | 17,885,547 | 353,561,859 |
| messages per session | 93 | 214 | 307 | 355 | 22,883 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 70 | 34.1% |
| `atomaton` | 67 | 32.7% |
| `engineer` | 63 | 30.7% |
| `architect` | 3 | 1.5% |
| `designer` | 2 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,619 | 138 | 59 | 3% |
| `read` | 2,448 | 15 | 0 | 0.6% |
| `grep` | 1,399 | 12 | 0 | 0.9% |
| `edit` | 891 | 15 | 0 | 1.7% |
| `get_issue_comments` | 184 | 1 | 0 | 0.5% |
| `get_check_runs` | 165 | 3 | 0 | 1.8% |
| `get_pr` | 159 | 0 | 0 | 0% |
| `check_merge_readiness` | 148 | 0 | 0 | 0% |
| `fetch` | 144 | 13 | 0 | 9% |
| `get_issue` | 140 | 0 | 0 | 0% |
| `commit_and_push` | 133 | 4 | 0 | 3% |
| `write` | 127 | 7 | 0 | 5.5% |
| `load_skill` | 125 | 0 | 0 | 0% |
| `list` | 119 | 0 | 0 | 0% |
| `get_pr_diff` | 100 | 0 | 0 | 0% |
| `create_pr` | 90 | 4 | 0 | 4.4% |
| `get_branch` | 87 | 0 | 0 | 0% |
| `request_close_issue` | 76 | 3 | 0 | 3.9% |
| `get_pr_reviews` | 73 | 0 | 0 | 0% |
| `merge_pr` | 69 | 0 | 0 | 0% |
| `glob` | 67 | 0 | 0 | 0% |
| `search_code` | 67 | 0 | 0 | 0% |
| `update_pr` | 40 | 0 | 0 | 0% |
| `list_pr_review_comments` | 38 | 0 | 0 | 0% |
| `create_sub_issue` | 33 | 2 | 0 | 6.1% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `launch_sub_agent` | 19 | 0 | 0 | 0% |
| `search_issues` | 19 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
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
| `other` | 3,334 | 72.2% |
| `edit` | 636 | 13.8% |
| `search` | 385 | 8.3% |
| `open` | 192 | 4.2% |
| `verify` | 72 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 113 | 90.4% |
| `web-search` | 7 | 5.6% |
| `invariant-shape` | 2 | 1.6% |
| `agent-prompt-surface` | 1 | 0.8% |
| `secrets-in-a-check` | 1 | 0.8% |
| `visual-design` | 1 | 0.8% |

## Last 30 days

263 sessions.

**Ran to an end without a report:** 79 of 262 sessions whose last run the core recorded as `completed` — 30.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**445,185,676 tokens** over 274 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,050,877 | 3,260,695 | 12,266,063 | 17,885,547 | 445,185,676 |
| messages per session | 93 | 214 | 307 | 355 | 29,093 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 95 | 36.1% |
| `atomaton` | 89 | 33.8% |
| `engineer` | 74 | 28.1% |
| `architect` | 3 | 1.1% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,788 | 185 | 92 | 3.2% |
| `read` | 3,124 | 24 | 1 | 0.8% |
| `grep` | 1,836 | 17 | 1 | 0.9% |
| `edit` | 1,091 | 19 | 0 | 1.7% |
| `list` | 239 | 1 | 0 | 0.4% |
| `get_issue_comments` | 231 | 1 | 0 | 0.4% |
| `get_pr` | 221 | 2 | 0 | 0.9% |
| `fetch` | 220 | 21 | 0 | 9.5% |
| `get_check_runs` | 211 | 6 | 0 | 2.8% |
| `check_merge_readiness` | 185 | 0 | 0 | 0% |
| `write` | 178 | 12 | 0 | 6.7% |
| `commit_and_push` | 177 | 9 | 0 | 5.1% |
| `load_skill` | 172 | 0 | 0 | 0% |
| `get_issue` | 168 | 0 | 0 | 0% |
| `get_pr_diff` | 122 | 1 | 0 | 0.8% |
| `glob` | 118 | 0 | 0 | 0% |
| `create_pr` | 114 | 5 | 0 | 4.4% |
| `get_branch` | 110 | 0 | 0 | 0% |
| `get_pr_reviews` | 101 | 0 | 0 | 0% |
| `request_close_issue` | 94 | 4 | 0 | 4.3% |
| `merge_pr` | 82 | 1 | 0 | 1.2% |
| `search_code` | 75 | 0 | 0 | 0% |
| `update_pr` | 60 | 4 | 0 | 6.7% |
| `list_pr_review_comments` | 52 | 0 | 0 | 0% |
| `create_sub_issue` | 37 | 3 | 0 | 8.1% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `search_issues` | 24 | 0 | 0 | 0% |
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
| `other` | 4,221 | 72.9% |
| `edit` | 790 | 13.6% |
| `search` | 452 | 7.8% |
| `open` | 226 | 3.9% |
| `verify` | 99 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 154 | 89.5% |
| `web-search` | 9 | 5.2% |
| `environment` | 3 | 1.7% |
| `invariant-shape` | 2 | 1.2% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last year

263 sessions.

**Ran to an end without a report:** 79 of 262 sessions whose last run the core recorded as `completed` — 30.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**445,185,676 tokens** over 274 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,050,877 | 3,260,695 | 12,266,063 | 17,885,547 | 445,185,676 |
| messages per session | 93 | 214 | 307 | 355 | 29,093 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 95 | 36.1% |
| `atomaton` | 89 | 33.8% |
| `engineer` | 74 | 28.1% |
| `architect` | 3 | 1.1% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,788 | 185 | 92 | 3.2% |
| `read` | 3,124 | 24 | 1 | 0.8% |
| `grep` | 1,836 | 17 | 1 | 0.9% |
| `edit` | 1,091 | 19 | 0 | 1.7% |
| `list` | 239 | 1 | 0 | 0.4% |
| `get_issue_comments` | 231 | 1 | 0 | 0.4% |
| `get_pr` | 221 | 2 | 0 | 0.9% |
| `fetch` | 220 | 21 | 0 | 9.5% |
| `get_check_runs` | 211 | 6 | 0 | 2.8% |
| `check_merge_readiness` | 185 | 0 | 0 | 0% |
| `write` | 178 | 12 | 0 | 6.7% |
| `commit_and_push` | 177 | 9 | 0 | 5.1% |
| `load_skill` | 172 | 0 | 0 | 0% |
| `get_issue` | 168 | 0 | 0 | 0% |
| `get_pr_diff` | 122 | 1 | 0 | 0.8% |
| `glob` | 118 | 0 | 0 | 0% |
| `create_pr` | 114 | 5 | 0 | 4.4% |
| `get_branch` | 110 | 0 | 0 | 0% |
| `get_pr_reviews` | 101 | 0 | 0 | 0% |
| `request_close_issue` | 94 | 4 | 0 | 4.3% |
| `merge_pr` | 82 | 1 | 0 | 1.2% |
| `search_code` | 75 | 0 | 0 | 0% |
| `update_pr` | 60 | 4 | 0 | 6.7% |
| `list_pr_review_comments` | 52 | 0 | 0 | 0% |
| `create_sub_issue` | 37 | 3 | 0 | 8.1% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `search_issues` | 24 | 0 | 0 | 0% |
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
| `other` | 4,221 | 72.9% |
| `edit` | 790 | 13.6% |
| `search` | 452 | 7.8% |
| `open` | 226 | 3.9% |
| `verify` | 99 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 154 | 89.5% |
| `web-search` | 9 | 5.2% |
| `environment` | 3 | 1.7% |
| `invariant-shape` | 2 | 1.2% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## All time

278 sessions.

**Ran to an end without a report:** 79 of 262 sessions whose last run the core recorded as `completed` — 30.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 15 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**445,185,676 tokens** over 274 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,050,877 | 3,260,695 | 12,266,063 | 17,885,547 | 445,185,676 |
| messages per session | 88 | 211 | 307 | 355 | 29,145 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 96 | 34.5% |
| `atomaton` | 89 | 32% |
| `engineer` | 86 | 30.9% |
| `architect` | 3 | 1.1% |
| `designer` | 3 | 1.1% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,788 | 185 | 92 | 3.2% |
| `read` | 3,124 | 24 | 1 | 0.8% |
| `grep` | 1,836 | 17 | 1 | 0.9% |
| `edit` | 1,091 | 19 | 0 | 1.7% |
| `list` | 239 | 1 | 0 | 0.4% |
| `get_issue_comments` | 231 | 1 | 0 | 0.4% |
| `get_pr` | 221 | 2 | 0 | 0.9% |
| `fetch` | 220 | 21 | 0 | 9.5% |
| `get_check_runs` | 211 | 6 | 0 | 2.8% |
| `check_merge_readiness` | 185 | 0 | 0 | 0% |
| `write` | 178 | 12 | 0 | 6.7% |
| `commit_and_push` | 177 | 9 | 0 | 5.1% |
| `load_skill` | 172 | 0 | 0 | 0% |
| `get_issue` | 168 | 0 | 0 | 0% |
| `get_pr_diff` | 122 | 1 | 0 | 0.8% |
| `glob` | 118 | 0 | 0 | 0% |
| `create_pr` | 114 | 5 | 0 | 4.4% |
| `get_branch` | 110 | 0 | 0 | 0% |
| `get_pr_reviews` | 101 | 0 | 0 | 0% |
| `request_close_issue` | 94 | 4 | 0 | 4.3% |
| `merge_pr` | 82 | 1 | 0 | 1.2% |
| `search_code` | 75 | 0 | 0 | 0% |
| `update_pr` | 60 | 4 | 0 | 6.7% |
| `list_pr_review_comments` | 52 | 0 | 0 | 0% |
| `create_sub_issue` | 37 | 3 | 0 | 8.1% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `search_issues` | 24 | 0 | 0 | 0% |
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
| `other` | 4,221 | 72.9% |
| `edit` | 790 | 13.6% |
| `search` | 452 | 7.8% |
| `open` | 226 | 3.9% |
| `verify` | 99 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 154 | 89.5% |
| `web-search` | 9 | 5.2% |
| `environment` | 3 | 1.7% |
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

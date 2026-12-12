# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-12.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 490 | 1.2% | 105 | 2,104 | 13 | 8.9 |
| Last 30 days | 607 | 1.5% | 116 | 4,313 | 13 | 9.0 |
| Last year | 607 | 1.5% | 116 | 4,313 | 13 | 9.0 |
| All time | 607 | 1.5% | 116 | 4,313 | 13 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 598 |
| `failed` | 8 |
| `stopped` | 1 |

## Last 7 days

220 sessions.

**Ran to an end without a report:** 75 of 218 sessions whose last run the core recorded as `completed` — 34.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**386,420,229 tokens** over 235 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,010,261 | 3,260,695 | 12,266,063 | 17,885,547 | 386,420,229 |
| messages per session | 94 | 216 | 307 | 355 | 24,841 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 75 | 34.1% |
| `atomaton` | 72 | 32.7% |
| `engineer` | 68 | 30.9% |
| `architect` | 3 | 1.4% |
| `designer` | 2 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,998 | 147 | 69 | 2.9% |
| `read` | 2,603 | 17 | 0 | 0.7% |
| `grep` | 1,457 | 12 | 0 | 0.8% |
| `edit` | 986 | 20 | 0 | 2% |
| `get_issue_comments` | 244 | 1 | 0 | 0.4% |
| `get_check_runs` | 180 | 3 | 0 | 1.7% |
| `get_pr` | 177 | 0 | 0 | 0% |
| `fetch` | 172 | 14 | 0 | 8.1% |
| `get_issue` | 164 | 0 | 0 | 0% |
| `check_merge_readiness` | 159 | 0 | 0 | 0% |
| `commit_and_push` | 145 | 4 | 0 | 2.8% |
| `write` | 139 | 7 | 0 | 5% |
| `load_skill` | 133 | 0 | 0 | 0% |
| `list` | 123 | 0 | 0 | 0% |
| `get_pr_diff` | 106 | 0 | 0 | 0% |
| `get_branch` | 99 | 0 | 0 | 0% |
| `create_pr` | 97 | 4 | 0 | 4.1% |
| `request_close_issue` | 81 | 3 | 0 | 3.7% |
| `get_pr_reviews` | 79 | 0 | 0 | 0% |
| `merge_pr` | 74 | 0 | 0 | 0% |
| `glob` | 69 | 0 | 0 | 0% |
| `search_code` | 69 | 0 | 0 | 0% |
| `update_pr` | 43 | 0 | 0 | 0% |
| `list_pr_review_comments` | 42 | 0 | 0 | 0% |
| `create_sub_issue` | 39 | 2 | 0 | 5.1% |
| `launch_sub_agent` | 23 | 0 | 0 | 0% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `search_issues` | 22 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `delegate` | 11 | 1 | 0 | 9.1% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 4 | 0 | 80% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,647 | 73% |
| `edit` | 655 | 13.1% |
| `search` | 415 | 8.3% |
| `open` | 209 | 4.2% |
| `verify` | 72 | 1.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 119 | 89.5% |
| `web-search` | 8 | 6% |
| `invariant-shape` | 3 | 2.3% |
| `agent-prompt-surface` | 1 | 0.8% |
| `secrets-in-a-check` | 1 | 0.8% |
| `visual-design` | 1 | 0.8% |

## Last 30 days

278 sessions.

**Ran to an end without a report:** 85 of 276 sessions whose last run the core recorded as `completed` — 30.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**478,044,046 tokens** over 301 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,000,100 | 3,234,022 | 10,830,366 | 17,885,547 | 478,044,046 |
| messages per session | 94 | 216 | 307 | 355 | 31,051 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 100 | 36% |
| `atomaton` | 94 | 33.8% |
| `engineer` | 79 | 28.4% |
| `architect` | 3 | 1.1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,167 | 194 | 102 | 3.1% |
| `read` | 3,279 | 26 | 1 | 0.8% |
| `grep` | 1,894 | 17 | 1 | 0.9% |
| `edit` | 1,186 | 24 | 0 | 2% |
| `get_issue_comments` | 291 | 1 | 0 | 0.3% |
| `fetch` | 248 | 22 | 0 | 8.9% |
| `list` | 243 | 1 | 0 | 0.4% |
| `get_pr` | 239 | 2 | 0 | 0.8% |
| `get_check_runs` | 226 | 6 | 0 | 2.7% |
| `check_merge_readiness` | 196 | 0 | 0 | 0% |
| `get_issue` | 192 | 0 | 0 | 0% |
| `write` | 190 | 12 | 0 | 6.3% |
| `commit_and_push` | 189 | 9 | 0 | 4.8% |
| `load_skill` | 180 | 0 | 0 | 0% |
| `get_pr_diff` | 128 | 1 | 0 | 0.8% |
| `get_branch` | 122 | 0 | 0 | 0% |
| `create_pr` | 121 | 5 | 0 | 4.1% |
| `glob` | 120 | 0 | 0 | 0% |
| `get_pr_reviews` | 107 | 0 | 0 | 0% |
| `request_close_issue` | 99 | 4 | 0 | 4% |
| `merge_pr` | 87 | 1 | 0 | 1.1% |
| `search_code` | 77 | 0 | 0 | 0% |
| `update_pr` | 63 | 4 | 0 | 6.3% |
| `list_pr_review_comments` | 56 | 0 | 0 | 0% |
| `create_sub_issue` | 43 | 3 | 0 | 7% |
| `search_issues` | 27 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `list_prs` | 25 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 10 | 2 | 0 | 20% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,534 | 73.5% |
| `edit` | 809 | 13.1% |
| `search` | 482 | 7.8% |
| `open` | 243 | 3.9% |
| `verify` | 99 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 160 | 88.9% |
| `web-search` | 10 | 5.6% |
| `environment` | 3 | 1.7% |
| `invariant-shape` | 3 | 1.7% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last year

278 sessions.

**Ran to an end without a report:** 85 of 276 sessions whose last run the core recorded as `completed` — 30.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**478,044,046 tokens** over 301 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,000,100 | 3,234,022 | 10,830,366 | 17,885,547 | 478,044,046 |
| messages per session | 94 | 216 | 307 | 355 | 31,051 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 100 | 36% |
| `atomaton` | 94 | 33.8% |
| `engineer` | 79 | 28.4% |
| `architect` | 3 | 1.1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,167 | 194 | 102 | 3.1% |
| `read` | 3,279 | 26 | 1 | 0.8% |
| `grep` | 1,894 | 17 | 1 | 0.9% |
| `edit` | 1,186 | 24 | 0 | 2% |
| `get_issue_comments` | 291 | 1 | 0 | 0.3% |
| `fetch` | 248 | 22 | 0 | 8.9% |
| `list` | 243 | 1 | 0 | 0.4% |
| `get_pr` | 239 | 2 | 0 | 0.8% |
| `get_check_runs` | 226 | 6 | 0 | 2.7% |
| `check_merge_readiness` | 196 | 0 | 0 | 0% |
| `get_issue` | 192 | 0 | 0 | 0% |
| `write` | 190 | 12 | 0 | 6.3% |
| `commit_and_push` | 189 | 9 | 0 | 4.8% |
| `load_skill` | 180 | 0 | 0 | 0% |
| `get_pr_diff` | 128 | 1 | 0 | 0.8% |
| `get_branch` | 122 | 0 | 0 | 0% |
| `create_pr` | 121 | 5 | 0 | 4.1% |
| `glob` | 120 | 0 | 0 | 0% |
| `get_pr_reviews` | 107 | 0 | 0 | 0% |
| `request_close_issue` | 99 | 4 | 0 | 4% |
| `merge_pr` | 87 | 1 | 0 | 1.1% |
| `search_code` | 77 | 0 | 0 | 0% |
| `update_pr` | 63 | 4 | 0 | 6.3% |
| `list_pr_review_comments` | 56 | 0 | 0 | 0% |
| `create_sub_issue` | 43 | 3 | 0 | 7% |
| `search_issues` | 27 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `list_prs` | 25 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 10 | 2 | 0 | 20% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,534 | 73.5% |
| `edit` | 809 | 13.1% |
| `search` | 482 | 7.8% |
| `open` | 243 | 3.9% |
| `verify` | 99 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 160 | 88.9% |
| `web-search` | 10 | 5.6% |
| `environment` | 3 | 1.7% |
| `invariant-shape` | 3 | 1.7% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## All time

293 sessions.

**Ran to an end without a report:** 85 of 276 sessions whose last run the core recorded as `completed` — 30.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 15 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**478,044,046 tokens** over 301 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,000,100 | 3,234,022 | 10,830,366 | 17,885,547 | 478,044,046 |
| messages per session | 90 | 214 | 307 | 355 | 31,103 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 101 | 34.5% |
| `atomaton` | 94 | 32.1% |
| `engineer` | 91 | 31.1% |
| `architect` | 3 | 1% |
| `designer` | 3 | 1% |
| `automaton` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,167 | 194 | 102 | 3.1% |
| `read` | 3,279 | 26 | 1 | 0.8% |
| `grep` | 1,894 | 17 | 1 | 0.9% |
| `edit` | 1,186 | 24 | 0 | 2% |
| `get_issue_comments` | 291 | 1 | 0 | 0.3% |
| `fetch` | 248 | 22 | 0 | 8.9% |
| `list` | 243 | 1 | 0 | 0.4% |
| `get_pr` | 239 | 2 | 0 | 0.8% |
| `get_check_runs` | 226 | 6 | 0 | 2.7% |
| `check_merge_readiness` | 196 | 0 | 0 | 0% |
| `get_issue` | 192 | 0 | 0 | 0% |
| `write` | 190 | 12 | 0 | 6.3% |
| `commit_and_push` | 189 | 9 | 0 | 4.8% |
| `load_skill` | 180 | 0 | 0 | 0% |
| `get_pr_diff` | 128 | 1 | 0 | 0.8% |
| `get_branch` | 122 | 0 | 0 | 0% |
| `create_pr` | 121 | 5 | 0 | 4.1% |
| `glob` | 120 | 0 | 0 | 0% |
| `get_pr_reviews` | 107 | 0 | 0 | 0% |
| `request_close_issue` | 99 | 4 | 0 | 4% |
| `merge_pr` | 87 | 1 | 0 | 1.1% |
| `search_code` | 77 | 0 | 0 | 0% |
| `update_pr` | 63 | 4 | 0 | 6.3% |
| `list_pr_review_comments` | 56 | 0 | 0 | 0% |
| `create_sub_issue` | 43 | 3 | 0 | 7% |
| `search_issues` | 27 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `list_prs` | 25 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 10 | 2 | 0 | 20% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,534 | 73.5% |
| `edit` | 809 | 13.1% |
| `search` | 482 | 7.8% |
| `open` | 243 | 3.9% |
| `verify` | 99 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 160 | 88.9% |
| `web-search` | 10 | 5.6% |
| `environment` | 3 | 1.7% |
| `invariant-shape` | 3 | 1.7% |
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

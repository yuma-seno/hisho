# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-12.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 411 | 0.5% | 111 | 2,104 | 14 | 9.0 |
| Last 30 days | 528 | 0.9% | 128 | 4,313 | 14 | 9.0 |
| Last year | 528 | 0.9% | 128 | 4,313 | 14 | 9.0 |
| All time | 528 | 0.9% | 128 | 4,313 | 14 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 523 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

190 sessions.

**Ran to an end without a report:** 66 of 190 sessions whose last run the core recorded as `completed` — 34.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**334,040,515 tokens** over 194 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,124,323 | 3,345,562 | 15,220,824 | 17,885,547 | 334,040,515 |
| messages per session | 93 | 210 | 326 | 355 | 21,021 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 65 | 34.2% |
| `atomaton` | 64 | 33.7% |
| `engineer` | 57 | 30% |
| `architect` | 2 | 1.1% |
| `designer` | 2 | 1.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,224 | 126 | 53 | 3% |
| `read` | 2,247 | 13 | 0 | 0.6% |
| `grep` | 1,301 | 12 | 0 | 0.9% |
| `edit` | 793 | 15 | 0 | 1.9% |
| `get_issue_comments` | 166 | 0 | 0 | 0% |
| `get_check_runs` | 156 | 3 | 0 | 1.9% |
| `get_pr` | 149 | 0 | 0 | 0% |
| `check_merge_readiness` | 139 | 0 | 0 | 0% |
| `fetch` | 130 | 13 | 0 | 10% |
| `get_issue` | 126 | 0 | 0 | 0% |
| `commit_and_push` | 120 | 2 | 0 | 1.7% |
| `load_skill` | 118 | 0 | 0 | 0% |
| `write` | 117 | 7 | 0 | 6% |
| `list` | 110 | 0 | 0 | 0% |
| `get_pr_diff` | 91 | 0 | 0 | 0% |
| `create_pr` | 83 | 3 | 0 | 3.6% |
| `get_branch` | 81 | 0 | 0 | 0% |
| `request_close_issue` | 70 | 3 | 0 | 4.3% |
| `get_pr_reviews` | 68 | 0 | 0 | 0% |
| `search_code` | 67 | 0 | 0 | 0% |
| `merge_pr` | 64 | 0 | 0 | 0% |
| `glob` | 61 | 0 | 0 | 0% |
| `update_pr` | 37 | 0 | 0 | 0% |
| `list_pr_review_comments` | 34 | 0 | 0 | 0% |
| `create_sub_issue` | 32 | 1 | 0 | 3.1% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `launch_sub_agent` | 19 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `search_issues` | 16 | 0 | 0 | 0% |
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
| `other` | 3,004 | 71.1% |
| `edit` | 605 | 14.3% |
| `search` | 361 | 8.5% |
| `open` | 189 | 4.5% |
| `verify` | 65 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 107 | 90.7% |
| `web-search` | 7 | 5.9% |
| `agent-prompt-surface` | 1 | 0.8% |
| `invariant-shape` | 1 | 0.8% |
| `secrets-in-a-check` | 1 | 0.8% |
| `visual-design` | 1 | 0.8% |

## Last 30 days

248 sessions.

**Ran to an end without a report:** 76 of 248 sessions whose last run the core recorded as `completed` — 30.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**425,664,332 tokens** over 260 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,040,282 | 3,326,074 | 12,266,063 | 17,885,547 | 425,664,332 |
| messages per session | 93 | 210 | 307 | 355 | 27,231 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 90 | 36.3% |
| `atomaton` | 86 | 34.7% |
| `engineer` | 68 | 27.4% |
| `architect` | 2 | 0.8% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,393 | 173 | 86 | 3.2% |
| `read` | 2,923 | 22 | 1 | 0.8% |
| `grep` | 1,738 | 17 | 1 | 1% |
| `edit` | 993 | 19 | 0 | 1.9% |
| `list` | 230 | 1 | 0 | 0.4% |
| `get_issue_comments` | 213 | 0 | 0 | 0% |
| `get_pr` | 211 | 2 | 0 | 0.9% |
| `fetch` | 206 | 21 | 0 | 10.2% |
| `get_check_runs` | 202 | 6 | 0 | 3% |
| `check_merge_readiness` | 176 | 0 | 0 | 0% |
| `write` | 168 | 12 | 0 | 7.1% |
| `load_skill` | 165 | 0 | 0 | 0% |
| `commit_and_push` | 164 | 7 | 0 | 4.3% |
| `get_issue` | 154 | 0 | 0 | 0% |
| `get_pr_diff` | 113 | 1 | 0 | 0.9% |
| `glob` | 112 | 0 | 0 | 0% |
| `create_pr` | 107 | 4 | 0 | 3.7% |
| `get_branch` | 104 | 0 | 0 | 0% |
| `get_pr_reviews` | 96 | 0 | 0 | 0% |
| `request_close_issue` | 88 | 4 | 0 | 4.5% |
| `merge_pr` | 77 | 1 | 0 | 1.3% |
| `search_code` | 75 | 0 | 0 | 0% |
| `update_pr` | 57 | 4 | 0 | 7% |
| `list_pr_review_comments` | 48 | 0 | 0 | 0% |
| `create_sub_issue` | 36 | 2 | 0 | 5.6% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `launch_sub_agent` | 22 | 0 | 0 | 0% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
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
| `other` | 3,891 | 72.1% |
| `edit` | 759 | 14.1% |
| `search` | 428 | 7.9% |
| `open` | 223 | 4.1% |
| `verify` | 92 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 148 | 89.7% |
| `web-search` | 9 | 5.5% |
| `environment` | 3 | 1.8% |
| `agent-prompt-surface` | 1 | 0.6% |
| `invariant-shape` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last year

248 sessions.

**Ran to an end without a report:** 76 of 248 sessions whose last run the core recorded as `completed` — 30.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**425,664,332 tokens** over 260 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,040,282 | 3,326,074 | 12,266,063 | 17,885,547 | 425,664,332 |
| messages per session | 93 | 210 | 307 | 355 | 27,231 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 90 | 36.3% |
| `atomaton` | 86 | 34.7% |
| `engineer` | 68 | 27.4% |
| `architect` | 2 | 0.8% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,393 | 173 | 86 | 3.2% |
| `read` | 2,923 | 22 | 1 | 0.8% |
| `grep` | 1,738 | 17 | 1 | 1% |
| `edit` | 993 | 19 | 0 | 1.9% |
| `list` | 230 | 1 | 0 | 0.4% |
| `get_issue_comments` | 213 | 0 | 0 | 0% |
| `get_pr` | 211 | 2 | 0 | 0.9% |
| `fetch` | 206 | 21 | 0 | 10.2% |
| `get_check_runs` | 202 | 6 | 0 | 3% |
| `check_merge_readiness` | 176 | 0 | 0 | 0% |
| `write` | 168 | 12 | 0 | 7.1% |
| `load_skill` | 165 | 0 | 0 | 0% |
| `commit_and_push` | 164 | 7 | 0 | 4.3% |
| `get_issue` | 154 | 0 | 0 | 0% |
| `get_pr_diff` | 113 | 1 | 0 | 0.9% |
| `glob` | 112 | 0 | 0 | 0% |
| `create_pr` | 107 | 4 | 0 | 3.7% |
| `get_branch` | 104 | 0 | 0 | 0% |
| `get_pr_reviews` | 96 | 0 | 0 | 0% |
| `request_close_issue` | 88 | 4 | 0 | 4.5% |
| `merge_pr` | 77 | 1 | 0 | 1.3% |
| `search_code` | 75 | 0 | 0 | 0% |
| `update_pr` | 57 | 4 | 0 | 7% |
| `list_pr_review_comments` | 48 | 0 | 0 | 0% |
| `create_sub_issue` | 36 | 2 | 0 | 5.6% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `launch_sub_agent` | 22 | 0 | 0 | 0% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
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
| `other` | 3,891 | 72.1% |
| `edit` | 759 | 14.1% |
| `search` | 428 | 7.9% |
| `open` | 223 | 4.1% |
| `verify` | 92 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 148 | 89.7% |
| `web-search` | 9 | 5.5% |
| `environment` | 3 | 1.8% |
| `agent-prompt-surface` | 1 | 0.6% |
| `invariant-shape` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## All time

262 sessions.

**Ran to an end without a report:** 76 of 248 sessions whose last run the core recorded as `completed` — 30.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 14 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**425,664,332 tokens** over 260 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,040,282 | 3,326,074 | 12,266,063 | 17,885,547 | 425,664,332 |
| messages per session | 87 | 210 | 307 | 355 | 27,280 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 91 | 34.7% |
| `atomaton` | 86 | 32.8% |
| `engineer` | 79 | 30.2% |
| `designer` | 3 | 1.1% |
| `architect` | 2 | 0.8% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,393 | 173 | 86 | 3.2% |
| `read` | 2,923 | 22 | 1 | 0.8% |
| `grep` | 1,738 | 17 | 1 | 1% |
| `edit` | 993 | 19 | 0 | 1.9% |
| `list` | 230 | 1 | 0 | 0.4% |
| `get_issue_comments` | 213 | 0 | 0 | 0% |
| `get_pr` | 211 | 2 | 0 | 0.9% |
| `fetch` | 206 | 21 | 0 | 10.2% |
| `get_check_runs` | 202 | 6 | 0 | 3% |
| `check_merge_readiness` | 176 | 0 | 0 | 0% |
| `write` | 168 | 12 | 0 | 7.1% |
| `load_skill` | 165 | 0 | 0 | 0% |
| `commit_and_push` | 164 | 7 | 0 | 4.3% |
| `get_issue` | 154 | 0 | 0 | 0% |
| `get_pr_diff` | 113 | 1 | 0 | 0.9% |
| `glob` | 112 | 0 | 0 | 0% |
| `create_pr` | 107 | 4 | 0 | 3.7% |
| `get_branch` | 104 | 0 | 0 | 0% |
| `get_pr_reviews` | 96 | 0 | 0 | 0% |
| `request_close_issue` | 88 | 4 | 0 | 4.5% |
| `merge_pr` | 77 | 1 | 0 | 1.3% |
| `search_code` | 75 | 0 | 0 | 0% |
| `update_pr` | 57 | 4 | 0 | 7% |
| `list_pr_review_comments` | 48 | 0 | 0 | 0% |
| `create_sub_issue` | 36 | 2 | 0 | 5.6% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `launch_sub_agent` | 22 | 0 | 0 | 0% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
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
| `other` | 3,891 | 72.1% |
| `edit` | 759 | 14.1% |
| `search` | 428 | 7.9% |
| `open` | 223 | 4.1% |
| `verify` | 92 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 148 | 89.7% |
| `web-search` | 9 | 5.5% |
| `environment` | 3 | 1.8% |
| `agent-prompt-surface` | 1 | 0.6% |
| `invariant-shape` | 1 | 0.6% |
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

# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-11.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 335 | 0.6% | 128 | 2,104 | 15 | 8.9 |
| Last 30 days | 452 | 1.1% | 146 | 4,313 | 15 | 9.0 |
| Last year | 452 | 1.1% | 146 | 4,313 | 15 | 9.0 |
| All time | 452 | 1.1% | 146 | 4,313 | 15 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 447 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

160 sessions.

**Ran to an end without a report:** 54 of 160 sessions whose last run the core recorded as `completed` — 33.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**299,678,706 tokens** over 162 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,345,675 | 3,407,299 | 15,220,824 | 17,885,547 | 299,678,706 |
| messages per session | 95 | 218 | 326 | 355 | 18,463 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 56 | 35% |
| `atomaton` | 53 | 33.1% |
| `engineer` | 51 | 31.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,761 | 111 | 47 | 3% |
| `read` | 1,970 | 12 | 0 | 0.6% |
| `grep` | 1,169 | 11 | 0 | 0.9% |
| `edit` | 741 | 15 | 0 | 2% |
| `get_check_runs` | 140 | 3 | 0 | 2.1% |
| `get_pr` | 125 | 0 | 0 | 0% |
| `get_issue_comments` | 122 | 0 | 0 | 0% |
| `check_merge_readiness` | 121 | 0 | 0 | 0% |
| `commit_and_push` | 105 | 2 | 0 | 1.9% |
| `write` | 100 | 7 | 0 | 7% |
| `list` | 98 | 0 | 0 | 0% |
| `get_issue` | 97 | 0 | 0 | 0% |
| `load_skill` | 96 | 0 | 0 | 0% |
| `fetch` | 84 | 10 | 0 | 11.9% |
| `get_pr_diff` | 79 | 0 | 0 | 0% |
| `create_pr` | 72 | 3 | 0 | 4.2% |
| `get_branch` | 69 | 0 | 0 | 0% |
| `search_code` | 60 | 0 | 0 | 0% |
| `request_close_issue` | 59 | 2 | 0 | 3.4% |
| `get_pr_reviews` | 58 | 0 | 0 | 0% |
| `merge_pr` | 56 | 0 | 0 | 0% |
| `glob` | 52 | 0 | 0 | 0% |
| `update_pr` | 32 | 0 | 0 | 0% |
| `list_pr_review_comments` | 28 | 0 | 0 | 0% |
| `create_sub_issue` | 22 | 1 | 0 | 4.5% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `search_issues` | 15 | 0 | 0 | 0% |
| `publish_draft` | 14 | 0 | 0 | 0% |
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
| `other` | 2,674 | 71.1% |
| `edit` | 571 | 15.2% |
| `search` | 305 | 8.1% |
| `open` | 156 | 4.1% |
| `verify` | 55 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 92 | 95.8% |
| `web-search` | 2 | 2.1% |
| `invariant-shape` | 1 | 1% |
| `secrets-in-a-check` | 1 | 1% |

## Last 30 days

218 sessions.

**Ran to an end without a report:** 64 of 218 sessions whose last run the core recorded as `completed` — 29.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**391,302,523 tokens** over 228 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,334,393 | 12,266,063 | 17,885,547 | 391,302,523 |
| messages per session | 94 | 218 | 307 | 355 | 24,673 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 81 | 37.2% |
| `atomaton` | 75 | 34.4% |
| `engineer` | 62 | 28.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,930 | 158 | 80 | 3.2% |
| `read` | 2,646 | 21 | 1 | 0.8% |
| `grep` | 1,606 | 16 | 1 | 1% |
| `edit` | 941 | 19 | 0 | 2% |
| `list` | 218 | 1 | 0 | 0.5% |
| `get_pr` | 187 | 2 | 0 | 1.1% |
| `get_check_runs` | 186 | 6 | 0 | 3.2% |
| `get_issue_comments` | 169 | 0 | 0 | 0% |
| `fetch` | 160 | 18 | 0 | 11.3% |
| `check_merge_readiness` | 158 | 0 | 0 | 0% |
| `write` | 151 | 12 | 0 | 7.9% |
| `commit_and_push` | 149 | 7 | 0 | 4.7% |
| `load_skill` | 143 | 0 | 0 | 0% |
| `get_issue` | 125 | 0 | 0 | 0% |
| `glob` | 103 | 0 | 0 | 0% |
| `get_pr_diff` | 101 | 1 | 0 | 1% |
| `create_pr` | 96 | 4 | 0 | 4.2% |
| `get_branch` | 92 | 0 | 0 | 0% |
| `get_pr_reviews` | 86 | 0 | 0 | 0% |
| `request_close_issue` | 77 | 3 | 0 | 3.9% |
| `merge_pr` | 69 | 1 | 0 | 1.4% |
| `search_code` | 68 | 0 | 0 | 0% |
| `update_pr` | 52 | 4 | 0 | 7.7% |
| `list_pr_review_comments` | 42 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `publish_draft` | 15 | 0 | 0 | 0% |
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
| `other` | 3,561 | 72.2% |
| `edit` | 725 | 14.7% |
| `search` | 372 | 7.5% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 133 | 93% |
| `web-search` | 4 | 2.8% |
| `environment` | 3 | 2.1% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## Last year

218 sessions.

**Ran to an end without a report:** 64 of 218 sessions whose last run the core recorded as `completed` — 29.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**391,302,523 tokens** over 228 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,334,393 | 12,266,063 | 17,885,547 | 391,302,523 |
| messages per session | 94 | 218 | 307 | 355 | 24,673 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 81 | 37.2% |
| `atomaton` | 75 | 34.4% |
| `engineer` | 62 | 28.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,930 | 158 | 80 | 3.2% |
| `read` | 2,646 | 21 | 1 | 0.8% |
| `grep` | 1,606 | 16 | 1 | 1% |
| `edit` | 941 | 19 | 0 | 2% |
| `list` | 218 | 1 | 0 | 0.5% |
| `get_pr` | 187 | 2 | 0 | 1.1% |
| `get_check_runs` | 186 | 6 | 0 | 3.2% |
| `get_issue_comments` | 169 | 0 | 0 | 0% |
| `fetch` | 160 | 18 | 0 | 11.3% |
| `check_merge_readiness` | 158 | 0 | 0 | 0% |
| `write` | 151 | 12 | 0 | 7.9% |
| `commit_and_push` | 149 | 7 | 0 | 4.7% |
| `load_skill` | 143 | 0 | 0 | 0% |
| `get_issue` | 125 | 0 | 0 | 0% |
| `glob` | 103 | 0 | 0 | 0% |
| `get_pr_diff` | 101 | 1 | 0 | 1% |
| `create_pr` | 96 | 4 | 0 | 4.2% |
| `get_branch` | 92 | 0 | 0 | 0% |
| `get_pr_reviews` | 86 | 0 | 0 | 0% |
| `request_close_issue` | 77 | 3 | 0 | 3.9% |
| `merge_pr` | 69 | 1 | 0 | 1.4% |
| `search_code` | 68 | 0 | 0 | 0% |
| `update_pr` | 52 | 4 | 0 | 7.7% |
| `list_pr_review_comments` | 42 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `publish_draft` | 15 | 0 | 0 | 0% |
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
| `other` | 3,561 | 72.2% |
| `edit` | 725 | 14.7% |
| `search` | 372 | 7.5% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 133 | 93% |
| `web-search` | 4 | 2.8% |
| `environment` | 3 | 2.1% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## All time

230 sessions.

**Ran to an end without a report:** 64 of 218 sessions whose last run the core recorded as `completed` — 29.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 12 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**391,302,523 tokens** over 228 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,334,393 | 12,266,063 | 17,885,547 | 391,302,523 |
| messages per session | 91 | 214 | 307 | 355 | 24,716 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 82 | 35.7% |
| `atomaton` | 75 | 32.6% |
| `engineer` | 72 | 31.3% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,930 | 158 | 80 | 3.2% |
| `read` | 2,646 | 21 | 1 | 0.8% |
| `grep` | 1,606 | 16 | 1 | 1% |
| `edit` | 941 | 19 | 0 | 2% |
| `list` | 218 | 1 | 0 | 0.5% |
| `get_pr` | 187 | 2 | 0 | 1.1% |
| `get_check_runs` | 186 | 6 | 0 | 3.2% |
| `get_issue_comments` | 169 | 0 | 0 | 0% |
| `fetch` | 160 | 18 | 0 | 11.3% |
| `check_merge_readiness` | 158 | 0 | 0 | 0% |
| `write` | 151 | 12 | 0 | 7.9% |
| `commit_and_push` | 149 | 7 | 0 | 4.7% |
| `load_skill` | 143 | 0 | 0 | 0% |
| `get_issue` | 125 | 0 | 0 | 0% |
| `glob` | 103 | 0 | 0 | 0% |
| `get_pr_diff` | 101 | 1 | 0 | 1% |
| `create_pr` | 96 | 4 | 0 | 4.2% |
| `get_branch` | 92 | 0 | 0 | 0% |
| `get_pr_reviews` | 86 | 0 | 0 | 0% |
| `request_close_issue` | 77 | 3 | 0 | 3.9% |
| `merge_pr` | 69 | 1 | 0 | 1.4% |
| `search_code` | 68 | 0 | 0 | 0% |
| `update_pr` | 52 | 4 | 0 | 7.7% |
| `list_pr_review_comments` | 42 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `publish_draft` | 15 | 0 | 0 | 0% |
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
| `other` | 3,561 | 72.2% |
| `edit` | 725 | 14.7% |
| `search` | 372 | 7.5% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 133 | 93% |
| `web-search` | 4 | 2.8% |
| `environment` | 3 | 2.1% |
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

# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-10.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 300 | 1.3% | 142 | 1,518 | 16 | 8.8 |
| Last 30 days | 369 | 1.4% | 154 | 4,313 | 16 | 9.0 |
| Last year | 369 | 1.4% | 154 | 4,313 | 16 | 9.0 |
| All time | 369 | 1.4% | 154 | 4,313 | 16 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 364 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

150 sessions.

**Ran to an end without a report:** 53 of 150 sessions whose last run the core recorded as `completed` — 35.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**257,483,406 tokens** over 146 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,393,247 | 3,300,011 | 12,266,063 | 17,885,547 | 257,483,406 |
| messages per session | 100 | 218 | 326 | 355 | 17,768 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 54 | 36% |
| `atomaton` | 50 | 33.3% |
| `engineer` | 46 | 30.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,739 | 108 | 43 | 2.9% |
| `read` | 1,885 | 12 | 0 | 0.6% |
| `grep` | 1,138 | 11 | 0 | 1% |
| `edit` | 699 | 10 | 0 | 1.4% |
| `get_check_runs` | 117 | 0 | 0 | 0% |
| `get_pr` | 115 | 0 | 0 | 0% |
| `list` | 113 | 0 | 0 | 0% |
| `check_merge_readiness` | 112 | 0 | 0 | 0% |
| `get_issue_comments` | 112 | 0 | 0 | 0% |
| `commit_and_push` | 99 | 2 | 0 | 2% |
| `write` | 95 | 4 | 0 | 4.2% |
| `load_skill` | 88 | 0 | 0 | 0% |
| `get_issue` | 87 | 0 | 0 | 0% |
| `get_pr_diff` | 77 | 0 | 0 | 0% |
| `glob` | 76 | 0 | 0 | 0% |
| `create_pr` | 71 | 4 | 0 | 5.6% |
| `search_code` | 60 | 0 | 0 | 0% |
| `get_pr_reviews` | 59 | 0 | 0 | 0% |
| `get_branch` | 56 | 0 | 0 | 0% |
| `request_close_issue` | 54 | 0 | 0 | 0% |
| `fetch` | 53 | 2 | 0 | 3.8% |
| `merge_pr` | 52 | 1 | 0 | 1.9% |
| `update_pr` | 29 | 0 | 0 | 0% |
| `list_pr_review_comments` | 26 | 0 | 0 | 0% |
| `create_sub_issue` | 22 | 2 | 0 | 9.1% |
| `merge_base_into_branch` | 16 | 1 | 0 | 6.3% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `list_prs` | 12 | 0 | 0 | 0% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 6 | 4 | 0 | 66.7% |
| `attach_file` | 5 | 5 | 0 | 100% |
| `create_root_issue` | 5 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `publish_draft` | 4 | 0 | 0 | 0% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,665 | 71.3% |
| `edit` | 594 | 15.9% |
| `search` | 287 | 7.7% |
| `open` | 135 | 3.6% |
| `verify` | 58 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 85 | 96.6% |
| `invariant-shape` | 1 | 1.1% |
| `pipeline-setup` | 1 | 1.1% |
| `web-search` | 1 | 1.1% |

## Last 30 days

188 sessions.

**Ran to an end without a report:** 56 of 188 sessions whose last run the core recorded as `completed` — 29.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**311,423,693 tokens** over 184 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,234,022 | 12,266,063 | 17,885,547 | 311,423,693 |
| messages per session | 93 | 218 | 326 | 355 | 21,644 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 71 | 37.8% |
| `atomaton` | 65 | 34.6% |
| `engineer` | 52 | 27.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,434 | 138 | 72 | 3.1% |
| `read` | 2,306 | 20 | 1 | 0.9% |
| `grep` | 1,424 | 16 | 1 | 1.1% |
| `edit` | 836 | 14 | 0 | 1.7% |
| `list` | 202 | 1 | 0 | 0.5% |
| `get_pr` | 161 | 2 | 0 | 1.2% |
| `get_check_runs` | 155 | 3 | 0 | 1.9% |
| `get_issue_comments` | 144 | 0 | 0 | 0% |
| `check_merge_readiness` | 135 | 0 | 0 | 0% |
| `write` | 135 | 9 | 0 | 6.7% |
| `commit_and_push` | 128 | 7 | 0 | 5.5% |
| `fetch` | 128 | 10 | 0 | 7.8% |
| `load_skill` | 119 | 0 | 0 | 0% |
| `get_issue` | 108 | 0 | 0 | 0% |
| `glob` | 96 | 0 | 0 | 0% |
| `get_pr_diff` | 87 | 1 | 0 | 1.1% |
| `create_pr` | 85 | 4 | 0 | 4.7% |
| `get_pr_reviews` | 77 | 0 | 0 | 0% |
| `get_branch` | 74 | 0 | 0 | 0% |
| `request_close_issue` | 64 | 1 | 0 | 1.6% |
| `search_code` | 63 | 0 | 0 | 0% |
| `merge_pr` | 57 | 1 | 0 | 1.8% |
| `update_pr` | 44 | 4 | 0 | 9.1% |
| `list_pr_review_comments` | 36 | 0 | 0 | 0% |
| `create_sub_issue` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 19 | 0 | 0 | 0% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `search_issues` | 16 | 0 | 0 | 0% |
| `create_root_issue` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 14 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `publish_draft` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,208 | 72.4% |
| `edit` | 662 | 14.9% |
| `search` | 326 | 7.4% |
| `open` | 161 | 3.6% |
| `verify` | 77 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 111 | 93.3% |
| `environment` | 3 | 2.5% |
| `web-search` | 3 | 2.5% |
| `invariant-shape` | 1 | 0.8% |
| `pipeline-setup` | 1 | 0.8% |

## Last year

188 sessions.

**Ran to an end without a report:** 56 of 188 sessions whose last run the core recorded as `completed` — 29.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**311,423,693 tokens** over 184 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,234,022 | 12,266,063 | 17,885,547 | 311,423,693 |
| messages per session | 93 | 218 | 326 | 355 | 21,644 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 71 | 37.8% |
| `atomaton` | 65 | 34.6% |
| `engineer` | 52 | 27.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,434 | 138 | 72 | 3.1% |
| `read` | 2,306 | 20 | 1 | 0.9% |
| `grep` | 1,424 | 16 | 1 | 1.1% |
| `edit` | 836 | 14 | 0 | 1.7% |
| `list` | 202 | 1 | 0 | 0.5% |
| `get_pr` | 161 | 2 | 0 | 1.2% |
| `get_check_runs` | 155 | 3 | 0 | 1.9% |
| `get_issue_comments` | 144 | 0 | 0 | 0% |
| `check_merge_readiness` | 135 | 0 | 0 | 0% |
| `write` | 135 | 9 | 0 | 6.7% |
| `commit_and_push` | 128 | 7 | 0 | 5.5% |
| `fetch` | 128 | 10 | 0 | 7.8% |
| `load_skill` | 119 | 0 | 0 | 0% |
| `get_issue` | 108 | 0 | 0 | 0% |
| `glob` | 96 | 0 | 0 | 0% |
| `get_pr_diff` | 87 | 1 | 0 | 1.1% |
| `create_pr` | 85 | 4 | 0 | 4.7% |
| `get_pr_reviews` | 77 | 0 | 0 | 0% |
| `get_branch` | 74 | 0 | 0 | 0% |
| `request_close_issue` | 64 | 1 | 0 | 1.6% |
| `search_code` | 63 | 0 | 0 | 0% |
| `merge_pr` | 57 | 1 | 0 | 1.8% |
| `update_pr` | 44 | 4 | 0 | 9.1% |
| `list_pr_review_comments` | 36 | 0 | 0 | 0% |
| `create_sub_issue` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 19 | 0 | 0 | 0% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `search_issues` | 16 | 0 | 0 | 0% |
| `create_root_issue` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 14 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `publish_draft` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,208 | 72.4% |
| `edit` | 662 | 14.9% |
| `search` | 326 | 7.4% |
| `open` | 161 | 3.6% |
| `verify` | 77 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 111 | 93.3% |
| `environment` | 3 | 2.5% |
| `web-search` | 3 | 2.5% |
| `invariant-shape` | 1 | 0.8% |
| `pipeline-setup` | 1 | 0.8% |

## All time

199 sessions.

**Ran to an end without a report:** 56 of 188 sessions whose last run the core recorded as `completed` — 29.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 11 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**311,423,693 tokens** over 184 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,234,022 | 12,266,063 | 17,885,547 | 311,423,693 |
| messages per session | 89 | 214 | 326 | 355 | 21,684 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 72 | 36.2% |
| `atomaton` | 65 | 32.7% |
| `engineer` | 61 | 30.7% |
| `automaton` | 1 | 0.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,434 | 138 | 72 | 3.1% |
| `read` | 2,306 | 20 | 1 | 0.9% |
| `grep` | 1,424 | 16 | 1 | 1.1% |
| `edit` | 836 | 14 | 0 | 1.7% |
| `list` | 202 | 1 | 0 | 0.5% |
| `get_pr` | 161 | 2 | 0 | 1.2% |
| `get_check_runs` | 155 | 3 | 0 | 1.9% |
| `get_issue_comments` | 144 | 0 | 0 | 0% |
| `check_merge_readiness` | 135 | 0 | 0 | 0% |
| `write` | 135 | 9 | 0 | 6.7% |
| `commit_and_push` | 128 | 7 | 0 | 5.5% |
| `fetch` | 128 | 10 | 0 | 7.8% |
| `load_skill` | 119 | 0 | 0 | 0% |
| `get_issue` | 108 | 0 | 0 | 0% |
| `glob` | 96 | 0 | 0 | 0% |
| `get_pr_diff` | 87 | 1 | 0 | 1.1% |
| `create_pr` | 85 | 4 | 0 | 4.7% |
| `get_pr_reviews` | 77 | 0 | 0 | 0% |
| `get_branch` | 74 | 0 | 0 | 0% |
| `request_close_issue` | 64 | 1 | 0 | 1.6% |
| `search_code` | 63 | 0 | 0 | 0% |
| `merge_pr` | 57 | 1 | 0 | 1.8% |
| `update_pr` | 44 | 4 | 0 | 9.1% |
| `list_pr_review_comments` | 36 | 0 | 0 | 0% |
| `create_sub_issue` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 19 | 0 | 0 | 0% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `search_issues` | 16 | 0 | 0 | 0% |
| `create_root_issue` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 14 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `publish_draft` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,208 | 72.4% |
| `edit` | 662 | 14.9% |
| `search` | 326 | 7.4% |
| `open` | 161 | 3.6% |
| `verify` | 77 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 111 | 93.3% |
| `environment` | 3 | 2.5% |
| `web-search` | 3 | 2.5% |
| `invariant-shape` | 1 | 0.8% |
| `pipeline-setup` | 1 | 0.8% |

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

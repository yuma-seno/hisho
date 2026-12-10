# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-10.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 287 | 1.4% | 132 | 1,518 | 16 | 8.8 |
| Last 30 days | 356 | 1.4% | 154 | 4,313 | 16 | 9.0 |
| Last year | 356 | 1.4% | 154 | 4,313 | 16 | 9.0 |
| All time | 356 | 1.4% | 154 | 4,313 | 16 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 351 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

141 sessions.

**Ran to an end without a report:** 51 of 141 sessions whose last run the core recorded as `completed` — 36.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**247,695,401 tokens** over 138 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,416,122 | 3,326,074 | 12,266,063 | 17,885,547 | 247,695,401 |
| messages per session | 100 | 218 | 326 | 355 | 16,952 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 50 | 35.5% |
| `atomaton` | 48 | 34% |
| `engineer` | 43 | 30.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,571 | 106 | 40 | 3% |
| `read` | 1,798 | 11 | 0 | 0.6% |
| `grep` | 1,077 | 11 | 0 | 1% |
| `edit` | 658 | 9 | 0 | 1.4% |
| `list` | 111 | 0 | 0 | 0% |
| `get_check_runs` | 109 | 0 | 0 | 0% |
| `get_pr` | 108 | 0 | 0 | 0% |
| `check_merge_readiness` | 107 | 0 | 0 | 0% |
| `get_issue_comments` | 103 | 0 | 0 | 0% |
| `commit_and_push` | 94 | 2 | 0 | 2.1% |
| `write` | 93 | 4 | 0 | 4.3% |
| `get_issue` | 82 | 0 | 0 | 0% |
| `load_skill` | 82 | 0 | 0 | 0% |
| `glob` | 73 | 0 | 0 | 0% |
| `get_pr_diff` | 72 | 0 | 0 | 0% |
| `create_pr` | 68 | 4 | 0 | 5.9% |
| `search_code` | 60 | 0 | 0 | 0% |
| `get_pr_reviews` | 55 | 0 | 0 | 0% |
| `fetch` | 52 | 2 | 0 | 3.8% |
| `get_branch` | 52 | 0 | 0 | 0% |
| `request_close_issue` | 52 | 0 | 0 | 0% |
| `merge_pr` | 50 | 1 | 0 | 2% |
| `update_pr` | 28 | 0 | 0 | 0% |
| `list_pr_review_comments` | 25 | 0 | 0 | 0% |
| `create_sub_issue` | 22 | 2 | 0 | 9.1% |
| `merge_base_into_branch` | 16 | 1 | 0 | 6.3% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `search_issues` | 10 | 0 | 0 | 0% |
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
| `other` | 2,515 | 70.4% |
| `edit` | 585 | 16.4% |
| `search` | 286 | 8% |
| `open` | 133 | 3.7% |
| `verify` | 52 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 79 | 96.3% |
| `invariant-shape` | 1 | 1.2% |
| `pipeline-setup` | 1 | 1.2% |
| `web-search` | 1 | 1.2% |

## Last 30 days

179 sessions.

**Ran to an end without a report:** 54 of 179 sessions whose last run the core recorded as `completed` — 30.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**301,635,688 tokens** over 176 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,300,011 | 12,266,063 | 17,885,547 | 301,635,688 |
| messages per session | 95 | 218 | 326 | 355 | 20,828 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 67 | 37.4% |
| `atomaton` | 63 | 35.2% |
| `engineer` | 49 | 27.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,266 | 136 | 69 | 3.2% |
| `read` | 2,219 | 19 | 1 | 0.9% |
| `grep` | 1,363 | 16 | 1 | 1.2% |
| `edit` | 795 | 13 | 0 | 1.6% |
| `list` | 200 | 1 | 0 | 0.5% |
| `get_pr` | 154 | 2 | 0 | 1.3% |
| `get_check_runs` | 147 | 3 | 0 | 2% |
| `get_issue_comments` | 135 | 0 | 0 | 0% |
| `write` | 133 | 9 | 0 | 6.8% |
| `check_merge_readiness` | 130 | 0 | 0 | 0% |
| `fetch` | 127 | 10 | 0 | 7.9% |
| `commit_and_push` | 123 | 7 | 0 | 5.7% |
| `load_skill` | 113 | 0 | 0 | 0% |
| `get_issue` | 103 | 0 | 0 | 0% |
| `glob` | 93 | 0 | 0 | 0% |
| `create_pr` | 82 | 4 | 0 | 4.9% |
| `get_pr_diff` | 82 | 1 | 0 | 1.2% |
| `get_pr_reviews` | 73 | 0 | 0 | 0% |
| `get_branch` | 70 | 0 | 0 | 0% |
| `search_code` | 63 | 0 | 0 | 0% |
| `request_close_issue` | 62 | 1 | 0 | 1.6% |
| `merge_pr` | 55 | 1 | 0 | 1.8% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 24 | 2 | 0 | 8.3% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `create_root_issue` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 14 | 0 | 0 | 0% |
| `search_issues` | 14 | 0 | 0 | 0% |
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
| `other` | 3,058 | 71.7% |
| `edit` | 653 | 15.3% |
| `search` | 325 | 7.6% |
| `open` | 159 | 3.7% |
| `verify` | 71 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 105 | 92.9% |
| `environment` | 3 | 2.7% |
| `web-search` | 3 | 2.7% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |

## Last year

179 sessions.

**Ran to an end without a report:** 54 of 179 sessions whose last run the core recorded as `completed` — 30.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**301,635,688 tokens** over 176 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,300,011 | 12,266,063 | 17,885,547 | 301,635,688 |
| messages per session | 95 | 218 | 326 | 355 | 20,828 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 67 | 37.4% |
| `atomaton` | 63 | 35.2% |
| `engineer` | 49 | 27.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,266 | 136 | 69 | 3.2% |
| `read` | 2,219 | 19 | 1 | 0.9% |
| `grep` | 1,363 | 16 | 1 | 1.2% |
| `edit` | 795 | 13 | 0 | 1.6% |
| `list` | 200 | 1 | 0 | 0.5% |
| `get_pr` | 154 | 2 | 0 | 1.3% |
| `get_check_runs` | 147 | 3 | 0 | 2% |
| `get_issue_comments` | 135 | 0 | 0 | 0% |
| `write` | 133 | 9 | 0 | 6.8% |
| `check_merge_readiness` | 130 | 0 | 0 | 0% |
| `fetch` | 127 | 10 | 0 | 7.9% |
| `commit_and_push` | 123 | 7 | 0 | 5.7% |
| `load_skill` | 113 | 0 | 0 | 0% |
| `get_issue` | 103 | 0 | 0 | 0% |
| `glob` | 93 | 0 | 0 | 0% |
| `create_pr` | 82 | 4 | 0 | 4.9% |
| `get_pr_diff` | 82 | 1 | 0 | 1.2% |
| `get_pr_reviews` | 73 | 0 | 0 | 0% |
| `get_branch` | 70 | 0 | 0 | 0% |
| `search_code` | 63 | 0 | 0 | 0% |
| `request_close_issue` | 62 | 1 | 0 | 1.6% |
| `merge_pr` | 55 | 1 | 0 | 1.8% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 24 | 2 | 0 | 8.3% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `create_root_issue` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 14 | 0 | 0 | 0% |
| `search_issues` | 14 | 0 | 0 | 0% |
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
| `other` | 3,058 | 71.7% |
| `edit` | 653 | 15.3% |
| `search` | 325 | 7.6% |
| `open` | 159 | 3.7% |
| `verify` | 71 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 105 | 92.9% |
| `environment` | 3 | 2.7% |
| `web-search` | 3 | 2.7% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |

## All time

190 sessions.

**Ran to an end without a report:** 54 of 179 sessions whose last run the core recorded as `completed` — 30.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 11 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**301,635,688 tokens** over 176 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,300,011 | 12,266,063 | 17,885,547 | 301,635,688 |
| messages per session | 91 | 218 | 326 | 355 | 20,868 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 68 | 35.8% |
| `atomaton` | 63 | 33.2% |
| `engineer` | 58 | 30.5% |
| `automaton` | 1 | 0.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,266 | 136 | 69 | 3.2% |
| `read` | 2,219 | 19 | 1 | 0.9% |
| `grep` | 1,363 | 16 | 1 | 1.2% |
| `edit` | 795 | 13 | 0 | 1.6% |
| `list` | 200 | 1 | 0 | 0.5% |
| `get_pr` | 154 | 2 | 0 | 1.3% |
| `get_check_runs` | 147 | 3 | 0 | 2% |
| `get_issue_comments` | 135 | 0 | 0 | 0% |
| `write` | 133 | 9 | 0 | 6.8% |
| `check_merge_readiness` | 130 | 0 | 0 | 0% |
| `fetch` | 127 | 10 | 0 | 7.9% |
| `commit_and_push` | 123 | 7 | 0 | 5.7% |
| `load_skill` | 113 | 0 | 0 | 0% |
| `get_issue` | 103 | 0 | 0 | 0% |
| `glob` | 93 | 0 | 0 | 0% |
| `create_pr` | 82 | 4 | 0 | 4.9% |
| `get_pr_diff` | 82 | 1 | 0 | 1.2% |
| `get_pr_reviews` | 73 | 0 | 0 | 0% |
| `get_branch` | 70 | 0 | 0 | 0% |
| `search_code` | 63 | 0 | 0 | 0% |
| `request_close_issue` | 62 | 1 | 0 | 1.6% |
| `merge_pr` | 55 | 1 | 0 | 1.8% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 24 | 2 | 0 | 8.3% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `create_root_issue` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 14 | 0 | 0 | 0% |
| `search_issues` | 14 | 0 | 0 | 0% |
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
| `other` | 3,058 | 71.7% |
| `edit` | 653 | 15.3% |
| `search` | 325 | 7.6% |
| `open` | 159 | 3.7% |
| `verify` | 71 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 105 | 92.9% |
| `environment` | 3 | 2.7% |
| `web-search` | 3 | 2.7% |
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

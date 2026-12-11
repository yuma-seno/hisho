# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-11.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 319 | 1.3% | 132 | 2,104 | 15 | 8.8 |
| Last 30 days | 388 | 1.3% | 152 | 4,313 | 15 | 9.0 |
| Last year | 388 | 1.3% | 152 | 4,313 | 15 | 9.0 |
| All time | 388 | 1.3% | 152 | 4,313 | 15 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 383 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

156 sessions.

**Ran to an end without a report:** 56 of 156 sessions whose last run the core recorded as `completed` — 35.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**276,443,274 tokens** over 158 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,375,855 | 3,300,011 | 12,266,063 | 17,885,547 | 276,443,274 |
| messages per session | 103 | 218 | 326 | 355 | 18,569 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 56 | 35.9% |
| `atomaton` | 52 | 33.3% |
| `engineer` | 48 | 30.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,884 | 114 | 47 | 2.9% |
| `read` | 1,957 | 13 | 0 | 0.7% |
| `grep` | 1,181 | 11 | 0 | 0.9% |
| `edit` | 731 | 11 | 0 | 1.5% |
| `get_check_runs` | 127 | 1 | 0 | 0.8% |
| `get_pr` | 123 | 0 | 0 | 0% |
| `check_merge_readiness` | 121 | 0 | 0 | 0% |
| `get_issue_comments` | 119 | 0 | 0 | 0% |
| `list` | 114 | 0 | 0 | 0% |
| `commit_and_push` | 107 | 2 | 0 | 1.9% |
| `write` | 96 | 4 | 0 | 4.2% |
| `get_issue` | 94 | 0 | 0 | 0% |
| `load_skill` | 92 | 0 | 0 | 0% |
| `get_pr_diff` | 84 | 0 | 0 | 0% |
| `glob` | 78 | 0 | 0 | 0% |
| `create_pr` | 74 | 4 | 0 | 5.4% |
| `get_branch` | 66 | 0 | 0 | 0% |
| `search_code` | 62 | 0 | 0 | 0% |
| `get_pr_reviews` | 61 | 0 | 0 | 0% |
| `fetch` | 58 | 2 | 0 | 3.4% |
| `request_close_issue` | 58 | 0 | 0 | 0% |
| `merge_pr` | 56 | 1 | 0 | 1.8% |
| `update_pr` | 33 | 0 | 0 | 0% |
| `list_pr_review_comments` | 27 | 0 | 0 | 0% |
| `create_sub_issue` | 23 | 2 | 0 | 8.7% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `search_issues` | 14 | 0 | 0 | 0% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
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
| `other` | 2,770 | 71.3% |
| `edit` | 618 | 15.9% |
| `search` | 293 | 7.5% |
| `open` | 142 | 3.7% |
| `verify` | 61 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 89 | 96.7% |
| `invariant-shape` | 1 | 1.1% |
| `pipeline-setup` | 1 | 1.1% |
| `web-search` | 1 | 1.1% |

## Last 30 days

194 sessions.

**Ran to an end without a report:** 59 of 194 sessions whose last run the core recorded as `completed` — 30.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**330,383,561 tokens** over 196 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,260,695 | 12,266,063 | 17,885,547 | 330,383,561 |
| messages per session | 96 | 218 | 326 | 355 | 22,445 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 73 | 37.6% |
| `atomaton` | 67 | 34.5% |
| `engineer` | 54 | 27.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,579 | 144 | 76 | 3.1% |
| `read` | 2,378 | 21 | 1 | 0.9% |
| `grep` | 1,467 | 16 | 1 | 1.1% |
| `edit` | 868 | 15 | 0 | 1.7% |
| `list` | 203 | 1 | 0 | 0.5% |
| `get_pr` | 169 | 2 | 0 | 1.2% |
| `get_check_runs` | 165 | 4 | 0 | 2.4% |
| `get_issue_comments` | 151 | 0 | 0 | 0% |
| `check_merge_readiness` | 144 | 0 | 0 | 0% |
| `commit_and_push` | 136 | 7 | 0 | 5.1% |
| `write` | 136 | 9 | 0 | 6.6% |
| `fetch` | 133 | 10 | 0 | 7.5% |
| `load_skill` | 123 | 0 | 0 | 0% |
| `get_issue` | 115 | 0 | 0 | 0% |
| `glob` | 98 | 0 | 0 | 0% |
| `get_pr_diff` | 94 | 1 | 0 | 1.1% |
| `create_pr` | 88 | 4 | 0 | 4.5% |
| `get_branch` | 84 | 0 | 0 | 0% |
| `get_pr_reviews` | 79 | 0 | 0 | 0% |
| `request_close_issue` | 68 | 1 | 0 | 1.5% |
| `search_code` | 65 | 0 | 0 | 0% |
| `merge_pr` | 61 | 1 | 0 | 1.6% |
| `update_pr` | 48 | 4 | 0 | 8.3% |
| `list_pr_review_comments` | 37 | 0 | 0 | 0% |
| `create_sub_issue` | 25 | 2 | 0 | 8% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 18 | 0 | 0 | 0% |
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
| `other` | 3,313 | 72.4% |
| `edit` | 686 | 15% |
| `search` | 332 | 7.3% |
| `open` | 168 | 3.7% |
| `verify` | 80 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 115 | 93.5% |
| `environment` | 3 | 2.4% |
| `web-search` | 3 | 2.4% |
| `invariant-shape` | 1 | 0.8% |
| `pipeline-setup` | 1 | 0.8% |

## Last year

194 sessions.

**Ran to an end without a report:** 59 of 194 sessions whose last run the core recorded as `completed` — 30.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**330,383,561 tokens** over 196 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,260,695 | 12,266,063 | 17,885,547 | 330,383,561 |
| messages per session | 96 | 218 | 326 | 355 | 22,445 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 73 | 37.6% |
| `atomaton` | 67 | 34.5% |
| `engineer` | 54 | 27.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,579 | 144 | 76 | 3.1% |
| `read` | 2,378 | 21 | 1 | 0.9% |
| `grep` | 1,467 | 16 | 1 | 1.1% |
| `edit` | 868 | 15 | 0 | 1.7% |
| `list` | 203 | 1 | 0 | 0.5% |
| `get_pr` | 169 | 2 | 0 | 1.2% |
| `get_check_runs` | 165 | 4 | 0 | 2.4% |
| `get_issue_comments` | 151 | 0 | 0 | 0% |
| `check_merge_readiness` | 144 | 0 | 0 | 0% |
| `commit_and_push` | 136 | 7 | 0 | 5.1% |
| `write` | 136 | 9 | 0 | 6.6% |
| `fetch` | 133 | 10 | 0 | 7.5% |
| `load_skill` | 123 | 0 | 0 | 0% |
| `get_issue` | 115 | 0 | 0 | 0% |
| `glob` | 98 | 0 | 0 | 0% |
| `get_pr_diff` | 94 | 1 | 0 | 1.1% |
| `create_pr` | 88 | 4 | 0 | 4.5% |
| `get_branch` | 84 | 0 | 0 | 0% |
| `get_pr_reviews` | 79 | 0 | 0 | 0% |
| `request_close_issue` | 68 | 1 | 0 | 1.5% |
| `search_code` | 65 | 0 | 0 | 0% |
| `merge_pr` | 61 | 1 | 0 | 1.6% |
| `update_pr` | 48 | 4 | 0 | 8.3% |
| `list_pr_review_comments` | 37 | 0 | 0 | 0% |
| `create_sub_issue` | 25 | 2 | 0 | 8% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 18 | 0 | 0 | 0% |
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
| `other` | 3,313 | 72.4% |
| `edit` | 686 | 15% |
| `search` | 332 | 7.3% |
| `open` | 168 | 3.7% |
| `verify` | 80 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 115 | 93.5% |
| `environment` | 3 | 2.4% |
| `web-search` | 3 | 2.4% |
| `invariant-shape` | 1 | 0.8% |
| `pipeline-setup` | 1 | 0.8% |

## All time

205 sessions.

**Ran to an end without a report:** 59 of 194 sessions whose last run the core recorded as `completed` — 30.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 11 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**330,383,561 tokens** over 196 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,260,695 | 12,266,063 | 17,885,547 | 330,383,561 |
| messages per session | 92 | 214 | 307 | 355 | 22,485 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 74 | 36.1% |
| `atomaton` | 67 | 32.7% |
| `engineer` | 63 | 30.7% |
| `automaton` | 1 | 0.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,579 | 144 | 76 | 3.1% |
| `read` | 2,378 | 21 | 1 | 0.9% |
| `grep` | 1,467 | 16 | 1 | 1.1% |
| `edit` | 868 | 15 | 0 | 1.7% |
| `list` | 203 | 1 | 0 | 0.5% |
| `get_pr` | 169 | 2 | 0 | 1.2% |
| `get_check_runs` | 165 | 4 | 0 | 2.4% |
| `get_issue_comments` | 151 | 0 | 0 | 0% |
| `check_merge_readiness` | 144 | 0 | 0 | 0% |
| `commit_and_push` | 136 | 7 | 0 | 5.1% |
| `write` | 136 | 9 | 0 | 6.6% |
| `fetch` | 133 | 10 | 0 | 7.5% |
| `load_skill` | 123 | 0 | 0 | 0% |
| `get_issue` | 115 | 0 | 0 | 0% |
| `glob` | 98 | 0 | 0 | 0% |
| `get_pr_diff` | 94 | 1 | 0 | 1.1% |
| `create_pr` | 88 | 4 | 0 | 4.5% |
| `get_branch` | 84 | 0 | 0 | 0% |
| `get_pr_reviews` | 79 | 0 | 0 | 0% |
| `request_close_issue` | 68 | 1 | 0 | 1.5% |
| `search_code` | 65 | 0 | 0 | 0% |
| `merge_pr` | 61 | 1 | 0 | 1.6% |
| `update_pr` | 48 | 4 | 0 | 8.3% |
| `list_pr_review_comments` | 37 | 0 | 0 | 0% |
| `create_sub_issue` | 25 | 2 | 0 | 8% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 18 | 0 | 0 | 0% |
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
| `other` | 3,313 | 72.4% |
| `edit` | 686 | 15% |
| `search` | 332 | 7.3% |
| `open` | 168 | 3.7% |
| `verify` | 80 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 115 | 93.5% |
| `environment` | 3 | 2.4% |
| `web-search` | 3 | 2.4% |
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

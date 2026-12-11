# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-11.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 329 | 0.6% | 128 | 2,104 | 15 | 9.0 |
| Last 30 days | 446 | 1.1% | 149 | 4,313 | 15 | 9.0 |
| Last year | 446 | 1.1% | 149 | 4,313 | 15 | 9.0 |
| All time | 446 | 1.1% | 149 | 4,313 | 15 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 441 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

158 sessions.

**Ran to an end without a report:** 53 of 158 sessions whose last run the core recorded as `completed` — 33.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**299,277,423 tokens** over 160 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,374,140 | 3,438,203 | 15,220,824 | 17,885,547 | 299,277,423 |
| messages per session | 95 | 218 | 326 | 355 | 18,310 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 56 | 35.4% |
| `atomaton` | 51 | 32.3% |
| `engineer` | 51 | 32.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,734 | 110 | 45 | 2.9% |
| `read` | 1,962 | 12 | 0 | 0.6% |
| `grep` | 1,164 | 11 | 0 | 0.9% |
| `edit` | 729 | 13 | 0 | 1.8% |
| `get_check_runs` | 138 | 3 | 0 | 2.2% |
| `get_pr` | 124 | 0 | 0 | 0% |
| `check_merge_readiness` | 120 | 0 | 0 | 0% |
| `get_issue_comments` | 120 | 0 | 0 | 0% |
| `commit_and_push` | 103 | 2 | 0 | 1.9% |
| `write` | 100 | 7 | 0 | 7% |
| `list` | 98 | 0 | 0 | 0% |
| `get_issue` | 95 | 0 | 0 | 0% |
| `load_skill` | 95 | 0 | 0 | 0% |
| `fetch` | 84 | 10 | 0 | 11.9% |
| `get_pr_diff` | 79 | 0 | 0 | 0% |
| `create_pr` | 71 | 3 | 0 | 4.2% |
| `get_branch` | 69 | 0 | 0 | 0% |
| `search_code` | 59 | 0 | 0 | 0% |
| `get_pr_reviews` | 58 | 0 | 0 | 0% |
| `request_close_issue` | 58 | 2 | 0 | 3.4% |
| `merge_pr` | 55 | 0 | 0 | 0% |
| `glob` | 52 | 0 | 0 | 0% |
| `update_pr` | 31 | 0 | 0 | 0% |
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
| `other` | 2,655 | 71.1% |
| `edit` | 570 | 15.3% |
| `search` | 298 | 8% |
| `open` | 156 | 4.2% |
| `verify` | 55 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 91 | 95.8% |
| `web-search` | 2 | 2.1% |
| `invariant-shape` | 1 | 1.1% |
| `secrets-in-a-check` | 1 | 1.1% |

## Last 30 days

216 sessions.

**Ran to an end without a report:** 63 of 216 sessions whose last run the core recorded as `completed` — 29.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**390,901,240 tokens** over 226 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,151,911 | 3,334,393 | 12,266,063 | 17,885,547 | 390,901,240 |
| messages per session | 94 | 218 | 307 | 355 | 24,520 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 81 | 37.5% |
| `atomaton` | 73 | 33.8% |
| `engineer` | 62 | 28.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,903 | 157 | 78 | 3.2% |
| `read` | 2,638 | 21 | 1 | 0.8% |
| `grep` | 1,601 | 16 | 1 | 1% |
| `edit` | 929 | 17 | 0 | 1.8% |
| `list` | 218 | 1 | 0 | 0.5% |
| `get_pr` | 186 | 2 | 0 | 1.1% |
| `get_check_runs` | 184 | 6 | 0 | 3.3% |
| `get_issue_comments` | 167 | 0 | 0 | 0% |
| `fetch` | 160 | 18 | 0 | 11.3% |
| `check_merge_readiness` | 157 | 0 | 0 | 0% |
| `write` | 151 | 12 | 0 | 7.9% |
| `commit_and_push` | 147 | 7 | 0 | 4.8% |
| `load_skill` | 142 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `glob` | 103 | 0 | 0 | 0% |
| `get_pr_diff` | 101 | 1 | 0 | 1% |
| `create_pr` | 95 | 4 | 0 | 4.2% |
| `get_branch` | 92 | 0 | 0 | 0% |
| `get_pr_reviews` | 86 | 0 | 0 | 0% |
| `request_close_issue` | 76 | 3 | 0 | 3.9% |
| `merge_pr` | 68 | 1 | 0 | 1.5% |
| `search_code` | 67 | 0 | 0 | 0% |
| `update_pr` | 51 | 4 | 0 | 7.8% |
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
| `other` | 3,542 | 72.2% |
| `edit` | 724 | 14.8% |
| `search` | 365 | 7.4% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 132 | 93% |
| `web-search` | 4 | 2.8% |
| `environment` | 3 | 2.1% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## Last year

216 sessions.

**Ran to an end without a report:** 63 of 216 sessions whose last run the core recorded as `completed` — 29.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**390,901,240 tokens** over 226 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,151,911 | 3,334,393 | 12,266,063 | 17,885,547 | 390,901,240 |
| messages per session | 94 | 218 | 307 | 355 | 24,520 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 81 | 37.5% |
| `atomaton` | 73 | 33.8% |
| `engineer` | 62 | 28.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,903 | 157 | 78 | 3.2% |
| `read` | 2,638 | 21 | 1 | 0.8% |
| `grep` | 1,601 | 16 | 1 | 1% |
| `edit` | 929 | 17 | 0 | 1.8% |
| `list` | 218 | 1 | 0 | 0.5% |
| `get_pr` | 186 | 2 | 0 | 1.1% |
| `get_check_runs` | 184 | 6 | 0 | 3.3% |
| `get_issue_comments` | 167 | 0 | 0 | 0% |
| `fetch` | 160 | 18 | 0 | 11.3% |
| `check_merge_readiness` | 157 | 0 | 0 | 0% |
| `write` | 151 | 12 | 0 | 7.9% |
| `commit_and_push` | 147 | 7 | 0 | 4.8% |
| `load_skill` | 142 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `glob` | 103 | 0 | 0 | 0% |
| `get_pr_diff` | 101 | 1 | 0 | 1% |
| `create_pr` | 95 | 4 | 0 | 4.2% |
| `get_branch` | 92 | 0 | 0 | 0% |
| `get_pr_reviews` | 86 | 0 | 0 | 0% |
| `request_close_issue` | 76 | 3 | 0 | 3.9% |
| `merge_pr` | 68 | 1 | 0 | 1.5% |
| `search_code` | 67 | 0 | 0 | 0% |
| `update_pr` | 51 | 4 | 0 | 7.8% |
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
| `other` | 3,542 | 72.2% |
| `edit` | 724 | 14.8% |
| `search` | 365 | 7.4% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 132 | 93% |
| `web-search` | 4 | 2.8% |
| `environment` | 3 | 2.1% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## All time

228 sessions.

**Ran to an end without a report:** 63 of 216 sessions whose last run the core recorded as `completed` — 29.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 12 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**390,901,240 tokens** over 226 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,151,911 | 3,334,393 | 12,266,063 | 17,885,547 | 390,901,240 |
| messages per session | 91 | 214 | 307 | 355 | 24,563 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 82 | 36% |
| `atomaton` | 73 | 32% |
| `engineer` | 72 | 31.6% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,903 | 157 | 78 | 3.2% |
| `read` | 2,638 | 21 | 1 | 0.8% |
| `grep` | 1,601 | 16 | 1 | 1% |
| `edit` | 929 | 17 | 0 | 1.8% |
| `list` | 218 | 1 | 0 | 0.5% |
| `get_pr` | 186 | 2 | 0 | 1.1% |
| `get_check_runs` | 184 | 6 | 0 | 3.3% |
| `get_issue_comments` | 167 | 0 | 0 | 0% |
| `fetch` | 160 | 18 | 0 | 11.3% |
| `check_merge_readiness` | 157 | 0 | 0 | 0% |
| `write` | 151 | 12 | 0 | 7.9% |
| `commit_and_push` | 147 | 7 | 0 | 4.8% |
| `load_skill` | 142 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `glob` | 103 | 0 | 0 | 0% |
| `get_pr_diff` | 101 | 1 | 0 | 1% |
| `create_pr` | 95 | 4 | 0 | 4.2% |
| `get_branch` | 92 | 0 | 0 | 0% |
| `get_pr_reviews` | 86 | 0 | 0 | 0% |
| `request_close_issue` | 76 | 3 | 0 | 3.9% |
| `merge_pr` | 68 | 1 | 0 | 1.5% |
| `search_code` | 67 | 0 | 0 | 0% |
| `update_pr` | 51 | 4 | 0 | 7.8% |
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
| `other` | 3,542 | 72.2% |
| `edit` | 724 | 14.8% |
| `search` | 365 | 7.4% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 132 | 93% |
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

# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-11.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 330 | 0.6% | 125 | 2,104 | 15 | 8.9 |
| Last 30 days | 440 | 1.1% | 150 | 4,313 | 15 | 9.0 |
| Last year | 440 | 1.1% | 150 | 4,313 | 15 | 9.0 |
| All time | 440 | 1.1% | 150 | 4,313 | 15 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 435 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

162 sessions.

**Ran to an end without a report:** 54 of 162 sessions whose last run the core recorded as `completed` — 33.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**294,126,855 tokens** over 162 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,265,621 | 3,345,562 | 15,220,824 | 17,885,547 | 294,126,855 |
| messages per session | 95 | 214 | 326 | 355 | 18,771 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 57 | 35.2% |
| `atomaton` | 53 | 32.7% |
| `engineer` | 52 | 32.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,839 | 113 | 48 | 2.9% |
| `read` | 1,987 | 13 | 0 | 0.7% |
| `grep` | 1,172 | 11 | 0 | 0.9% |
| `edit` | 750 | 13 | 0 | 1.7% |
| `get_check_runs` | 140 | 3 | 0 | 2.1% |
| `get_pr` | 129 | 0 | 0 | 0% |
| `get_issue_comments` | 124 | 0 | 0 | 0% |
| `check_merge_readiness` | 121 | 0 | 0 | 0% |
| `commit_and_push` | 110 | 2 | 0 | 1.8% |
| `list` | 110 | 0 | 0 | 0% |
| `write` | 104 | 7 | 0 | 6.7% |
| `load_skill` | 99 | 0 | 0 | 0% |
| `get_issue` | 98 | 0 | 0 | 0% |
| `get_pr_diff` | 82 | 0 | 0 | 0% |
| `fetch` | 81 | 9 | 0 | 11.1% |
| `create_pr` | 74 | 4 | 0 | 5.4% |
| `get_branch` | 69 | 0 | 0 | 0% |
| `glob` | 68 | 0 | 0 | 0% |
| `get_pr_reviews` | 62 | 0 | 0 | 0% |
| `search_code` | 60 | 0 | 0 | 0% |
| `request_close_issue` | 59 | 2 | 0 | 3.4% |
| `merge_pr` | 55 | 0 | 0 | 0% |
| `update_pr` | 33 | 0 | 0 | 0% |
| `list_pr_review_comments` | 29 | 0 | 0 | 0% |
| `create_sub_issue` | 22 | 1 | 0 | 4.5% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `publish_draft` | 15 | 0 | 0 | 0% |
| `search_issues` | 15 | 0 | 0 | 0% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `attach_file` | 7 | 7 | 0 | 100% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 6 | 4 | 0 | 66.7% |
| `create_root_issue` | 5 | 0 | 0 | 0% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `delegate_readonly_large` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,735 | 71.2% |
| `edit` | 586 | 15.3% |
| `search` | 303 | 7.9% |
| `open` | 156 | 4.1% |
| `verify` | 59 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 94 | 94.9% |
| `web-search` | 2 | 2% |
| `invariant-shape` | 1 | 1% |
| `pipeline-setup` | 1 | 1% |
| `secrets-in-a-check` | 1 | 1% |

## Last 30 days

214 sessions.

**Ran to an end without a report:** 62 of 214 sessions whose last run the core recorded as `completed` — 29%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**383,104,047 tokens** over 224 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,326,074 | 12,266,063 | 17,885,547 | 383,104,047 |
| messages per session | 93 | 218 | 307 | 355 | 24,271 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 79 | 36.9% |
| `atomaton` | 73 | 34.1% |
| `engineer` | 62 | 29% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,901 | 157 | 78 | 3.2% |
| `read` | 2,583 | 21 | 1 | 0.8% |
| `grep` | 1,567 | 16 | 1 | 1% |
| `edit` | 929 | 17 | 0 | 1.8% |
| `list` | 217 | 1 | 0 | 0.5% |
| `get_pr` | 184 | 2 | 0 | 1.1% |
| `get_check_runs` | 181 | 6 | 0 | 3.3% |
| `get_issue_comments` | 163 | 0 | 0 | 0% |
| `fetch` | 156 | 17 | 0 | 10.9% |
| `check_merge_readiness` | 154 | 0 | 0 | 0% |
| `write` | 151 | 12 | 0 | 7.9% |
| `commit_and_push` | 147 | 7 | 0 | 4.8% |
| `load_skill` | 140 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `glob` | 100 | 0 | 0 | 0% |
| `get_pr_diff` | 99 | 1 | 0 | 1% |
| `create_pr` | 94 | 4 | 0 | 4.3% |
| `get_branch` | 90 | 0 | 0 | 0% |
| `get_pr_reviews` | 86 | 0 | 0 | 0% |
| `request_close_issue` | 74 | 3 | 0 | 4.1% |
| `search_code` | 67 | 0 | 0 | 0% |
| `merge_pr` | 66 | 1 | 0 | 1.5% |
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
| `other` | 3,540 | 72.2% |
| `edit` | 724 | 14.8% |
| `search` | 365 | 7.4% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 130 | 92.9% |
| `web-search` | 4 | 2.9% |
| `environment` | 3 | 2.1% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## Last year

214 sessions.

**Ran to an end without a report:** 62 of 214 sessions whose last run the core recorded as `completed` — 29%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**383,104,047 tokens** over 224 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,326,074 | 12,266,063 | 17,885,547 | 383,104,047 |
| messages per session | 93 | 218 | 307 | 355 | 24,271 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 79 | 36.9% |
| `atomaton` | 73 | 34.1% |
| `engineer` | 62 | 29% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,901 | 157 | 78 | 3.2% |
| `read` | 2,583 | 21 | 1 | 0.8% |
| `grep` | 1,567 | 16 | 1 | 1% |
| `edit` | 929 | 17 | 0 | 1.8% |
| `list` | 217 | 1 | 0 | 0.5% |
| `get_pr` | 184 | 2 | 0 | 1.1% |
| `get_check_runs` | 181 | 6 | 0 | 3.3% |
| `get_issue_comments` | 163 | 0 | 0 | 0% |
| `fetch` | 156 | 17 | 0 | 10.9% |
| `check_merge_readiness` | 154 | 0 | 0 | 0% |
| `write` | 151 | 12 | 0 | 7.9% |
| `commit_and_push` | 147 | 7 | 0 | 4.8% |
| `load_skill` | 140 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `glob` | 100 | 0 | 0 | 0% |
| `get_pr_diff` | 99 | 1 | 0 | 1% |
| `create_pr` | 94 | 4 | 0 | 4.3% |
| `get_branch` | 90 | 0 | 0 | 0% |
| `get_pr_reviews` | 86 | 0 | 0 | 0% |
| `request_close_issue` | 74 | 3 | 0 | 4.1% |
| `search_code` | 67 | 0 | 0 | 0% |
| `merge_pr` | 66 | 1 | 0 | 1.5% |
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
| `other` | 3,540 | 72.2% |
| `edit` | 724 | 14.8% |
| `search` | 365 | 7.4% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 130 | 92.9% |
| `web-search` | 4 | 2.9% |
| `environment` | 3 | 2.1% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## All time

226 sessions.

**Ran to an end without a report:** 62 of 214 sessions whose last run the core recorded as `completed` — 29%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 12 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**383,104,047 tokens** over 224 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,150,694 | 3,326,074 | 12,266,063 | 17,885,547 | 383,104,047 |
| messages per session | 90 | 214 | 307 | 355 | 24,314 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 80 | 35.4% |
| `atomaton` | 73 | 32.3% |
| `engineer` | 72 | 31.9% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,901 | 157 | 78 | 3.2% |
| `read` | 2,583 | 21 | 1 | 0.8% |
| `grep` | 1,567 | 16 | 1 | 1% |
| `edit` | 929 | 17 | 0 | 1.8% |
| `list` | 217 | 1 | 0 | 0.5% |
| `get_pr` | 184 | 2 | 0 | 1.1% |
| `get_check_runs` | 181 | 6 | 0 | 3.3% |
| `get_issue_comments` | 163 | 0 | 0 | 0% |
| `fetch` | 156 | 17 | 0 | 10.9% |
| `check_merge_readiness` | 154 | 0 | 0 | 0% |
| `write` | 151 | 12 | 0 | 7.9% |
| `commit_and_push` | 147 | 7 | 0 | 4.8% |
| `load_skill` | 140 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `glob` | 100 | 0 | 0 | 0% |
| `get_pr_diff` | 99 | 1 | 0 | 1% |
| `create_pr` | 94 | 4 | 0 | 4.3% |
| `get_branch` | 90 | 0 | 0 | 0% |
| `get_pr_reviews` | 86 | 0 | 0 | 0% |
| `request_close_issue` | 74 | 3 | 0 | 4.1% |
| `search_code` | 67 | 0 | 0 | 0% |
| `merge_pr` | 66 | 1 | 0 | 1.5% |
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
| `other` | 3,540 | 72.2% |
| `edit` | 724 | 14.8% |
| `search` | 365 | 7.4% |
| `open` | 190 | 3.9% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 130 | 92.9% |
| `web-search` | 4 | 2.9% |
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

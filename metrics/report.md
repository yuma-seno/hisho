# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-12.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 389 | 0.5% | 112 | 2,104 | 14 | 9.0 |
| Last 30 days | 506 | 1% | 129 | 4,313 | 14 | 9.0 |
| Last year | 506 | 1% | 129 | 4,313 | 14 | 9.0 |
| All time | 506 | 1% | 129 | 4,313 | 14 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 501 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

178 sessions.

**Ran to an end without a report:** 61 of 178 sessions whose last run the core recorded as `completed` — 34.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**319,336,006 tokens** over 184 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,093,321 | 3,345,562 | 15,220,824 | 17,885,547 | 319,336,006 |
| messages per session | 93 | 211 | 326 | 355 | 19,995 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 62 | 34.8% |
| `atomaton` | 59 | 33.1% |
| `engineer` | 54 | 30.3% |
| `designer` | 2 | 1.1% |
| `architect` | 1 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,048 | 125 | 52 | 3.1% |
| `read` | 2,107 | 13 | 0 | 0.6% |
| `grep` | 1,248 | 11 | 0 | 0.9% |
| `edit` | 766 | 15 | 0 | 2% |
| `get_check_runs` | 151 | 3 | 0 | 2% |
| `get_issue_comments` | 149 | 0 | 0 | 0% |
| `get_pr` | 142 | 0 | 0 | 0% |
| `check_merge_readiness` | 134 | 0 | 0 | 0% |
| `commit_and_push` | 115 | 2 | 0 | 1.7% |
| `get_issue` | 112 | 0 | 0 | 0% |
| `fetch` | 109 | 11 | 0 | 10.1% |
| `write` | 109 | 7 | 0 | 6.4% |
| `load_skill` | 107 | 0 | 0 | 0% |
| `list` | 106 | 0 | 0 | 0% |
| `get_pr_diff` | 86 | 0 | 0 | 0% |
| `create_pr` | 79 | 3 | 0 | 3.8% |
| `get_branch` | 77 | 0 | 0 | 0% |
| `request_close_issue` | 66 | 2 | 0 | 3% |
| `get_pr_reviews` | 65 | 0 | 0 | 0% |
| `search_code` | 64 | 0 | 0 | 0% |
| `merge_pr` | 61 | 0 | 0 | 0% |
| `glob` | 59 | 0 | 0 | 0% |
| `update_pr` | 35 | 0 | 0 | 0% |
| `list_pr_review_comments` | 33 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 1 | 0 | 3.8% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `search_issues` | 16 | 0 | 0 | 0% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `list_prs` | 13 | 0 | 0 | 0% |
| `delegate` | 8 | 1 | 0 | 12.5% |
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
| `other` | 2,859 | 70.6% |
| `edit` | 595 | 14.7% |
| `search` | 346 | 8.5% |
| `open` | 183 | 4.5% |
| `verify` | 65 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 101 | 94.4% |
| `web-search` | 3 | 2.8% |
| `invariant-shape` | 1 | 0.9% |
| `secrets-in-a-check` | 1 | 0.9% |
| `visual-design` | 1 | 0.9% |

## Last 30 days

236 sessions.

**Ran to an end without a report:** 71 of 236 sessions whose last run the core recorded as `completed` — 30.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**410,959,823 tokens** over 250 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,010,261 | 3,326,074 | 12,266,063 | 17,885,547 | 410,959,823 |
| messages per session | 93 | 211 | 307 | 355 | 26,205 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 87 | 36.9% |
| `atomaton` | 81 | 34.3% |
| `engineer` | 65 | 27.5% |
| `designer` | 2 | 0.8% |
| `architect` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,217 | 172 | 85 | 3.3% |
| `read` | 2,783 | 22 | 1 | 0.8% |
| `grep` | 1,685 | 16 | 1 | 0.9% |
| `edit` | 966 | 19 | 0 | 2% |
| `list` | 226 | 1 | 0 | 0.4% |
| `get_pr` | 204 | 2 | 0 | 1% |
| `get_check_runs` | 197 | 6 | 0 | 3% |
| `get_issue_comments` | 196 | 0 | 0 | 0% |
| `fetch` | 185 | 19 | 0 | 10.3% |
| `check_merge_readiness` | 171 | 0 | 0 | 0% |
| `write` | 160 | 12 | 0 | 7.5% |
| `commit_and_push` | 159 | 7 | 0 | 4.4% |
| `load_skill` | 154 | 0 | 0 | 0% |
| `get_issue` | 140 | 0 | 0 | 0% |
| `glob` | 110 | 0 | 0 | 0% |
| `get_pr_diff` | 108 | 1 | 0 | 0.9% |
| `create_pr` | 103 | 4 | 0 | 3.9% |
| `get_branch` | 100 | 0 | 0 | 0% |
| `get_pr_reviews` | 93 | 0 | 0 | 0% |
| `request_close_issue` | 84 | 3 | 0 | 3.6% |
| `merge_pr` | 74 | 1 | 0 | 1.4% |
| `search_code` | 72 | 0 | 0 | 0% |
| `update_pr` | 55 | 4 | 0 | 7.3% |
| `list_pr_review_comments` | 47 | 0 | 0 | 0% |
| `create_sub_issue` | 30 | 2 | 0 | 6.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `launch_sub_agent` | 18 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 10 | 1 | 0 | 10% |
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
| `other` | 3,746 | 71.8% |
| `edit` | 749 | 14.4% |
| `search` | 413 | 7.9% |
| `open` | 217 | 4.2% |
| `verify` | 92 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 142 | 92.2% |
| `web-search` | 5 | 3.2% |
| `environment` | 3 | 1.9% |
| `invariant-shape` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last year

236 sessions.

**Ran to an end without a report:** 71 of 236 sessions whose last run the core recorded as `completed` — 30.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**410,959,823 tokens** over 250 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,010,261 | 3,326,074 | 12,266,063 | 17,885,547 | 410,959,823 |
| messages per session | 93 | 211 | 307 | 355 | 26,205 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 87 | 36.9% |
| `atomaton` | 81 | 34.3% |
| `engineer` | 65 | 27.5% |
| `designer` | 2 | 0.8% |
| `architect` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,217 | 172 | 85 | 3.3% |
| `read` | 2,783 | 22 | 1 | 0.8% |
| `grep` | 1,685 | 16 | 1 | 0.9% |
| `edit` | 966 | 19 | 0 | 2% |
| `list` | 226 | 1 | 0 | 0.4% |
| `get_pr` | 204 | 2 | 0 | 1% |
| `get_check_runs` | 197 | 6 | 0 | 3% |
| `get_issue_comments` | 196 | 0 | 0 | 0% |
| `fetch` | 185 | 19 | 0 | 10.3% |
| `check_merge_readiness` | 171 | 0 | 0 | 0% |
| `write` | 160 | 12 | 0 | 7.5% |
| `commit_and_push` | 159 | 7 | 0 | 4.4% |
| `load_skill` | 154 | 0 | 0 | 0% |
| `get_issue` | 140 | 0 | 0 | 0% |
| `glob` | 110 | 0 | 0 | 0% |
| `get_pr_diff` | 108 | 1 | 0 | 0.9% |
| `create_pr` | 103 | 4 | 0 | 3.9% |
| `get_branch` | 100 | 0 | 0 | 0% |
| `get_pr_reviews` | 93 | 0 | 0 | 0% |
| `request_close_issue` | 84 | 3 | 0 | 3.6% |
| `merge_pr` | 74 | 1 | 0 | 1.4% |
| `search_code` | 72 | 0 | 0 | 0% |
| `update_pr` | 55 | 4 | 0 | 7.3% |
| `list_pr_review_comments` | 47 | 0 | 0 | 0% |
| `create_sub_issue` | 30 | 2 | 0 | 6.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `launch_sub_agent` | 18 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 10 | 1 | 0 | 10% |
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
| `other` | 3,746 | 71.8% |
| `edit` | 749 | 14.4% |
| `search` | 413 | 7.9% |
| `open` | 217 | 4.2% |
| `verify` | 92 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 142 | 92.2% |
| `web-search` | 5 | 3.2% |
| `environment` | 3 | 1.9% |
| `invariant-shape` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## All time

249 sessions.

**Ran to an end without a report:** 71 of 236 sessions whose last run the core recorded as `completed` — 30.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 13 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**410,959,823 tokens** over 250 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,010,261 | 3,326,074 | 12,266,063 | 17,885,547 | 410,959,823 |
| messages per session | 88 | 210 | 307 | 355 | 26,251 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 88 | 35.3% |
| `atomaton` | 81 | 32.5% |
| `engineer` | 75 | 30.1% |
| `designer` | 3 | 1.2% |
| `architect` | 1 | 0.4% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,217 | 172 | 85 | 3.3% |
| `read` | 2,783 | 22 | 1 | 0.8% |
| `grep` | 1,685 | 16 | 1 | 0.9% |
| `edit` | 966 | 19 | 0 | 2% |
| `list` | 226 | 1 | 0 | 0.4% |
| `get_pr` | 204 | 2 | 0 | 1% |
| `get_check_runs` | 197 | 6 | 0 | 3% |
| `get_issue_comments` | 196 | 0 | 0 | 0% |
| `fetch` | 185 | 19 | 0 | 10.3% |
| `check_merge_readiness` | 171 | 0 | 0 | 0% |
| `write` | 160 | 12 | 0 | 7.5% |
| `commit_and_push` | 159 | 7 | 0 | 4.4% |
| `load_skill` | 154 | 0 | 0 | 0% |
| `get_issue` | 140 | 0 | 0 | 0% |
| `glob` | 110 | 0 | 0 | 0% |
| `get_pr_diff` | 108 | 1 | 0 | 0.9% |
| `create_pr` | 103 | 4 | 0 | 3.9% |
| `get_branch` | 100 | 0 | 0 | 0% |
| `get_pr_reviews` | 93 | 0 | 0 | 0% |
| `request_close_issue` | 84 | 3 | 0 | 3.6% |
| `merge_pr` | 74 | 1 | 0 | 1.4% |
| `search_code` | 72 | 0 | 0 | 0% |
| `update_pr` | 55 | 4 | 0 | 7.3% |
| `list_pr_review_comments` | 47 | 0 | 0 | 0% |
| `create_sub_issue` | 30 | 2 | 0 | 6.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `launch_sub_agent` | 18 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 10 | 1 | 0 | 10% |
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
| `other` | 3,746 | 71.8% |
| `edit` | 749 | 14.4% |
| `search` | 413 | 7.9% |
| `open` | 217 | 4.2% |
| `verify` | 92 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 142 | 92.2% |
| `web-search` | 5 | 3.2% |
| `environment` | 3 | 1.9% |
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

- `agent-prompt-surface`
- `customer-doc`
- `gh-actions-surface`
- `on-demand-audit`
- `post-send-review`
- `vector-design`

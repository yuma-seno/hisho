# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-12.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 421 | 0.5% | 115 | 2,104 | 14 | 9.0 |
| Last 30 days | 538 | 0.9% | 129 | 4,313 | 14 | 9.0 |
| Last year | 538 | 0.9% | 129 | 4,313 | 14 | 9.0 |
| All time | 538 | 0.9% | 129 | 4,313 | 14 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 533 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

197 sessions.

**Ran to an end without a report:** 68 of 197 sessions whose last run the core recorded as `completed` — 34.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**344,642,846 tokens** over 199 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,176,788 | 3,345,562 | 15,220,824 | 17,885,547 | 344,642,846 |
| messages per session | 92 | 210 | 326 | 355 | 21,863 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 68 | 34.5% |
| `atomaton` | 66 | 33.5% |
| `engineer` | 59 | 29.9% |
| `architect` | 2 | 1% |
| `designer` | 2 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,367 | 133 | 55 | 3% |
| `read` | 2,377 | 15 | 0 | 0.6% |
| `grep` | 1,367 | 12 | 0 | 0.9% |
| `edit` | 827 | 15 | 0 | 1.8% |
| `get_issue_comments` | 176 | 1 | 0 | 0.6% |
| `get_check_runs` | 160 | 3 | 0 | 1.9% |
| `get_pr` | 154 | 0 | 0 | 0% |
| `check_merge_readiness` | 141 | 0 | 0 | 0% |
| `fetch` | 135 | 13 | 0 | 9.6% |
| `get_issue` | 131 | 0 | 0 | 0% |
| `write` | 125 | 7 | 0 | 5.6% |
| `commit_and_push` | 123 | 2 | 0 | 1.6% |
| `load_skill` | 122 | 0 | 0 | 0% |
| `list` | 114 | 0 | 0 | 0% |
| `get_pr_diff` | 94 | 0 | 0 | 0% |
| `create_pr` | 86 | 3 | 0 | 3.5% |
| `get_branch` | 85 | 0 | 0 | 0% |
| `request_close_issue` | 72 | 3 | 0 | 4.2% |
| `get_pr_reviews` | 71 | 0 | 0 | 0% |
| `search_code` | 67 | 0 | 0 | 0% |
| `merge_pr` | 66 | 0 | 0 | 0% |
| `glob` | 64 | 0 | 0 | 0% |
| `update_pr` | 37 | 0 | 0 | 0% |
| `list_pr_review_comments` | 36 | 0 | 0 | 0% |
| `create_sub_issue` | 32 | 1 | 0 | 3.1% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `launch_sub_agent` | 19 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `search_issues` | 18 | 0 | 0 | 0% |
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
| `other` | 3,112 | 71.3% |
| `edit` | 618 | 14.2% |
| `search` | 379 | 8.7% |
| `open` | 192 | 4.4% |
| `verify` | 66 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 110 | 90.2% |
| `web-search` | 7 | 5.7% |
| `invariant-shape` | 2 | 1.6% |
| `agent-prompt-surface` | 1 | 0.8% |
| `secrets-in-a-check` | 1 | 0.8% |
| `visual-design` | 1 | 0.8% |

## Last 30 days

255 sessions.

**Ran to an end without a report:** 78 of 255 sessions whose last run the core recorded as `completed` — 30.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**436,266,663 tokens** over 265 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,069,119 | 3,300,011 | 12,266,063 | 17,885,547 | 436,266,663 |
| messages per session | 92 | 210 | 307 | 355 | 28,073 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 93 | 36.5% |
| `atomaton` | 88 | 34.5% |
| `engineer` | 70 | 27.5% |
| `architect` | 2 | 0.8% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,536 | 180 | 88 | 3.3% |
| `read` | 3,053 | 24 | 1 | 0.8% |
| `grep` | 1,804 | 17 | 1 | 0.9% |
| `edit` | 1,027 | 19 | 0 | 1.9% |
| `list` | 234 | 1 | 0 | 0.4% |
| `get_issue_comments` | 223 | 1 | 0 | 0.4% |
| `get_pr` | 216 | 2 | 0 | 0.9% |
| `fetch` | 211 | 21 | 0 | 10% |
| `get_check_runs` | 206 | 6 | 0 | 2.9% |
| `check_merge_readiness` | 178 | 0 | 0 | 0% |
| `write` | 176 | 12 | 0 | 6.8% |
| `load_skill` | 169 | 0 | 0 | 0% |
| `commit_and_push` | 167 | 7 | 0 | 4.2% |
| `get_issue` | 159 | 0 | 0 | 0% |
| `get_pr_diff` | 116 | 1 | 0 | 0.9% |
| `glob` | 115 | 0 | 0 | 0% |
| `create_pr` | 110 | 4 | 0 | 3.6% |
| `get_branch` | 108 | 0 | 0 | 0% |
| `get_pr_reviews` | 99 | 0 | 0 | 0% |
| `request_close_issue` | 90 | 4 | 0 | 4.4% |
| `merge_pr` | 79 | 1 | 0 | 1.3% |
| `search_code` | 75 | 0 | 0 | 0% |
| `update_pr` | 57 | 4 | 0 | 7% |
| `list_pr_review_comments` | 50 | 0 | 0 | 0% |
| `create_sub_issue` | 36 | 2 | 0 | 5.6% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `search_issues` | 23 | 0 | 0 | 0% |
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
| `other` | 3,999 | 72.2% |
| `edit` | 772 | 13.9% |
| `search` | 446 | 8.1% |
| `open` | 226 | 4.1% |
| `verify` | 93 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 151 | 89.3% |
| `web-search` | 9 | 5.3% |
| `environment` | 3 | 1.8% |
| `invariant-shape` | 2 | 1.2% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last year

255 sessions.

**Ran to an end without a report:** 78 of 255 sessions whose last run the core recorded as `completed` — 30.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**436,266,663 tokens** over 265 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,069,119 | 3,300,011 | 12,266,063 | 17,885,547 | 436,266,663 |
| messages per session | 92 | 210 | 307 | 355 | 28,073 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 93 | 36.5% |
| `atomaton` | 88 | 34.5% |
| `engineer` | 70 | 27.5% |
| `architect` | 2 | 0.8% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,536 | 180 | 88 | 3.3% |
| `read` | 3,053 | 24 | 1 | 0.8% |
| `grep` | 1,804 | 17 | 1 | 0.9% |
| `edit` | 1,027 | 19 | 0 | 1.9% |
| `list` | 234 | 1 | 0 | 0.4% |
| `get_issue_comments` | 223 | 1 | 0 | 0.4% |
| `get_pr` | 216 | 2 | 0 | 0.9% |
| `fetch` | 211 | 21 | 0 | 10% |
| `get_check_runs` | 206 | 6 | 0 | 2.9% |
| `check_merge_readiness` | 178 | 0 | 0 | 0% |
| `write` | 176 | 12 | 0 | 6.8% |
| `load_skill` | 169 | 0 | 0 | 0% |
| `commit_and_push` | 167 | 7 | 0 | 4.2% |
| `get_issue` | 159 | 0 | 0 | 0% |
| `get_pr_diff` | 116 | 1 | 0 | 0.9% |
| `glob` | 115 | 0 | 0 | 0% |
| `create_pr` | 110 | 4 | 0 | 3.6% |
| `get_branch` | 108 | 0 | 0 | 0% |
| `get_pr_reviews` | 99 | 0 | 0 | 0% |
| `request_close_issue` | 90 | 4 | 0 | 4.4% |
| `merge_pr` | 79 | 1 | 0 | 1.3% |
| `search_code` | 75 | 0 | 0 | 0% |
| `update_pr` | 57 | 4 | 0 | 7% |
| `list_pr_review_comments` | 50 | 0 | 0 | 0% |
| `create_sub_issue` | 36 | 2 | 0 | 5.6% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `search_issues` | 23 | 0 | 0 | 0% |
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
| `other` | 3,999 | 72.2% |
| `edit` | 772 | 13.9% |
| `search` | 446 | 8.1% |
| `open` | 226 | 4.1% |
| `verify` | 93 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 151 | 89.3% |
| `web-search` | 9 | 5.3% |
| `environment` | 3 | 1.8% |
| `invariant-shape` | 2 | 1.2% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## All time

270 sessions.

**Ran to an end without a report:** 78 of 255 sessions whose last run the core recorded as `completed` — 30.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 15 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**436,266,663 tokens** over 265 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,069,119 | 3,300,011 | 12,266,063 | 17,885,547 | 436,266,663 |
| messages per session | 87 | 210 | 307 | 355 | 28,125 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 94 | 34.8% |
| `atomaton` | 88 | 32.6% |
| `engineer` | 82 | 30.4% |
| `designer` | 3 | 1.1% |
| `architect` | 2 | 0.7% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,536 | 180 | 88 | 3.3% |
| `read` | 3,053 | 24 | 1 | 0.8% |
| `grep` | 1,804 | 17 | 1 | 0.9% |
| `edit` | 1,027 | 19 | 0 | 1.9% |
| `list` | 234 | 1 | 0 | 0.4% |
| `get_issue_comments` | 223 | 1 | 0 | 0.4% |
| `get_pr` | 216 | 2 | 0 | 0.9% |
| `fetch` | 211 | 21 | 0 | 10% |
| `get_check_runs` | 206 | 6 | 0 | 2.9% |
| `check_merge_readiness` | 178 | 0 | 0 | 0% |
| `write` | 176 | 12 | 0 | 6.8% |
| `load_skill` | 169 | 0 | 0 | 0% |
| `commit_and_push` | 167 | 7 | 0 | 4.2% |
| `get_issue` | 159 | 0 | 0 | 0% |
| `get_pr_diff` | 116 | 1 | 0 | 0.9% |
| `glob` | 115 | 0 | 0 | 0% |
| `create_pr` | 110 | 4 | 0 | 3.6% |
| `get_branch` | 108 | 0 | 0 | 0% |
| `get_pr_reviews` | 99 | 0 | 0 | 0% |
| `request_close_issue` | 90 | 4 | 0 | 4.4% |
| `merge_pr` | 79 | 1 | 0 | 1.3% |
| `search_code` | 75 | 0 | 0 | 0% |
| `update_pr` | 57 | 4 | 0 | 7% |
| `list_pr_review_comments` | 50 | 0 | 0 | 0% |
| `create_sub_issue` | 36 | 2 | 0 | 5.6% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `search_issues` | 23 | 0 | 0 | 0% |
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
| `other` | 3,999 | 72.2% |
| `edit` | 772 | 13.9% |
| `search` | 446 | 8.1% |
| `open` | 226 | 4.1% |
| `verify` | 93 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 151 | 89.3% |
| `web-search` | 9 | 5.3% |
| `environment` | 3 | 1.8% |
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

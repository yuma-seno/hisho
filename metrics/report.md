# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-14.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 717 | 1.5% | 96 | 2,481 | 11 | 9.0 |
| Last 30 days | 834 | 1.7% | 103 | 4,313 | 11 | 9.2 |
| Last year | 834 | 1.7% | 103 | 4,313 | 11 | 9.2 |
| All time | 834 | 1.7% | 103 | 4,313 | 11 | 9.2 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 820 |
| `failed` | 12 |
| `context_limit` | 1 |
| `stopped` | 1 |

## Last 7 days

287 sessions.

**Ran to an end without a report:** 91 of 283 sessions whose last run the core recorded as `completed` — 32.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**570,515,877 tokens** over 323 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 945,700 | 3,345,562 | 15,220,824 | 27,016,300 | 570,515,877 |
| messages per session | 105 | 220 | 355 | 496 | 34,321 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 99 | 34.5% |
| `engineer` | 95 | 33.1% |
| `atomaton` | 87 | 30.3% |
| `architect` | 4 | 1.4% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,997 | 211 | 111 | 3% |
| `read` | 3,371 | 24 | 0 | 0.7% |
| `grep` | 1,907 | 14 | 0 | 0.7% |
| `edit` | 1,431 | 27 | 0 | 1.9% |
| `fetch` | 330 | 27 | 0 | 8.2% |
| `get_issue_comments` | 306 | 1 | 0 | 0.3% |
| `get_check_runs` | 273 | 4 | 0 | 1.5% |
| `get_pr` | 234 | 0 | 0 | 0% |
| `check_merge_readiness` | 226 | 0 | 0 | 0% |
| `commit_and_push` | 216 | 18 | 0 | 8.3% |
| `get_issue` | 213 | 0 | 0 | 0% |
| `write` | 187 | 7 | 0 | 3.7% |
| `load_skill` | 165 | 0 | 0 | 0% |
| `create_pr` | 141 | 7 | 0 | 5% |
| `get_pr_diff` | 140 | 0 | 0 | 0% |
| `list` | 136 | 0 | 0 | 0% |
| `get_branch` | 135 | 0 | 0 | 0% |
| `merge_pr` | 110 | 0 | 0 | 0% |
| `get_pr_reviews` | 105 | 0 | 0 | 0% |
| `request_close_issue` | 101 | 3 | 0 | 3% |
| `glob` | 95 | 0 | 0 | 0% |
| `search_code` | 72 | 0 | 0 | 0% |
| `list_pr_review_comments` | 62 | 0 | 0 | 0% |
| `update_pr` | 62 | 1 | 0 | 1.6% |
| `create_sub_issue` | 57 | 4 | 0 | 7% |
| `search_issues` | 34 | 0 | 0 | 0% |
| `launch_sub_agent` | 30 | 0 | 0 | 0% |
| `list_prs` | 26 | 0 | 0 | 0% |
| `merge_base_into_branch` | 26 | 2 | 0 | 7.7% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 11 | 4 | 0 | 36.4% |
| `search_remote_code` | 9 | 4 | 0 | 44.4% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,038 | 72% |
| `edit` | 832 | 11.9% |
| `search` | 637 | 9.1% |
| `open` | 329 | 4.7% |
| `verify` | 161 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 144 | 87.3% |
| `web-search` | 14 | 8.5% |
| `invariant-shape` | 4 | 2.4% |
| `agent-prompt-surface` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last 30 days

345 sessions.

**Ran to an end without a report:** 101 of 341 sessions whose last run the core recorded as `completed` — 29.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**662,139,694 tokens** over 389 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 943,578 | 3,326,074 | 15,220,824 | 27,016,300 | 662,139,694 |
| messages per session | 99 | 218 | 350 | 496 | 40,531 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 124 | 35.9% |
| `atomaton` | 109 | 31.6% |
| `engineer` | 106 | 30.7% |
| `architect` | 4 | 1.2% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,166 | 258 | 144 | 3.2% |
| `read` | 4,047 | 33 | 1 | 0.8% |
| `grep` | 2,344 | 19 | 1 | 0.8% |
| `edit` | 1,631 | 31 | 0 | 1.9% |
| `fetch` | 406 | 35 | 0 | 8.6% |
| `get_issue_comments` | 353 | 1 | 0 | 0.3% |
| `get_check_runs` | 319 | 7 | 0 | 2.2% |
| `get_pr` | 296 | 2 | 0 | 0.7% |
| `check_merge_readiness` | 263 | 0 | 0 | 0% |
| `commit_and_push` | 260 | 23 | 0 | 8.8% |
| `list` | 256 | 1 | 0 | 0.4% |
| `get_issue` | 241 | 0 | 0 | 0% |
| `write` | 238 | 12 | 0 | 5% |
| `load_skill` | 212 | 0 | 0 | 0% |
| `create_pr` | 165 | 8 | 0 | 4.8% |
| `get_pr_diff` | 162 | 1 | 0 | 0.6% |
| `get_branch` | 158 | 0 | 0 | 0% |
| `glob` | 146 | 0 | 0 | 0% |
| `get_pr_reviews` | 133 | 0 | 0 | 0% |
| `merge_pr` | 123 | 1 | 0 | 0.8% |
| `request_close_issue` | 119 | 4 | 0 | 3.4% |
| `update_pr` | 82 | 5 | 0 | 6.1% |
| `search_code` | 80 | 0 | 0 | 0% |
| `list_pr_review_comments` | 76 | 0 | 0 | 0% |
| `create_sub_issue` | 61 | 5 | 0 | 8.2% |
| `search_issues` | 39 | 0 | 0 | 0% |
| `list_prs` | 34 | 0 | 0 | 0% |
| `launch_sub_agent` | 33 | 0 | 0 | 0% |
| `merge_base_into_branch` | 28 | 2 | 0 | 7.1% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 14 | 4 | 0 | 28.6% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,925 | 72.6% |
| `edit` | 986 | 12.1% |
| `search` | 704 | 8.6% |
| `open` | 363 | 4.4% |
| `verify` | 188 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 185 | 87.3% |
| `web-search` | 16 | 7.5% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

345 sessions.

**Ran to an end without a report:** 101 of 341 sessions whose last run the core recorded as `completed` — 29.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**662,139,694 tokens** over 389 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 943,578 | 3,326,074 | 15,220,824 | 27,016,300 | 662,139,694 |
| messages per session | 99 | 218 | 350 | 496 | 40,531 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 124 | 35.9% |
| `atomaton` | 109 | 31.6% |
| `engineer` | 106 | 30.7% |
| `architect` | 4 | 1.2% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,166 | 258 | 144 | 3.2% |
| `read` | 4,047 | 33 | 1 | 0.8% |
| `grep` | 2,344 | 19 | 1 | 0.8% |
| `edit` | 1,631 | 31 | 0 | 1.9% |
| `fetch` | 406 | 35 | 0 | 8.6% |
| `get_issue_comments` | 353 | 1 | 0 | 0.3% |
| `get_check_runs` | 319 | 7 | 0 | 2.2% |
| `get_pr` | 296 | 2 | 0 | 0.7% |
| `check_merge_readiness` | 263 | 0 | 0 | 0% |
| `commit_and_push` | 260 | 23 | 0 | 8.8% |
| `list` | 256 | 1 | 0 | 0.4% |
| `get_issue` | 241 | 0 | 0 | 0% |
| `write` | 238 | 12 | 0 | 5% |
| `load_skill` | 212 | 0 | 0 | 0% |
| `create_pr` | 165 | 8 | 0 | 4.8% |
| `get_pr_diff` | 162 | 1 | 0 | 0.6% |
| `get_branch` | 158 | 0 | 0 | 0% |
| `glob` | 146 | 0 | 0 | 0% |
| `get_pr_reviews` | 133 | 0 | 0 | 0% |
| `merge_pr` | 123 | 1 | 0 | 0.8% |
| `request_close_issue` | 119 | 4 | 0 | 3.4% |
| `update_pr` | 82 | 5 | 0 | 6.1% |
| `search_code` | 80 | 0 | 0 | 0% |
| `list_pr_review_comments` | 76 | 0 | 0 | 0% |
| `create_sub_issue` | 61 | 5 | 0 | 8.2% |
| `search_issues` | 39 | 0 | 0 | 0% |
| `list_prs` | 34 | 0 | 0 | 0% |
| `launch_sub_agent` | 33 | 0 | 0 | 0% |
| `merge_base_into_branch` | 28 | 2 | 0 | 7.1% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 14 | 4 | 0 | 28.6% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,925 | 72.6% |
| `edit` | 986 | 12.1% |
| `search` | 704 | 8.6% |
| `open` | 363 | 4.4% |
| `verify` | 188 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 185 | 87.3% |
| `web-search` | 16 | 7.5% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

362 sessions.

**Ran to an end without a report:** 101 of 341 sessions whose last run the core recorded as `completed` — 29.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 17 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**662,139,694 tokens** over 389 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 943,578 | 3,326,074 | 15,220,824 | 27,016,300 | 662,139,694 |
| messages per session | 94 | 218 | 350 | 496 | 40,640 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 125 | 34.5% |
| `engineer` | 119 | 32.9% |
| `atomaton` | 109 | 30.1% |
| `architect` | 4 | 1.1% |
| `designer` | 3 | 0.8% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,166 | 258 | 144 | 3.2% |
| `read` | 4,047 | 33 | 1 | 0.8% |
| `grep` | 2,344 | 19 | 1 | 0.8% |
| `edit` | 1,631 | 31 | 0 | 1.9% |
| `fetch` | 406 | 35 | 0 | 8.6% |
| `get_issue_comments` | 353 | 1 | 0 | 0.3% |
| `get_check_runs` | 319 | 7 | 0 | 2.2% |
| `get_pr` | 296 | 2 | 0 | 0.7% |
| `check_merge_readiness` | 263 | 0 | 0 | 0% |
| `commit_and_push` | 260 | 23 | 0 | 8.8% |
| `list` | 256 | 1 | 0 | 0.4% |
| `get_issue` | 241 | 0 | 0 | 0% |
| `write` | 238 | 12 | 0 | 5% |
| `load_skill` | 212 | 0 | 0 | 0% |
| `create_pr` | 165 | 8 | 0 | 4.8% |
| `get_pr_diff` | 162 | 1 | 0 | 0.6% |
| `get_branch` | 158 | 0 | 0 | 0% |
| `glob` | 146 | 0 | 0 | 0% |
| `get_pr_reviews` | 133 | 0 | 0 | 0% |
| `merge_pr` | 123 | 1 | 0 | 0.8% |
| `request_close_issue` | 119 | 4 | 0 | 3.4% |
| `update_pr` | 82 | 5 | 0 | 6.1% |
| `search_code` | 80 | 0 | 0 | 0% |
| `list_pr_review_comments` | 76 | 0 | 0 | 0% |
| `create_sub_issue` | 61 | 5 | 0 | 8.2% |
| `search_issues` | 39 | 0 | 0 | 0% |
| `list_prs` | 34 | 0 | 0 | 0% |
| `launch_sub_agent` | 33 | 0 | 0 | 0% |
| `merge_base_into_branch` | 28 | 2 | 0 | 7.1% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 14 | 4 | 0 | 28.6% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,925 | 72.6% |
| `edit` | 986 | 12.1% |
| `search` | 704 | 8.6% |
| `open` | 363 | 4.4% |
| `verify` | 188 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 185 | 87.3% |
| `web-search` | 16 | 7.5% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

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
- `reference-repos`
- `vector-design`

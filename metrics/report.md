# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-13.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 619 | 1% | 96 | 2,349 | 11 | 9.0 |
| Last 30 days | 736 | 1.2% | 103 | 4,313 | 12 | 9.2 |
| Last year | 736 | 1.2% | 103 | 4,313 | 12 | 9.2 |
| All time | 736 | 1.2% | 103 | 4,313 | 12 | 9.2 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 727 |
| `failed` | 8 |
| `stopped` | 1 |

## Last 7 days

238 sessions.

**Ran to an end without a report:** 77 of 236 sessions whose last run the core recorded as `completed` — 32.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**456,640,986 tokens** over 276 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,008,374 | 3,300,011 | 14,086,999 | 17,885,547 | 456,640,986 |
| messages per session | 106 | 222 | 326 | 355 | 28,550 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 82 | 34.5% |
| `engineer` | 78 | 32.8% |
| `atomaton` | 73 | 30.7% |
| `architect` | 3 | 1.3% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,713 | 175 | 81 | 3.1% |
| `read` | 2,847 | 19 | 0 | 0.7% |
| `grep` | 1,596 | 12 | 0 | 0.8% |
| `edit` | 1,151 | 23 | 0 | 2% |
| `get_issue_comments` | 255 | 1 | 0 | 0.4% |
| `get_check_runs` | 224 | 3 | 0 | 1.3% |
| `fetch` | 219 | 20 | 0 | 9.1% |
| `get_pr` | 197 | 0 | 0 | 0% |
| `check_merge_readiness` | 183 | 0 | 0 | 0% |
| `commit_and_push` | 179 | 13 | 0 | 7.3% |
| `get_issue` | 175 | 0 | 0 | 0% |
| `write` | 168 | 7 | 0 | 4.2% |
| `load_skill` | 137 | 0 | 0 | 0% |
| `list` | 126 | 0 | 0 | 0% |
| `get_pr_diff` | 122 | 0 | 0 | 0% |
| `create_pr` | 118 | 6 | 0 | 5.1% |
| `get_branch` | 114 | 0 | 0 | 0% |
| `merge_pr` | 91 | 0 | 0 | 0% |
| `get_pr_reviews` | 86 | 0 | 0 | 0% |
| `request_close_issue` | 86 | 3 | 0 | 3.5% |
| `glob` | 74 | 0 | 0 | 0% |
| `search_code` | 70 | 0 | 0 | 0% |
| `update_pr` | 53 | 1 | 0 | 1.9% |
| `list_pr_review_comments` | 46 | 0 | 0 | 0% |
| `create_sub_issue` | 40 | 3 | 0 | 7.5% |
| `launch_sub_agent` | 23 | 0 | 0 | 0% |
| `search_issues` | 23 | 0 | 0 | 0% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `list_prs` | 20 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `sync_branch` | 9 | 3 | 0 | 33.3% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `search_remote_code` | 6 | 4 | 0 | 66.7% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,182 | 73.2% |
| `edit` | 726 | 12.7% |
| `search` | 478 | 8.4% |
| `open` | 241 | 4.2% |
| `verify` | 86 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 123 | 89.8% |
| `web-search` | 8 | 5.8% |
| `invariant-shape` | 3 | 2.2% |
| `agent-prompt-surface` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

## Last 30 days

296 sessions.

**Ran to an end without a report:** 87 of 294 sessions whose last run the core recorded as `completed` — 29.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**548,264,803 tokens** over 342 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,260,695 | 12,266,063 | 17,885,547 | 548,264,803 |
| messages per session | 100 | 218 | 326 | 355 | 34,760 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 107 | 36.1% |
| `atomaton` | 95 | 32.1% |
| `engineer` | 89 | 30.1% |
| `architect` | 3 | 1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,882 | 222 | 114 | 3.2% |
| `read` | 3,523 | 28 | 1 | 0.8% |
| `grep` | 2,033 | 17 | 1 | 0.8% |
| `edit` | 1,351 | 27 | 0 | 2% |
| `get_issue_comments` | 302 | 1 | 0 | 0.3% |
| `fetch` | 295 | 28 | 0 | 9.5% |
| `get_check_runs` | 270 | 6 | 0 | 2.2% |
| `get_pr` | 259 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `commit_and_push` | 223 | 18 | 0 | 8.1% |
| `check_merge_readiness` | 220 | 0 | 0 | 0% |
| `write` | 219 | 12 | 0 | 5.5% |
| `get_issue` | 203 | 0 | 0 | 0% |
| `load_skill` | 184 | 0 | 0 | 0% |
| `get_pr_diff` | 144 | 1 | 0 | 0.7% |
| `create_pr` | 142 | 7 | 0 | 4.9% |
| `get_branch` | 137 | 0 | 0 | 0% |
| `glob` | 125 | 0 | 0 | 0% |
| `get_pr_reviews` | 114 | 0 | 0 | 0% |
| `merge_pr` | 104 | 1 | 0 | 1% |
| `request_close_issue` | 104 | 4 | 0 | 3.8% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 73 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 60 | 0 | 0 | 0% |
| `create_sub_issue` | 44 | 4 | 0 | 9.1% |
| `list_prs` | 28 | 0 | 0 | 0% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `search_remote_code` | 11 | 6 | 0 | 54.5% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,069 | 73.7% |
| `edit` | 880 | 12.8% |
| `search` | 545 | 7.9% |
| `open` | 275 | 4% |
| `verify` | 113 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 164 | 89.1% |
| `web-search` | 10 | 5.4% |
| `environment` | 3 | 1.6% |
| `invariant-shape` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

296 sessions.

**Ran to an end without a report:** 87 of 294 sessions whose last run the core recorded as `completed` — 29.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**548,264,803 tokens** over 342 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,260,695 | 12,266,063 | 17,885,547 | 548,264,803 |
| messages per session | 100 | 218 | 326 | 355 | 34,760 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 107 | 36.1% |
| `atomaton` | 95 | 32.1% |
| `engineer` | 89 | 30.1% |
| `architect` | 3 | 1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,882 | 222 | 114 | 3.2% |
| `read` | 3,523 | 28 | 1 | 0.8% |
| `grep` | 2,033 | 17 | 1 | 0.8% |
| `edit` | 1,351 | 27 | 0 | 2% |
| `get_issue_comments` | 302 | 1 | 0 | 0.3% |
| `fetch` | 295 | 28 | 0 | 9.5% |
| `get_check_runs` | 270 | 6 | 0 | 2.2% |
| `get_pr` | 259 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `commit_and_push` | 223 | 18 | 0 | 8.1% |
| `check_merge_readiness` | 220 | 0 | 0 | 0% |
| `write` | 219 | 12 | 0 | 5.5% |
| `get_issue` | 203 | 0 | 0 | 0% |
| `load_skill` | 184 | 0 | 0 | 0% |
| `get_pr_diff` | 144 | 1 | 0 | 0.7% |
| `create_pr` | 142 | 7 | 0 | 4.9% |
| `get_branch` | 137 | 0 | 0 | 0% |
| `glob` | 125 | 0 | 0 | 0% |
| `get_pr_reviews` | 114 | 0 | 0 | 0% |
| `merge_pr` | 104 | 1 | 0 | 1% |
| `request_close_issue` | 104 | 4 | 0 | 3.8% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 73 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 60 | 0 | 0 | 0% |
| `create_sub_issue` | 44 | 4 | 0 | 9.1% |
| `list_prs` | 28 | 0 | 0 | 0% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `search_remote_code` | 11 | 6 | 0 | 54.5% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,069 | 73.7% |
| `edit` | 880 | 12.8% |
| `search` | 545 | 7.9% |
| `open` | 275 | 4% |
| `verify` | 113 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 164 | 89.1% |
| `web-search` | 10 | 5.4% |
| `environment` | 3 | 1.6% |
| `invariant-shape` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

312 sessions.

**Ran to an end without a report:** 87 of 294 sessions whose last run the core recorded as `completed` — 29.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 16 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**548,264,803 tokens** over 342 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 980,698 | 3,260,695 | 12,266,063 | 17,885,547 | 548,264,803 |
| messages per session | 95 | 218 | 307 | 355 | 34,866 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 108 | 34.6% |
| `engineer` | 101 | 32.4% |
| `atomaton` | 95 | 30.4% |
| `architect` | 3 | 1% |
| `designer` | 3 | 1% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,882 | 222 | 114 | 3.2% |
| `read` | 3,523 | 28 | 1 | 0.8% |
| `grep` | 2,033 | 17 | 1 | 0.8% |
| `edit` | 1,351 | 27 | 0 | 2% |
| `get_issue_comments` | 302 | 1 | 0 | 0.3% |
| `fetch` | 295 | 28 | 0 | 9.5% |
| `get_check_runs` | 270 | 6 | 0 | 2.2% |
| `get_pr` | 259 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `commit_and_push` | 223 | 18 | 0 | 8.1% |
| `check_merge_readiness` | 220 | 0 | 0 | 0% |
| `write` | 219 | 12 | 0 | 5.5% |
| `get_issue` | 203 | 0 | 0 | 0% |
| `load_skill` | 184 | 0 | 0 | 0% |
| `get_pr_diff` | 144 | 1 | 0 | 0.7% |
| `create_pr` | 142 | 7 | 0 | 4.9% |
| `get_branch` | 137 | 0 | 0 | 0% |
| `glob` | 125 | 0 | 0 | 0% |
| `get_pr_reviews` | 114 | 0 | 0 | 0% |
| `merge_pr` | 104 | 1 | 0 | 1% |
| `request_close_issue` | 104 | 4 | 0 | 3.8% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 73 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 60 | 0 | 0 | 0% |
| `create_sub_issue` | 44 | 4 | 0 | 9.1% |
| `list_prs` | 28 | 0 | 0 | 0% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `launch_sub_agent` | 26 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `search_remote_code` | 11 | 6 | 0 | 54.5% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,069 | 73.7% |
| `edit` | 880 | 12.8% |
| `search` | 545 | 7.9% |
| `open` | 275 | 4% |
| `verify` | 113 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 164 | 89.1% |
| `web-search` | 10 | 5.4% |
| `environment` | 3 | 1.6% |
| `invariant-shape` | 3 | 1.6% |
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
- `vector-design`

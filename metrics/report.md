# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-13.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 633 | 0.9% | 97 | 2,349 | 11 | 9.0 |
| Last 30 days | 750 | 1.2% | 103 | 4,313 | 12 | 9.3 |
| Last year | 750 | 1.2% | 103 | 4,313 | 12 | 9.3 |
| All time | 750 | 1.2% | 103 | 4,313 | 12 | 9.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 741 |
| `failed` | 8 |
| `stopped` | 1 |

## Last 7 days

246 sessions.

**Ran to an end without a report:** 79 of 244 sessions whose last run the core recorded as `completed` — 32.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**497,371,922 tokens** over 285 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,002,726 | 3,345,562 | 15,220,824 | 27,016,300 | 497,371,922 |
| messages per session | 106 | 222 | 350 | 496 | 29,528 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 85 | 34.6% |
| `engineer` | 80 | 32.5% |
| `atomaton` | 76 | 30.9% |
| `architect` | 3 | 1.2% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,973 | 179 | 89 | 3% |
| `read` | 2,911 | 19 | 0 | 0.7% |
| `grep` | 1,632 | 12 | 0 | 0.7% |
| `edit` | 1,192 | 24 | 0 | 2% |
| `get_issue_comments` | 260 | 1 | 0 | 0.4% |
| `get_check_runs` | 234 | 3 | 0 | 1.3% |
| `fetch` | 227 | 21 | 0 | 9.3% |
| `get_pr` | 203 | 0 | 0 | 0% |
| `check_merge_readiness` | 190 | 0 | 0 | 0% |
| `commit_and_push` | 184 | 13 | 0 | 7.1% |
| `get_issue` | 180 | 0 | 0 | 0% |
| `write` | 169 | 7 | 0 | 4.1% |
| `load_skill` | 142 | 0 | 0 | 0% |
| `list` | 126 | 0 | 0 | 0% |
| `get_pr_diff` | 124 | 0 | 0 | 0% |
| `create_pr` | 120 | 6 | 0 | 5% |
| `get_branch` | 117 | 0 | 0 | 0% |
| `merge_pr` | 94 | 0 | 0 | 0% |
| `get_pr_reviews` | 89 | 0 | 0 | 0% |
| `request_close_issue` | 88 | 3 | 0 | 3.4% |
| `glob` | 83 | 0 | 0 | 0% |
| `search_code` | 70 | 0 | 0 | 0% |
| `update_pr` | 54 | 1 | 0 | 1.9% |
| `list_pr_review_comments` | 48 | 0 | 0 | 0% |
| `create_sub_issue` | 42 | 3 | 0 | 7.1% |
| `launch_sub_agent` | 24 | 0 | 0 | 0% |
| `search_issues` | 24 | 0 | 0 | 0% |
| `merge_base_into_branch` | 23 | 2 | 0 | 8.7% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `sync_branch` | 9 | 3 | 0 | 33.3% |
| `search_remote_code` | 8 | 4 | 0 | 50% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,263 | 71.4% |
| `edit` | 759 | 12.7% |
| `search` | 544 | 9.1% |
| `open` | 288 | 4.8% |
| `verify` | 119 | 2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 127 | 89.4% |
| `web-search` | 8 | 5.6% |
| `invariant-shape` | 4 | 2.8% |
| `agent-prompt-surface` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

## Last 30 days

304 sessions.

**Ran to an end without a report:** 89 of 302 sessions whose last run the core recorded as `completed` — 29.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**588,995,739 tokens** over 351 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 978,041 | 3,300,011 | 14,086,999 | 27,016,300 | 588,995,739 |
| messages per session | 100 | 218 | 326 | 496 | 35,738 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 110 | 36.2% |
| `atomaton` | 98 | 32.2% |
| `engineer` | 91 | 29.9% |
| `architect` | 3 | 1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,142 | 226 | 122 | 3.2% |
| `read` | 3,587 | 28 | 1 | 0.8% |
| `grep` | 2,069 | 17 | 1 | 0.8% |
| `edit` | 1,392 | 28 | 0 | 2% |
| `get_issue_comments` | 307 | 1 | 0 | 0.3% |
| `fetch` | 303 | 29 | 0 | 9.6% |
| `get_check_runs` | 280 | 6 | 0 | 2.1% |
| `get_pr` | 265 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `commit_and_push` | 228 | 18 | 0 | 7.9% |
| `check_merge_readiness` | 227 | 0 | 0 | 0% |
| `write` | 220 | 12 | 0 | 5.5% |
| `get_issue` | 208 | 0 | 0 | 0% |
| `load_skill` | 189 | 0 | 0 | 0% |
| `get_pr_diff` | 146 | 1 | 0 | 0.7% |
| `create_pr` | 144 | 7 | 0 | 4.9% |
| `get_branch` | 140 | 0 | 0 | 0% |
| `glob` | 134 | 0 | 0 | 0% |
| `get_pr_reviews` | 117 | 0 | 0 | 0% |
| `merge_pr` | 107 | 1 | 0 | 0.9% |
| `request_close_issue` | 106 | 4 | 0 | 3.8% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 62 | 0 | 0 | 0% |
| `create_sub_issue` | 46 | 4 | 0 | 8.7% |
| `list_prs` | 29 | 0 | 0 | 0% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `launch_sub_agent` | 27 | 0 | 0 | 0% |
| `merge_base_into_branch` | 25 | 2 | 0 | 8% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `search_remote_code` | 13 | 6 | 0 | 46.2% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,150 | 72.1% |
| `edit` | 913 | 12.8% |
| `search` | 611 | 8.6% |
| `open` | 322 | 4.5% |
| `verify` | 146 | 2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 168 | 88.9% |
| `web-search` | 10 | 5.3% |
| `invariant-shape` | 4 | 2.1% |
| `environment` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

304 sessions.

**Ran to an end without a report:** 89 of 302 sessions whose last run the core recorded as `completed` — 29.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**588,995,739 tokens** over 351 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 978,041 | 3,300,011 | 14,086,999 | 27,016,300 | 588,995,739 |
| messages per session | 100 | 218 | 326 | 496 | 35,738 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 110 | 36.2% |
| `atomaton` | 98 | 32.2% |
| `engineer` | 91 | 29.9% |
| `architect` | 3 | 1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,142 | 226 | 122 | 3.2% |
| `read` | 3,587 | 28 | 1 | 0.8% |
| `grep` | 2,069 | 17 | 1 | 0.8% |
| `edit` | 1,392 | 28 | 0 | 2% |
| `get_issue_comments` | 307 | 1 | 0 | 0.3% |
| `fetch` | 303 | 29 | 0 | 9.6% |
| `get_check_runs` | 280 | 6 | 0 | 2.1% |
| `get_pr` | 265 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `commit_and_push` | 228 | 18 | 0 | 7.9% |
| `check_merge_readiness` | 227 | 0 | 0 | 0% |
| `write` | 220 | 12 | 0 | 5.5% |
| `get_issue` | 208 | 0 | 0 | 0% |
| `load_skill` | 189 | 0 | 0 | 0% |
| `get_pr_diff` | 146 | 1 | 0 | 0.7% |
| `create_pr` | 144 | 7 | 0 | 4.9% |
| `get_branch` | 140 | 0 | 0 | 0% |
| `glob` | 134 | 0 | 0 | 0% |
| `get_pr_reviews` | 117 | 0 | 0 | 0% |
| `merge_pr` | 107 | 1 | 0 | 0.9% |
| `request_close_issue` | 106 | 4 | 0 | 3.8% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 62 | 0 | 0 | 0% |
| `create_sub_issue` | 46 | 4 | 0 | 8.7% |
| `list_prs` | 29 | 0 | 0 | 0% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `launch_sub_agent` | 27 | 0 | 0 | 0% |
| `merge_base_into_branch` | 25 | 2 | 0 | 8% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `search_remote_code` | 13 | 6 | 0 | 46.2% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,150 | 72.1% |
| `edit` | 913 | 12.8% |
| `search` | 611 | 8.6% |
| `open` | 322 | 4.5% |
| `verify` | 146 | 2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 168 | 88.9% |
| `web-search` | 10 | 5.3% |
| `invariant-shape` | 4 | 2.1% |
| `environment` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

320 sessions.

**Ran to an end without a report:** 89 of 302 sessions whose last run the core recorded as `completed` — 29.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 16 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**588,995,739 tokens** over 351 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 978,041 | 3,300,011 | 14,086,999 | 27,016,300 | 588,995,739 |
| messages per session | 95 | 218 | 326 | 496 | 35,844 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 111 | 34.7% |
| `engineer` | 103 | 32.2% |
| `atomaton` | 98 | 30.6% |
| `architect` | 3 | 0.9% |
| `designer` | 3 | 0.9% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,142 | 226 | 122 | 3.2% |
| `read` | 3,587 | 28 | 1 | 0.8% |
| `grep` | 2,069 | 17 | 1 | 0.8% |
| `edit` | 1,392 | 28 | 0 | 2% |
| `get_issue_comments` | 307 | 1 | 0 | 0.3% |
| `fetch` | 303 | 29 | 0 | 9.6% |
| `get_check_runs` | 280 | 6 | 0 | 2.1% |
| `get_pr` | 265 | 2 | 0 | 0.8% |
| `list` | 246 | 1 | 0 | 0.4% |
| `commit_and_push` | 228 | 18 | 0 | 7.9% |
| `check_merge_readiness` | 227 | 0 | 0 | 0% |
| `write` | 220 | 12 | 0 | 5.5% |
| `get_issue` | 208 | 0 | 0 | 0% |
| `load_skill` | 189 | 0 | 0 | 0% |
| `get_pr_diff` | 146 | 1 | 0 | 0.7% |
| `create_pr` | 144 | 7 | 0 | 4.9% |
| `get_branch` | 140 | 0 | 0 | 0% |
| `glob` | 134 | 0 | 0 | 0% |
| `get_pr_reviews` | 117 | 0 | 0 | 0% |
| `merge_pr` | 107 | 1 | 0 | 0.9% |
| `request_close_issue` | 106 | 4 | 0 | 3.8% |
| `search_code` | 78 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 62 | 0 | 0 | 0% |
| `create_sub_issue` | 46 | 4 | 0 | 8.7% |
| `list_prs` | 29 | 0 | 0 | 0% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `launch_sub_agent` | 27 | 0 | 0 | 0% |
| `merge_base_into_branch` | 25 | 2 | 0 | 8% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `search_remote_code` | 13 | 6 | 0 | 46.2% |
| `sync_branch` | 12 | 3 | 0 | 25% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,150 | 72.1% |
| `edit` | 913 | 12.8% |
| `search` | 611 | 8.6% |
| `open` | 322 | 4.5% |
| `verify` | 146 | 2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 168 | 88.9% |
| `web-search` | 10 | 5.3% |
| `invariant-shape` | 4 | 2.1% |
| `environment` | 3 | 1.6% |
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

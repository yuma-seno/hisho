# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-12.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 461 | 1.1% | 107 | 2,104 | 14 | 8.8 |
| Last 30 days | 578 | 1.4% | 121 | 4,313 | 14 | 9.0 |
| Last year | 578 | 1.4% | 121 | 4,313 | 14 | 9.0 |
| All time | 578 | 1.4% | 121 | 4,313 | 14 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 570 |
| `failed` | 7 |
| `stopped` | 1 |

## Last 7 days

212 sessions.

**Ran to an end without a report:** 72 of 211 sessions whose last run the core recorded as `completed` — 34.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**358,722,748 tokens** over 220 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,040,282 | 3,260,695 | 12,266,063 | 17,885,547 | 358,722,748 |
| messages per session | 93 | 211 | 307 | 355 | 23,437 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 72 | 34% |
| `atomaton` | 71 | 33.5% |
| `engineer` | 64 | 30.2% |
| `architect` | 3 | 1.4% |
| `designer` | 2 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,743 | 141 | 66 | 3% |
| `read` | 2,494 | 17 | 0 | 0.7% |
| `grep` | 1,421 | 12 | 0 | 0.8% |
| `edit` | 905 | 15 | 0 | 1.7% |
| `get_issue_comments` | 193 | 1 | 0 | 0.5% |
| `get_check_runs` | 170 | 3 | 0 | 1.8% |
| `get_pr` | 164 | 0 | 0 | 0% |
| `get_issue` | 158 | 0 | 0 | 0% |
| `check_merge_readiness` | 151 | 0 | 0 | 0% |
| `fetch` | 145 | 13 | 0 | 9% |
| `commit_and_push` | 136 | 4 | 0 | 2.9% |
| `write` | 130 | 7 | 0 | 5.4% |
| `load_skill` | 128 | 0 | 0 | 0% |
| `list` | 122 | 0 | 0 | 0% |
| `get_pr_diff` | 101 | 0 | 0 | 0% |
| `create_pr` | 92 | 4 | 0 | 4.3% |
| `get_branch` | 90 | 0 | 0 | 0% |
| `request_close_issue` | 78 | 3 | 0 | 3.8% |
| `get_pr_reviews` | 75 | 0 | 0 | 0% |
| `merge_pr` | 71 | 0 | 0 | 0% |
| `search_code` | 69 | 0 | 0 | 0% |
| `glob` | 67 | 0 | 0 | 0% |
| `update_pr` | 41 | 0 | 0 | 0% |
| `list_pr_review_comments` | 39 | 0 | 0 | 0% |
| `create_sub_issue` | 37 | 2 | 0 | 5.4% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `launch_sub_agent` | 20 | 0 | 0 | 0% |
| `search_issues` | 19 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `delegate` | 11 | 1 | 0 | 9.1% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 4 | 0 | 80% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,422 | 72.1% |
| `edit` | 637 | 13.4% |
| `search` | 409 | 8.6% |
| `open` | 203 | 4.3% |
| `verify` | 72 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 116 | 90.6% |
| `web-search` | 7 | 5.5% |
| `invariant-shape` | 2 | 1.6% |
| `agent-prompt-surface` | 1 | 0.8% |
| `secrets-in-a-check` | 1 | 0.8% |
| `visual-design` | 1 | 0.8% |

## Last 30 days

270 sessions.

**Ran to an end without a report:** 82 of 269 sessions whose last run the core recorded as `completed` — 30.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**450,346,565 tokens** over 286 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,002,726 | 3,234,022 | 12,266,063 | 17,885,547 | 450,346,565 |
| messages per session | 93 | 214 | 307 | 355 | 29,647 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 97 | 35.9% |
| `atomaton` | 93 | 34.4% |
| `engineer` | 75 | 27.8% |
| `architect` | 3 | 1.1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,912 | 188 | 99 | 3.2% |
| `read` | 3,170 | 26 | 1 | 0.8% |
| `grep` | 1,858 | 17 | 1 | 0.9% |
| `edit` | 1,105 | 19 | 0 | 1.7% |
| `list` | 242 | 1 | 0 | 0.4% |
| `get_issue_comments` | 240 | 1 | 0 | 0.4% |
| `get_pr` | 226 | 2 | 0 | 0.9% |
| `fetch` | 221 | 21 | 0 | 9.5% |
| `get_check_runs` | 216 | 6 | 0 | 2.8% |
| `check_merge_readiness` | 188 | 0 | 0 | 0% |
| `get_issue` | 186 | 0 | 0 | 0% |
| `write` | 181 | 12 | 0 | 6.6% |
| `commit_and_push` | 180 | 9 | 0 | 5% |
| `load_skill` | 175 | 0 | 0 | 0% |
| `get_pr_diff` | 123 | 1 | 0 | 0.8% |
| `glob` | 118 | 0 | 0 | 0% |
| `create_pr` | 116 | 5 | 0 | 4.3% |
| `get_branch` | 113 | 0 | 0 | 0% |
| `get_pr_reviews` | 103 | 0 | 0 | 0% |
| `request_close_issue` | 96 | 4 | 0 | 4.2% |
| `merge_pr` | 84 | 1 | 0 | 1.2% |
| `search_code` | 77 | 0 | 0 | 0% |
| `update_pr` | 61 | 4 | 0 | 6.6% |
| `list_pr_review_comments` | 53 | 0 | 0 | 0% |
| `create_sub_issue` | 41 | 3 | 0 | 7.3% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `search_issues` | 24 | 0 | 0 | 0% |
| `launch_sub_agent` | 23 | 0 | 0 | 0% |
| `list_prs` | 22 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 10 | 2 | 0 | 20% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,309 | 72.9% |
| `edit` | 791 | 13.4% |
| `search` | 476 | 8.1% |
| `open` | 237 | 4% |
| `verify` | 99 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 157 | 89.7% |
| `web-search` | 9 | 5.1% |
| `environment` | 3 | 1.7% |
| `invariant-shape` | 2 | 1.1% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last year

270 sessions.

**Ran to an end without a report:** 82 of 269 sessions whose last run the core recorded as `completed` — 30.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**450,346,565 tokens** over 286 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,002,726 | 3,234,022 | 12,266,063 | 17,885,547 | 450,346,565 |
| messages per session | 93 | 214 | 307 | 355 | 29,647 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 97 | 35.9% |
| `atomaton` | 93 | 34.4% |
| `engineer` | 75 | 27.8% |
| `architect` | 3 | 1.1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,912 | 188 | 99 | 3.2% |
| `read` | 3,170 | 26 | 1 | 0.8% |
| `grep` | 1,858 | 17 | 1 | 0.9% |
| `edit` | 1,105 | 19 | 0 | 1.7% |
| `list` | 242 | 1 | 0 | 0.4% |
| `get_issue_comments` | 240 | 1 | 0 | 0.4% |
| `get_pr` | 226 | 2 | 0 | 0.9% |
| `fetch` | 221 | 21 | 0 | 9.5% |
| `get_check_runs` | 216 | 6 | 0 | 2.8% |
| `check_merge_readiness` | 188 | 0 | 0 | 0% |
| `get_issue` | 186 | 0 | 0 | 0% |
| `write` | 181 | 12 | 0 | 6.6% |
| `commit_and_push` | 180 | 9 | 0 | 5% |
| `load_skill` | 175 | 0 | 0 | 0% |
| `get_pr_diff` | 123 | 1 | 0 | 0.8% |
| `glob` | 118 | 0 | 0 | 0% |
| `create_pr` | 116 | 5 | 0 | 4.3% |
| `get_branch` | 113 | 0 | 0 | 0% |
| `get_pr_reviews` | 103 | 0 | 0 | 0% |
| `request_close_issue` | 96 | 4 | 0 | 4.2% |
| `merge_pr` | 84 | 1 | 0 | 1.2% |
| `search_code` | 77 | 0 | 0 | 0% |
| `update_pr` | 61 | 4 | 0 | 6.6% |
| `list_pr_review_comments` | 53 | 0 | 0 | 0% |
| `create_sub_issue` | 41 | 3 | 0 | 7.3% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `search_issues` | 24 | 0 | 0 | 0% |
| `launch_sub_agent` | 23 | 0 | 0 | 0% |
| `list_prs` | 22 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 10 | 2 | 0 | 20% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,309 | 72.9% |
| `edit` | 791 | 13.4% |
| `search` | 476 | 8.1% |
| `open` | 237 | 4% |
| `verify` | 99 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 157 | 89.7% |
| `web-search` | 9 | 5.1% |
| `environment` | 3 | 1.7% |
| `invariant-shape` | 2 | 1.1% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## All time

285 sessions.

**Ran to an end without a report:** 82 of 269 sessions whose last run the core recorded as `completed` — 30.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 15 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**450,346,565 tokens** over 286 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,002,726 | 3,234,022 | 12,266,063 | 17,885,547 | 450,346,565 |
| messages per session | 87 | 210 | 307 | 355 | 29,699 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 98 | 34.4% |
| `atomaton` | 93 | 32.6% |
| `engineer` | 87 | 30.5% |
| `architect` | 3 | 1.1% |
| `designer` | 3 | 1.1% |
| `automaton` | 1 | 0.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,912 | 188 | 99 | 3.2% |
| `read` | 3,170 | 26 | 1 | 0.8% |
| `grep` | 1,858 | 17 | 1 | 0.9% |
| `edit` | 1,105 | 19 | 0 | 1.7% |
| `list` | 242 | 1 | 0 | 0.4% |
| `get_issue_comments` | 240 | 1 | 0 | 0.4% |
| `get_pr` | 226 | 2 | 0 | 0.9% |
| `fetch` | 221 | 21 | 0 | 9.5% |
| `get_check_runs` | 216 | 6 | 0 | 2.8% |
| `check_merge_readiness` | 188 | 0 | 0 | 0% |
| `get_issue` | 186 | 0 | 0 | 0% |
| `write` | 181 | 12 | 0 | 6.6% |
| `commit_and_push` | 180 | 9 | 0 | 5% |
| `load_skill` | 175 | 0 | 0 | 0% |
| `get_pr_diff` | 123 | 1 | 0 | 0.8% |
| `glob` | 118 | 0 | 0 | 0% |
| `create_pr` | 116 | 5 | 0 | 4.3% |
| `get_branch` | 113 | 0 | 0 | 0% |
| `get_pr_reviews` | 103 | 0 | 0 | 0% |
| `request_close_issue` | 96 | 4 | 0 | 4.2% |
| `merge_pr` | 84 | 1 | 0 | 1.2% |
| `search_code` | 77 | 0 | 0 | 0% |
| `update_pr` | 61 | 4 | 0 | 6.6% |
| `list_pr_review_comments` | 53 | 0 | 0 | 0% |
| `create_sub_issue` | 41 | 3 | 0 | 7.3% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `search_issues` | 24 | 0 | 0 | 0% |
| `launch_sub_agent` | 23 | 0 | 0 | 0% |
| `list_prs` | 22 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 10 | 2 | 0 | 20% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,309 | 72.9% |
| `edit` | 791 | 13.4% |
| `search` | 476 | 8.1% |
| `open` | 237 | 4% |
| `verify` | 99 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 157 | 89.7% |
| `web-search` | 9 | 5.1% |
| `environment` | 3 | 1.7% |
| `invariant-shape` | 2 | 1.1% |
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

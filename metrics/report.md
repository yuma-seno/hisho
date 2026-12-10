# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-10.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 281 | 1.4% | 132 | 1,518 | 16 | 8.7 |
| Last 30 days | 350 | 1.4% | 154 | 4,313 | 16 | 9.0 |
| Last year | 350 | 1.4% | 154 | 4,313 | 16 | 9.0 |
| All time | 350 | 1.4% | 154 | 4,313 | 16 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 345 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

139 sessions.

**Ran to an end without a report:** 51 of 139 sessions whose last run the core recorded as `completed` — 36.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**246,034,952 tokens** over 136 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,416,122 | 3,326,074 | 12,266,063 | 17,885,547 | 246,034,952 |
| messages per session | 100 | 229 | 326 | 355 | 16,646 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 49 | 35.3% |
| `atomaton` | 48 | 34.5% |
| `engineer` | 42 | 30.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,520 | 100 | 40 | 2.8% |
| `read` | 1,762 | 11 | 0 | 0.6% |
| `grep` | 1,063 | 11 | 0 | 1% |
| `edit` | 638 | 9 | 0 | 1.4% |
| `list` | 109 | 0 | 0 | 0% |
| `get_check_runs` | 107 | 0 | 0 | 0% |
| `get_pr` | 107 | 0 | 0 | 0% |
| `check_merge_readiness` | 105 | 0 | 0 | 0% |
| `get_issue_comments` | 101 | 0 | 0 | 0% |
| `commit_and_push` | 93 | 2 | 0 | 2.2% |
| `write` | 92 | 4 | 0 | 4.3% |
| `get_issue` | 82 | 0 | 0 | 0% |
| `load_skill` | 81 | 0 | 0 | 0% |
| `get_pr_diff` | 71 | 0 | 0 | 0% |
| `glob` | 68 | 0 | 0 | 0% |
| `create_pr` | 67 | 4 | 0 | 6% |
| `search_code` | 60 | 0 | 0 | 0% |
| `get_pr_reviews` | 54 | 0 | 0 | 0% |
| `get_branch` | 52 | 0 | 0 | 0% |
| `request_close_issue` | 51 | 0 | 0 | 0% |
| `merge_pr` | 49 | 1 | 0 | 2% |
| `fetch` | 42 | 1 | 0 | 2.4% |
| `update_pr` | 28 | 0 | 0 | 0% |
| `list_pr_review_comments` | 25 | 0 | 0 | 0% |
| `create_sub_issue` | 18 | 2 | 0 | 11.1% |
| `merge_base_into_branch` | 16 | 1 | 0 | 6.3% |
| `launch_sub_agent` | 11 | 0 | 0 | 0% |
| `list_prs` | 10 | 0 | 0 | 0% |
| `search_issues` | 8 | 0 | 0 | 0% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 6 | 4 | 0 | 66.7% |
| `create_root_issue` | 5 | 0 | 0 | 0% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,478 | 70.4% |
| `edit` | 576 | 16.4% |
| `search` | 282 | 8% |
| `open` | 132 | 3.8% |
| `verify` | 52 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 78 | 96.3% |
| `invariant-shape` | 1 | 1.2% |
| `pipeline-setup` | 1 | 1.2% |
| `web-search` | 1 | 1.2% |

## Last 30 days

177 sessions.

**Ran to an end without a report:** 54 of 177 sessions whose last run the core recorded as `completed` — 30.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**299,975,239 tokens** over 174 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,300,011 | 12,266,063 | 17,885,547 | 299,975,239 |
| messages per session | 95 | 218 | 326 | 355 | 20,522 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 66 | 37.3% |
| `atomaton` | 63 | 35.6% |
| `engineer` | 48 | 27.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,215 | 130 | 69 | 3.1% |
| `read` | 2,183 | 19 | 1 | 0.9% |
| `grep` | 1,349 | 16 | 1 | 1.2% |
| `edit` | 775 | 13 | 0 | 1.7% |
| `list` | 198 | 1 | 0 | 0.5% |
| `get_pr` | 153 | 2 | 0 | 1.3% |
| `get_check_runs` | 145 | 3 | 0 | 2.1% |
| `get_issue_comments` | 133 | 0 | 0 | 0% |
| `write` | 132 | 9 | 0 | 6.8% |
| `check_merge_readiness` | 128 | 0 | 0 | 0% |
| `commit_and_push` | 122 | 7 | 0 | 5.7% |
| `fetch` | 117 | 9 | 0 | 7.7% |
| `load_skill` | 112 | 0 | 0 | 0% |
| `get_issue` | 103 | 0 | 0 | 0% |
| `glob` | 88 | 0 | 0 | 0% |
| `create_pr` | 81 | 4 | 0 | 4.9% |
| `get_pr_diff` | 81 | 1 | 0 | 1.2% |
| `get_pr_reviews` | 72 | 0 | 0 | 0% |
| `get_branch` | 70 | 0 | 0 | 0% |
| `search_code` | 63 | 0 | 0 | 0% |
| `request_close_issue` | 61 | 1 | 0 | 1.6% |
| `merge_pr` | 54 | 1 | 0 | 1.9% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `create_root_issue` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 5 | 5 | 0 | 100% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,021 | 71.7% |
| `edit` | 644 | 15.3% |
| `search` | 321 | 7.6% |
| `open` | 158 | 3.7% |
| `verify` | 71 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 104 | 92.9% |
| `environment` | 3 | 2.7% |
| `web-search` | 3 | 2.7% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |

## Last year

177 sessions.

**Ran to an end without a report:** 54 of 177 sessions whose last run the core recorded as `completed` — 30.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**299,975,239 tokens** over 174 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,300,011 | 12,266,063 | 17,885,547 | 299,975,239 |
| messages per session | 95 | 218 | 326 | 355 | 20,522 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 66 | 37.3% |
| `atomaton` | 63 | 35.6% |
| `engineer` | 48 | 27.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,215 | 130 | 69 | 3.1% |
| `read` | 2,183 | 19 | 1 | 0.9% |
| `grep` | 1,349 | 16 | 1 | 1.2% |
| `edit` | 775 | 13 | 0 | 1.7% |
| `list` | 198 | 1 | 0 | 0.5% |
| `get_pr` | 153 | 2 | 0 | 1.3% |
| `get_check_runs` | 145 | 3 | 0 | 2.1% |
| `get_issue_comments` | 133 | 0 | 0 | 0% |
| `write` | 132 | 9 | 0 | 6.8% |
| `check_merge_readiness` | 128 | 0 | 0 | 0% |
| `commit_and_push` | 122 | 7 | 0 | 5.7% |
| `fetch` | 117 | 9 | 0 | 7.7% |
| `load_skill` | 112 | 0 | 0 | 0% |
| `get_issue` | 103 | 0 | 0 | 0% |
| `glob` | 88 | 0 | 0 | 0% |
| `create_pr` | 81 | 4 | 0 | 4.9% |
| `get_pr_diff` | 81 | 1 | 0 | 1.2% |
| `get_pr_reviews` | 72 | 0 | 0 | 0% |
| `get_branch` | 70 | 0 | 0 | 0% |
| `search_code` | 63 | 0 | 0 | 0% |
| `request_close_issue` | 61 | 1 | 0 | 1.6% |
| `merge_pr` | 54 | 1 | 0 | 1.9% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `create_root_issue` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 5 | 5 | 0 | 100% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,021 | 71.7% |
| `edit` | 644 | 15.3% |
| `search` | 321 | 7.6% |
| `open` | 158 | 3.7% |
| `verify` | 71 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 104 | 92.9% |
| `environment` | 3 | 2.7% |
| `web-search` | 3 | 2.7% |
| `invariant-shape` | 1 | 0.9% |
| `pipeline-setup` | 1 | 0.9% |

## All time

188 sessions.

**Ran to an end without a report:** 54 of 177 sessions whose last run the core recorded as `completed` — 30.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 11 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**299,975,239 tokens** over 174 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,287,048 | 3,300,011 | 12,266,063 | 17,885,547 | 299,975,239 |
| messages per session | 91 | 218 | 326 | 355 | 20,562 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 67 | 35.6% |
| `atomaton` | 63 | 33.5% |
| `engineer` | 57 | 30.3% |
| `automaton` | 1 | 0.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,215 | 130 | 69 | 3.1% |
| `read` | 2,183 | 19 | 1 | 0.9% |
| `grep` | 1,349 | 16 | 1 | 1.2% |
| `edit` | 775 | 13 | 0 | 1.7% |
| `list` | 198 | 1 | 0 | 0.5% |
| `get_pr` | 153 | 2 | 0 | 1.3% |
| `get_check_runs` | 145 | 3 | 0 | 2.1% |
| `get_issue_comments` | 133 | 0 | 0 | 0% |
| `write` | 132 | 9 | 0 | 6.8% |
| `check_merge_readiness` | 128 | 0 | 0 | 0% |
| `commit_and_push` | 122 | 7 | 0 | 5.7% |
| `fetch` | 117 | 9 | 0 | 7.7% |
| `load_skill` | 112 | 0 | 0 | 0% |
| `get_issue` | 103 | 0 | 0 | 0% |
| `glob` | 88 | 0 | 0 | 0% |
| `create_pr` | 81 | 4 | 0 | 4.9% |
| `get_pr_diff` | 81 | 1 | 0 | 1.2% |
| `get_pr_reviews` | 72 | 0 | 0 | 0% |
| `get_branch` | 70 | 0 | 0 | 0% |
| `search_code` | 63 | 0 | 0 | 0% |
| `request_close_issue` | 61 | 1 | 0 | 1.6% |
| `merge_pr` | 54 | 1 | 0 | 1.9% |
| `update_pr` | 43 | 4 | 0 | 9.3% |
| `list_pr_review_comments` | 35 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 2 | 0 | 10% |
| `merge_base_into_branch` | 18 | 1 | 0 | 5.6% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `create_root_issue` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 5 | 5 | 0 | 100% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `publish_draft` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,021 | 71.7% |
| `edit` | 644 | 15.3% |
| `search` | 321 | 7.6% |
| `open` | 158 | 3.7% |
| `verify` | 71 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 104 | 92.9% |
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

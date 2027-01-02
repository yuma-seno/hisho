# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2027-01-02.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 510 | 1% | 115 | 4,116 | 11 | 10.3 |
| Last 30 days | 2,010 | 1.1% | 72 | 6,191 | 8 | 8.2 |
| Last year | 2,078 | 1.2% | 74 | 6,191 | 8 | 8.3 |
| All time | 2,078 | 1.2% | 74 | 6,191 | 8 | 8.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 2,054 |
| `failed` | 18 |
| `stopped` | 5 |
| `context_limit` | 1 |

## Last 7 days

219 sessions.

**Ran to an end without a report:** 83 of 216 sessions whose last run the core recorded as `completed` — 38.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**181,780,267 tokens** over 173 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**85% of that prompt was served from cache**, over the 171 of 173 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 637,097 | 1,922,482 | 14,918,258 | 24,311,443 | 181,780,267 |
| messages per session | 73 | 108 | 150 | 187 | 15,670 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 90 | 41.1% |
| `reviewer` | 83 | 37.9% |
| `atomaton` | 37 | 16.9% |
| `designer` | 7 | 3.2% |
| `architect` | 2 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 2,090 | 135 | 17 | 6.5% |
| `read` | 1,666 | 44 | 0 | 2.6% |
| `grep` | 523 | 20 | 0 | 3.8% |
| `load_skill` | 373 | 1 | 0 | 0.3% |
| `commit_and_push` | 166 | 1 | 0 | 0.6% |
| `get_job_log` | 158 | 0 | 0 | 0% |
| `check_merge_readiness` | 153 | 0 | 0 | 0% |
| `get_issue_comments` | 140 | 0 | 0 | 0% |
| `write` | 119 | 0 | 0 | 0% |
| `fetch` | 105 | 9 | 0 | 8.6% |
| `get_pr` | 101 | 0 | 0 | 0% |
| `create_pr` | 81 | 1 | 0 | 1.2% |
| `get_pr_diff` | 74 | 1 | 0 | 1.4% |
| `update_pr` | 68 | 4 | 0 | 5.9% |
| `get_workflow_run` | 61 | 0 | 0 | 0% |
| `get_issue` | 47 | 0 | 0 | 0% |
| `publish_draft` | 45 | 6 | 0 | 13.3% |
| `merge_pr` | 43 | 6 | 0 | 14% |
| `request_close_issue` | 37 | 0 | 0 | 0% |
| `hand_off_after_ci` | 36 | 1 | 0 | 2.8% |
| `get_pr_reviews` | 34 | 1 | 0 | 2.9% |
| `list_workflow_runs` | 33 | 0 | 0 | 0% |
| `get_branch` | 31 | 0 | 0 | 0% |
| `delegate` | 29 | 0 | 0 | 0% |
| `search_issues` | 27 | 0 | 0 | 0% |
| `get_check_runs` | 22 | 0 | 0 | 0% |
| `glob` | 22 | 0 | 0 | 0% |
| `edit` | 21 | 0 | 0 | 0% |
| `delegate_large` | 17 | 0 | 0 | 0% |
| `list_prs` | 15 | 0 | 0 | 0% |
| `get_issue_family` | 13 | 0 | 0 | 0% |
| `merge_base_into_branch` | 13 | 1 | 0 | 7.7% |
| `search_public_issues` | 12 | 0 | 0 | 0% |
| `create_root_issue` | 11 | 2 | 0 | 18.2% |
| `read_public_thread` | 11 | 0 | 0 | 0% |
| `create_sub_issue` | 9 | 0 | 0 | 0% |
| `launch_sub_agent` | 9 | 0 | 0 | 0% |
| `sync_branch` | 9 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `list` | 3 | 0 | 0 | 0% |
| `search_code` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,330 | 63.6% |
| `edit` | 491 | 23.5% |
| `open` | 151 | 7.2% |
| `search` | 94 | 4.5% |
| `verify` | 24 | 1.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 153 | 41% |
| `testing` | 120 | 32.2% |
| `object-design` | 75 | 20.1% |
| `screenshot` | 13 | 3.5% |
| `invariant-shape` | 7 | 1.9% |
| `environment` | 2 | 0.5% |
| `visual-design` | 2 | 0.5% |
| `diagram` | 1 | 0.3% |

## Last 30 days

767 sessions.

**Ran to an end without a report:** 229 of 758 sessions whose last run the core recorded as `completed` — 30.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,034,597,263 tokens** over 962 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.1% of that prompt was served from cache**, over the 956 of 962 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 471,483 | 2,359,996 | 12,102,898 | 27,016,300 | 1,034,597,263 |
| messages per session | 73 | 189 | 326 | 1,458 | 71,163 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 290 | 37.8% |
| `engineer` | 259 | 33.8% |
| `atomaton` | 188 | 24.5% |
| `architect` | 18 | 2.3% |
| `designer` | 12 | 1.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,416 | 450 | 203 | 3.6% |
| `read` | 6,825 | 101 | 5 | 1.5% |
| `grep` | 3,426 | 61 | 0 | 1.8% |
| `edit` | 1,884 | 44 | 1 | 2.3% |
| `load_skill` | 723 | 3 | 0 | 0.4% |
| `check_merge_readiness` | 596 | 1 | 1 | 0.2% |
| `get_issue_comments` | 567 | 1 | 1 | 0.2% |
| `commit_and_push` | 531 | 23 | 0 | 4.3% |
| `fetch` | 527 | 38 | 0 | 7.2% |
| `get_pr` | 481 | 0 | 0 | 0% |
| `get_issue` | 384 | 1 | 0 | 0.3% |
| `write` | 370 | 9 | 0 | 2.4% |
| `get_check_runs` | 369 | 4 | 0 | 1.1% |
| `create_pr` | 358 | 38 | 0 | 10.6% |
| `get_pr_diff` | 305 | 2 | 0 | 0.7% |
| `get_job_log` | 298 | 1 | 0 | 0.3% |
| `merge_pr` | 240 | 7 | 0 | 2.9% |
| `get_branch` | 231 | 1 | 0 | 0.4% |
| `list` | 222 | 1 | 0 | 0.5% |
| `request_close_issue` | 221 | 7 | 0 | 3.2% |
| `glob` | 211 | 1 | 0 | 0.5% |
| `get_pr_reviews` | 193 | 1 | 0 | 0.5% |
| `update_pr` | 163 | 6 | 0 | 3.7% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `search_code` | 109 | 0 | 0 | 0% |
| `get_workflow_run` | 104 | 11 | 0 | 10.6% |
| `list_pr_review_comments` | 100 | 0 | 0 | 0% |
| `search_issues` | 91 | 0 | 0 | 0% |
| `merge_base_into_branch` | 77 | 7 | 3 | 9.1% |
| `publish_draft` | 73 | 6 | 0 | 8.2% |
| `launch_sub_agent` | 69 | 3 | 0 | 4.3% |
| `list_prs` | 69 | 0 | 0 | 0% |
| `list_workflow_runs` | 67 | 0 | 0 | 0% |
| `delegate` | 54 | 1 | 0 | 1.9% |
| `read_public_thread` | 50 | 0 | 0 | 0% |
| `search_public_issues` | 38 | 0 | 0 | 0% |
| `hand_off_after_ci` | 36 | 1 | 0 | 2.8% |
| `sync_branch` | 29 | 8 | 0 | 27.6% |
| `delegate_large` | 28 | 0 | 0 | 0% |
| `delegate_readonly` | 28 | 2 | 0 | 7.1% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `get_issue_family` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 16 | 6 | 0 | 37.5% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `attach_file` | 7 | 7 | 0 | 100% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,203 | 66.1% |
| `edit` | 1,733 | 14% |
| `verify` | 978 | 7.9% |
| `search` | 929 | 7.5% |
| `open` | 573 | 4.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 400 | 55.3% |
| `testing` | 157 | 21.7% |
| `object-design` | 106 | 14.7% |
| `web-search` | 16 | 2.2% |
| `invariant-shape` | 14 | 1.9% |
| `screenshot` | 14 | 1.9% |
| `visual-design` | 5 | 0.7% |
| `environment` | 3 | 0.4% |
| `reference-repos` | 2 | 0.3% |
| `vector-design` | 2 | 0.3% |
| `agent-prompt-surface` | 1 | 0.1% |
| `diagram` | 1 | 0.1% |
| `pipeline-setup` | 1 | 0.1% |
| `secrets-in-a-check` | 1 | 0.1% |

## Last year

804 sessions.

**Ran to an end without a report:** 232 of 795 sessions whose last run the core recorded as `completed` — 29.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,088,004,764 tokens** over 999 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.1% of that prompt was served from cache**, over the 993 of 999 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 495,917 | 2,485,298 | 12,102,898 | 27,016,300 | 1,088,004,764 |
| messages per session | 74 | 190 | 321 | 1,458 | 74,923 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 306 | 38.1% |
| `engineer` | 265 | 33% |
| `atomaton` | 203 | 25.2% |
| `architect` | 18 | 2.2% |
| `designer` | 12 | 1.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 13,111 | 480 | 232 | 3.7% |
| `read` | 7,226 | 109 | 6 | 1.5% |
| `grep` | 3,693 | 66 | 1 | 1.8% |
| `edit` | 2,021 | 48 | 1 | 2.4% |
| `load_skill` | 754 | 3 | 0 | 0.4% |
| `check_merge_readiness` | 617 | 1 | 1 | 0.2% |
| `get_issue_comments` | 597 | 1 | 1 | 0.2% |
| `fetch` | 593 | 46 | 0 | 7.8% |
| `commit_and_push` | 560 | 28 | 0 | 5% |
| `get_pr` | 525 | 2 | 0 | 0.4% |
| `write` | 410 | 14 | 0 | 3.4% |
| `get_check_runs` | 405 | 7 | 0 | 1.7% |
| `get_issue` | 405 | 1 | 0 | 0.2% |
| `create_pr` | 372 | 38 | 0 | 10.2% |
| `get_pr_diff` | 314 | 2 | 0 | 0.6% |
| `list` | 304 | 2 | 0 | 0.7% |
| `get_job_log` | 298 | 1 | 0 | 0.3% |
| `get_branch` | 246 | 1 | 0 | 0.4% |
| `merge_pr` | 245 | 7 | 0 | 2.9% |
| `request_close_issue` | 231 | 8 | 0 | 3.5% |
| `glob` | 230 | 1 | 0 | 0.4% |
| `get_pr_reviews` | 210 | 1 | 0 | 0.5% |
| `update_pr` | 178 | 10 | 0 | 5.6% |
| `create_sub_issue` | 114 | 9 | 0 | 7.9% |
| `search_code` | 112 | 0 | 0 | 0% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `get_workflow_run` | 104 | 11 | 0 | 10.6% |
| `search_issues` | 95 | 0 | 0 | 0% |
| `merge_base_into_branch` | 79 | 7 | 3 | 8.9% |
| `list_prs` | 74 | 0 | 0 | 0% |
| `publish_draft` | 73 | 6 | 0 | 8.2% |
| `launch_sub_agent` | 71 | 3 | 0 | 4.2% |
| `list_workflow_runs` | 67 | 0 | 0 | 0% |
| `delegate` | 55 | 1 | 0 | 1.8% |
| `read_public_thread` | 50 | 0 | 0 | 0% |
| `search_public_issues` | 38 | 0 | 0 | 0% |
| `hand_off_after_ci` | 36 | 1 | 0 | 2.8% |
| `create_root_issue` | 32 | 4 | 0 | 12.5% |
| `sync_branch` | 31 | 8 | 0 | 25.8% |
| `delegate_large` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 29 | 2 | 0 | 6.9% |
| `get_issue_family` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 18 | 7 | 0 | 38.9% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,746 | 66.7% |
| `edit` | 1,801 | 13.7% |
| `verify` | 997 | 7.6% |
| `search` | 968 | 7.4% |
| `open` | 599 | 4.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 426 | 56.5% |
| `testing` | 157 | 20.8% |
| `object-design` | 106 | 14.1% |
| `web-search` | 18 | 2.4% |
| `invariant-shape` | 14 | 1.9% |
| `screenshot` | 14 | 1.9% |
| `environment` | 6 | 0.8% |
| `visual-design` | 5 | 0.7% |
| `reference-repos` | 2 | 0.3% |
| `vector-design` | 2 | 0.3% |
| `agent-prompt-surface` | 1 | 0.1% |
| `diagram` | 1 | 0.1% |
| `pipeline-setup` | 1 | 0.1% |
| `secrets-in-a-check` | 1 | 0.1% |

## All time

882 sessions.

**Ran to an end without a report:** 232 of 795 sessions whose last run the core recorded as `completed` — 29.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 78 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**1,088,004,764 tokens** over 999 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.1% of that prompt was served from cache**, over the 993 of 999 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 495,917 | 2,485,298 | 12,102,898 | 27,016,300 | 1,088,004,764 |
| messages per session | 72 | 183 | 321 | 1,458 | 75,739 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 345 | 39.1% |
| `engineer` | 299 | 33.9% |
| `atomaton` | 205 | 23.2% |
| `architect` | 18 | 2% |
| `designer` | 13 | 1.5% |
| `automaton` | 1 | 0.1% |
| `engineerr` | 1 | 0.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 13,111 | 480 | 232 | 3.7% |
| `read` | 7,226 | 109 | 6 | 1.5% |
| `grep` | 3,693 | 66 | 1 | 1.8% |
| `edit` | 2,021 | 48 | 1 | 2.4% |
| `load_skill` | 754 | 3 | 0 | 0.4% |
| `check_merge_readiness` | 617 | 1 | 1 | 0.2% |
| `get_issue_comments` | 597 | 1 | 1 | 0.2% |
| `fetch` | 593 | 46 | 0 | 7.8% |
| `commit_and_push` | 560 | 28 | 0 | 5% |
| `get_pr` | 525 | 2 | 0 | 0.4% |
| `write` | 410 | 14 | 0 | 3.4% |
| `get_check_runs` | 405 | 7 | 0 | 1.7% |
| `get_issue` | 405 | 1 | 0 | 0.2% |
| `create_pr` | 372 | 38 | 0 | 10.2% |
| `get_pr_diff` | 314 | 2 | 0 | 0.6% |
| `list` | 304 | 2 | 0 | 0.7% |
| `get_job_log` | 298 | 1 | 0 | 0.3% |
| `get_branch` | 246 | 1 | 0 | 0.4% |
| `merge_pr` | 245 | 7 | 0 | 2.9% |
| `request_close_issue` | 231 | 8 | 0 | 3.5% |
| `glob` | 230 | 1 | 0 | 0.4% |
| `get_pr_reviews` | 210 | 1 | 0 | 0.5% |
| `update_pr` | 178 | 10 | 0 | 5.6% |
| `create_sub_issue` | 114 | 9 | 0 | 7.9% |
| `search_code` | 112 | 0 | 0 | 0% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `get_workflow_run` | 104 | 11 | 0 | 10.6% |
| `search_issues` | 95 | 0 | 0 | 0% |
| `merge_base_into_branch` | 79 | 7 | 3 | 8.9% |
| `list_prs` | 74 | 0 | 0 | 0% |
| `publish_draft` | 73 | 6 | 0 | 8.2% |
| `launch_sub_agent` | 71 | 3 | 0 | 4.2% |
| `list_workflow_runs` | 67 | 0 | 0 | 0% |
| `delegate` | 55 | 1 | 0 | 1.8% |
| `read_public_thread` | 50 | 0 | 0 | 0% |
| `search_public_issues` | 38 | 0 | 0 | 0% |
| `hand_off_after_ci` | 36 | 1 | 0 | 2.8% |
| `create_root_issue` | 32 | 4 | 0 | 12.5% |
| `sync_branch` | 31 | 8 | 0 | 25.8% |
| `delegate_large` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 29 | 2 | 0 | 6.9% |
| `get_issue_family` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 18 | 7 | 0 | 38.9% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,746 | 66.7% |
| `edit` | 1,801 | 13.7% |
| `verify` | 997 | 7.6% |
| `search` | 968 | 7.4% |
| `open` | 599 | 4.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 426 | 56.5% |
| `testing` | 157 | 20.8% |
| `object-design` | 106 | 14.1% |
| `web-search` | 18 | 2.4% |
| `invariant-shape` | 14 | 1.9% |
| `screenshot` | 14 | 1.9% |
| `environment` | 6 | 0.8% |
| `visual-design` | 5 | 0.7% |
| `reference-repos` | 2 | 0.3% |
| `vector-design` | 2 | 0.3% |
| `agent-prompt-surface` | 1 | 0.1% |
| `diagram` | 1 | 0.1% |
| `pipeline-setup` | 1 | 0.1% |
| `secrets-in-a-check` | 1 | 0.1% |

## Degraded answers

A tool can answer and report that it answered badly — a search that came back unranked, a log that went nowhere. The call succeeded, so it is neither a failure nor a refusal, and it is easy for one of these to run for months with nobody reading it. **Read `last seen` before `reports`**: an old count is a fixed fault. That date is when the session file was last written, which is the run that touched it last and not necessarily the run that reported the problem — so it errs recent.

Nothing reported a problem alongside an answer.

## Never used

Over all time, because something used once a year is still used. Each of these sits in the prompt of every run and returns nothing.

Every declared server has been called at least once.

Skills never loaded:

- `customer-doc`
- `explainer-video`
- `gh-actions-surface`
- `on-demand-audit`
- `post-send-review`
- `project-bootstrap`

## GitHub API calls

### By MCP tool, all records

A `@untrusted` row is counted from a file the run's shell commands can write.

| tool | times called | API calls | per call | by endpoint |
| --- | --- | --- | --- | --- |
| `atomaton-github-mcp/check_merge_readiness` | 190 | 1789 | 9.4 | `api graphql` 236, `pr view` 203, `api repos/:repo/pulls/:n/files` 197, `api repos/:repo/actions/runs` 190, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 190, `api repos/:repo/issues/:n/comments` 190, `api repos/:repo/rules/branches/main` 132, `api repos/:repo/rules/branches/atomaton/issue-543` 46, `api repos/:repo/collaborators/yuma-seno/permission` 12, `api repos/:repo/rules/branches/atomaton/issue-595` 9, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` 4, `api repos/:repo/compare/atomaton/issue-543...980542d20a3395ee4f1de93c93f8693ace63489a` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 3, `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` 3, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` 3, `api repos/:repo/compare/atomaton/issue-543...49df04e88606aa4c1589cd7c0721f42efa253771` 3, `api repos/:repo/compare/atomaton/issue-543...6447ce738f95345af1ce40fd556599ce34dd3f62` 3, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 3, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/compare/main...b782e592325d5e0e923de6b1fc1aee7ae6329c91` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/02f7a02d53f4f1f7d2c1dfa56bc83de9deba9686/check-runs` 2, `api repos/:repo/commits/0744ec51ba189cc8ef8e1d7dfa0d58fee709278c/check-runs` 2, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/1d104842cb064b41ff04c8bee59d5430132913ce/check-runs` 2, `api repos/:repo/commits/1fead6811114f0c3b9e3e7a58e2449d44cb2a352/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` 2, `api repos/:repo/commits/2ca20f745e439af7fc9ba5dbd0734442bb6a23dd/check-runs` 2, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 2, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 2, `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/7d11a86f0b9cb0ffdd023ba784ace0c5dc162f14/check-runs` 2, `api repos/:repo/commits/80eb2749de54cf4b0776614e4ef3e69dae014045/check-runs` 2, `api repos/:repo/commits/8c39a17bfb991e3a0f7a952349062ff386849237/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` 2, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 2, `api repos/:repo/commits/c14ace7ccc0079d15bf341215a8b54a198779191/check-runs` 2, `api repos/:repo/commits/c99d530faea9b7cf26b2cfac9215a9d376439d02/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` 2, `api repos/:repo/commits/d96ff166c1b76c76b1eba515f7287374fda1e0d8/check-runs` 2, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/atomaton/issue-543...1fead6811114f0c3b9e3e7a58e2449d44cb2a352` 2, `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` 2, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 2, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 2, `api repos/:repo/compare/atomaton/issue-543...80eb2749de54cf4b0776614e4ef3e69dae014045` 2, `api repos/:repo/compare/atomaton/issue-543...9e9d97adf5567f3d19fc8902b4849759011b1d2f` 2, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 2, `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` 2, `api repos/:repo/compare/atomaton/issue-543...c99d530faea9b7cf26b2cfac9215a9d376439d02` 2, `api repos/:repo/compare/atomaton/issue-543...d906d5e07a71b43bd43c86fbb99be8567d1f5e3d` 2, `api repos/:repo/compare/atomaton/issue-543...d96ff166c1b76c76b1eba515f7287374fda1e0d8` 2, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 2, `api repos/:repo/compare/atomaton/issue-595...7d11a86f0b9cb0ffdd023ba784ace0c5dc162f14` 2, `api repos/:repo/compare/main...02f7a02d53f4f1f7d2c1dfa56bc83de9deba9686` 2, `api repos/:repo/compare/main...0744ec51ba189cc8ef8e1d7dfa0d58fee709278c` 2, `api repos/:repo/compare/main...1d104842cb064b41ff04c8bee59d5430132913ce` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...2ca20f745e439af7fc9ba5dbd0734442bb6a23dd` 2, `api repos/:repo/compare/main...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...8c39a17bfb991e3a0f7a952349062ff386849237` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...c14ace7ccc0079d15bf341215a8b54a198779191` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/0004e96c893748972cd1a9f5c8bf864591c9be2d/check-runs` 1, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/04ccfb2eb75f64bc9386f9515f3616879b445bfa/check-runs` 1, `api repos/:repo/commits/05a3df2d574a3014e62aa38258661804e33375db/check-runs` 1, `api repos/:repo/commits/08ce1e538bed2d170c556e46d5c699a533d79256/check-runs` 1, `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/18ce6ad231b9caba1509c8400d78818453b2caee/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/224cdac1560310e6f6838bc7ce892de2d5b38053/check-runs` 1, `api repos/:repo/commits/2803ff09342349bae1fa7e82e75092d0691f67e3/check-runs` 1, `api repos/:repo/commits/2a9b58beab9c0d251bada9361b24c2e03f44a141/check-runs` 1, `api repos/:repo/commits/2b2b343c0e51b4d4f469184217e36a4a6d42c7c2/check-runs` 1, `api repos/:repo/commits/2f0c3f65c2c3f8563209ad725147c9a4a09bc6f8/check-runs` 1, `api repos/:repo/commits/333a7acd2a101da3d26252208cdaeedd523eec0e/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3abffd16a4a88cd6b907f4280bbf63406cfa5cd2/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/3f8ee16169be0ad7a295953f964597dadd94ebd8/check-runs` 1, `api repos/:repo/commits/450f9c54bb90bd886c0dff40387e07c184b1bb36/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/4f7ed5ef12f40b9ac5b9461d9359d06fd9b2218a/check-runs` 1, `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5460134316efdbb2b5a4eae6e349061118464cdb/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/62310fc903967214ce6bde1501048d9f714c5954/check-runs` 1, `api repos/:repo/commits/6531865019991e661dd766066568f98f70ae8e60/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/69f14554aed591a19bf3a6b8bf4cdc441bc58558/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/6a92e857cb02c076c23d4a08566f974ab38eb707/check-runs` 1, `api repos/:repo/commits/6b65cb32927bb378cde1c493817e74f4668f96f0/check-runs` 1, `api repos/:repo/commits/6c62840e04fd57dbb98073e121c4969aef82c9ac/check-runs` 1, `api repos/:repo/commits/6d5a88a110e3066a7e5c5fab2484c513a350dcf2/check-runs` 1, `api repos/:repo/commits/7298bd55930ab455dcf26d99aa2b73fdff8a712d/check-runs` 1, `api repos/:repo/commits/74c1a4b4def7cd8f9d55d49c93f03df98ff3539e/check-runs` 1, `api repos/:repo/commits/76805c859d7cbdff6e957202fc32be5e9998a43b/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/7928f5a655e676a4b1a4c6cab6b71711f0686f2c/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/88da4faa44a55287861d4353a9fcaf0880db9475/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/8c33e60a4fbe7061b3acc637ad65f7749f1275db/check-runs` 1, `api repos/:repo/commits/8e1d99207c1b22caa8bab0f7511679e59e1f909e/check-runs` 1, `api repos/:repo/commits/9117181ce32dc46a1b5591f1fd9c76f369650a79/check-runs` 1, `api repos/:repo/commits/916df5b9632d74265a045e6db1429dcf2c52f96f/check-runs` 1, `api repos/:repo/commits/9685ef78f22c9b6144a3c63a6b0d012abbb482a5/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/9d354c190eef163620183ea1781dd93bb6acc43b/check-runs` 1, `api repos/:repo/commits/9f4f0460e0a86fd66216955d9d77f2d03b25b660/check-runs` 1, `api repos/:repo/commits/a0ed245a1f8a7b8ac2420c86e893d80c232f34a8/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a3cd5707f00208bf37a90d1c7acfbc4a15d88074/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a75c897021cba73c5c14bf7e69cc4db4dc838c47/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/ae6819d2ac9d349a9a3a7f39723fb6a1fd105545/check-runs` 1, `api repos/:repo/commits/b094fbb6fefcaaf8ac5450568a99ad783fc42d85/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/b8d0d71a72657cd9dc5aa1be6fafac1df465d9b6/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c186a96b036586c9833dd2c41f1e9ded23e4e990/check-runs` 1, `api repos/:repo/commits/c25058220060df13c3fe040fab697b5a0c442ae3/check-runs` 1, `api repos/:repo/commits/c2d93476a08e6bf5c696983402a3295714826949/check-runs` 1, `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cbe7b74beb4fd93d3803d59f196cd8de4be2557c/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db753ad58e932c287ca3de9d00b0795a64d29c27/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/decbde6a4d587e92e8e60f570f200fedc2934669/check-runs` 1, `api repos/:repo/commits/e157c31df203506f6f59831add2c13d34cc5d419/check-runs` 1, `api repos/:repo/commits/e289728e2c7355c72deeb58dbc465619d7211a35/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/eebfb753f76225557b577dec879886e53c5f97f4/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/ef34fb76156f1a52ce0e99a6f92f95416ff717c9/check-runs` 1, `api repos/:repo/commits/f1f49118c6d826f48c1d6796199f0491d16591ac/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/f9a17d8ad1c919ea33d245775f7fc8a86a31f33c/check-runs` 1, `api repos/:repo/commits/faf3a3cdf6631ea72038d3e83cca678f5d32376f/check-runs` 1, `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` 1, `api repos/:repo/commits/fe35b03be1f8cd1da46086e1b2c3b53f4d183b99/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/atomaton/issue-543...115b3c5244e0a69696b8574b5aedc223014c384e` 1, `api repos/:repo/compare/atomaton/issue-543...2b2b343c0e51b4d4f469184217e36a4a6d42c7c2` 1, `api repos/:repo/compare/atomaton/issue-543...333a7acd2a101da3d26252208cdaeedd523eec0e` 1, `api repos/:repo/compare/atomaton/issue-543...494e0b0d8941f4d33f38380587ae98dd79b61f34` 1, `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` 1, `api repos/:repo/compare/atomaton/issue-543...decbde6a4d587e92e8e60f570f200fedc2934669` 1, `api repos/:repo/compare/atomaton/issue-595...05a3df2d574a3014e62aa38258661804e33375db` 1, `api repos/:repo/compare/atomaton/issue-595...2a9b58beab9c0d251bada9361b24c2e03f44a141` 1, `api repos/:repo/compare/atomaton/issue-595...4f7ed5ef12f40b9ac5b9461d9359d06fd9b2218a` 1, `api repos/:repo/compare/atomaton/issue-595...6a92e857cb02c076c23d4a08566f974ab38eb707` 1, `api repos/:repo/compare/atomaton/issue-595...6b65cb32927bb378cde1c493817e74f4668f96f0` 1, `api repos/:repo/compare/atomaton/issue-595...74c1a4b4def7cd8f9d55d49c93f03df98ff3539e` 1, `api repos/:repo/compare/atomaton/issue-595...9685ef78f22c9b6144a3c63a6b0d012abbb482a5` 1, `api repos/:repo/compare/main...0004e96c893748972cd1a9f5c8bf864591c9be2d` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...04ccfb2eb75f64bc9386f9515f3616879b445bfa` 1, `api repos/:repo/compare/main...08ce1e538bed2d170c556e46d5c699a533d79256` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...18ce6ad231b9caba1509c8400d78818453b2caee` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...224cdac1560310e6f6838bc7ce892de2d5b38053` 1, `api repos/:repo/compare/main...2803ff09342349bae1fa7e82e75092d0691f67e3` 1, `api repos/:repo/compare/main...2f0c3f65c2c3f8563209ad725147c9a4a09bc6f8` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3abffd16a4a88cd6b907f4280bbf63406cfa5cd2` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...3f8ee16169be0ad7a295953f964597dadd94ebd8` 1, `api repos/:repo/compare/main...450f9c54bb90bd886c0dff40387e07c184b1bb36` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50b142f0272d90847e43a7f96f86a1c23f3949c3` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5460134316efdbb2b5a4eae6e349061118464cdb` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...62310fc903967214ce6bde1501048d9f714c5954` 1, `api repos/:repo/compare/main...6531865019991e661dd766066568f98f70ae8e60` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...69f14554aed591a19bf3a6b8bf4cdc441bc58558` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...6c62840e04fd57dbb98073e121c4969aef82c9ac` 1, `api repos/:repo/compare/main...6d5a88a110e3066a7e5c5fab2484c513a350dcf2` 1, `api repos/:repo/compare/main...7298bd55930ab455dcf26d99aa2b73fdff8a712d` 1, `api repos/:repo/compare/main...76805c859d7cbdff6e957202fc32be5e9998a43b` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...7928f5a655e676a4b1a4c6cab6b71711f0686f2c` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...88da4faa44a55287861d4353a9fcaf0880db9475` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...8c33e60a4fbe7061b3acc637ad65f7749f1275db` 1, `api repos/:repo/compare/main...8e1d99207c1b22caa8bab0f7511679e59e1f909e` 1, `api repos/:repo/compare/main...9117181ce32dc46a1b5591f1fd9c76f369650a79` 1, `api repos/:repo/compare/main...916df5b9632d74265a045e6db1429dcf2c52f96f` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...9d354c190eef163620183ea1781dd93bb6acc43b` 1, `api repos/:repo/compare/main...9f4f0460e0a86fd66216955d9d77f2d03b25b660` 1, `api repos/:repo/compare/main...a0ed245a1f8a7b8ac2420c86e893d80c232f34a8` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a3cd5707f00208bf37a90d1c7acfbc4a15d88074` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a75c897021cba73c5c14bf7e69cc4db4dc838c47` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...ae6819d2ac9d349a9a3a7f39723fb6a1fd105545` 1, `api repos/:repo/compare/main...b094fbb6fefcaaf8ac5450568a99ad783fc42d85` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...b8d0d71a72657cd9dc5aa1be6fafac1df465d9b6` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c186a96b036586c9833dd2c41f1e9ded23e4e990` 1, `api repos/:repo/compare/main...c25058220060df13c3fe040fab697b5a0c442ae3` 1, `api repos/:repo/compare/main...c2d93476a08e6bf5c696983402a3295714826949` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cbe7b74beb4fd93d3803d59f196cd8de4be2557c` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db753ad58e932c287ca3de9d00b0795a64d29c27` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e157c31df203506f6f59831add2c13d34cc5d419` 1, `api repos/:repo/compare/main...e289728e2c7355c72deeb58dbc465619d7211a35` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...eebfb753f76225557b577dec879886e53c5f97f4` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...ef34fb76156f1a52ce0e99a6f92f95416ff717c9` 1, `api repos/:repo/compare/main...f1f49118c6d826f48c1d6796199f0491d16591ac` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/compare/main...f9a17d8ad1c919ea33d245775f7fc8a86a31f33c` 1, `api repos/:repo/compare/main...faf3a3cdf6631ea72038d3e83cca678f5d32376f` 1, `api repos/:repo/compare/main...fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf` 1, `api repos/:repo/compare/main...fe35b03be1f8cd1da46086e1b2c3b53f4d183b99` 1, `run list` 1 |
| `atomaton-github-mcp/commit_and_push` | 133 | 1615 | 12.1 | `api repos/:repo/issues/:n` 414, `api repos/:repo/issues/:n/comments` 384, `api graphql` 316, `pr list` 133, `api repos/:repo/pulls/:n/files` 80, `run list` 77, `workflow run` 77, `api repos/:repo/collaborators/yuma-seno/permission` 45, `api repos/:repo/actions/runs/:n/jobs` 16, `api repos/:repo/pulls` 10, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 8, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-603` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-639` 2, `api repos/:repo/git/refs` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-582` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-583` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-585` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-589` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-591` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-596` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-597` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-599` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-602` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-606` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-608` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-611` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-612` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-618` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-619` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-622` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-627` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-632` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-633` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-637` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-640` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-642` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-648` 1 |
| `atomaton-github-mcp/merge_pr` | 52 | 1569 | 30.2 | `api repos/:repo/issues/:n/comments` 407, `api repos/:repo/issues/:n` 345, `api graphql` 294, `workflow run` 63, `pr view` 48, `api repos/:repo/actions/runs` 46, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 46, `api repos/:repo/pulls/:n/files` 46, `api repos/:repo/rules/branches/main` 36, `api repos/:repo/pulls` 26, `pr merge` 26, `api repos/:repo/collaborators/yuma-seno/permission` 21, `issue comment` 20, `workflow view` 17, `api repos/:repo/rules/branches/atomaton/issue-543` 7, `api repos/:repo/git/refs/heads/atomaton/issue-639` 2, `api repos/:repo/rules/branches/atomaton/issue-595` 2, `api repos/:repo/commits/04ccfb2eb75f64bc9386f9515f3616879b445bfa/check-runs` 1, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/18ce6ad231b9caba1509c8400d78818453b2caee/check-runs` 1, `api repos/:repo/commits/224cdac1560310e6f6838bc7ce892de2d5b38053/check-runs` 1, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 1, `api repos/:repo/commits/333a7acd2a101da3d26252208cdaeedd523eec0e/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/3f8ee16169be0ad7a295953f964597dadd94ebd8/check-runs` 1, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 1, `api repos/:repo/commits/450f9c54bb90bd886c0dff40387e07c184b1bb36/check-runs` 1, `api repos/:repo/commits/5460134316efdbb2b5a4eae6e349061118464cdb/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/6531865019991e661dd766066568f98f70ae8e60/check-runs` 1, `api repos/:repo/commits/6a92e857cb02c076c23d4a08566f974ab38eb707/check-runs` 1, `api repos/:repo/commits/6b65cb32927bb378cde1c493817e74f4668f96f0/check-runs` 1, `api repos/:repo/commits/6d5a88a110e3066a7e5c5fab2484c513a350dcf2/check-runs` 1, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 1, `api repos/:repo/commits/76805c859d7cbdff6e957202fc32be5e9998a43b/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9d354c190eef163620183ea1781dd93bb6acc43b/check-runs` 1, `api repos/:repo/commits/9f4f0460e0a86fd66216955d9d77f2d03b25b660/check-runs` 1, `api repos/:repo/commits/a0ed245a1f8a7b8ac2420c86e893d80c232f34a8/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 1, `api repos/:repo/commits/a3cd5707f00208bf37a90d1c7acfbc4a15d88074/check-runs` 1, `api repos/:repo/commits/a75c897021cba73c5c14bf7e69cc4db4dc838c47/check-runs` 1, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/ae6819d2ac9d349a9a3a7f39723fb6a1fd105545/check-runs` 1, `api repos/:repo/commits/b8d0d71a72657cd9dc5aa1be6fafac1df465d9b6/check-runs` 1, `api repos/:repo/commits/c14ace7ccc0079d15bf341215a8b54a198779191/check-runs` 1, `api repos/:repo/commits/c25058220060df13c3fe040fab697b5a0c442ae3/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cbe7b74beb4fd93d3803d59f196cd8de4be2557c/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/db753ad58e932c287ca3de9d00b0795a64d29c27/check-runs` 1, `api repos/:repo/commits/e289728e2c7355c72deeb58dbc465619d7211a35/check-runs` 1, `api repos/:repo/commits/eebfb753f76225557b577dec879886e53c5f97f4/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/ef34fb76156f1a52ce0e99a6f92f95416ff717c9/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 1, `api repos/:repo/commits/fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 1, `api repos/:repo/compare/atomaton/issue-543...333a7acd2a101da3d26252208cdaeedd523eec0e` 1, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 1, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 1, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 1, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 1, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 1, `api repos/:repo/compare/atomaton/issue-595...6a92e857cb02c076c23d4a08566f974ab38eb707` 1, `api repos/:repo/compare/atomaton/issue-595...6b65cb32927bb378cde1c493817e74f4668f96f0` 1, `api repos/:repo/compare/main...04ccfb2eb75f64bc9386f9515f3616879b445bfa` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...18ce6ad231b9caba1509c8400d78818453b2caee` 1, `api repos/:repo/compare/main...224cdac1560310e6f6838bc7ce892de2d5b38053` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...3f8ee16169be0ad7a295953f964597dadd94ebd8` 1, `api repos/:repo/compare/main...450f9c54bb90bd886c0dff40387e07c184b1bb36` 1, `api repos/:repo/compare/main...5460134316efdbb2b5a4eae6e349061118464cdb` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...6531865019991e661dd766066568f98f70ae8e60` 1, `api repos/:repo/compare/main...6d5a88a110e3066a7e5c5fab2484c513a350dcf2` 1, `api repos/:repo/compare/main...76805c859d7cbdff6e957202fc32be5e9998a43b` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9d354c190eef163620183ea1781dd93bb6acc43b` 1, `api repos/:repo/compare/main...9f4f0460e0a86fd66216955d9d77f2d03b25b660` 1, `api repos/:repo/compare/main...a0ed245a1f8a7b8ac2420c86e893d80c232f34a8` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a3cd5707f00208bf37a90d1c7acfbc4a15d88074` 1, `api repos/:repo/compare/main...a75c897021cba73c5c14bf7e69cc4db4dc838c47` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...ae6819d2ac9d349a9a3a7f39723fb6a1fd105545` 1, `api repos/:repo/compare/main...b8d0d71a72657cd9dc5aa1be6fafac1df465d9b6` 1, `api repos/:repo/compare/main...c14ace7ccc0079d15bf341215a8b54a198779191` 1, `api repos/:repo/compare/main...c25058220060df13c3fe040fab697b5a0c442ae3` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cbe7b74beb4fd93d3803d59f196cd8de4be2557c` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...db753ad58e932c287ca3de9d00b0795a64d29c27` 1, `api repos/:repo/compare/main...e289728e2c7355c72deeb58dbc465619d7211a35` 1, `api repos/:repo/compare/main...eebfb753f76225557b577dec879886e53c5f97f4` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...ef34fb76156f1a52ce0e99a6f92f95416ff717c9` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/compare/main...fc3bb4615679a3d3b21eddcaeaa442b2ae54fbdf` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/refs/heads/atomaton/issue-582` 1, `api repos/:repo/git/refs/heads/atomaton/issue-583` 1, `api repos/:repo/git/refs/heads/atomaton/issue-589` 1, `api repos/:repo/git/refs/heads/atomaton/issue-596` 1, `api repos/:repo/git/refs/heads/atomaton/issue-597` 1, `api repos/:repo/git/refs/heads/atomaton/issue-603` 1, `api repos/:repo/git/refs/heads/atomaton/issue-619` 1, `api repos/:repo/git/refs/heads/atomaton/issue-632` 1, `api repos/:repo/git/refs/heads/atomaton/issue-633` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/create_pr` | 56 | 1179 | 21.1 | `api repos/:repo/issues/:n/comments` 290, `api graphql` 255, `api repos/:repo/issues/:n` 218, `api repos/:repo/issues/comments/:n` 56, `api repos/:repo/pulls/:n/files` 55, `api repos/:repo/collaborators` 54, `issue comment` 54, `pr create` 54, `run list` 54, `workflow run` 54, `api repos/:repo/actions/runs/:n/jobs` 15, `api repos/:repo/pulls` 10, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1 |
| `atomaton-github-mcp/get_issue_comments` | 221 | 877 | 4.0 | `api graphql` 656, `issue view` 221 |
| `atomaton-github-mcp/request_close_issue` | 44 | 867 | 19.7 | `api graphql` 320, `api repos/:repo/issues/:n/comments` 211, `api repos/:repo/issues/:n` 138, `issue comment` 54, `issue view` 44, `run list` 20, `api repos/:repo/collaborators/yuma-seno/permission` 15, `issue close` 14, `workflow run` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-582` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-583` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-585` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-589` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-591` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-595` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-596` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-597` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-599` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-602` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-603` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-606` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-608` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-611` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-612` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-618` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-619` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-622` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-627` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-632` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-637` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-639` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-640` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-642` 1 |
| `atomaton-github-mcp/update_pr` | 60 | 594 | 9.9 | `api repos/:repo/issues/:n` 195, `api repos/:repo/issues/:n/comments` 154, `api graphql` 74, `api repos/:repo/collaborators` 57, `pr edit` 57, `pr view` 57 |
| `atomaton-search-mcp/search_issues` | 36 | 421 | 11.7 | `api repos/:repo/issues/:n/comments` 226, `api repos/:repo/issues` 78, `api repos/:repo/issues/:n` 38, `api repos/:repo/issues/comments` 35, `api graphql` 29, `api repos/:repo/collaborators/yuma-seno/permission` 8, `api rate_limit` 7 |
| `atomaton-github-mcp/get_issue` | 90 | 372 | 4.1 | `api graphql` 282, `issue view` 90 |
| `atomaton-github-mcp/get_job_log` | 282 | 282 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 282 |
| `atomaton-github-mcp/hand_off_after_ci` | 32 | 271 | 8.5 | `api repos/:repo/issues/:n` 99, `api repos/:repo/issues/:n/comments` 67, `api graphql` 41, `issue comment` 32, `pr view` 32 |
| `atomaton-github-mcp/get_workflow_run` | 94 | 188 | 2.0 | `api repos/:repo/actions/runs/:n` 94, `api repos/:repo/actions/runs/:n/jobs` 94 |
| `atomaton-mcp-server/launch_sub_agent` | 9 | 159 | 17.7 | `api graphql` 38, `api repos/:repo/issues/:n/comments` 33, `api repos/:repo/issues/:n` 28, `issue comment` 14, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 12, `workflow run` 8, `api repos/:repo/collaborators/yuma-seno/permission` 6, `workflow view` 6, `api repos/:repo/git/ref/heads/atomaton/issue-543` 5, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/git/ref/heads/atomaton/issue-595` 2, `issue edit` 2, `label create` 2, `run list` 1 |
| `atomaton-github-mcp/get_pr` | 152 | 152 | 1.0 | `pr view` 152 |
| `atomaton-github-mcp/merge_base_into_branch` | 25 | 151 | 6.0 | `api repos/:repo/issues/:n/comments` 27, `api graphql` 22, `api repos/:repo/issues/:n` 22, `pr view` 19, `pr list` 14, `api repos/:repo/pulls/:n/files` 11, `run list` 11, `workflow run` 11, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/collaborators/yuma-seno/permission` 7 |
| `atomaton-github-mcp/get_pr_diff` | 126 | 128 | 1.0 | `api repos/:repo/pulls/:n` 126, `api repos/:repo/pulls/:n/files` 2 |
| `atomaton-github-mcp/create_root_issue` | 8 | 127 | 15.9 | `api repos/:repo/issues/:n/comments` 38, `api graphql` 25, `api repos/:repo/issues/:n` 24, `issue list` 12, `api repos/:repo/collaborators` 8, `issue create` 6, `workflow run` 6, `api repos/:repo/issues/:n/labels` 2, `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` 2, `issue comment` 2, `label create` 2 |
| `atomaton-github-mcp/create_sub_issue` | 10 | 118 | 11.8 | `api graphql` 39, `api repos/:repo/issues/:n` 19, `api repos/:repo/issues/:n/comments` 19, `api repos/:repo/collaborators` 10, `issue create` 10, `issue list` 10, `label create` 10, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-attachments-mcp/publish_draft` | 36 | 114 | 3.2 | `api repos/:repo/issues/:n` 39, `api repos/:repo/issues/:n/comments` 33, `api graphql` 30, `api repos/:repo/collaborators/yuma-seno/permission` 12 |
| `atomaton-github-public-mcp/read_public_thread` | 45 | 97 | 2.2 | `api repos/:repo/issues/:n` 45, `api repos/:repo/issues/:n/comments` 45, `api repos/:repo/pulls/:n/reviews` 7 |
| `atomaton-github-mcp/get_pr_reviews` | 71 | 71 | 1.0 | `pr view` 71 |
| `atomaton-github-public-mcp/search_public_issues` | 35 | 70 | 2.0 | `api rate_limit` 35, `api search/issues` 35 |
| `atomaton-github-mcp/edit_sub_issue_body` | 3 | 56 | 18.7 | `api graphql` 18, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 3, `issue edit` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-mcp/list_workflow_runs` | 43 | 43 | 1.0 | `api repos/:repo/actions/runs` 31, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 11, `api repos/:repo/actions/workflows/atomaton-sub-issue-closed.yml/runs` 1 |
| `atomaton-github-mcp/get_branch` | 37 | 37 | 1.0 | `api repos/:repo/branches/atomaton/issue-565` 7, `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/atomaton/issue-543` 5, `api repos/:repo/branches/atomaton/issue-568` 4, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-596` 2, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/atomaton/issue-566` 1, `api repos/:repo/branches/atomaton/issue-640` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/list_prs` | 20 | 31 | 1.6 | `pr list` 20, `api graphql` 11 |
| `atomaton-github-mcp/get_check_runs` | 27 | 27 | 1.0 | `api repos/:repo/commits/atomaton/issue-543/check-runs` 3, `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 2, `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/atomaton/issue-566/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/967b246/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/issue-568/check-runs` 1, `api repos/:repo/commits/atomaton/issue-597/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.56/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.46.5/check-runs` 1, `api repos/:repo/commits/b146f7c/check-runs` 1, `api repos/:repo/commits/b1fd1ff43f2373e064463039c677963b4e95f84c/check-runs` 1, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 1, `api repos/:repo/commits/c33b90e/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1, `api repos/:repo/commits/main/check-runs` 1 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/search_remote_code` | 2 | 12 | 6.0 | `api rate_limit` 7, `search code` 5 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 3152 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 2682 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 883 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 847 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 579 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 141 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 96 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit@untrusted` | 94 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 60 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 59 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 55 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 50 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 23 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 22 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 22 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 21 | 0 | 0.0 |  |
| `atomaton-files-mcp/write@untrusted` | 20 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 18 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 11 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 8 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 609 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 144 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 106 |
| Atomaton Runner | `api graphql` | 98 |
| Atomaton Runner | `pr view` | 33 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 24 |
| Atomaton Runner | `run list` | 23 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 20 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 16 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 16 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 15 |
| Atomaton Runner | `workflow run` | 13 |
| Atomaton Runner | `api rate_limit` | 10 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 10 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 8 |
| Atomaton Runner | `api repos/:repo/commits/f9a17d8ad1c919ea33d245775f7fc8a86a31f33c/check-runs` | 7 |
| Atomaton Runner | `pr list` | 7 |
| Atomaton Runner | `api repos/:repo/collaborators` | 6 |
| Atomaton Runner | `api repos/:repo/commits/e157c31df203506f6f59831add2c13d34cc5d419/check-runs` | 6 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/designs/:n/kokoro-own.mp4.thumb.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/designs/:n/supertonic-a.mp4.thumb.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/designs/:n/supertonic-b.mp4.thumb.png` | 4 |
| Atomaton Runner | `api repos/:repo/compare/main...f9a17d8ad1c919ea33d245775f7fc8a86a31f33c` | 4 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 4 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 4 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...e157c31df203506f6f59831add2c13d34cc5d419` | 3 |
| Atomaton Runner | `issue comment` | 3 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 2 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| Atomaton Runner | `api repos/:repo/commits/1d420ca75d509605514f80a6135464139e3cf361/check-runs` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-648` | 2 |
| Atomaton Runner | `api repos/:repo/commits/f69a92ae9b55bc6be980264ef5bac23876077285/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/compare/main...1d420ca75d509605514f80a6135464139e3cf361` | 1 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Runner | `issue view` | 1 |
| Atomaton Runner | `label create` | 1 |
| Atomaton Runner | `pr create` | 1 |
| **Atomaton Validate PR** | (all) | 452 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 95 |
| Atomaton Validate PR | `pr view` | 46 |
| Atomaton Validate PR | `run list` | 32 |
| Atomaton Validate PR | `release download` | 29 |
| Atomaton Validate PR | `api graphql` | 25 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 24 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 24 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 20 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 19 |
| Atomaton Validate PR | `api repos/:repo/commits/f9a17d8ad1c919ea33d245775f7fc8a86a31f33c/check-runs` | 18 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 17 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 15 |
| Atomaton Validate PR | `workflow run` | 14 |
| Atomaton Validate PR | `api repos/:repo/commits/e157c31df203506f6f59831add2c13d34cc5d419/check-runs` | 13 |
| Atomaton Validate PR | `workflow view` | 9 |
| Atomaton Validate PR | `api repos/:repo/commits/42a76bcc8617e95792c68852e1e94e622e71cdde/check-runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/commits/1d420ca75d509605514f80a6135464139e3cf361/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/compare/6e0a191bb4241e5245b53da3ac42f95235ac99cf...1d420ca75d509605514f80a6135464139e3cf361` | 6 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 5 |
| Atomaton Validate PR | `issue list` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/f69a92ae9b55bc6be980264ef5bac23876077285/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/6e0a191bb4241e5245b53da3ac42f95235ac99cf...42a76bcc8617e95792c68852e1e94e622e71cdde` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/6e0a191bb4241e5245b53da3ac42f95235ac99cf...f69a92ae9b55bc6be980264ef5bac23876077285` | 4 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 3 |
| Atomaton Validate PR | `issue comment` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/1d420ca75d509605514f80a6135464139e3cf361/statuses` | 1 |
| Atomaton Validate PR | `api repos/:repo/commits/f69a92ae9b55bc6be980264ef5bac23876077285/statuses` | 1 |
| **Atomaton Patrol** | (all) | 176 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 77 |
| Atomaton Patrol | `api graphql` | 38 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 10 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 8 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 6 |
| Atomaton Patrol | `run list` | 5 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `api repos/:repo/commits/e157c31df203506f6f59831add2c13d34cc5d419/check-runs` | 2 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `pr view` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Patrol | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Patrol | `api repos/:repo/rules/branches/main` | 1 |
| Atomaton Patrol | `label create` | 1 |
| **Atomaton Check** | (all) | 88 |
| Atomaton Check | `api repos/:repo/issues/:n` | 19 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 17 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 7 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 7 |
| Atomaton Check | `pr view` | 7 |
| Atomaton Check | `run list` | 7 |
| Atomaton Check | `workflow run` | 7 |
| Atomaton Check | `api graphql` | 5 |
| Atomaton Check | `api repos/:repo/collaborators/yuma-seno/permission` | 5 |
| Atomaton Check | `api repos/:repo/commits/e157c31df203506f6f59831add2c13d34cc5d419/check-runs` | 3 |
| Atomaton Check | `api repos/:repo/commits/f9a17d8ad1c919ea33d245775f7fc8a86a31f33c/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/1d420ca75d509605514f80a6135464139e3cf361/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/f69a92ae9b55bc6be980264ef5bac23876077285/check-runs` | 1 |
| **Atomaton Merge Queue** | (all) | 38 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n` | 9 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n/comments` | 8 |
| Atomaton Merge Queue | `api graphql` | 4 |
| Atomaton Merge Queue | `api repos/:repo/pulls/:n/files` | 2 |
| Atomaton Merge Queue | `issue comment` | 2 |
| Atomaton Merge Queue | `pr view` | 2 |
| Atomaton Merge Queue | `api repos/:repo/actions/runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/42a76bcc8617e95792c68852e1e94e622e71cdde/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...42a76bcc8617e95792c68852e1e94e622e71cdde` | 1 |
| Atomaton Merge Queue | `api repos/:repo/merges` | 1 |
| Atomaton Merge Queue | `api repos/:repo/pulls` | 1 |
| Atomaton Merge Queue | `api repos/:repo/rules/branches/main` | 1 |
| Atomaton Merge Queue | `run list` | 1 |
| Atomaton Merge Queue | `workflow run` | 1 |
| **Atomaton Update** | (all) | 19 |
| Atomaton Update | `pr list` | 3 |
| Atomaton Update | `api repos/:repo/issues/:n` | 2 |
| Atomaton Update | `api repos/:repo/issues/:n/comments` | 2 |
| Atomaton Update | `release download` | 2 |
| Atomaton Update | `api rate_limit` | 1 |
| Atomaton Update | `api repos/:repo` | 1 |
| Atomaton Update | `api repos/:repo/contents/.github/workflows/atomaton-pr-entry.yml` | 1 |
| Atomaton Update | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Update | `api repos/:repo/releases/latest` | 1 |
| Atomaton Update | `issue list` | 1 |
| Atomaton Update | `pr create` | 1 |
| Atomaton Update | `pr view` | 1 |
| Atomaton Update | `run list` | 1 |
| Atomaton Update | `workflow run` | 1 |
| **Atomaton PR Closed** | (all) | 16 |
| Atomaton PR Closed | `api repos/:repo/issues/:n` | 6 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/comments` | 3 |
| Atomaton PR Closed | `pr view` | 2 |
| Atomaton PR Closed | `api graphql` | 1 |
| Atomaton PR Closed | `api repos/:repo/commits/1d420ca75d509605514f80a6135464139e3cf361/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton PR Closed | `api repos/:repo/pulls/:n` | 1 |
| Atomaton PR Closed | `api repos/:repo/rules/branches/main` | 1 |
| **Atomaton New Release** | (all) | 4 |
| Atomaton New Release | `api rate_limit` | 1 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `pr list` | 1 |
| Atomaton New Release | `workflow run` | 1 |
| **Atomaton Deploy Entry** | (all) | 0 |

Total: 1402 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2027-01-02 04:00 | 7 | 290 | 47 | Atomaton Manual Comment: 159, Atomaton Patrol: 111, Atomaton Sub-Issue Closed: 18, Atomaton New Release: 2 |
| 2027-01-02 05:00 | 33 | 1278 | 197 | Atomaton Patrol: 146, Atomaton Validate PR: 285, Atomaton Entry: 178, Atomaton Check: 72, Atomaton Runner: 573, Atomaton New Release: 2, Atomaton Manual Comment: 22 |
| 2027-01-02 06:00 | 73 | 2936 | 526 | Atomaton Manual Comment: 379, Atomaton Runner: 1322, Atomaton Entry: 167, Atomaton Deploy: 9, Atomaton Patrol: 240, Atomaton Validate PR: 415, Atomaton Merge Queue: 228, Atomaton Sub-Issue Closed: 63, Atomaton Check: 108, Atomaton New Release: 2, Atomaton PR Closed: 3 |
| 2027-01-02 07:00 | 52 | 1807 | 286 | Atomaton PR Closed: 11, Atomaton Validate PR: 299, Atomaton Merge Queue: 83, Atomaton Check: 101, Atomaton Runner: 957, Atomaton Deploy: 17, Atomaton Deploy Entry: 1, Atomaton Patrol: 291, Atomaton Sub-Issue Closed: 41, Atomaton Manual Comment: 4, Atomaton New Release: 2 |
| 2027-01-02 08:00 | 10 | 370 | 42 | Atomaton Validate PR: 42, Atomaton Check: 9, Atomaton Patrol: 118, Atomaton Entry: 107, Atomaton New Release: 2, Atomaton Deploy: 7, Atomaton Manual Comment: 85 |
| 2027-01-02 09:00 | 43 | 1402 | 247 | Atomaton Validate PR: 452, Atomaton Check: 88, Atomaton Runner: 609, Atomaton Patrol: 176, Atomaton Deploy Entry: 0, Atomaton Update: 19, Atomaton New Release: 4, Atomaton PR Closed: 16, Atomaton Merge Queue: 38 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2027-01-02 04:00 | 4642 / 5000 | 4868 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-02 05:00 | 4843 / 5000 | 4884 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-02 06:00 | 4523 / 5000 | 4712 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-02 07:00 | 4398 / 5000 | 4665 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-02 08:00 | 4711 / 5000 | 4829 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2027-01-02 09:00 | 4592 / 5000 | 4897 / 5000 | 30 / 30 | 10 / 10 | 4977 / 5000 | 4948 / 5000 |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **53276594659#1** |  |  | 135 | 31 | 74 | 20 |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 30 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 29 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api graphql` | 19 |  |  |  |
| 53276594659 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 6 |  |  |  |
| 53276594659 | Atomaton Runner / run | `run list` | 6 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 53276594659 | Atomaton Runner / run | `workflow run` | 4 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 3 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 3 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/commits/f9a17d8ad1c919ea33d245775f7fc8a86a31f33c/check-runs` | 2 |  |  |  |
| 53276594659 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/designs/:n/kokoro-own.mp4.thumb.png` | 1 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/designs/:n/supertonic-a.mp4.thumb.png` | 1 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/designs/:n/supertonic-b.mp4.thumb.png` | 1 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/commits/e157c31df203506f6f59831add2c13d34cc5d419/check-runs` | 1 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/compare/main...f9a17d8ad1c919ea33d245775f7fc8a86a31f33c` | 1 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53276594659 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53276594659 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| **53277812724#1** |  |  | 45 | 10 |  |  |
| 53277812724 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 12 |  |  |  |
| 53277812724 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 53277812724 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 53277812724 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53277812724 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 53277812724 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 53277812724 | Atomaton Validate PR / validate | `api repos/:repo/commits/f9a17d8ad1c919ea33d245775f7fc8a86a31f33c/check-runs` | 2 |  |  |  |
| 53277812724 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53277812724 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53277812724 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53277812724 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53277812724 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 53277812724 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53277854896#1** |  |  | 19 | 1 |  |  |
| 53277854896 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53277854896 | Atomaton Validate PR / machinery | `api repos/:repo/compare/6e0a191bb4241e5245b53da3ac42f95235ac99cf...1d420ca75d509605514f80a6135464139e3cf361` | 1 |  |  |  |
| 53277854896 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 53277854896 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53277854896 | Atomaton Validate PR / validate | `api repos/:repo/commits/1d420ca75d509605514f80a6135464139e3cf361/check-runs` | 2 |  |  |  |
| 53277854896 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53277854896 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53277854896 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53277854896 | Atomaton Validate PR / validate | `api repos/:repo/compare/6e0a191bb4241e5245b53da3ac42f95235ac99cf...1d420ca75d509605514f80a6135464139e3cf361` | 1 |  |  |  |
| 53277854896 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53277854896 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53277854896 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 53277854896 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53277854896 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53277967559#1** |  |  | 18 | 1 |  |  |
| 53277967559 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53277967559 | Atomaton Validate PR / machinery | `api repos/:repo/compare/6e0a191bb4241e5245b53da3ac42f95235ac99cf...1d420ca75d509605514f80a6135464139e3cf361` | 1 |  |  |  |
| 53277967559 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 53277967559 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53277967559 | Atomaton Validate PR / validate | `api repos/:repo/commits/1d420ca75d509605514f80a6135464139e3cf361/check-runs` | 2 |  |  |  |
| 53277967559 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53277967559 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53277967559 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53277967559 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53277967559 | Atomaton Validate PR / validate | `api repos/:repo/compare/6e0a191bb4241e5245b53da3ac42f95235ac99cf...1d420ca75d509605514f80a6135464139e3cf361` | 1 |  |  |  |
| 53277967559 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53277967559 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53277967559 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| **53278013815#1** |  |  | 9 | 0 |  |  |
| 53278013815 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53278013815 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53278013815 | Atomaton Check / signal-validation | `api repos/:repo/commits/1d420ca75d509605514f80a6135464139e3cf361/check-runs` | 1 |  |  |  |
| 53278013815 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53278013815 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53278013815 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53278013815 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53278013815 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53277443165#1** |  |  | 88 | 17 | 70 | 30 |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 20 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 16 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api graphql` | 8 |  |  |  |
| 53277443165 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 53277443165 | Atomaton Runner / run | `run list` | 4 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 3 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 3 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/commits/1d420ca75d509605514f80a6135464139e3cf361/check-runs` | 2 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 53277443165 | Atomaton Runner / run | `workflow run` | 2 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/commits/f69a92ae9b55bc6be980264ef5bac23876077285/check-runs` | 1 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/compare/main...1d420ca75d509605514f80a6135464139e3cf361` | 1 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53277443165 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53277443165 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 53277443165 | Atomaton Runner / run | `issue view` | 1 |  |  |  |
| 53277443165 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 53277443165 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **53278187807#1** |  |  | 9 | 1 |  |  |
| 53278187807 | Atomaton Validate PR / validate | `api repos/:repo/commits/f9a17d8ad1c919ea33d245775f7fc8a86a31f33c/check-runs` | 2 |  |  |  |
| 53278187807 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53278187807 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53278187807 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53278187807 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53278187807 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 53278187807 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53278187807 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53278266981#1** |  |  | 14 | 0 |  |  |
| 53278266981 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53278266981 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53278266981 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53278266981 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53278266981 | Atomaton Check / signal-validation | `api graphql` | 1 |  |  |  |
| 53278266981 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53278266981 | Atomaton Check / signal-validation | `api repos/:repo/commits/f9a17d8ad1c919ea33d245775f7fc8a86a31f33c/check-runs` | 1 |  |  |  |
| 53278266981 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53278266981 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53278266981 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53278266981 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53278357602#1** |  |  | 49 | 13 |  |  |
| 53278357602 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53278357602 | Atomaton Validate PR / machinery | `api repos/:repo/compare/6e0a191bb4241e5245b53da3ac42f95235ac99cf...1d420ca75d509605514f80a6135464139e3cf361` | 1 |  |  |  |
| 53278357602 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 12 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `api graphql` | 4 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `api repos/:repo/commits/1d420ca75d509605514f80a6135464139e3cf361/check-runs` | 2 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `api repos/:repo/commits/1d420ca75d509605514f80a6135464139e3cf361/statuses` | 1 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `api repos/:repo/compare/6e0a191bb4241e5245b53da3ac42f95235ac99cf...1d420ca75d509605514f80a6135464139e3cf361` | 1 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 53278357602 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53278442422#1** |  |  | 8 | 1 |  |  |
| 53278442422 | Atomaton Validate PR / validate | `api repos/:repo/commits/f9a17d8ad1c919ea33d245775f7fc8a86a31f33c/check-runs` | 2 |  |  |  |
| 53278442422 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53278442422 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53278442422 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53278442422 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53278442422 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53278442422 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **53277926282#1** |  |  | 129 | 37 | 70 | 31 |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 24 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api graphql` | 21 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 21 |  |  |  |
| 53277926282 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 5 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 5 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/commits/f9a17d8ad1c919ea33d245775f7fc8a86a31f33c/check-runs` | 5 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 5 |  |  |  |
| 53277926282 | Atomaton Runner / run | `run list` | 4 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/compare/main...f9a17d8ad1c919ea33d245775f7fc8a86a31f33c` | 3 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 53277926282 | Atomaton Runner / run | `workflow run` | 3 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/designs/:n/kokoro-own.mp4.thumb.png` | 1 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/designs/:n/supertonic-a.mp4.thumb.png` | 1 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/designs/:n/supertonic-b.mp4.thumb.png` | 1 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 1 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53277926282 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53277926282 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **53278647073#1** |  |  | 19 | 7 |  |  |
| 53278647073 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 7 |  |  |  |
| 53278647073 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 53278647073 | Atomaton Validate PR / validate | `api repos/:repo/commits/f9a17d8ad1c919ea33d245775f7fc8a86a31f33c/check-runs` | 2 |  |  |  |
| 53278647073 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53278647073 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53278647073 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53278647073 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53278647073 | Atomaton Validate PR / validate | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 53278647073 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **53278902686#1** |  |  | 78 | 0 | 82 | 5 |
| 53278902686 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53278902686 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 69 |  |  |  |
| 53278902686 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 3 |  |  |  |
| 53278902686 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53278902686 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53278902686 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53278834781#1** |  |  | 9 | 1 |  |  |
| 53278834781 | Atomaton Validate PR / validate | `api repos/:repo/commits/f9a17d8ad1c919ea33d245775f7fc8a86a31f33c/check-runs` | 2 |  |  |  |
| 53278834781 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53278834781 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53278834781 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53278834781 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53278834781 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 53278834781 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53278834781 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53279366783#1** |  |  | 16 | 1 |  |  |
| 53279366783 | Atomaton PR Closed / freeze-guard | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53279366783 | Atomaton PR Closed / freeze-guard | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53279366783 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53279366783 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53279366783 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/pulls/:n` | 1 |  |  |  |
| 53279366783 | Atomaton PR Closed / reinvoke-origin-agent | `pr view` | 1 |  |  |  |
| 53279366783 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53279366783 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/commits/1d420ca75d509605514f80a6135464139e3cf361/check-runs` | 1 |  |  |  |
| 53279366783 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 53279366783 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53279366783 | Atomaton PR Closed / strip-turn-labels | `pr view` | 1 |  |  |  |
| 53279366783 | Atomaton PR Closed / stop-run | `api graphql` | 1 |  |  |  |
| **53279423417#1** |  |  | 13 | 1 |  |  |
| 53279423417 | Atomaton Validate PR / validate | `api repos/:repo/commits/42a76bcc8617e95792c68852e1e94e622e71cdde/check-runs` | 2 |  |  |  |
| 53279423417 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53279423417 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53279423417 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53279423417 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53279423417 | Atomaton Validate PR / validate | `api repos/:repo/compare/6e0a191bb4241e5245b53da3ac42f95235ac99cf...42a76bcc8617e95792c68852e1e94e622e71cdde` | 1 |  |  |  |
| 53279423417 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53279423417 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53279423417 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| 53279423417 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53279423417 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53279462096#1** |  |  | 11 | 1 |  |  |
| 53279462096 | Atomaton Validate PR / validate | `api repos/:repo/commits/42a76bcc8617e95792c68852e1e94e622e71cdde/check-runs` | 2 |  |  |  |
| 53279462096 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53279462096 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53279462096 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53279462096 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53279462096 | Atomaton Validate PR / validate | `api repos/:repo/compare/6e0a191bb4241e5245b53da3ac42f95235ac99cf...42a76bcc8617e95792c68852e1e94e622e71cdde` | 1 |  |  |  |
| 53279462096 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53279462096 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53279462096 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| **53279595644#1** |  |  | 11 | 1 |  |  |
| 53279595644 | Atomaton Validate PR / validate | `api repos/:repo/commits/42a76bcc8617e95792c68852e1e94e622e71cdde/check-runs` | 2 |  |  |  |
| 53279595644 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53279595644 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53279595644 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53279595644 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53279595644 | Atomaton Validate PR / validate | `api repos/:repo/compare/6e0a191bb4241e5245b53da3ac42f95235ac99cf...42a76bcc8617e95792c68852e1e94e622e71cdde` | 1 |  |  |  |
| 53279595644 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53279595644 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53279595644 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| **53279885554#1** |  |  | 45 | 11 |  |  |
| 53279885554 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 53279885554 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 53279885554 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 53279885554 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53279885554 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 53279885554 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 53279885554 | Atomaton Validate PR / validate | `api repos/:repo/commits/42a76bcc8617e95792c68852e1e94e622e71cdde/check-runs` | 2 |  |  |  |
| 53279885554 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53279885554 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53279885554 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53279885554 | Atomaton Validate PR / validate | `api repos/:repo/compare/6e0a191bb4241e5245b53da3ac42f95235ac99cf...42a76bcc8617e95792c68852e1e94e622e71cdde` | 1 |  |  |  |
| 53279885554 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53279885554 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| 53279885554 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53280501864#1** |  |  | 38 | 9 |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n` | 9 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n/comments` | 8 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `api graphql` | 4 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `issue comment` | 2 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `pr view` | 2 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `api repos/:repo/commits/42a76bcc8617e95792c68852e1e94e622e71cdde/check-runs` | 1 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `api repos/:repo/compare/main...42a76bcc8617e95792c68852e1e94e622e71cdde` | 1 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `api repos/:repo/merges` | 1 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 1 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `run list` | 1 |  |  |  |
| 53280501864 | Atomaton Merge Queue / advance | `workflow run` | 1 |  |  |  |

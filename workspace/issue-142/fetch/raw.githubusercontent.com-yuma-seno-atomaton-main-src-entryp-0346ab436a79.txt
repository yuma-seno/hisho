/**
 * pr-write.ts — opening a pull request, replacing the body of one that already exists,
 * and amending this repository's own machinery on the base branch. The first two compose
 * a body through `composePrBody` below, so that a pull request body has one shape; all
 * three refuse through `bodies.ts`, and all three leave the branch to `git.ts`.
 */

import { gh, gitRun } from "../../../../../adapters/github/gh.ts";
import { getBaseBranch } from "../../../../../adapters/runner/config.ts";
import { resolveNotify } from "../../../../../adapters/github/notify.ts";
import { logDispatch, logOp } from "../../../../../adapters/runner/ops-log.ts";
import { report } from "../../../../../adapters/mcp/mcp-report.ts";
import { HOLD_TAG, NOTIFY_TAG, ORIGIN_AGENT_TAG, PARENT_ISSUE_TAG, proseOnly, withLLMContext } from "../../../../../adapters/github/tags.ts";
import { AGENT_NAME_PATTERN } from "../../../../../domain/work/agent-name.ts";
import { partOfLine } from "../../../../../domain/work/issue-links.ts";
import { turnCommentBody } from "../../../../../adapters/github/turn-comment.ts";
import { endingIdentity } from "../../../lib/turn-identity.ts";
import { postTurnComment, postTurnCommentDetailed, recordEndingComment } from "../../../../../adapters/github/ending-comment.ts";
import { z, type McpToolResult } from "../../../../../adapters/mcp/mcp-tool.ts";
import { isAttended, unattendedNotice } from "../../../../../domain/work/unattended-pull-request.ts";
import { resolveBranch, stackedPrBase } from "../../../../../adapters/github/branch-placement.ts";
import { readOriginBranch } from "../../../../../adapters/github/branch-reads.ts";
import { readPullRequestOrThrow } from "../../../../../adapters/github/pull-request.ts";
import { isPrRun, nodeNumber, refusePrRun } from "../../../../../adapters/runner/run-node.ts";
import { agentResolver, unresolvedAddresseeRefusal } from "../../../../../adapters/runner/agent-definitions.ts";
import { acceptedAddressee, writtenName } from "../../../../../domain/work/addressee.ts";
import { dispatchPrValidation } from "../../../../../adapters/actions/dispatch-targets.ts";
import { amendBranchName, amendPathProblem, baseEditPrBody, editedText } from "../../../../../domain/machinery/base-edit.ts";
import { buildCommitOnBase, fetchBaseTip, pushCommit, readBaseFile, type StagedFile } from "../../../../../adapters/github/base-edit.ts";
import { commentOnVerified, commentOnWithId } from "../../../../../adapters/github/comments.ts";
import { log, REPO, mcpFail, CREATE_PR_SCHEMA, OPEN_BASE_EDIT_PR_SCHEMA, UPDATE_PR_SCHEMA } from "./plumbing.ts";
import { notifyTagPrefix, refuseClosingKeywords, refuseCommandLines, withCheckedMentions } from "./bodies.ts";

/**
 * The lines of a pull request body that Atomaton wrote rather than the caller.
 *
 * Each one is read by somebody: the `/<agent>` line names who reviews
 * (`extract-directive.ts`), the parent-issue tag is the link every reader prefers
 * (`parse-pr-metadata.ts`, `issue-links.ts`), the origin-agent tag is who a rejection is
 * routed back to (`dispatch-targets.ts`), the notify tag is who is told when this
 * concludes, `Part of #N` is the same link written out for a person, and the
 * `Opened by` footnote is who did the work, where a person can see it (#215).
 *
 * `parent` carries the tag and the `Part of #N` line together because they are one
 * fact: `create_pr` writes both from one number or neither, and a body where they named
 * different issues would be a body two readers read differently.
 */
interface PrBodyFurniture {
  /** The agent named as reviewer, without its slash. */
  reviewer?: string;
  /** The issue this pull request delivers. */
  parent?: number;
  /** The agent that opened the pull request. */
  originAgent?: string;
  /** Who hears about it when this concludes. */
  notify?: string;
  /** What goes between `_Opened by ` and `_`. */
  openedBy?: string;
}

/**
 * An agent's text with the machinery's own lines around it, in ONE order.
 *
 * Both writers come through here — `create_pr` composing a new body, `update_pr`
 * re-composing an existing one around new text — because a second composition is the
 * pair that drifts, and that drift would be invisible: both bodies read fine, and one
 * of the two readers of a tag finds it in one place and not in the other.
 *
 * The order is the one a reader of the pull request needs: the directive first,
 * because that is where a directive is read from; then the tags and the `Part of #N`
 * line; then the agent's own text; then the `Opened by` footnote, below the work.
 */
function composePrBody(text: string, furniture: PrBodyFurniture): string {
  const reviewer = furniture.reviewer ? `/${furniture.reviewer}\n\n` : "";
  const parentTag = furniture.parent === undefined ? "" : `${PARENT_ISSUE_TAG.write(furniture.parent)}\n`;
  const originAgent = furniture.originAgent ? `${ORIGIN_AGENT_TAG.write(furniture.originAgent)}\n` : "";
  const partOf = furniture.parent === undefined ? "" : `${partOfLine(furniture.parent)}\n`;
  const notify = furniture.notify ? `${NOTIFY_TAG.write(furniture.notify)}\n` : "";
  return `${reviewer}${parentTag}${originAgent}${partOf}${notify}${text}${footnote(furniture.openedBy ?? "")}`;
}

/**
 * Who opened this pull request, as it goes between `_Opened by ` and `_`.
 *
 * The hidden `atomaton:origin-agent` tag above carries the same fact for the
 * machinery, but a tag is invisible in every place a person reads the thread, and
 * the PR body is where "who did this work" is looked for (#215). This line is
 * there for everyone else — and it is the routing input when a review sends the
 * pull request back: the agent `Opened by` names is the one that fixes the
 * findings, which is exactly the agent that opened it.
 *
 * Written for a root-issue pull request as well as a stacked one: who opened the
 * pull request is a fact about the pull request, not about the branch it aims at.
 *
 * Empty when a person or the machinery started this run, which is the ordinary
 * case for a pull request nobody will route back to.
 */
function openedBy(): string {
  const agent = (process.env.AGENT ?? "").trim();
  if (!agent) return "";
  const runUrl = (process.env.ATOMATON_RUN_URL ?? "").trim();
  return runUrl ? `[\`${agent}\`](${runUrl})` : `\`${agent}\``;
}

/**
 * The footnote, in the one place its bytes are decided: below a separator, after the
 * work. `update_pr` reads the opener back out of the body it replaces and renders it
 * here again, so an update carries that fact across rather than re-deriving it from
 * whoever happens to be running now.
 */
function footnote(who: string): string {
  return who ? `\n---\n_Opened by ${who}_\n` : "";
}

/** A `/<agent>` line at the top of a body — what `create_pr` writes from its `reviewer`. */
const REVIEWER_LINE = new RegExp(`^\\/(${AGENT_NAME_PATTERN})[ \\t]*\\r?\\n`);
/** `Part of #N`, the visible copy of `PARENT_ISSUE_TAG`. */
const PART_OF_LINE = /^Part of #(\d+)[ \t]*$/m;
/** The line `footnote` renders, capturing what sits between the underscores. */
const OPENED_BY_LINE = /_Opened by ([^\n]+)_/;

/**
 * Refuse a new body that carries a line `update_pr` is going to write itself.
 *
 * The tags are the machinery's to write, for `notifyTagPrefix`'s reason: an agent that
 * sets one redirects the report of its own work, and a login is a word it can repeat.
 * The `Part of #N` line and the `Opened by` footnote are refused for the other reason —
 * they are already in the body being replaced, and a second copy makes the body say one
 * thing twice. Raw `has`/`test`, not prose-only, the same rule `create_pr` applies to a
 * tag in its draft: a sample of one in a fence still needs a person to look at why it is
 * there (#304).
 */
function refuseFurniture(body: string): void {
  const present = [
    ...(PARENT_ISSUE_TAG.has(body) ? ["a parent-issue tag"] : []),
    ...(NOTIFY_TAG.has(body) ? ["a notify tag"] : []),
    ...(ORIGIN_AGENT_TAG.has(body) ? ["an origin-agent tag"] : []),
    ...(PART_OF_LINE.test(body) ? ["a `Part of #N` line"] : []),
    ...(OPENED_BY_LINE.test(body) ? ["an `Opened by` footnote"] : []),
  ];
  if (present.length === 0) return;
  mcpFail(
    `The new body contains ${present.join(", ")}. \`update_pr\` keeps those from the body it replaces and ` +
      "writes them around yours, so a copy in the new text would be a second one. Pass only the prose that " +
      "changed, and let the machinery keep the rest.",
  );
}

/**
 * The furniture of an existing body, read back into the values `composePrBody` writes
 * from — the inverse of composing it.
 *
 * Prose only, the rule every tag reader applies: a body quoting a tag or a `Part of #N`
 * line in a fenced sample is discussing the machinery rather than speaking as it (#304).
 * The tags are read with `readProse` for the same reason.
 */
function prBodyFurniture(body: string): PrBodyFurniture {
  const prose = proseOnly(body);
  const furniture: PrBodyFurniture = {};
  const reviewer = REVIEWER_LINE.exec(prose);
  if (reviewer) furniture.reviewer = reviewer[1]!;
  // The tag is the fact (`parse-pr-metadata.ts`, `issue-links.ts`); the line beneath it
  // is the same number for a person. Either one alone is enough to keep both.
  const partOf = PART_OF_LINE.exec(prose);
  const parent = PARENT_ISSUE_TAG.readProse(body) ?? (partOf ? Number(partOf[1]) : undefined);
  if (parent !== undefined) furniture.parent = parent;
  const originAgent = ORIGIN_AGENT_TAG.readProse(body);
  if (originAgent) furniture.originAgent = originAgent;
  const notify = NOTIFY_TAG.readProse(body);
  if (notify) furniture.notify = notify;
  const openedByWho = OPENED_BY_LINE.exec(prose);
  if (openedByWho) furniture.openedBy = openedByWho[1]!;
  return furniture;
}

function injectParentIssue(body: string, reviewer: string): string {
  // The node this run sits on. `create_pr` refuses a pull request run before this
  // is reached, so on the only path here the node is the issue the pull request
  // delivers — and the tag below is what `merge_pr`, `issue-links.ts` and
  // `parse-pr-metadata.ts` all read as the same fact.
  const parent = nodeNumber();
  refuseClosingKeywords(body, "pull request body");
  // The reviewer is a tool argument, and the machinery writes the `/<agent>` line
  // itself below. An agent writing one into the body is asking for a run in the one
  // place a reader takes for a request, so it is refused rather than merged with the
  // argument -- two answers to "who reviews this" is the shape this repository keeps
  // finding.
  refuseCommandLines(
    body,
    "pull request body",
    "Pass the agent as the `reviewer` argument instead; the machinery writes the line for you.",
  );
  // The notify tag lands here, at the top of `body`, rather than in the furniture
  // below: `notifyTagPrefix` is the one place an agent-written tag is refused, and it
  // writes the machine's as it goes. `update_pr` has no such prefix to build -- it
  // keeps the tag it finds in the body it is replacing -- so that is the one caller
  // that passes `notify` to `composePrBody`.
  body = notifyTagPrefix(body, "PR") + withCheckedMentions(body);
  const furniture: PrBodyFurniture = { openedBy: openedBy() };
  // The reviewer, as the same line a person would type. Written before the tags so
  // it is the first visible line of the body, which is where a directive is read
  // from -- see `latestRequestOn`. An empty name writes nothing, and the
  // pull request is then left for a person, who is told so below.
  if (reviewer) furniture.reviewer = reviewer;
  if (parent === undefined) return composePrBody(body, furniture);
  if (PARENT_ISSUE_TAG.has(body)) {
    // Raw `has`, not `hasProse` -- the agent's own draft, same rule as `notifyTagPrefix`:
    // the machinery writes the parent tag, and the agent writes none of it, fence
    // included (#304).
    mcpFail("PR body already contains a parent-issue tag; refusing to add another");
  }
  // `Part of #N`, not `Closes #N`, and written the same way for every pull request
  // — stacked or aimed at the default branch — so there is one rule rather than a
  // choice that depends on the base branch.
  //
  // `Closes` closed the issue whenever the base was the default branch, which is
  // not what this line is for: it is here to say which issue the work belongs to.
  // GitHub has no keyword that links without closing, so the answer is to use no
  // keyword at all; the cross-reference `Part of #N` produces is what a person
  // sees, and `PARENT_ISSUE_TAG` is what the machinery reads. Cost, and the
  // pull requests the choice was checked on: #171.
  //
  // Unconditionally, now that `refuseClosingKeywords` above guarantees the agent
  // wrote none of its own — the two now agree instead of one forbidding what the
  // other did.
  //
  // `composePrBody` writes both the tag and the line from this one number.
  furniture.parent = parent;
  const originAgent = (process.env.AGENT ?? "").trim();
  if (originAgent) furniture.originAgent = originAgent;
  return composePrBody(body, furniture);
}

export function createPr(a: z.infer<typeof CREATE_PR_SCHEMA>): McpToolResult {
  const title = a.title;
  let body = a.body ?? "";

  // A pull request is a leaf, so a pull request run does not open another one. The
  // tree is Issue -> sub-Issue -> (single) pull request; a PR run either reviews that
  // pull request or fixes it, and neither adds a node below it. Without this guard a
  // PR run could open a second PR whose base is the first PR's head -- a pull request
  // under a pull request, which is not a shape the tree has.
  //
  // `create_sub_issue` and `launch_sub_agent` refuse on a PR run for the same reason; this
  // is the third tool that could add a child, and it was the one left open.
  if (isPrRun()) {
    refusePrRun(
      "create_pr",
      "Use commit_and_push to push a fix onto this pull request's branch, " +
        "or merge_pr to merge it once its review passes.",
    );
  }

  // Before a single `gh` call: a name nobody can start is refused here, where the
  // caller can still fix it. Accepted, it went into the body as `/<name>`, validation
  // found no agent to hand the pull request to, and the pull request stopped with its
  // checks green and nothing dispatched — the failure was invisible (#820).
  //
  // The resolution is also where the argument becomes a destination: `reviewer` is the
  // name this call writes, and `reviewerAgent` the destination itself. The one case
  // where the name was not checked is a roster nothing could be read from (#823), and
  // `unresolvedAddresseeRefusal` has already said so in the log.
  //
  // `""` is not an unknown name and is never held against the roster (#821): the
  // resolver answers `nobody` for it before the roster is read, so the deliberate
  // hand-over cannot be refused by a check with nothing to look up. The argument is
  // required (#1107), so `""` is reached only by a caller that chose a person --
  // whitespace is the same choice spelled badly, and the resolver trims before it
  // decides.
  const resolution = agentResolver()(a.reviewer);
  const refusal = unresolvedAddresseeRefusal(resolution);
  if (refusal) {
    mcpFail(`${refusal} Pass one of those as \`reviewer\`, or "" to hand the pull request to a person.`);
  }
  const reviewer = writtenName(resolution);
  // What a WRITER may use: the resolved destination, or the name it accepted because
  // the roster could not be read (#823).
  const reviewerAgent = acceptedAddressee(resolution);

  // Where this pull request aims is part of the tree, not a choice. A sub-issue's
  // pull request targets its parent's branch, so the parent's work accumulates in
  // one place and reaches the base as a single reviewed change; anything else
  // targets the configured base branch — how an adopter says where day-to-day work
  // lands, since a repo that develops on `develop` cannot have every agent PR aimed
  // at the default branch. With none set, `gh` targets the default branch.
  const base = stackedPrBase(REPO) ?? getBaseBranch();
  body = injectParentIssue(body, reviewer);
  log(`createPr: title=${JSON.stringify(title)}, base=${JSON.stringify(base)}, REPO=${JSON.stringify(REPO)}`);

  const branch = resolveBranch();
  log(`createPr: resolved branch=${JSON.stringify(branch)}`);

  const worktree = gitRun("status", "--porcelain");
  if (worktree.code) mcpFail(worktree.stderr || worktree.stdout);
  if (worktree.stdout.trim()) {
    mcpFail("Cannot create a PR with uncommitted changes. Call commit_and_push first.");
  }
  const head = gitRun("rev-parse", "HEAD");
  if (head.code) mcpFail(`Cannot resolve local HEAD: ${head.stderr || head.stdout}`);
  const remote = readOriginBranch(branch);
  if (!remote.known) mcpFail(`Cannot inspect remote branch '${branch}': ${remote.why}`);
  if (!remote.present) {
    mcpFail(`Remote branch '${branch}' does not exist. Call commit_and_push before creating the PR.`);
  }
  if (remote.sha !== head.stdout.trim()) {
    mcpFail(
      `Remote branch '${branch}' is not at local HEAD. Call sync_branch and inspect its status; ` +
      `if it reports 'ahead', call commit_and_push before creating the PR.`,
    );
  }

  const cmd = ["pr", "create", "--repo", REPO, "--title", title, "--head", branch];
  if (body) cmd.push("--body", body);
  if (base) cmd.push("--base", base);
  log(`createPr: running gh ${cmd.join(" ")}`);
  const { code, stdout, stderr } = gh(...cmd);
  log(`createPr: gh pr create rc=${code}, out=${JSON.stringify(stdout)}, err=${JSON.stringify(stderr)}`);
  if (code) mcpFail(`gh pr create failed (rc=${code}): ${stderr || stdout}`);

  const num = Number(stdout.trim().split("/").pop());
  if (!Number.isFinite(num)) mcpFail(`gh pr create: unexpected output: ${stdout.slice(0, 300)}`);

  logOp("create_pr", { number: num, title });
  // The reviewer is named by the caller, and the name goes in the BODY rather than
  // into this dispatch. Two reasons, and the second is the one that matters.
  //
  // The body is where the name survives. A dispatch argument is gone the moment the
  // run ends, so a re-validation -- a push, a second CI round -- had nothing to read
  // and fell back to a literal. The body is read every time, by the same reader that
  // resolves a person's `/reviewer` comment.
  //
  // And it makes one mechanism out of two. An agent naming a reviewer and a person
  // typing `/reviewer` are the same request, so they are written the same way and
  // resolved by the same code. `injectParentIssue` below puts the line in.
  //
  // A named agent is written as the line; `""` is the caller's deliberate hand-over to
  // a person, and writes no line at all (#821). Both are real answers: CI runs either
  // way, and the difference is whether anyone is dispatched afterwards. What an empty
  // name did not handle is a person finding out, which is what the notice below is for.
  // Traceability: the reviewer dispatch is fire-and-forget, and (since this call
  // now ends the session immediately, see the returned meta.session_ends below) no
  // further agent text will be posted on the CURRENT issue about this -- record it
  // here explicitly, the same way dispatchSubAgent always confirms its own
  // dispatch with a comment.
  const node = nodeNumber();
  // The `waiting` ending goes up BEFORE the dispatch, and its comment id is the ask
  // the dispatched run claims (#285): the reviewer line in the body is not a
  // comment, so the waiting comment is the only identity the thread can give the
  // request this dispatch fulfils — the ask the run's claim names, the check
  // verifies its wait against, and the ending eventually answers back. That is
  // also why the wait is posted first: a dispatch that has no ask to name is
  // refused, not sent.
  //
  // The `waiting` tag records that this run stopped to wait on a child (the pull
  // request); without it the node's last turn event reverts to the `asked` that
  // started the run, and the aggregation gate reads that as a request nobody took
  // up. It is chosen here rather than inside the wrapper because a comment with no
  // ending is not a turn comment: the failure path below takes this one back and
  // posts a content-free notice instead, because a failed dispatch keeps the
  // session open and a run that continues must not carry the tag. See
  // `domain/work/thread.ts`.
  let waitingCommentId: string | undefined;
  let waitingCommentError: string | undefined;
  /**
   * What could not be confirmed on the pull request, said as a failure once this call has
   * recorded everything else.
   *
   * The hold and the notice are writes the thread is read for, and both used to be
   * attempted rather than confirmed: the hold was a log line on a non-zero exit, and the
   * notice was not checked at all. A hold that is not there makes the guard remove a
   * comment a person writes while CI runs; a notice that is not there leaves a pull
   * request waiting for somebody who was never told. So neither is allowed to end as a
   * successful call.
   *
   * Kept until the end rather than thrown where it happens, because by then the
   * dispatch, the park entry and the ending are recorded — throwing in the middle would
   * leave a running validation with no parked turn, which is #351's shape. The cost of
   * throwing at the end is that this call's `session_ends` is not delivered, so the
   * message below has to say everything the result would have.
   */
  const unconfirmed: string[] = [];
  if (node !== undefined) {
    // When nobody was named, the wording stops here: who picks the turn up is said
    // by `unattendedNotice` on the pull request itself, and the waiting comment is
    // the park record, not a second declaration of it.
    const next = reviewer
      ? `Running CI; \`${reviewer}\` follows if it passes.`
      : "Running CI.";
    const text = `Atomaton: PR #${num} created (${stdout.trim()}). ${next}`;
    // Posted but NOT recorded yet: whether the session ends is known only once the
    // dispatch answers — the same order `reload_environment` runs in, which posts
    // its hand-off and records it only when the dispatch succeeds.
    const posted = postTurnCommentDetailed({
      number: String(node),
      repo: REPO,
      body: turnCommentBody({ ended: "waiting", audience: "person", body: text, ...endingIdentity() }),
    });
    waitingCommentId = posted.commentId;
    if (!posted.ok) waitingCommentError = posted.error || "gh exited non-zero and said nothing";
  }
  // A post that FAILED holds the dispatch: there is no comment on the thread at all, so
  // the dispatch would name no ask, and the run it starts would claim nothing while
  // `validation_dispatched: true` said CI was on its way. The failure is carried into
  // the result instead, and the session stays open.
  //
  // A comment that landed but whose id `gh` did not print still dispatches, as it always
  // did: that is a change in what the CLI prints, not a failed post, and refusing here
  // would stop CI on an environment where nothing is actually wrong.
  const validationDispatched =
    waitingCommentError === undefined && dispatchPrValidation(REPO, num, branch, { ask: waitingCommentId });
  if (validationDispatched) {
    // The pull request's own hold (#965), posted only now: the `waiting` ending above is
    // on the ISSUE, and the run this validation starts claims THAT comment — so nothing
    // has ever claimed anything on the pull request, whose thread read as a person's for
    // the whole check and kept comments a running verdict was about to act on. After the
    // dispatch, never before: a refused one leaves the session open, and a hold standing
    // for a run nobody started would make the guard remove every comment a person writes
    // on the pull request. What takes it down is `validate-pull-request.ts`, where a
    // verdict dispatches nobody.
    const holdBody = withLLMContext(
      "exclude",
      `${HOLD_TAG.write("validation")}\nAtomaton: CI is running on this pull request; the result routes what happens next.`,
    );
    // Posted AND read back (#1127): the exit code alone says what `gh` thought, and the
    // marker is what the guard reads for the whole check. See `commentOnVerified`.
    const hold = commentOnVerified(REPO, num, holdBody);
    if (!hold.ok) {
      unconfirmed.push(
        `the validation hold could not be confirmed on PR #${num} (${hold.stderr}), so a comment a person writes ` +
          `there while CI runs is removed`,
      );
    }
    // The turn is PARKED: this session ends inside this call, the work it started runs
    // on the pull request, and the node keeps its `atomaton/in-progress` label — the
    // same treatment `launch_sub_agent`'s children get, and the reason
    // `shouldReleaseGuard` holds for a parked turn (`domain/work/turn.ts`). The runner
    // reads it back out of this run's own ops log by grepping for the op name
    // `logDispatch` writes with `elsewhere`; without the entry, this run's ending was
    // read as `finished` and the node went to `atomaton/waiting-for-person` while a
    // reviewer was working its pull request (#351).
    //
    // Written HERE, not inside `dispatchPrValidation`, because that function is also
    // the stand-in a person's `/reviewer` comment reaches
    // (`entrypoints/machinery/dispatch-pr-validation.ts`): a request being delivered to
    // work already on this node parks nothing. And written only when the dispatch
    // SUCCEEDED: a failed one keeps the session open for the agent to act on, and a run
    // that carries on is not parked — the entry would hold the guard on a node whose
    // only live thing is the agent still typing.
    //
    // `reviewer` is the name the caller passed, and may be empty, because nobody is
    // chosen yet: validation routes CI's verdict. The op NAME is all the runner reads;
    // a name invented here would be one a later reader believes.
    logDispatch("pr", reviewer, { number: num, elsewhere: true });
  }
  if (node !== undefined) {
    if (validationDispatched) {
      // The session ends here, so the waiting comment IS this run's ending: recorded
      // through the one helper (`ending-comment.ts`), so the result footer lands on
      // THIS comment instead of on a second, content-free one beside it.
      recordEndingComment(waitingCommentId, String(node));
    } else {
      // Take the wait back — a run that continues must not leave a comment claiming
      // it is waiting — and say what actually happened, with no ending, the way the
      // pre-#285 failure path wrote it.
      if (waitingCommentId !== undefined) {
        gh("api", `repos/${REPO}/issues/comments/${waitingCommentId}`, "--method", "DELETE");
      }
      const text =
        `Atomaton: PR #${num} created (${stdout.trim()}). ` +
        "CI could NOT be started, so no required check will appear and no agent is scheduled. See the run log.";
      postTurnComment({
        number: String(node),
        repo: REPO,
        body: withLLMContext("exclude", text),
        sessionEnds: false,
      });
    }
  }

  // Nobody coming, said out loud on the pull request itself.
  //
  // Asking is explicit now -- an agent names the reviewer, or passes `""` and the turn
  // is a person's, or a person types `/reviewer` -- which removed a class of unwanted
  // runs and created one silent failure: a pull request handed to a person, mentioning
  // nobody, just sits. CI passes, the check goes green, and the work waits for someone
  // who was never told. The old triggers made that impossible; making asking explicit
  // made forgetting possible.
  //
  // The notice is the person-facing half of the hand-over; `atomaton/waiting-for-person`
  // is the label half, written by the validation workflow once CI is green (#821). Both
  // are needed: the notice says who to ask, the label says whose turn it is.
  //
  // Not tagged `llm-context=exclude`, unlike the confirmation above: this one is a
  // fact about the pull request that a later agent reading the thread should see.
  // The confirmation is bookkeeping; this is "nobody is coming".
  //
  // `reviewerAgent` is absent only when nobody was named. A name accepted unchecked
  // because the roster could not be read (#823) is still a `/<name>` line in the body,
  // so it counts here: the line is what a reader of the pull request finds, and the
  // notice below is about whether anything was asked for, not about what this process
  // could verify.
  if (!isAttended({ ...(reviewerAgent ? { next: { agent: reviewerAgent } } : {}), body: body ?? "" })) {
    const openedBy = (process.env.AGENT ?? "").trim() || "an agent";
    const notify = resolveNotify(REPO, num);
    log(`createPr: PR #${num} has no reviewer and mentions nobody; leaving a notice for ${notify || "(nobody resolved)"}`);
    // Confirmed, not merely attempted: this comment is the whole of "nobody is coming".
    const notice = commentOnVerified(REPO, num, unattendedNotice(notify, openedBy, validationDispatched));
    if (!notice.ok) {
      unconfirmed.push(
        `the notice saying PR #${num} has no reviewer and mentions nobody could not be confirmed on it (${notice.stderr}), ` +
          `so the person it names was never told on the pull request`,
      );
    }
  }

  // From the calling agent's (engineer's) perspective, create_pr should
  // behave like launch_sub_agent: a normal-looking synchronous tool call
  // that, once it returns, immediately ends this session. The agent is
  // re-invoked later (see dispatchPostMergeAgent) once the PR actually
  // concludes (merged, or sent back via changes_requested), at which point
  // that re-invocation is framed as the deferred continuation of this exact
  // call -- not a brand-new unrelated task. This keeps the engineer's own
  // run from continuing to execute concurrently with the reviewer run just
  // dispatched above (the whole point of the "serial" design).
  // `session_ends` only when something is actually going to happen next.
  //
  // This used to be unconditional, and `dispatchPrValidation` returned void, so
  // a failed dispatch ended the engineer's session having reported success: no
  // CI, no required check, no agent re-invoked, and a pull request that sits
  // until a person finds it. The engineer is the only thing still able to fix
  // that, and it was the thing being told to stop.
  //
  // `base` is returned because it is resolved from the tree and the configured
  // base rather than chosen, and which one won decides whether merging this
  // deploys. See `stackedPrBase`.
  //
  // A hold or a notice the pull request does not carry is answered as a failure, not in
  // the log: the reason each one exists is somebody acting on it later, and a tool that
  // reported success over a missing one left them to find out by being ignored. The
  // state the result would have described is in the message, because this throw is the
  // agent's last word from this call.
  if (unconfirmed.length > 0) {
    mcpFail(
      `${unconfirmed.join("; ")}. The pull request is #${num} (${stdout.trim()}) and its branch \`${branch}\` is pushed. ` +
        (validationDispatched
          ? "CI was started and this run is parked on it, so a verdict still lands and the next run reads the thread; " +
            "the waiting comment is on the issue."
          : "CI was NOT started, so no required check will appear and no agent is scheduled to look at this branch.") +
        " Post what is missing on the pull request by hand, or report this so a person can.",
    );
  }
  return {
    text: JSON.stringify({
      number: num,
      url: stdout.trim(),
      base,
      validation_dispatched: validationDispatched,
      ...(validationDispatched
        ? {}
        : {
            note:
              waitingCommentError === undefined
                ? "The pull request exists, but CI could not be started, so no required check will be written " +
                  "and no agent is scheduled to continue. Retry with commit_and_push, which dispatches " +
                  "validation again, or report this so a person can start it."
                : `The pull request exists, but the comment saying this run is waiting on it could not be posted ` +
                  `on #${node} (${waitingCommentError}). A validation dispatch with no ask to name is refused, ` +
                  "so CI was NOT started: no required check will be written and no agent is scheduled to " +
                  "continue. Retry with commit_and_push, which posts the comment and dispatches validation " +
                  "again, or report this so a person can start it.",
          }),
    }),
    meta: validationDispatched ? { session_ends: true } : {},
  };
}

/**
 * Replace the body of a pull request that already exists.
 *
 * ## The failure this exists for
 *
 * `create_pr`'s body is written once, when the pull request opens, and the work does
 * not stop there: a review round, a resolved conflict and a second push all change
 * what the pull request actually does. #770 still described "3 changes" after two
 * review rounds, three pushes and a conflict resolution, and its reviewers recorded
 * three times that the body no longer matched what they were merging — the only copy
 * of the real change being a comment in a thread that grows. The body is what a later
 * reader reads first, and nothing could write it.
 *
 * ## Why the caller writes only the prose
 *
 * The rest of the body is not the caller's: the `/<agent>` line decides who reviews,
 * the tags decide which issue this delivers, who is told and where a rejection is
 * routed, and the footnote says who opened it. Those are read back out of the body
 * being replaced and written around the new text, so an update cannot drop one — which
 * is what "replace the whole body" would have done the first time an agent handed back
 * a body it had written from memory.
 *
 * The title is not touched. What went stale is the description of what the pull
 * request does; the schema has no `title` field, so a call that tries to change one is
 * refused with a message naming the argument rather than silently ignoring it.
 */
export function updatePr(a: z.infer<typeof UPDATE_PR_SCHEMA>): string {
  const number = a.pull_number;
  const text = a.body;
  // The same two refusals `create_pr` makes of the text it is given, for the same
  // reasons: a closing keyword in a description is one of the two places GitHub acts
  // on one, and a command line is a request the reader is entitled to make rather
  // than one an agent may write. The reviewer line is the sixth piece of furniture and
  // is refused by the second of these.
  refuseClosingKeywords(text, "pull request body");
  refuseCommandLines(
    text,
    "pull request body",
    "A handoff or a request belongs in this run's closing message; the body's own `/<agent>` line is " +
      "kept from the body being replaced.",
  );
  refuseFurniture(text);
  const current = readPullRequestOrThrow<{ body?: unknown; url?: unknown }>(REPO, number, ["body", "url"]);
  const furniture = prBodyFurniture(typeof current.body === "string" ? current.body : "");
  const body = composePrBody(withCheckedMentions(text), furniture);
  const { code, stdout, stderr } = gh("pr", "edit", String(number), "--repo", REPO, "--body", body);
  log(`updatePr: gh pr edit rc=${code}, out=${JSON.stringify(stdout)}, err=${JSON.stringify(stderr)}`);
  if (code) mcpFail(`gh pr edit failed (rc=${code}): ${stderr || stdout}`);
  logOp("update_pr", { number });
  return JSON.stringify({ number, url: typeof current.url === "string" ? current.url : "" });
}

/**
 * Amend a file on the base branch and open a pull request for it, from a branch this
 * run is not on.
 *
 * ## Why this exists beside `commit_and_push`
 *
 * A run that finds a prompt, a skill or an agent definition wrong has to write the fix
 * somewhere. Through `commit_and_push` the fix lands INSIDE the change the run is
 * delivering: it is reviewed as part of a feature, and it disappears with the feature
 * if that is rejected — even though the observation was true either way. This route
 * puts it on its own branch, against the base branch, and the run carries on
 * untouched.
 *
 * ## Why nothing here touches the checkout
 *
 * The commit is built from objects (`adapters/github/base-edit.ts`), so `HEAD`, the
 * index and the working tree are exactly as they were: no switch, no stash, no second
 * worktree. That is the property the whole tool rests on, and the one a test checks by
 * looking at a checkout before and after.
 *
 * ## What it deliberately does not do
 *
 * No `session_ends`: the calling run keeps working, which is the difference between
 * this and `create_pr`. And no `logDispatch`, because this pull request starts nothing
 * on this node — a dispatch entry would be read as this run having handed its turn
 * over (`changedSoFar`, `summarize-run`) when it has done the opposite.
 *
 * It is also open to a pull request run, unlike `create_pr`. The rule that closes
 * `create_pr` there is that a pull request is a leaf and nothing goes under it; this
 * pull request is under no node at all, so a reviewer that finds a skill wrong while
 * reviewing can amend it without becoming a parent.
 */
export async function openBaseEditPr(a: z.infer<typeof OPEN_BASE_EDIT_PR_SCHEMA>): Promise<McpToolResult> {
  // Every refusal that can be answered from the arguments alone, before a single `git`
  // runs: a push that comes before a bad path is a branch somebody has to delete.
  for (const file of a.files) {
    const problem = amendPathProblem(file.path);
    if (problem !== undefined) mcpFail(problem);
  }
  const duplicated = a.files.map((file) => file.path).filter((path, index, all) => all.indexOf(path) !== index);
  if (duplicated.length > 0) {
    mcpFail(
      `The same path appears more than once (${[...new Set(duplicated)].join(", ")}), so there is no answer to which ` +
        "change is the file's. Send one entry per path, with everything it changes in that one entry.",
    );
  }
  refuseClosingKeywords(a.message, "commit message");

  // The same refusal `create_pr` makes, for the same reason: this name is written into
  // the body as `/<name>`, and validation starts nobody it has no definition for (#820).
  const resolution = agentResolver()(a.reviewer ?? "reviewer");
  const refusal = unresolvedAddresseeRefusal(resolution);
  if (refusal) {
    mcpFail(`${refusal} Pass one of those as \`reviewer\`, or pass an empty name to leave the review to a person.`);
  }
  const reviewer = writtenName(resolution);
  // What a WRITER may use: the resolved destination, or the name it accepted because
  // the roster could not be read (#823).
  const reviewerAgent = acceptedAddressee(resolution);
  const tip = fetchBaseTip();

  const reads = a.files.map((file) => ({ file, current: readBaseFile(tip.sha, file.path) }));
  const rewritten = reads.map(({ file, current }) => {
    if (!current.present && file.content === undefined) {
      throw new Error(
        `\`${file.path}\` does not exist on \`${tip.base}\`, so there is nothing to replace. Pass \`content\` with the ` +
          "whole file to create it.",
      );
    }
    return {
      path: file.path,
      // A new file starts as `100644`. An existing one keeps its mode, which matters for
      // the shell scripts under `scripts/`: written back as `100644` one would stop
      // being executable and nothing would say so.
      mode: current.present ? current.mode : "100644",
      text: editedText(current.present ? current.text : "", file, tip.base),
    };
  });

  const staged: StagedFile[] = [...rewritten];

  const body = baseEditPrBody({
    observing: nodeNumber() === undefined ? "" : `#${nodeNumber()}`,
    base: tip.base,
    reviewer,
    files: staged.map((file) => file.path),
    // The caller's own words, with the same mention check every other body an agent
    // writes gets: an `@login` this run cannot confirm as a participant is escaped, so a
    // pull request does not notify a stranger.
    note: withCheckedMentions(a.body ?? ""),
  });
  // The same two checks `create_pr` applies to a body an agent wrote. Before the push,
  // so a body that would be refused cannot leave a branch behind that carries a commit
  // no pull request describes. The command check reads the caller's own text rather than
  // the assembled body, because the reviewer line this tool writes IS a command on a line
  // of its own — the one this agent is entitled to ask for, through the argument that
  // writes it.
  refuseClosingKeywords(body, "pull request body");
  refuseCommandLines(a.body ?? "", "pull request body", "Pass the agent as the `reviewer` argument.");

  const commit = buildCommitOnBase(tip.sha, staged, a.message);
  const branch = amendBranchName(Date.now());
  pushCommit(commit, branch);
  // Who opened it, in both spellings `create_pr` writes: the hidden tag is the name a red
  // CI verdict offers a person (`Comment /<agent> on this pull request`), and the visible
  // line is the same fact where a person reads the body. Neither is a link to the issue:
  // the parent-issue tag is what this pull request deliberately does not carry.
  const originAgent = (process.env.AGENT ?? "").trim();
  const fullBody = originAgent ? `${body}${ORIGIN_AGENT_TAG.write(originAgent)}\n${footnote(openedBy())}` : body;

  const created = gh("pr", "create", "--repo", REPO, "--title", a.title, "--head", branch, "--base", tip.base, "--body", fullBody);
  if (created.code) {
    throw new Error(
      `The commit ${commit} is pushed to \`${branch}\`, but the pull request could not be opened: ` +
        `${created.stderr || created.stdout}. Open one from that branch against \`${tip.base}\` by hand; nothing else ` +
        "is missing.",
    );
  }
  const number = Number(created.stdout.trim().split("/").pop());
  if (!Number.isFinite(number)) mcpFail(`gh pr create: unexpected output: ${created.stdout.slice(0, 300)}`);

  // The ask the dispatched validation's run claims: a fresh comment, the same shape
  // `pushBranch` posts. Without one the dispatch is refused downstream — an
  // answers-request dispatch with no ask has nothing to verify its wait against (#285).
  const ask = commentOnWithId(
    REPO,
    number,
    withLLMContext("exclude", `Atomaton: opened this pull request from \`${branch}\`. Running CI; the result routes what happens next.`),
  );
  let validationDispatched = false;
  if (ask === null) {
    report("warning", "could not post the opening comment, so the dispatched run would have no ask to claim; CI validation was NOT dispatched");
  } else {
    validationDispatched = dispatchPrValidation(REPO, number, branch, { ask });
  }

  // Nobody coming, said out loud. The same silent failure `create_pr` guards against: a
  // pull request with no reviewer and nobody mentioned goes green and waits for somebody
  // who was never told. Posted AFTER the dispatch, never before (#1045): the notice says
  // what is going to happen to this pull request, and what happened to the validation is
  // half of that. Promising "CI still runs" over a dispatch that failed contradicted the
  // warning the same call reported.
  let noticeProblem: string | undefined;
  if (!isAttended({ ...(reviewerAgent ? { next: { agent: reviewerAgent } } : {}), body: fullBody })) {
    const openedBy = originAgent || "an agent";
    const notify = resolveNotify(REPO, number);
    log(`openBaseEditPr: PR #${number} names no reviewer and mentions nobody; leaving a notice for ${notify || "(nobody resolved)"}`);
    // Written to a pull request this call just opened, and confirmed (#1127): the notice
    // is the only place the person it names is told, so a post that did not land is a
    // failure of this call rather than a line in the log. Kept until after the op is
    // recorded: the pull request and the commit exist either way, and an audit log
    // missing the branch is a worse record than a failed answer.
    const notice = commentOnVerified(REPO, number, unattendedNotice(notify, openedBy, validationDispatched));
    if (!notice.ok) {
      noticeProblem =
        `PR #${number} is open on \`${tip.base}\` from \`${branch}\` at ${commit}, but the notice saying it has no ` +
        `reviewer and mentions nobody could not be confirmed on it (${notice.stderr}): the person it names was never ` +
        "told on the pull request. The commit and the pull request exist; post that notice by hand, or report this " +
        "so a person can.";
    }
  }

  logOp("open_base_edit_pr", { number, branch, commit, base: tip.base, staged: staged.map((file) => file.path) });
  log(
    `openBaseEditPr: PR #${number} on ${tip.base} from ${branch} at ${commit}, ` +
      `${staged.length} path(s), validation ${validationDispatched ? "dispatched" : "NOT dispatched"}`,
  );
  if (noticeProblem !== undefined) mcpFail(noticeProblem);

  return JSON.stringify({
    number,
    url: created.stdout.trim(),
    base: tip.base,
    branch,
    commit,
    // Every path the commit holds.
    staged: staged.map((file) => file.path),
    validation_dispatched: validationDispatched,
    ...(validationDispatched
      ? {}
      : {
          note:
            "The pull request and its commit exist, but CI could not be started, so no required check will appear " +
            "and no agent is scheduled. Run /reviewer on the pull request, or report this so a person can start it.",
        }),
  });
}

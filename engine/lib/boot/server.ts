// サーバー本体（hisho run から（lib/service.ts が読み込む）読み込む）。待ち受け・定期の見回り・起動時の立て直し・止め方
import { existsSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { agents, defRel, loadAgents, setDefReload, type DefEvents } from "../app/agents.ts";
import "./wire.ts"; // 実行体の登録と画面への出来事のつなぎ（agents・session を使う前に）
import { killWorkspace } from "./os-host.ts";
import { recoverAtBoot } from "../core/recovery.ts";
import { paused } from "../app/pause.ts";
import { desk } from "../app/desk-instance.ts";
import { reportEntry } from "../adapters/claude-code/entry-check.ts";
import { reportClaude, watchClaude } from "../adapters/claude-code/startup-check.ts";
import { changed } from "../web/hub.ts";
import { claudeNeeded, findExecutables, usesClaude } from "./executables.ts";
import { AGENTS_DIR, agentDir, DATA, NAME_RE, PAUSE_REQ, RESTART_REQ, ROOT, SECRETARY, SECRETARY_NOTICE, SERVER_PID, SERVER_READY, STOP_REQ } from "../app/paths.ts";
import { bindSelf, lowMemory, servicePid } from "../os/proc.ts";
import { flush, forget, isNewer, rec, retireFile, retryUnreadRecs, save, scrubFile, sessionUnreadNotes, type Saved } from "../app/record.ts";
import { newerFormNotes, retryDeskUnread } from "./startup-notes.ts";
import { cardsOf, driverOf, heldNewerCount, holdsNewer, killLeftover, MIN_FREE, notify, refreshUsage, reopenBlocked, retireSession, sessionFor, sessions, setTurnCause } from "../app/session.ts";
import { log } from "../core/util.ts";
import { openArgs } from "../os/desktop.ts";
import { startWeb } from "../web/http.ts";
import { publicFile } from "./assets.ts";
import { writeBase } from "./base.ts";
import { writeSkillAdds } from "./skill-adds.ts";
import { SELF_ROOT, selfVersion } from "./self-cmd.ts";
import { startArchivePatrol } from "./archive-patrol.ts";
import { wireArchiveSearch } from "./archive-search.ts";
import { allIdle } from "../core/update.ts";
import { createUpdateWatch, driftedIfSupervised } from "./update-watch.ts";
import { createServerReleaseWatch } from "./release-watch.ts";
import { appHome } from "../os/app-home.ts";
import { remindEnv } from "../app/remind.ts";
import { dropForRetired } from "../remind/ops.ts";
import { startRemindPatrol } from "./remind-patrol.ts";
import { alerts } from "./alerts-instance.ts";
import { turnCauseHandler } from "../app/turn-alert.ts";
import { drain } from "../app/send-queue.ts";
import { onAgentRemoved, wireAfterReady } from "./wiring.ts";

const rm = (f: string) => {
  try {
    unlinkSync(f);
  } catch {}
};

// 定義が変わったときの扱い
const events: DefEvents = {
  unreadable(name, msg, hasPrev) {
    notify(
      SECRETARY,
      `${defRel(name)} を読めない（${msg}）。${hasPrev ? "前の定義のまま動かしている" : "このエージェントは一覧に出ていない"}。先頭の設定（YAML）で、値が \` [ { " ' @ * - で始まるときや、値の途中に半角の「: 」があるときは、値を "…" で囲む。`,
    );
  },
  // 会話の最初に記録した指示は要約されるまで変わらないので、本人に知らせる。動いている会話は手すきになったら一度閉じる
  // （今のプロセスは前の定義を持っていて、要約のときにそれで指示を作り直すため）。起動中の会話には、つながってから知らせる
  defChanged(name) {
    const s = sessions.get(name);
    if (!s) return;
    if (s.phase === "starting") return void (s.defNoticePending = true);
    if (s.phase !== "running") return;
    s.defStale = true;
    s.ensureDefNotice();
  },
  modelChanged(a) {
    sessions.get(a.name)?.applyModel(a);
  },
  // settings.json・skills\ などは、起こし直すと効く
  procChanged(name) {
    const s = sessions.get(name);
    if (!s || s.phase === "closed" || s.phase === "queued") return;
    s.defStale = true;
    s.notice("設定・スキルが変わったので、手すきになったら起こし直す");
    s.maybeClose();
  },
  // しまわれた：会話を閉じ、移った先の控えから届け途中・作業中を外して、しまった時刻を書く（戻したあとに、届け直したり「続きをやる」を送ったりしない）
  removed(name) {
    const id = rec(name).id;
    retireSession(name);
    forget(name);
    retireFile(join(AGENTS_DIR, "_retired", name, "session.json"), id);
    onAgentRemoved(name, { dropForRetired: (n, tell) => dropForRetired(remindEnv(), n, tell, log), tell: (t) => notify(SECRETARY, t, { volatile: true }) }); // そのエージェント宛てのリマインドも消す。鳴っていなかったものは秘書にも 1 回知らせる
  },
};
// 画面から PJ を付け替えた（agent.md を書き換えた）とき、次の見回りを待たずに読み直す（web/ws.ts の pjSet）
setDefReload(() => void loadAgents(events));

export function runServer(port: number, exitRestart: number) {
  const other = servicePid(SERVER_PID, "run");
  if (other && other !== process.pid) {
    console.error(`既にサーバーが動いている（PID ${other}）`);
    process.exit(0); // 見守り役が起こし続けないように、止めてと頼まれたときと同じ終わり方にする
  }
  if (!bindSelf()) log("サーバーをジョブに入れられなかった（サーバーが落ちたときに、会話のプロセスが残るかもしれない）");

  wireArchiveSearch(); // 道具 archive_search の口（保存庫の設定がある PC だけ道具が出る）。会話を起こす前に
  let patrol: { stop(): void } | null = null;
  const shutdown = (code: number) => {
    // 会話と待ち受けのプロセスを止める（作業中・届け途中・待ち受けの控えは残し、次の起動で続きを頼み・消えたことを知らせる）
    for (const s of sessions.values()) {
      s.stopWatches(true);
      s.rt?.close();
    }
    patrol?.stop(); // 新着の子を止める（受信機の親は切り離してあるので止まらない）
    flush();
    process.exit(code);
  };

  const poll = () => {
    if (existsSync(STOP_REQ)) {
      log("止めてと頼まれたので止まる"); // 頼みのファイルは、頼んだ側（stop）が消す。見守り役もこれを見て起こさない
      return shutdown(0);
    }
    if (existsSync(PAUSE_REQ)) {
      log("一時停止と頼まれたので止まる"); // 頼みのファイルは残す（見守り役が、消されるまで起こさない）
      return shutdown(exitRestart);
    }
    if (existsSync(RESTART_REQ)) {
      rm(RESTART_REQ);
      log("起こし直してと頼まれたので止まる");
      return shutdown(exitRestart);
    }
    loadAgents(events);
    tellSecretary();
    retryUnread();
    drainSend();
    for (const s of sessions.values()) {
      if (s.phase === "queued" && !lowMemory(MIN_FREE)) s.open();
      // 動いているもの・最近画面で見たものだけ、会話ファイルの続きを読む
      const live = s.phase !== "closed" || Date.now() - s.viewedAt < 10 * 60 * 1000;
      if (live) s.catchUp();
      // 長く見ていない閉じたものは、手元から外す（次に開いたときに読み直す）
      if (s.items && s.phase === "closed" && Date.now() - s.viewedAt > 30 * 60 * 1000) s.drop();
    }
    changed();
  };

  // 読めなかった机のファイル・控え（OneDrive などの未ダウンロード）を、数秒に 1 回読み直す。
  // 見回りは 1.5 秒ごとなので、そのたびに大きい chat.jsonl を読み直さないよう、ここで間引く
  let nextUnreadRetry = 0;
  const retryUnread = () => {
    if (Date.now() < nextUnreadRetry) return;
    nextUnreadRetry = Date.now() + 5000;
    try {
      retryDeskUnread(desk, (m) => agents.has(SECRETARY) && notify(SECRETARY, m));
      retryUnreadRecs();
    } catch (e) {
      log(`読めなかったファイルの読み直しで例外: ${String(e).slice(0, 200)}`); // 見回りの例外でサーバーを落とさない
    }
  };

  // 見守り役（サーバーの外）が置いた秘書への知らせ（新しい版に移れなかった、など）を、秘書に知らせて消す
  const tellSecretary = () => {
    if (!existsSync(SECRETARY_NOTICE) || !agents.has(SECRETARY)) return;
    let text = "";
    try {
      text = readFileSync(SECRETARY_NOTICE, "utf8").trim();
    } catch {}
    rm(SECRETARY_NOTICE);
    if (text) notify(SECRETARY, text);
  };

  // 外（ほかの道具・端末のスクリプト）が data/send/ に置いた依頼（hisho send）を、名前順に届ける。宛先の定義がなければ秘書に知らせて消す（app/send-queue.ts）
  const drainSend = () =>
    drain({ has: (n) => agents.has(n), deliver: (to, text) => sessionFor(to).deliver(text), tell: (m) => notify(SECRETARY, m) });

  // 新しい版が入ったら、手すきを待って起こし直す（既に動いている版の写しの外＝リポジトリから動かしているときは何もしない。見守り役が、起こし直しのときに新しい版へ引き継ぐ）
  const update = createUpdateWatch({
    drifted: () => driftedIfSupervised(Bun.argv), // 見守り役なし（hisho run）は、起こし直しても戻ってこないので見ない
    allIdle: () => allIdle([...sessions.values()].map((s) => ({ busy: s.busy, cards: cardsOf(s), phase: s.phase, holds: holdsNewer(s) }))),
    now: Date.now,
    restart: () => shutdown(exitRestart),
    log,
    capMs: Number(process.env.HISHO_UPDATE_CAP_MS) || undefined,
    quietMs: Number(process.env.HISHO_UPDATE_QUIET_MS) || undefined,
  });

  // 1 日 1 回、GitHub の Release を見て、新しい版があれば秘書に知らせる（上げるのは秘書がユーザーに聞いてから。版の写しから動いているときだけ）
  const releaseWatch = createServerReleaseWatch({
    home: appHome("hisho"),
    selfRoot: SELF_ROOT,
    stateFile: join(DATA, "release.json"),
    tell: (m) => agents.has(SECRETARY) && (notify(SECRETARY, m), true),
    log,
  });

  try {
    const server = startWeb(port, publicFile, openArgs, selfVersion());
    log(`Web 画面: http://127.0.0.1:${port}/（${server.url}）`);
    log(`エンジンの場所: ${SELF_ROOT}`); // 更新で版が変わったか（server.log で見分ける）
  } catch (e) {
    console.error(`ポート ${port} で待ち受けられない（ほかのものが使っているかもしれない）: ${e}`);
    process.exit(0);
  }
  rm(SERVER_READY); // 前のサーバーの印が残っていたら消す（使える状態の印は、起動の最後に自分で置く）
  writeFileSync(SERVER_PID, String(process.pid));
  process.on("SIGTERM", () => shutdown(0));
  process.on("SIGINT", () => shutdown(0));
  process.on("exit", () => {
    for (const f of [SERVER_PID, SERVER_READY])
      try {
        if (readFileSync(f, "utf8") === String(process.pid)) unlinkSync(f);
      } catch {}
  });
  rm(RESTART_REQ); // 起きたばかりなので、起こし直しの頼みは済んでいる（止める頼みは残す：起動の間に頼まれたものを落とさない）

  // 共通の決まり（.hisho/AGENTS.md・claude-code.md）を、起動のたびに書く（違うときだけ）。書けなくても起動は続け、server.log に残す（入口の確かめが、本文が無ければ知らせる）
  try {
    const wrote = writeBase(ROOT);
    if (wrote.length) log(`共通の決まりを書いた: ${wrote.join("・")}`);
  } catch (e) {
    log(`[警告] 共通の決まり（.hisho/）を書けなかった: ${e instanceof Error ? e.message : String(e)}`);
  }
  // スキルへの書き足し（skills-add/）を、組み込みのスキルと合成して .hisho/plugins/ に書く。書けなくても起動は続ける（組み込みのスキルのまま動く）
  try {
    const wrote = writeSkillAdds(ROOT);
    if (wrote.length) log(`スキルへの書き足しを合成した: ${wrote.join("・")}`);
  } catch (e) {
    log(`[警告] スキルへの書き足し（skills-add/）を合成できなかった: ${e instanceof Error ? e.message : String(e)}`);
  }

  // ---------------- 起動時の立て直し ----------------

  // 立て直しの決まりは core/recovery.ts。ここは、置き場所・会話・定義の読み込みをつなぐだけ
  killWorkspace();
  const known = [SECRETARY];
  try {
    for (const d of readdirSync(AGENTS_DIR, { withFileTypes: true })) if (d.isDirectory() && NAME_RE.test(d.name) && d.name !== SECRETARY) known.push(d.name);
  } catch {}
  recoverAtBoot({
    secretary: SECRETARY,
    recorded: () => known.filter((a) => existsSync(join(agentDir(a), "session.json"))),
    rec,
    save,
    reap: killLeftover,
    hasConversation: (id, runtime) => driverOf(runtime)?.hasConversation(id) ?? false,
    confirmDelivered: (id, ids, runtime) => driverOf(runtime)?.confirmDelivered(id, ids) ?? new Set(),
    takeRetiredPending() {
      // しまわれたエージェント（サーバーが止まっている間にしまわれたもの）の、届け途中だったもの。控えから外す
      const out: { agent: string; p: Saved }[] = [];
      try {
        for (const d of readdirSync(join(AGENTS_DIR, "_retired"), { withFileTypes: true })) {
          const f = join(AGENTS_DIR, "_retired", d.name, "session.json");
          if (!d.isDirectory() || !existsSync(f)) continue;
          try {
            const r = JSON.parse(readFileSync(f, "utf8"));
            if (isNewer(r)) continue; // 新しい版の形：控えから外せない（書き換えない）ので、毎回の起動で送り主へ知らせ直さないよう、読まない
            for (const p of (r.pending ?? []) as Saved[]) out.push({ agent: d.name, p });
          } catch {}
          scrubFile(f);
        }
      } catch {}
      return out;
    },
    loadAgents: () => loadAgents(events, false),
    hasAgent: (n) => agents.has(n),
    notify,
    deliver: (agent, text, o) => sessionFor(agent).deliver(text, o),
    startupNotes: () => [...desk.startupNotes, ...newerFormNotes(), ...sessionUnreadNotes()],
    log,
  });
  // 全エージェント停止中（Web 画面から止めたまま、サーバーだけが落ちて起こし直された）。立て直しは済んでいるが、届けは待ちに入ったまま
  if (paused()) log("全エージェント停止中（Web 画面から止めたまま）で起動した。届け物は待ちに置いたまま。画面の「再開」で届ける");
  setTurnCause(turnCauseHandler(alerts)); // 使用量の上限・ログイン切れ：画面の通知を 1 回出し、直ったら閉じる
  const tellSec = (m: string) => agents.has(SECRETARY) && notify(SECRETARY, m);
  // claude が無い [異常] と版の知らせは、claude-code を使う筋があるときだけ（ほかの実行体で間に合うなら、会話は動くので出さない）
  const claudeNeed = { needed: () => claudeNeeded([...agents.values()], findExecutables()) };
  void reportClaude({ log, tell: tellSec, alerts, reopen: reopenBlocked, held: heldNewerCount, need: claudeNeed }); // Claude Code（claude）が無く、必要なとき：[異常]（届いたものは持っていて、見つかったら届ける）。必要で、SDK の組より古いとき：server.log と秘書に知らせる（exe は Claude Code を抱えない。版の確かめは 1 回だけ。待たない）
  // 入口（CLAUDE.md）の確かめは、claude-code を使うエージェントがいるときだけ（codex・antigravity は CLAUDE.md を読まない）
  if (usesClaude([...agents.values()])) reportEntry(ROOT, log, tellSec); // CLAUDE.md に @.hisho/AGENTS.md の行が無い・本文が無いとき：server.log と秘書に知らせる
  writeFileSync(SERVER_READY, String(process.pid)); // 起動の最後：ここまで来たら使える状態（引き継ぎ元の見守り役・見守り役が見る印）
  // 保存庫の見回り（新着の子・受信機の親）とリマインドの見回りを含め、SERVER_READY のあとに始める（入れ替えで古いサーバーが先に止まっているので重ならない）
  patrol = wireAfterReady({
    startArchivePatrol: () => startArchivePatrol(),
    startRemindPatrol: () => startRemindPatrol(),
    every: (fn, ms) => void setInterval(fn, ms),
    poll,
    updateTick: update.tick,
    releaseTick: () => void releaseWatch.tick().catch((e) => log(`Release の確かめで例外: ${String(e).slice(0, 200)}`)),
    refreshUsage: () => void refreshUsage().catch(() => {}),
    claudeTick: () => {
      try {
        watchClaude({ alerts, reopen: reopenBlocked, held: heldNewerCount, need: claudeNeed });
      } catch (e) {
        log(`claude の見回りで例外: ${String(e).slice(0, 200)}`); // 見回りの例外でサーバーを落とさない
      }
    },
    updateMs: Number(process.env.HISHO_UPDATE_POLL_MS) || 30_000,
  });
}

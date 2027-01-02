// 画面からの頼み（WebSocket のメッセージの振り分け）。受けるかの判断は gate.ts、読み取りは view.ts・retired.ts、書き込みの決まりは app/user-actions.ts（web.ts の分割）
import type { ServerWebSocket } from "bun";
import { agents, labelOf, setLabel, setPj } from "../app/agents.ts";
import { desk } from "../app/desk-instance.ts";
import { SECRETARY } from "../app/paths.ts";
import { canReportQuota, driverOf, notify, pauseAgents, pending, rebuildSession, resumeAgents, sessionFor, sessions, setAutoApprove, usage } from "../app/session.ts";
import { spendDetail } from "../app/spend.ts";
import { seenNow, setWork, work, workTime } from "../app/work.ts";
import { userActions } from "../app/user-actions.ts";
import { log } from "../core/util.ts";
import { REF_LOOKUP_MAX } from "../../public/js/protocol.js";
import { admit } from "./gate.ts";
import { quotaNoteOf, weightNoteOf } from "./caps.ts";
import { changed } from "./hub.ts";
import { type Cmd, openInApp } from "./openfile.ts";
import { addSub, pushAll, removeSub } from "./push.ts";
import { isRetired } from "./retired.ts";
import { saveUploads, withImages } from "./uploads.ts";
import { viewDeps } from "./viewdeps.ts";
import { daysOf, listOf, lowerBound, moreMsg, searchMsg, windowMsg } from "./view.ts";

// ユーザーが画面でした操作の決まりは app/user-actions.ts（届け先・知らせは、ここで会話につなぐ）
const actions = userActions({ desk, secretary: SECRETARY, hasAgent: (n) => agents.has(n), labelOf, deliverAsUser: (to, text, chat) => sessionFor(to).deliver(text, { user: true, chat }), attach: (text, images) => withImages(text, saveUploads(SECRETARY, images)), notify, log });

const PAGE = 120;
// 秘書チャットの送信の nonce の形（画面の isNonce（public/js/views/talk-logic.js）と同じ。試験で突き合わせる）。エージェントの会話の控えなど、ほかの置き場の名前が、秘書への送信として届いても書かない
export const CHAT_NONCE = /^n[0-9a-z]{1,40}$/;

// 秘書のチャットに書く頼み。結果は nonce 付きの chatAck で返す（失敗は error。秘書に知らせない）。ack を返してから秘書に届ける
function sendToSecretary(reply: (m: unknown) => void, nonce: unknown, write: (nonce: string) => { id: string; deliver: () => void }) {
  try {
    if (typeof nonce !== "string" || !CHAT_NONCE.test(nonce)) throw new Error("このメッセージは秘書のチャットの送信ではないので、送れません");
    const r = write(nonce);
    reply({ type: "chatAck", nonce, id: r.id });
    try {
      r.deliver();
    } catch (e) {
      log(`[机] 秘書へ届けられなかった: ${(e as Error).message}`);
    }
  } catch (e) {
    reply({ type: "chatAck", nonce, error: (e as Error).message });
  }
}

// 1 通の処理で何が起きても、プロセスを落とさない。投げたものは、画面に toast で返す（読み取り専用の間の保存の断りなど。画面は「できなかった」と知る）
// cmd は「既定のアプリで開く」命令の組み立て（os のもの。web は os を読まないので、http.ts が組み立てる側から受け取って渡す）
export function onClientMessage(ws: ServerWebSocket<unknown>, raw: string, cmd: Cmd) {
  try {
    dispatch(ws, raw, cmd);
  } catch (e) {
    const why = e instanceof Error ? e.message : String(e);
    log(`[画面] 頼みの処理に失敗した: ${why}`);
    try {
      ws.send(JSON.stringify({ type: "toast", text: `できなかった：${why}` }));
    } catch {}
  }
}

function dispatch(ws: ServerWebSocket<unknown>, raw: string, cmd: Cmd) {
  const reply = (v: unknown) => ws.send(JSON.stringify(v));
  const a = admit(raw, (n) => agents.has(n), isRetired); // 受けるかの判断（型・gone）は web/gate.ts
  if (!a.ok) {
    if (a.reply) reply(a.reply);
    return;
  }
  const { msg, key } = a;
  switch (msg.type) {
    case "view": {
      const list = listOf(key);
      const start = msg.at != null ? msg.at - PAGE / 2 : (list?.length ?? 0) - PAGE;
      if (list) reply(windowMsg(key, start, start + PAGE));
      break;
    }
    case "range": {
      const list = listOf(key);
      if (list) {
        const start = Math.max(0, msg.start);
        const end = Math.min(list.length, msg.end, start + PAGE * 2);
        reply({ type: "range", agent: key, start, items: list.slice(start, Math.max(start, end)), total: list.length, dir: msg.dir });
      }
      break;
    }
    case "more":
      reply(moreMsg(key, msg.id)); // 押された項目の全文（会話ファイルの該当の行だけ読む。読むだけ）
      break;
    case "fileOpen":
      // 既定のアプリで開く（パスを解くのも断るのもファイルを開く画面と同じ。開かなかったときだけ、咎めを toast で返す）
      openInApp(msg.p, viewDeps, cmd).then(
        (note) => note && reply({ type: "toast", text: note }),
        (e) => reply({ type: "toast", text: `できなかった：${e instanceof Error ? e.message : e}` }),
      );
      break;
    case "jump": {
      const list = listOf(key);
      if (list) {
        const i = Math.min(lowerBound(list, msg.ts), Math.max(0, list.length - 1));
        reply(windowMsg(key, i - 40, i + PAGE - 40, i));
      }
      break;
    }
    case "jumpId": {
      // 通知を押した：その行を中心に出す。見つからなければ最新を出す
      const list = listOf(key);
      if (!list) break;
      const i = list.findIndex((it) => it.id === msg.id);
      reply(i < 0 ? { ...windowMsg(key, list.length - PAGE, list.length), missing: msg.id } : windowMsg(key, i - 40, i + PAGE - 40, i));
      break;
    }
    case "search": {
      const r = searchMsg(msg.q);
      if (r) reply(r);
      break;
    }
    case "desk":
      reply({ type: "desk", ...desk.snapshot() });
      break;
    case "usageDetail": {
      // 使用量のダイアログの中身（エージェントごとの割合・推移、利用枠の推移）。開いている間だけ画面が頼む。読むだけ
      // 実行体の表示名は、登録されたドライバーの label を渡す（画面に実行体名を直書きしない。test/vocab.test.ts の規約）。
      // 利用枠の線は 1 本なので、いま枠を出している実行体（usage.runtime）の系列だけを渡す
      const d = spendDetail((id) => driverOf(id)?.label ?? id, usage?.runtime);
      // 重み（金額かトークン数か）の注記は、行に出ている実行体の申告から作る（画面はどちらで重みを付けたかを決めない）
      const runtimes = d.rows.flatMap((r) => r.runtimes);
      // 利用枠を報告できる実行体が 1 つでも入っているか（refreshUsage が聞く相手と同じ選び方）。無いときに画面が
      // 「起動し直したあとから溜まります」と出さないよう、文を付ける。実行体ごとの有無は usage.runtimes の reports
      reply({ type: "usageDetail", ...d, weightNote: weightNoteOf(runtimes, driverOf), quotaNote: quotaNoteOf(canReportQuota()) });
      break;
    }
    // ユーザーがチャットに書いた・回答欄を送った
    case "chatSend":
      sendToSecretary(reply, msg.nonce, (nonce) => actions.chatSend({ nonce, text: msg.text, images: msg.images, todo: msg.todo, replyTo: msg.replyTo }));
      break;
    case "answerSend":
      sendToSecretary(reply, msg.nonce, (nonce) => actions.answerSend({ nonce, id: msg.id, rev: msg.rev, values: msg.values }));
      break;
    case "chatRange":
      // 古いほうへ ひと窓分（before の前の新しい limit 件。before なしなら最新から）
      reply({ type: "chat", ...desk.chatWindow(msg.before, msg.limit) });
      break;
    case "chatSearch":
      // 読むだけ。決まりに合わない頼み（日時の形・開始が終了より後ろ・言葉も日時もない）は、error を添えて返す
      try {
        reply({ type: "chatSearch", seq: msg.seq, ...desk.chatSearch({ q: msg.q, from: msg.from, to: msg.to }) });
      } catch (e) {
        reply({ type: "chatSearch", seq: msg.seq, error: (e as Error).message });
      }
      break;
    case "todoOpen":
      reply({ type: "todoDetail", ...desk.todoDetailMsg(msg.id) });
      break;
    case "changesOpen":
      reply({ type: "changes", ...desk.changesPage(msg.node, msg.before), node: msg.node, before: msg.before });
      break;
    case "refLookup":
      reply({ type: "refs", ...desk.lookupRefs(msg.ids, REF_LOOKUP_MAX) });
      break;
    case "todoDone": {
      actions.doneTodo(msg.id);
      break;
    }
    case "todoReopen": {
      actions.reopenTodo(msg.id);
      break;
    }
    case "todoPriority": {
      actions.setPriority(msg.id, msg.priority); // 値の検査は机（node-edit）がする
      break;
    }
    case "chatRead":
      // 画面が、読んだメッセージを見つけるたびに送る（全端末で 1 つの位置。進むときだけ配られる）。読み取り専用・古い ID などで付けられなくても、画面には出さない（ログだけ）
      try {
        desk.markChatRead(msg.id);
      } catch (e) {
        log(`[机] チャットの既読を付けられなかった: ${(e as Error).message}`);
      }
      break;
    case "days": {
      const list = listOf(key);
      if (list) reply({ type: "days", agent: key, days: daysOf(list) });
      break;
    }
    case "send": {
      const text = withImages(msg.text, saveUploads(key, msg.images));
      if (!text) break;
      actions.sendTo(key, text);
      break;
    }
    case "interrupt":
      sessions.get(key)?.interrupt();
      break;
    case "compact":
      // 会話を要約させる（画面の「要約」ボタン）。手すきでも押せる：長くなって挙動がおかしくなったときの復帰に使う
      sessions.get(key)?.compact();
      break;
    case "stopTask":
      sessions.get(key)?.stopTask(msg.taskId);
      break;
    case "rebuild":
      rebuildSession(key);
      break;
    case "rename":
      setLabel(key, msg.label); // 定義の label の行だけを書き換える（読み直しと配信は見回しがやる）
      break;
    case "pjSet":
      // 画面から PJ を付け替えた：agent.md の pj の行だけを書き換え、読み直して一覧を配り直す。
      // 書けなければ（定義が読めない）投げる＝上の受け口が toast にする。指示ではないので、会話は起こし直さない
      setPj(key, msg.pj);
      changed();
      break;
    case "workSet": {
      // 見出しの札を押した：業務中・業務外を切り替え、秘書に知らせる（通知はしない。押した本人が見ている）
      if (!setWork(msg.on)) break;
      changed();
      actions.workNotice(msg.on, workTime(work().since));
      break;
    }
    case "pauseSet": {
      // 全エージェントの停止（on）・再開。会話のプロセスを閉じるだけで、サーバーは止めない（止めると、この画面から再開できなくなる）
      if (msg.on) pauseAgents();
      else resumeAgents();
      break;
    }
    case "autoApproveSet":
      setAutoApprove(msg.on);
      break;
    case "seen":
      // 画面が前に出ている（1 分ごと）。最後に画面を見た時刻として控える
      seenNow();
      break;
    case "pushSubscribe": {
      // この端末で通知を受ける（画面の「通知をオン」）。登録したら、試しに 1 通送る
      const ok = addSub(msg.sub, typeof msg.ua === "string" ? msg.ua : "");
      reply({ type: "push", ok, test: !!msg.test, note: ok ? "" : "登録の形が正しくない" });
      if (ok && msg.test) pushAll({ title: "ワークスペース", body: "この端末で通知を受け取れるようになりました", url: "/", tag: "push-test" }).then((r) => r.failed && log(`[通知] 試しの通知に失敗: ${r.note}`));
      changed();
      break;
    }
    case "pushUnsubscribe":
      removeSub(msg.endpoint), changed();
      break;
    case "permission": {
      const p = pending.get(msg.id);
      if (p?.kind === "permission") {
        const allow = !!msg.allow;
        p.sess.notice(allow ? `許可 · ${p.card.tool}` : `拒否 · ${p.card.tool}`, allow ? "ok" : "warn");
        p.resolve(allow ? { decision: "allow" } : { decision: "deny", message: "ユーザーが拒否した" });
      }
      break;
    }
  }
}

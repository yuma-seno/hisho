// ユーザーが画面でした操作（チャットに書く、TODO を済んだにする、ほかのエージェントに直接送る、業務の札）の決まり。
// 何を机に書き、秘書にどんな知らせを出すか。画面（web）は、ここを呼ぶだけ。置き場所・会話・時計は引数で受け取る
import { model } from "../../public/js/flow-logic.js";
import { chatNotice } from "../core/chat-notice.ts";
import type { Desk } from "../core/desk.ts";
import type { Message } from "../core/desk-types.ts";

export interface UserActionEnv {
  desk: Desk;
  secretary: string;
  hasAgent(name: string): boolean;
  labelOf(name: string): string;
  deliverAsUser(to: string, text: string, chat?: string): void; // ユーザー本人の言葉として届ける。chat は、チャットに書いたものの ID（m12）
  attach(text: unknown, images: unknown): string; // 添えた画像を置き、本文に [画像] の行として足した文を返す（置くのは、書けると決まってから）
  notify(to: string, body: string): void; // サーバーの知らせ（知らせるだけ）
  log?(s: string): void;
}

export function userActions(env: UserActionEnv) {
  const { desk, secretary } = env;
  // 書けたメッセージを返す形。届けるのは deliver（画面に ack を返してから呼ぶ。知らせで例外が出ても、書けたメッセージを失敗と返さないため）
  const written = (m: Message) => ({ id: m.id, deliver: () => env.deliverAsUser(secretary, chatNotice(desk, m), m.id) });
  const resent = (m: Message) => ({ id: m.id, deliver: () => {} });
  return {
    // チャットに書いた（机に書き、秘書に届ける）。TODO の詳細の欄から送るときだけ todo（送り元の ID。ノードの ID は checkTags が確かめる）が付き、机は quoteTodo（送り元。変わらない）と付け先（todos）の両方に入れる。届けるのは返り値の deliver。
    // 失敗（検証・追記）は投げる（知らせない）。同じ nonce の再送は、同じ ID を返して何もしない（知らせない）
    chatSend(a: { nonce: string; text: unknown; images?: unknown; todo?: unknown; replyTo?: unknown }) {
      // 画像を置く前に、断るものを断る（再送で済んでいるもの・読み取り専用・ない付け先）。置いてから断ると、使われない画像が uploads に残る。
      // 再送の確かめは読み取り専用の確かめより先：すでに書けていたものに失敗を返すと、画面が書く欄に戻し、送り直して二重になる。
      // 画像を置いたあとで追記に失敗したときは、画像が残る（置き場の整理に任せる。置く前に確かめきれないため）
      const same = desk.messageOfNonce(a.nonce);
      if (same) return resent(same);
      desk.writable();
      // 引用：元がなければ断る。付け先は、詳細の欄の TODO があればそれ、なければ元と同じ（机が決める。画像を置く前に確かめる）
      desk.checkReply(a.replyTo, a.todo === undefined ? undefined : [a.todo]);
      const text = env.attach(a.text, a.images);
      if (!text) throw new Error("空のメッセージは送れない");
      const r = desk.chatPost("user", { text, quoteTodo: a.todo as string | undefined, nonce: a.nonce, replyTo: a.replyTo as string | undefined });
      return written(r.message);
    },
    // 回答欄を送った。回答はチャット 1 件で、付け先と送り元はそのノード。ノードは変えない（閉じるか聞き直すのは秘書）
    answerSend(a: { nonce: string; id: string; rev: number; values: unknown }) {
      // 再送の確かめが先（chatSend と同じ）。あとだと、書けた回答の再送が「回答済み」で断られる
      const same = desk.messageOfNonce(a.nonce);
      if (same) return resent(same);
      desk.writable();
      const { text, answer } = desk.readAnswer(a);
      return written(desk.chatPost("user", { text, answer, quoteTodo: answer.node, nonce: a.nonce }).message);
    },
    doneTodo(id: string) {
      const x = desk.get(id);
      if (!x || x.doneAt) return;
      // 秘書が次を決めるのに要る事実は、閉じる前の状態から取る
      const M = model(desk.nodes, desk.answers());
      const state = M.state(M.byId.get(id));
      const facts = [
        ...(state === "you" && (x.kind !== "hand" || x.card) ? ["問いには答えないまま閉じた"] : []),
        ...(state === "ai" && x.kind === "ai" ? [`担当${x.who ? `（${x.who}）` : ""}が作業中の扱いだった。動いていれば止める`] : []),
      ];
      desk.edit("user", { ops: [{ op: "done", id }], summary: "済んだ：あなたが済んだにした", detail: "画面の ✓ で、あなたが済んだにした。" });
      env.notify(secretary, `ユーザーが ${id}「${x.title}」を済んだにした（知らせるだけ。済んだへの移動はサーバーが済ませた。続きの仕事があれば動く）${facts.map((f) => `\n${f}。`).join("")}`);
    },
    // 優先度を画面の札から選んだ
    setPriority(id: string, priority: unknown) {
      const x = desk.get(id);
      if (!x || x.doneAt || x.priority === priority) return; // 済んだものは変えない。同じ値なら何もしない（記録も知らせも出さない）
      desk.edit("user", { ops: [{ op: "set", id, priority: priority as number }], summary: "優先度を変えた：あなたが選んだ", detail: "画面の優先度の札から、あなたが選んだ。" });
      env.notify(secretary, `ユーザーが ${id}「${x.title}」の優先度を ${String(priority)} にした（知らせるだけ。優先度はサーバーが変えた。並びは変わるが、対応は要らない）`);
    },
    reopenTodo(id: string) {
      const x = desk.get(id);
      if (!x?.doneAt) return;
      const closed = x.dropped ? "取りやめ" : "済んだ";
      desk.edit("user", { ops: [{ op: "reopen", id }], summary: "未完了に戻した：あなたが未完了に戻した", detail: "画面で、あなたが済んだものを未完了に戻した。" });
      env.notify(secretary, `ユーザーが ${id}「${x.title}」を未完了に戻した（知らせるだけ。戻す処理はサーバーが済ませた。前の「${closed}」は取り消し。続きの仕事があれば動く）`);
    },
    // ユーザーがエージェントに直接送った。ほかのエージェントに送ったものは、秘書にも知らせる（知らせるだけ）
    sendTo(key: string, text: string) {
      env.deliverAsUser(key, text);
      if (key !== secretary && env.hasAgent(secretary)) env.notify(secretary, `ユーザーが ${env.labelOf(key)}（${key}）に直接送った。知らせるだけで、対応は要らない。確認や引き継ぎが漏れていそうなら拾う。\n\n${text}`);
    },
    // 見出しの札を押した（業務開始・終了）。since は、切り替えのときの時刻の言い方（呼ぶ側が時計から作る）
    workNotice(on: boolean, since: string) {
      env.notify(secretary, `ユーザーが画面の札で${on ? "業務開始" : "業務終了"}にした（${since}）。${on ? "チャットの通知が届くようになった" : "業務外の間、チャットの通知は止まる（urgent のものは届く）"}。知らせるだけ`);
    },
  };
}

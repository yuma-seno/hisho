// 立て直し（サーバーごと止まった・会話のプロセスが落ちた）のあとに、何を届け直し、何を諦め、何を「続きをやる」にまとめるかの決まり。
// 入口は 2 つ：起動時（recoverAtBoot：控え session.json の届け途中から）と、落ちたあと（afterCrash：会話の渡したものから）。
// 2 つで同じ決まりは、会話ファイルに出ているかの見分けと、「続きをやる」に引き継ぐ covers だけ。
// attempts（落ちたあとだけ数える。控えに入れないので、起動を繰り返しても 3 回の上限は効かない）・resume の条件・文面・失敗の数え方は、入口ごとに今のまま。
// 核の部品：置き場所・会話・実行体は引数（env）で受け取る
import { isNewer, type Cover, type Rec, type Saved } from "./agent-state.ts";
import { coversOf, newDelivery, type DeliverOpts, type Delivery } from "./delivery-types.ts";
import { serverNote } from "./envelope.ts";

// 会話ファイルに出ているか（実行体に確かめた結果）か、実行体が取り込んだと知らせてきた（taken）もの
export function seenOf(list: { id: string; taken?: boolean }[], confirmed: Set<string>) {
  const seen = new Set(confirmed);
  for (const d of list) if (d.taken) seen.add(d.id);
  return seen;
}

// 「続きをやる」に引き継ぐもの：届いて途中だったものと、前の「続きをやる」がまとめていたもの（その「続きをやる」がまだ届いていなくても引き継ぐ）
export const carryOver = (list: Delivery[], seen: Set<string>): Cover[] => coversOf(list.filter((d) => seen.has(d.id) || d.kind === "resume"));

// ---------------- 落ちたあと ----------------

// 会話のプロセスを閉じた理由。pause は全エージェント停止（Web 画面から。サーバーは止まっていない）で、落ちたのではない
export type CloseReason = "crash" | "pause";

// 手すきになる前に落ちた。会話に出ていないものは本文を届け直す（3 回で諦める）。
// 出ているもの（途中まで処理したかもしれない）は本文を送り直さず、「続きをやる」を 1 通だけ送る（同じ依頼を二重にやらせないため）。
// 停止（reason が pause）は異常ではない：届け直しの回数を数えず、文面も「異常終了」と言わない
export function afterCrash(lost: Delivery[], seen: Set<string>, lostTasks: string[], reason: CloseReason = "crash"): { again: Delivery[]; gaveUp: Delivery[] } {
  const stop = reason === "pause";
  const resume = lost.some((d) => seen.has(d.id));
  const again: Delivery[] = [];
  const gaveUp: Delivery[] = [];
  for (const d of lost) {
    if (seen.has(d.id) || (resume && d.kind === "resume")) continue; // 「続きをやる」は 1 通にまとめる
    if (!stop && ++d.attempts >= 3) gaveUp.push(d);
    else again.push(d);
  }
  const tasksNote = lostTasks.length ? `裏で動かしていた処理（${lostTasks.join("・")}）も止まった。要るなら張り直す。` : "";
  const why = stop ? "中断 · 全エージェント停止で作業が止まった" : "中断 · 異常終了で作業が止まった";
  if (resume) again.unshift(newDelivery(serverNote(`${why}。${tasksNote}続きをやる。`), { kind: "resume", covers: carryOver(lost, seen) }));
  else if (tasksNote) again.unshift(newDelivery(serverNote(`${stop ? "全エージェント停止で会話のプロセスが止まったので" : "会話のプロセスが終わったので"}、${tasksNote}`), { kind: "notice" }));
  return { again, gaveUp };
}

// ---------------- 起動時 ----------------

export type BootPlan = { agent: string; resume: boolean; covers: Cover[]; unseen: Saved[]; tasks: string[] };

// 控えの届け途中・作業の途中・裏の処理から、起動時にすること。何もなければ null。
// 作業の途中だっただけ（届け途中が無い）でも、会話があれば「続きをやる」を頼む
export function planBoot(agent: string, a: { pending: Saved[]; busy: boolean; tasks: string[]; seen: Set<string> }): BootPlan | null {
  const { pending, seen } = a;
  if (!pending.length && !a.busy && !a.tasks.length) return null;
  const resume = pending.some((p) => seen.has(p.id)) || (a.busy && !pending.length);
  const covers = carryOver(
    pending.map((p) => newDelivery(p.text, p)),
    seen,
  );
  return { agent, resume, covers, unseen: pending.filter((p) => !seen.has(p.id) && !(resume && p.kind === "resume")), tasks: a.tasks };
}

export interface BootEnv {
  secretary: string;
  recorded(): string[]; // session.json のあるエージェント
  rec(agent: string): Rec;
  save(agent: string): void;
  reap(agent: string): void; // 前のサーバーが残した実行体を止める（控えの pid も外す）
  hasConversation(id: string, runtime?: string): boolean; // runtime は控えの、会話を作った実行体（無ければ既定）。その実行体で確かめる
  confirmDelivered(id: string, ids: string[], runtime?: string): Set<string>;
  takeRetiredPending(): { agent: string; p: Saved }[]; // しまわれたものの届け途中（控えからは外す）
  loadAgents(): void; // 定義を読む（定義の変更は、それぞれの会話を次に起こすときに知らせる）
  hasAgent(name: string): boolean;
  notify(to: string, body: string, o?: DeliverOpts): void; // サーバーの知らせを届ける
  deliver(agent: string, text: string, o: DeliverOpts): void;
  startupNotes(): string[]; // 起動のとき分かった、秘書に知らせること（壊れた記録など）
  log(s: string): void;
}

export function recoverAtBoot(env: BootEnv) {
  // 1. 前のサーバーが残したプロセスを止め、作業の途中だった会話と、届け途中だったものを控える（何かを起こす前に済ませる。
  //    先に起こすと、起こしたばかりのプロセスを止めたり、手すきだった会話に「続きをやる」を送ったりしてしまう）
  const plans: BootPlan[] = [];
  for (const agent of env.recorded()) {
    env.reap(agent);
    const r = env.rec(agent);
    const created = !!r.id && env.hasConversation(r.id, r.runtime);
    // 新しい版の控えは書き戻さない（app/record.ts）ので、届け途中・作業中を読んで配ると、起動のたびに同じものが届く。会話 ID だけ使い、引き継がない
    const newer = isNewer(r);
    const pending = newer ? [] : (r.pending ?? []);
    const busy = !newer && !!r.busy && created;
    const tasks = newer ? [] : [...(r.tasks ?? []), ...(r.watches ?? [])]; // 裏で動かしていた処理と、エンジンが持つ待ち受け（サーバーごと止まったので消えている）
    r.pending = r.busy = r.tasks = r.watches = undefined;
    r.retiredAt = undefined; // サーバーが止まっている間に戻された
    env.save(agent);
    // 会話ファイルに出ているものは届いている（途中まで処理したかもしれないので「続きをやる」を頼む）。出ていないものは本文を届け直す
    const seen = seenOf(pending, created ? env.confirmDelivered(r.id!, pending.map((p) => p.id), r.runtime) : new Set<string>());
    const plan = planBoot(agent, { pending, busy, tasks, seen });
    if (plan) plans.push(plan);
  }
  // しまわれたエージェント（サーバーが止まっている間にしまわれたもの）の、届け途中だったもの：送り主に知らせて、控えから外す
  const retiredUnsent = env.takeRetiredPending();
  // 2. 定義を読む
  env.loadAgents();
  for (const { agent, p } of retiredUnsent)
    if (p.from && p.from !== agent && env.hasAgent(p.from)) env.notify(p.from, `届けられなかった（途中だったかもしれない）: ${agent} は定義がしまわれた。送った本文: ${p.text.replace(/<[^>]+>/g, "").slice(0, 300)}`);
    else if (p.user) env.log(`[${agent}] しまわれたので、あなたが送ったものは届いていない: ${p.text.slice(0, 200)}`);
  // 3. 作業の途中だった会話に続きを頼み、届け途中だったものを届け直す
  for (const b of plans) {
    if (!env.hasAgent(b.agent)) {
      for (const p of b.unseen)
        if (p.from && env.hasAgent(p.from)) env.notify(p.from, `届けられなかった: ${b.agent} は定義がしまわれている。送ろうとした本文: ${p.text.replace(/<[^>]+>/g, "").slice(0, 300)}`);
      continue;
    }
    const tasksNote = b.tasks.length ? `裏で動かしていた処理（${b.tasks.join("・")}）は消えた。要るなら張り直す。` : "";
    if (b.resume) env.notify(b.agent, `中断 · サーバー停止で作業が止まった。${tasksNote || "裏で動かしていた処理も止まっている。"}続きをやる。`, { kind: "resume", covers: b.covers });
    else if (tasksNote) env.notify(b.agent, `サーバーを起動し直したので、${tasksNote}`);
    for (const p of b.unseen) env.deliver(b.agent, p.text, { user: p.user, from: p.from, kind: p.kind, id: p.id, covers: p.covers, chat: p.chat });
  }
  // 4. 見張りを張って待っていたエージェントは、会話が閉じて見張りも消えたまま、誰かが話しかけるまで起きない。
  //    どれが見張り役かはサーバーは持たない（定義に「常駐」を持たせない）ので、秘書に確かめて起こしてもらう。
  //    あわせて、起動のとき分かった記録の壊れ（todo.json など）を秘書に知らせる（机の読み込みでは控えておくだけ）
  if (env.hasAgent(env.secretary)) {
    env.notify(env.secretary, "サーバーが起動した（起動し直し・PC の起動など）。見張りを張って待っていたエージェントは、会話が閉じて見張りも消えていることがある。list_agents で閉じているものを確かめ、見張りが要るものには send で「見張りを張り直して」と頼む。");
    for (const note of env.startupNotes()) env.notify(env.secretary, note);
  }
}

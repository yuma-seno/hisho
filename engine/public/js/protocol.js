// 画面とサーバーの間の WebSocket のメッセージの一覧（型と表）。サーバー（lib/web/ws.ts の受け取り）と画面（conn.js の送受信）が同じものを読む。
// 何も import しない（サーバーも画面も読む）。メッセージを足す・変えるときは、ここと、送る側・受ける側を一緒に直す（test/protocol.test.ts が、画面とサーバーの使い方と食い違うと落ちる）。

// 画面が 1 度の refLookup で頼む番号の数（サーバーはこの数まで答える。画面は、これより多く頼むときは分けて送る）
export const REF_LOOKUP_MAX = 50;

// 画面 → サーバー。
//   agent："live"＝いま動いているエージェントの会話が相手、"readable"＝しまったものの会話でもよい（読むだけ）。無ければ相手の会話は要らない。
//   fields：項目の型。"string"・"int"・"boolean" は、合わなければサーバーは受け取らない（末尾の ? は無くてもよい）。"any" は型を問わない（受けた側が読み取る）。
export const TO_SERVER = {
  view: { agent: "readable", fields: { at: "int?" } }, // at：読んでいた所（番号）。あれば、そこを含む窓を返す
  range: { agent: "readable", fields: { start: "int", end: "int", dir: "any" } },
  more: { agent: "readable", fields: { id: "string" } }, // 押すと開く項目の全文（項目の more の印がある行）。答えは id を添えて返る
  fileOpen: { fields: { p: "string" } }, // 既定のアプリで開く（パスはサーバーが解く。開けないときは toast）
  jump: { agent: "readable", fields: { ts: "string" } },
  jumpId: { agent: "readable", fields: { id: "string" } },
  days: { agent: "readable", fields: {} },
  send: { agent: "live", fields: { text: "string", images: "any" } },
  interrupt: { agent: "live", fields: {} },
  compact: { agent: "live", fields: {} }, // 会話を要約させる（手動のコンパクション。長くなって挙動がおかしくなったときの復帰に使う）
  stopTask: { agent: "live", fields: { taskId: "string" } },
  rebuild: { agent: "live", fields: {} },
  pjSet: { agent: "live", fields: { pj: "string" } }, // PJ ラベルの付け替え（agent.md の先頭の YAML の pj 行。空文字で外す）
  rename: { agent: "live", fields: { label: "string" } }, // 表示名を変える（定義の label の行だけを書き換える）
  search: { fields: { q: "string" } },
  desk: { fields: {} },
  usageDetail: { fields: {} },
  // k113 チャット
  chatSend: { fields: { nonce: "string", text: "string", images: "any", todo: "string?", replyTo: "string?" } },
  answerSend: { fields: { nonce: "string", id: "string", rev: "int", values: "any" } }, // 回答欄を送る。返事は chatAck
  chatRange: { fields: { before: "any", limit: "any" } },
  chatSearch: { fields: { seq: "int", q: "string?", from: "string?", to: "string?" } }, // チャットの検索（言葉・日時の範囲）。答えは seq を添えて返る
  todoOpen: { fields: { id: "string" } },
  changesOpen: { fields: { node: "string?", before: "string?" } }, // 変化の一覧（node で絞る。before より古いもの）
  refLookup: { fields: { ids: "any" } }, // 画面が持たない古い作業（t・s の番号）を引く
  todoDone: { fields: { id: "string" } },
  todoReopen: { fields: { id: "string" } },
  todoPriority: { fields: { id: "string", priority: "int" } }, // 優先度を選び直した（0〜100 の範囲はサーバーの机が確かめる）
  chatRead: { fields: { id: "string" } },
  workSet: { fields: { on: "boolean" } },
  pauseSet: { fields: { on: "boolean" } }, // 全エージェントの停止（on=true）・再開。サーバーは止めない（見出しの札・設定の画面）
  autoApproveSet: { fields: { on: "boolean" } }, // 実行体の操作をすべて自動許可する設定（既定 true）
  seen: { fields: {} },
  pushSubscribe: { fields: { sub: "any", ua: "any", test: "any" } },
  pushUnsubscribe: { fields: { endpoint: "string" } },
  permission: { fields: { id: "any", allow: "any" } },
};

// サーバー → 画面（画面の on("…") で受ける）。"@open"・"@close"（つながった・切れた）は画面の中のもので、ここには入れない
export const TO_CLIENT = ["sessions", "desk", "history", "range", "more", "item", "queued", "reset", "days", "gone", "card", "resolved", "search", "chatSearch", "usageDetail", "push", "toast", "chat", "chatItem", "chatAck", "todoDetail", "refs", "changes"];

const KINDS = { string: (v) => typeof v === "string", int: Number.isInteger, boolean: (v) => typeof v === "boolean" };
// 画面から届いた（または送ろうとしている）メッセージの型を確かめる。知らない種類・項目の型違いは false
export function checkToServer(msg) {
  const spec = msg && typeof msg === "object" && Object.hasOwn(TO_SERVER, msg.type) ? TO_SERVER[msg.type] : null;
  if (!spec) return false;
  for (const [k, kind] of Object.entries(spec.fields)) {
    const check = KINDS[kind.replace(/\?$/, "")];
    if (check && !check(msg[k]) && !(kind.endsWith("?") && msg[k] === undefined)) return false;
  }
  return true;
}
export const isToServer = (type) => Object.hasOwn(TO_SERVER, type);
// 相手のエージェントの会話が要るか：undefined（要らない）・"live"・"readable"
export const agentNeed = (type) => (Object.hasOwn(TO_SERVER, type) ? TO_SERVER[type].agent : undefined);

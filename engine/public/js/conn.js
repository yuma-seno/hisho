// サーバーとのつなぎ（WebSocket）。届いたものは種類（type）ごとに受け手へ配る。切れたら、間を空けてつなぎ直す
// 画面が裏に回っている間に、つなぎは黙って死ぬことがある（スマホの PWA。切れた知らせ（close）が来ないまま、開いて見えるだけの状態が残る）。
// 戻ったとき（revive）は、生きているかを確かめ（desk を頼んで、何か返るのを待つ）、返らなければ捨てて、すぐつなぎ直す（待ち時間なし）。つなぎ直せば、各画面の "@open" が取りこぼした分を頼み直す。
// メッセージの種類と項目は protocol.js の一覧が決める（サーバーも同じものを読む）。一覧にない使い方は、開発者向けに console に出す（動きは止めない）
import { checkToServer, TO_CLIENT } from "./protocol.js";

const PROBE_MS = 4000; // 戻ったとき、これだけ待っても何も返らないつなぎは、死んでいるとみなす
const CONNECTING = 0;
const OPEN = 1;

// open：新しい WebSocket を作る関数。setTimer・clearTimer・warn は試験で差し替える
export function createConn({ open, setTimer = (f, ms) => setTimeout(f, ms), clearTimer = (t) => clearTimeout(t), probeMs = PROBE_MS, warn = (s) => console.warn(s) }) {
  const handlers = new Map();
  let ws = null;
  let up = false; // "@open" を配って、まだ "@close" を配っていない
  let retry = 0;
  let retryTimer = null; // 切れたあと、つなぎ直しを待っている
  let probeTimer = null; // 戻ったあと、生きているかの返事を待っている

  function on(type, fn) {
    if (!type.startsWith("@") && !TO_CLIENT.includes(type)) warn(`protocol.js の TO_CLIENT にないメッセージを待っている: ${type}`);
    if (!handlers.has(type)) handlers.set(type, new Set());
    handlers.get(type).add(fn);
  }
  const emit = (type, m) => {
    for (const fn of handlers.get(type) ?? []) fn(m);
  };
  const connected = () => ws?.readyState === OPEN;
  function send(msg) {
    if (!checkToServer(msg)) warn(`protocol.js の TO_SERVER と合わないメッセージを送ろうとしている: ${JSON.stringify(msg)?.slice(0, 200)}`);
    if (!connected()) return false;
    ws.send(JSON.stringify(msg));
    return true;
  }
  const stopProbe = () => {
    if (probeTimer !== null) clearTimer(probeTimer);
    probeTimer = null;
  };
  const down = () => {
    stopProbe();
    if (up) (up = false), emit("@close");
  };

  // つながった・切れたは "@open"・"@close" で配る
  function connect() {
    if (retryTimer !== null) clearTimer(retryTimer);
    retryTimer = null;
    const sock = open();
    ws = sock;
    sock.onopen = () => {
      stopProbe();
      retry = 0;
      up = true;
      emit("@open");
    };
    sock.onmessage = (e) => {
      stopProbe(); // 何か返った：生きている
      let m;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      emit(m.type, m);
    };
    sock.onclose = () => {
      down();
      retryTimer = setTimer(connect, Math.min(1000 * 2 ** retry++, 15000));
    };
  }

  // いまのつなぎを捨てて、待たずにつなぎ直す
  function drop() {
    const old = ws;
    if (old) {
      // 遅れて来る知らせ（close など）を、いまのつなぎのものと取り違えない
      old.onopen = old.onmessage = old.onclose = null;
      try {
        old.close();
      } catch {}
    }
    down();
    retry = 0;
    connect();
  }

  // 画面が裏から戻った・ネットが戻った。つなぎが生きているか確かめ、死んでいればすぐつなぎ直す
  function revive() {
    if (!ws) return; // まだ connect していない
    if (retryTimer !== null) return (retry = 0), connect(); // 切れていて、つなぎ直しを待っているところ：待たずに
    if (ws.readyState > OPEN) return drop(); // 切れた知らせの来る前に、切れている
    if (probeTimer !== null) return; // すでに確かめている（戻ったときの出来事は、続けて何本も来る）
    if (ws.readyState === OPEN) send({ type: "desk" }); // 何か返ればよい（desk は、つないだときにも頼む軽いもの）
    // つなぎかけ（CONNECTING）は、裏に回る前から止まっているかもしれない。同じ時間だけ待ち、つながらなければ捨てる
    probeTimer = setTimer(() => ((probeTimer = null), drop()), probeMs);
  }

  return { on, send, connected, connect, revive };
}

// 画面が戻ったときの出来事（裏から前へ・履歴から戻る・ネットが戻る・凍結が解ける）で revive を呼ぶ。doc・win は試験で差し替える
export function resumeEvents(doc, win, revive) {
  doc.addEventListener("visibilitychange", () => doc.visibilityState === "visible" && revive());
  doc.addEventListener("resume", revive);
  win.addEventListener("pageshow", revive);
  win.addEventListener("online", revive);
}

const conn = createConn({ open: () => new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`) });
export const { on, send, connected, connect, revive } = conn;

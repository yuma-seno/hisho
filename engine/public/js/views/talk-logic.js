// チャット・TODO の詳細の、画面に依らない決まり（送信の控え・並べ方）。DOM も import も持たない（試験が直接呼べるように）。

// 押すと開く全文の返事を、画面で控えてよいか。中身があり、動いている途中の中身（live）でないものだけ（途中の中身を控えると、閉じたあとに古い中身が出る）
export const moreCacheable = (m) => !m.missing && !m.live && (m.md !== undefined || m.input !== undefined || m.result !== undefined);

// "m12" → 12（形が違えば 0）
export const numOf = (id) => {
  const m = /^[mts](\d+)$/.exec(String(id ?? ""));
  return m ? Number(m[1]) : 0;
};

// 古い順（番号順）に並べ、同じ ID は後から来たほうで置き換える（付け先が変わった chatItem・読み足しの重なり）
export function mergeItems(items, incoming) {
  const byId = new Map(items.map((m) => [m.id, m]));
  for (const m of incoming) if (m && numOf(m.id)) byId.set(m.id, m);
  return [...byId.values()].sort((a, b) => numOf(a.id) - numOf(b.id));
}

// 新着の 1 件（chatItem）を手元に入れる。手元にある ID は差し替える（付け先が変わったもの）、手元の最後より新しいものは足す。
// 手元の先頭より古いものは（手元にある ID は先頭以降なので、手元にない古いものは）混ぜずに捨てる（さかのぼりの chat_tag で古い 1 件だけ入ると、その先頭が下がって、間の分が二度と読まれなくなる）。返り値は { items, kept }
export function acceptItem(items, item) {
  const n = numOf(item?.id);
  if (!n) return { items, kept: false };
  if (items.length && n < numOf(items[0].id)) return { items, kept: false };
  return { items: mergeItems(items, [item]), kept: true };
}

// 日のまとまり：続くメッセージを、日（day が返す文字列。dayKey）が同じ間ごとに分ける。{ key, from, to }（items の番号。from 以上 to 未満）。日は帯・見出しより 1 段強い単位（talk.js が日ごとに入れ物を作り、上端に日を留める）
export function dayGroups(items, day) {
  const out = [];
  items.forEach((m, i) => {
    const key = day(m.ts);
    if (out.length && out[out.length - 1].key === key) out[out.length - 1].to = i + 1;
    else out.push({ key, from: i, to: i + 1 });
  });
  return out;
}

// ---------------- TODO の詳細 ----------------

// 関連メッセージを時刻順（番号順）に並べ、間に入る「ほかの話」の数を添える（番号は全メッセージの通し番号なので、差から 1 を引いた数がほかの話）
export function threadOf(messages) {
  const sorted = [...messages].sort((a, b) => numOf(a.id) - numOf(b.id));
  return sorted.map((m, i) => ({ msg: m, gap: i ? Math.max(0, numOf(m.id) - numOf(sorted[i - 1].id) - 1) : 0 }));
}

// ---------------- 一覧 ----------------

// 区分ごとに分ける（無印が上）。todos は机の順（区分 → 優先度。済みは最後）のまま、区分の中の並びは崩さない。
// 無印は turn を持たないので、並びの "" に寄せてから分ける（サーバーの turn の持ち方に合わせる）
export function groupByTurn(todos, turns) {
  const known = new Set(turns);
  const turnOf = (t) => t.turn ?? "";
  const groups = turns.map((turn) => ({ turn, items: todos.filter((t) => turnOf(t) === turn) }));
  const odd = todos.filter((t) => !known.has(turnOf(t))); // 区分がおかしいもの（隠さず末尾に出す）
  if (odd.length) groups.push({ turn: "odd", items: odd });
  return groups.filter((g) => g.items.length);
}

// 印ごとに分ける（order の順、印が読めない行は最後）。todos は机の順（優先度）のまま、中の並びは崩さない。
// marks はサーバーの snapshot.mark（TODO の ID → 印。済んでいない TODO すべてに入る）。待ちの中では呼ばない（画面が待ちの行に印を出さないため）。
// 読めない印は「印なし」に寄せる（行に札が出ないのと同じ扱い。隠さず、最後のまとまりに残す）
export function groupByMark(todos, marks, order) {
  const markOf = (t) => marks?.[t.id];
  const groups = order.map((mark) => ({ mark, items: todos.filter((t) => markOf(t) === mark) }));
  const rest = todos.filter((t) => !order.includes(markOf(t)));
  if (rest.length) groups.push({ mark: "", items: rest });
  return groups.filter((g) => g.items.length);
}

// PJ なしのまとめの名前（空・未設定・読めない値）
export const PJ_NONE = "PJ なし";
// PJ ごとに分ける（値の名前の順、PJ なしは最後）。todos は机の順（優先度）のまま、中の並びは崩さない。
// 読めない値（文字でない・空白だけ）は PJ なし に寄せる（行と詳細の札が「PJ がおかしい」と値ごと出すので、ここでは分けない）
export function groupByPj(todos) {
  const by = new Map();
  for (const t of todos) {
    const k = typeof t.pj === "string" && t.pj.trim() ? t.pj.trim() : "";
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(t);
  }
  const names = [...by.keys()].filter(Boolean).sort((a, b) => a.localeCompare(b, "ja"));
  if (by.has("")) names.push("");
  return names.map((pj) => ({ pj: pj || PJ_NONE, items: by.get(pj) }));
}

// ---------------- 送信の控え（3.2） ----------------
// 控えの置き場 st は { get(key), set(key, v) → 入れられたか, del(key), keys() }（sessionStorage を webStore で包んだもの。試験では Map で差し替える）。
// タブごとに分かれる（localStorage だと、ほかのタブが画像のない控えを見つけて消してしまう）。同じタブの読み込み直しでは残り、タブを閉じると消える。
// 控えには文・付け先の TODO（詳細の欄から送ったとき）・画像の枚数だけ置く。画像は大きく入りきらないので、ページの中の mem（Map）に持つ。

// Web Storage（sessionStorage・localStorage）を、控えの置き場の形に包む。キーは prefix 付きで置く。length・key(i)・getItem・setItem・removeItem を持つものなら何でも
export function webStore(storage, prefix = "ws.") {
  return {
    get(k) {
      try {
        const v = storage.getItem(prefix + k);
        return v === null ? undefined : JSON.parse(v);
      } catch {
        return undefined;
      }
    },
    set(k, v) {
      try {
        storage.setItem(prefix + k, JSON.stringify(v));
        return true;
      } catch {
        return false; // 入りきらないなど。呼ぶ側が、控えを残せたかで動きを変える
      }
    },
    del(k) {
      try {
        storage.removeItem(prefix + k);
      } catch {}
    },
    keys() {
      try {
        const out = [];
        for (let i = 0; i < storage.length; i++) {
          const k = storage.key(i);
          if (k?.startsWith(prefix)) out.push(k.slice(prefix.length));
        }
        return out;
      } catch {
        return [];
      }
    },
  };
}

const KEY = "inflight.";
// エージェントの会話の送り損ね控え（chat.js が localStorage に置く）のキー。秘書チャットの控え（KEY＋nonce）と前置きが重ならない名前にする（重なると、秘書チャットが拾って秘書へ送ってしまう）
export const draftKey = (agent) => `agent-draft.${agent}`;
export const makeNonce = (now = Date.now(), rnd = Math.random) => `n${now.toString(36)}${Math.floor(rnd() * 36 ** 4).toString(36)}`;
// makeNonce が作る形か。秘書チャットの控え（キー "inflight."＋nonce）は、この形のものだけ扱う（ほかの画面が同じ置き場に置いた控えを、秘書への送信として送り直さない）。サーバー（lib/web/ws.ts）も同じ形で確かめる
export const isNonce = (x) => typeof x === "string" && /^n[0-9a-z]{1,40}$/.test(x);
// 控えを残す。残せたら true。残せなかったら（容量いっぱいなど）画像も持たず false
export function inflightAdd(st, mem, nonce, { text, todo, replyTo, images, ts }) {
  const imgs = images ?? [];
  mem.set(nonce, imgs);
  const ok = st.set(KEY + nonce, { text, todo: todo ?? null, ...(replyTo ? { replyTo } : {}), imageCount: imgs.length, ts }) !== false;
  if (!ok) mem.delete(nonce);
  return ok;
}
// その nonce の控えがあるか（自分が送ったものか）。chatItem が来たとき、控えを消す前に確かめる
export const inflightHas = (st, nonce) => isNonce(nonce) && st.get(KEY + nonce) !== undefined;
export function inflightDrop(st, mem, nonce) {
  st.del(KEY + nonce);
  mem.delete(nonce);
}
// 前の版が localStorage に置いた控えを、このタブの置き場（to）へ移す（移したら元は消す）。画像はもうないので、移した控えは画像つきなら lost として扱われる。移した数を返す。
// nonce の形でないもの（ほかの画面の控え）は、to へ移さず元から消す。前の版（0.1.17 まで）のエージェントの会話の控え "inflight.chat:<名前>" は、捨てずに同じ localStorage の draftKey(<名前>) へ名前を替える（送り損ねた文を黙って失わない。すでにあれば上書きしない）
export function inflightAdopt(from, to) {
  let n = 0;
  for (const k of from.keys().filter((x) => x.startsWith(KEY))) {
    const v = from.get(k);
    from.del(k);
    const rest = k.slice(KEY.length);
    if (rest.startsWith("chat:") && v && typeof v === "object" && from.get(draftKey(rest.slice(5))) === undefined) from.set(draftKey(rest.slice(5)), v);
    if (isNonce(rest) && v && typeof v === "object" && to.get(k) === undefined && to.set(k, v) !== false) n++;
  }
  return n;
}
// 返事（chatAck）：入れたなら控えを消す。error なら控えを消して、書く欄に戻すもの（{text, todo, images, error}）を返す。知らない nonce は何もしない
export function inflightAck(st, mem, ack) {
  const f = st.get(KEY + ack.nonce);
  if (!f) return null;
  const images = mem.get(ack.nonce) ?? [];
  inflightDrop(st, mem, ack.nonce);
  return ack.error ? { text: f.text, todo: f.todo ?? null, ...(f.replyTo ? { replyTo: f.replyTo } : {}), images, error: String(ack.error) } : null;
}
// 控えの一覧。古い順。画像つきなのに mem に画像がない（ページを読み込み直した）ものは lost：画像を失っているので、送り直さず、窓で確かめてから書く欄へ戻す（inflightSettle）。
// 前の版の控え（imageCount がなく、images に中身がある）は、その中身を画像として持つ（落とさない。送り直せるので lost でない）
export function inflightRetry(st, mem) {
  return st
    .keys()
    .filter((k) => k.startsWith(KEY) && isNonce(k.slice(KEY.length)))
    .map((k) => {
      const { imageCount, images: saved, ...f } = st.get(k) ?? {};
      const kept = Array.isArray(saved) ? saved : [];
      const images = mem.get(k.slice(KEY.length)) ?? kept;
      return { nonce: k.slice(KEY.length), ...f, images, lost: (imageCount ?? 0) > images.length };
    })
    .sort((a, b) => (a.ts ?? 0) - (b.ts ?? 0));
}
// つなぎ直したとき、もう一度送るもの（同じ nonce で送れば、サーバーが重複を捨てる）。画像を失ったもの（lost）は送れないので入れない
export const inflightResend = (st, mem) => inflightRetry(st, mem).filter((f) => !f.lost);
// つないで最初の chat の窓（items）が届いたとき、控えを決める。窓に同じ nonce があれば、サーバーに書けているので、黙って控えを消す。
// 窓になく画像を失ったもの（lost）は、書けていないと決めて控えを消し、書く欄に戻すもの（{text, todo}）として返す。窓になく画像があるものは、そのまま（送り直す）
export function inflightSettle(st, mem, items) {
  const written = new Set(items.flatMap((m) => (m?.nonce ? [m.nonce] : [])));
  const back = [];
  for (const f of inflightRetry(st, mem)) {
    if (written.has(f.nonce)) inflightDrop(st, mem, f.nonce);
    else if (f.lost) (inflightDrop(st, mem, f.nonce), back.push({ text: f.text, todo: f.todo ?? null, ...(f.replyTo ? { replyTo: f.replyTo } : {}) }));
  }
  return back;
}
// 控えを残してから送る。"sent"＝送った、"backup"＝控えが残せず送っていない、"offline"＝つながっておらず送れなかった（控えは消す）。
// "sent" 以外は、呼び出し側が書く欄を消さない
export function sendWithBackup(st, mem, nonce, f, doSend) {
  if (!inflightAdd(st, mem, nonce, f)) return "backup";
  if (doSend()) return "sent";
  inflightDrop(st, mem, nonce);
  return "offline";
}

// chatSend の電文（送る・送り直すのどちらも、ここで組む）。todo は、詳細の欄から送るときの付け先（TODO の ID）。replyTo は、引用したメッセージの ID（付け先は、サーバーが元のメッセージから写す）
export const chatSendMsg = ({ nonce, text, images, todo, replyTo }) => ({ type: "chatSend", nonce, text, images, ...(todo ? { todo } : {}), ...(replyTo ? { replyTo } : {}) });

// 回答欄を送る電文。id はノード、rev は答えた問いの版。仕事の画面がこれで組む
export const answerSendMsg = ({ nonce, id, rev, values }) => ({ type: "answerSend", nonce, id, rev, values });

// 送る（画面の doSend の中身）。読み取り専用なら送らない。
// send(msg) は、つながっていて送れたら true。返り値の why：""＝送った、"readonly"＝読み取り専用、"backup"＝控えが残せず送っていない、"offline"＝つながっていない。
// 送っていないときは、呼び出し側が書く欄を消さない
export function submitChat({ st, mem, readOnly, text, todo, replyTo, images, send, nonce = makeNonce(), now = Date.now() }) {
  if (readOnly) return { ok: false, why: "readonly", nonce };
  const r = sendWithBackup(st, mem, nonce, { text, todo, replyTo, images, ts: now }, () => send(chatSendMsg({ nonce, text, images, todo, replyTo })));
  return { ok: r === "sent", why: r === "sent" ? "" : r, nonce };
}

// 返信の案を押せないメッセージ：そのメッセージを引用（replyTo）したユーザーの書き込みがあるもの。届いたものに加えて、まだ返事の来ていない送信中のもの（pending の replyTo）も数える。
// 「案を押した」という記録は持たず、引用だけから決める（案は消さずに出したまま、非活性にする）
export function answeredIds(items, pending = []) {
  const out = new Set();
  for (const x of items) if (x?.by === "user" && x.replyTo) out.add(x.replyTo);
  for (const replyTo of pending) if (replyTo) out.add(replyTo);
  return out;
}

// ---------------- 位置 ----------------
// 位置の持ち主は intent の 1 つだけ：BOTTOM（いちばん下）・{ msg: ID }（そのメッセージ）・FREE（ユーザーが決めた位置。動かさない）。
// 置くのは画面の apply() の 1 か所だけ。大きさの変化・描き直し・新着・読み足しでは、intent を変えない（変えるのは、下の nextIntent の出来事だけ）。
export const BOTTOM = "bottom";
export const FREE = "free";
export const NEAR_BOTTOM = 8; // ユーザーが止まった位置が、下からこの px 以内なら、いちばん下に付いているとみなす

// 出来事で intent を変える。ev.type：
// open（開く）・send（自分が送る）・latest（「最新へ」）＝BOTTOM／item（新着。own＝自分の nonce のとき だけ BOTTOM。別の端末からの書き込みでは引っ張らない）／
// jump・seek（飛ぶ・古い ID を探し始める。id）＝{ msg: id }（seek に top を付けると、上端に置く印 top つき。未読の線）／giveup（探すのをやめた。fromBottom＝下からの距離）＝下に近ければ BOTTOM、そうでなければ FREE／
// scroll（user＝ユーザーの操作による動き。fromBottom＝下からの距離）：ユーザーの動きだけが、下に近ければ BOTTOM、そうでなければ FREE にする。ユーザーでない動き（自分で置いた分）は変えない。
// それ以外（resize・render・older・新着など）は変えない
export function nextIntent(intent, ev) {
  switch (ev?.type) {
    case "open":
    case "send":
    case "latest":
      return BOTTOM;
    case "item":
      return ev.own ? BOTTOM : intent;
    case "jump":
      return { msg: ev.id };
    case "seek":
      return ev.top ? { msg: ev.id, top: true } : { msg: ev.id };
    case "giveup":
      return ev.fromBottom <= NEAR_BOTTOM ? BOTTOM : FREE;
    case "scroll":
      if (!ev.user) return intent;
      return ev.fromBottom <= NEAR_BOTTOM ? BOTTOM : FREE;
    default:
      return intent;
  }
}

// 今、何をするか。"none"＝何もしない（ユーザーが触っている最中は置き直さない）／"bottom"＝いちばん下へ／"target"＝飛び先を真ん中へ／"top"＝飛び先を上端（見出しの下）へ（intent.top）／"keep"＝足した分だけ位置をずらさない（読み足し）。
// anchored＝読み足しで足した分の位置合わせ。自分で起こした高さの変化への補正なので、ユーザーが触っている最中でも行う（上端ではブラウザーの補正が効かず、画面の中身が飛ぶ）
export function planPlace(intent, { userActive = false, hasTarget = false, anchored = false } = {}) {
  if (userActive) return anchored ? "keep" : "none";
  if (intent === BOTTOM) return "bottom";
  if (intent && typeof intent === "object" && hasTarget) return intent.top ? "top" : "target";
  return "keep";
}

// 上端に置くとき、上に留まる見出しの高さ：日の見出し（dayH）＋そのメッセージ（at）より前から続く帯の見出しの段（外側の列ほど上。いちばん内側の列まで）。
// そのメッセージで始まる帯の見出しは、メッセージ自身の上の余白にあるので数えない。畳んだ帯（folded）は見出しを出さないので数えない。runs は bandRuns の帯（s〜e＝メッセージの番号、col＝列）、row は見出し 1 段の高さ
export function stickyTop(runs, at, dayH, row) {
  const c = runs.filter((r) => !r.folded && r.s < at && at <= r.e);
  return dayH + (c.length ? (Math.max(...c.map((r) => r.col)) + 1) * row : 0);
}

// ユーザーの操作の最中か。touch・マウスの押している間と、wheel・key・scroll のあと quiet ms（動きが止まってから）まで。
// 押している状態は、動きも新たな押下もないまま stale ms たつと無効にする（押した要素が描き直しで消えると、離した知らせが届かないため）。
// 自分で置いたとき（placed）は操作の窓を閉じる（自分で置いた動きの scroll を、ユーザーのものと取り違えない）。now は時計（試験で差し替える）
export function userGate(now = () => Date.now(), quiet = 150, stale = 3000) {
  let held = false;
  let stamp = 0;
  let until = 0;
  const g = {
    hold() {
      held = true;
      stamp = now();
    },
    release() {
      held = false;
      until = now() + quiet;
    },
    poke: () => void (until = now() + quiet), // wheel・key
    // scroll の 1 回。操作の最中なら true（ユーザーの動き）で、窓を延ばす
    scroll() {
      const on = g.active();
      if (on) (stamp = now()), held || (until = now() + quiet);
      return on;
    },
    placed() {
      held = false;
      until = 0;
    },
    active: () => (held && now() - stamp < stale) || now() < until,
  };
  return g;
}

// scroll の 1 回が、ユーザーの動きか。操作の最中（active）か、自分で置いた位置（expectTop）と違う動き（スクロールバー・支援技術・戻る操作など）なら、ユーザーのもの。
// 自分で置いた動き（scrollTop が expectTop のまま）は違う。expectTop がまだなければ（置く前）ユーザーのものとみなす
export const SELF_TOL = 1.5;
export const isUserScroll = ({ active, top, expectTop }) => !!active || expectTop === null || expectTop === undefined || Math.abs(top - expectTop) > SELF_TOL;

// 自由に読んでいる間（FREE）、画面の中身の高さが変わっても（画像の読み込み・読み足し）見ているものを動かさないための目印 { id, off, top }：
// 画面の上端にかかっている最初のメッセージの ID と、その上端からの距離 off。top は目印を取ったときの scrollTop。ブラウザーのスクロール固定（iOS にはない）には頼らない
// 目印を取る：n 件のメッセージ（上から下の順）のうち、下端が logTop より下にある最初のもの。rectAt(i) は { id, top, bottom }
export function pickAnchor(n, rectAt, logTop, scrollTop = 0) {
  let lo = 0;
  let hi = n - 1;
  let hit = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (rectAt(mid).bottom > logTop) (hit = mid), (hi = mid - 1);
    else lo = mid + 1;
  }
  if (hit < 0) return null;
  const r = rectAt(hit);
  return { id: r.id, off: r.top - logTop, top: scrollTop };
}
// 目印のメッセージが今ある位置（top）を、目印を取ったときの位置（off）に戻すための scrollTop の足し引き
export const anchorDelta = (top, logTop, off) => top - logTop - off;
// ユーザーが動かした分だけ、目印の位置を進める（高さを読まずに）。画面の高さ clientHeight より離れたら取り直す（repick）
export function shiftAnchor(a, scrollTop, clientHeight) {
  const off = a.off - (scrollTop - a.top);
  return { anchor: { ...a, off, top: scrollTop }, repick: Math.abs(off) > clientHeight };
}

// 触って動かす操作（スマホ）の受け口。押した・動かした間は操作の最中（動かすたびに、古さ防止の時刻を延ばす）、離したら窓を閉じて after（置き直し）
export function gestureEvents(gate, after) {
  const end = () => (gate.release(), after());
  return { touchstart: () => (gate.hold(), after()), touchmove: () => gate.hold(), touchend: end, touchcancel: end };
}

// ---------------- 読み込み ----------------

// chat の返事の分け方。pendingBefore＝いま頼んでいる読み足しの before（なければ null）、headId＝手元の先頭の ID。
// "first"＝最初の窓（返事に before がない）／"older"＝頼んだ読み足しの返事（before が頼んだものと一致し、手元の先頭とも一致する）／"drop"＝捨てる（古い頼みの返事など）
export function classify(pendingBefore, headId, reply) {
  const b = reply?.before;
  if (b === undefined || b === null) return "first";
  if (b === pendingBefore && b === headId) return "older";
  return "drop";
}

// 最初の窓を手元と混ぜる。手元の最後と窓の先頭が離れていて（間に未読込がある）hasMore のときだけ、置き換える（上へ読み進めた分を捨てない）。
// 混ぜたあとの hasMore は、先頭が窓の側なら窓の hasMore、手元の側なら手元の hasMore（localHasMore）。置き換えたときは replaced（読んでいた位置の先がなくなるので、画面はいちばん下へ戻す）
export function mergeWindow(items, win, hasMore, localHasMore = false) {
  const w = Array.isArray(win) ? win : [];
  if (!items.length || !w.length) return { items: mergeItems([], w), hasMore: !!hasMore, replaced: false };
  const gap = numOf(items.at(-1).id) + 1 < numOf(w[0].id);
  if (gap && hasMore) return { items: mergeItems([], w), hasMore: true, replaced: true };
  const merged = mergeItems(items, w);
  return { items: merged, hasMore: numOf(merged[0].id) < numOf(w[0].id) ? !!localHasMore : !!hasMore, replaced: false };
}

// 返事を手元に入れる。st＝{ items, hasMore, pendingBefore }。返り値は { kind, items, hasMore, pendingBefore, replaced }（drop のときは st のまま。replaced＝最初の窓で手元を置き換えた）。
// 読み足し（older）が済んだら pendingBefore を空にする。最初の窓で手元が置き換わって、頼んでいた読み足しの先頭がなくなったときも空にする（返事はもう来ても捨てられる）
export function applyReply(st, reply) {
  const kind = classify(st.pendingBefore, st.items[0]?.id, reply);
  if (kind === "drop") return { ...st, kind };
  const incoming = Array.isArray(reply?.items) ? reply.items : [];
  if (kind === "older") return { kind, items: mergeItems(st.items, incoming), hasMore: !!reply.hasMore, pendingBefore: null, replaced: false };
  const r = mergeWindow(st.items, incoming, !!reply?.hasMore, st.hasMore);
  const stale = st.pendingBefore !== null && st.pendingBefore !== undefined && r.items[0]?.id !== st.pendingBefore;
  return { kind, items: r.items, hasMore: r.hasMore, pendingBefore: stale ? null : st.pendingBefore, replaced: r.replaced };
}

// 開いたとき・飛ぶときに、「最初の窓は来ている」とみなすか：読み込み済みでつながっていれば、手元が最新の窓（新着は届き続ける）。
// そうでなければ、最初の窓（飛んだあと初めての窓）が来るまで待つ。みなさないままだと、手元より新しい ID で待ち続け、あとでその番号ができたときに飛んでしまう
export const haveLatestWindow = (loaded, connected) => !!loaded && !!connected;

// 飛び先を探す次の一手。id＝探している ID、items・hasMore＝手元、seek＝読み足した回数、max＝上限（回）。
// "found"＝手元にある／"more"＝古い方を読み足す／"giveup"＝上限を超えた（知らせを出して諦める）／
// "wait"＝まだ決められない（最初の窓が来ていない・手元が空・手元の最後より新しい。窓か新着が届いたら、また探す。win＝飛んだあとの最初の窓が来たか。来たあとは待たない）／
// "none"＝ない（手元の先頭から最後のあいだで見つからない・手元より古いのにこれ以上古いものがない・ID の形が違う）
export function seekStep({ id, items, hasMore, seek, max, win = false }) {
  if (items.some((m) => m.id === id)) return "found";
  const n = numOf(id);
  if (!n) return "none";
  if (!items.length) return win ? "none" : "wait"; // 手元が空：最初の窓を待つ（その窓が来て空なら、ない）
  const last = numOf(items.at(-1).id);
  if (n > last) return win ? "none" : "wait"; // 手元の最後より新しい：新着（その番号以上）が届くまで待つ。ただし、飛んだあとの最初の窓が来たあとは、待たない
  if (n >= numOf(items[0].id)) return "none"; // 手元の先頭以上・最後以下で見つからない（番号の抜け）：もう読み足してもない
  if (!hasMore) return "none";
  return seek >= max ? "giveup" : "more";
}
// seekStep の結果に対する動き。event＝intent を変える出来事の種類（なければ null）／more＝古い方を読み足す／flash＝飛ぶ／clear＝探すのをやめる（focus を外す）／toast＝諦めた知らせ／place＝すぐ置き直す
// wait は何もしない（focus を残し、窓・新着が届くたびの seekOn で、また決める）
// inChat＝チャットの中で押した（リンク・引用）。ない ID のとき、位置は動かさず、知らせだけ。外から開いたときは、いちばん下のまま
export function seekPlan(step, { inChat = false } = {}) {
  switch (step) {
    case "found":
      return { event: null, more: false, flash: true, clear: false, toast: false, place: false };
    case "more":
      return { event: "seek", more: true, flash: false, clear: false, toast: false, place: false };
    case "giveup":
      return { event: "giveup", more: false, flash: false, clear: true, toast: true, why: "giveup", place: false };
    case "none":
      if (inChat) return { event: null, more: false, flash: false, clear: true, toast: true, why: "none", place: false };
      return { event: "latest", more: false, flash: false, clear: true, toast: false, place: true };
    default:
      return { event: null, more: false, flash: false, clear: false, toast: false, place: false };
  }
}

// ---------------- 引用 ----------------

// TODO の詳細の欄から送ったメッセージの、送り元の TODO（吹き出しの上の枠）。サーバーが送るときに 1 度だけ書く quoteTodo だけで決める（付け先 todos とは別。chat_tag で付け外ししても変わらない）。quoteTodo のない前のメッセージは null（枠を出さない）
export const fromTodoOf = (m) => (typeof m?.quoteTodo === "string" && /^t\d+$/.test(m.quoteTodo) ? m.quoteTodo : null);

// 引用の頭：メッセージの最初の文（記号だけの行・コードの柵の行は飛ばした、最初の行）から、行頭の Markdown の記号（# > - * + 1. と **太字**）と、リンクの URL（[文](URL) は文だけ）を除いて 1 行にしたもの。
// 行の途中の記号（_ * | -5度 の -）は残す。長さは画面が省略記号で切る（ここでは暴走しない上限だけ）
export function quoteHead(text, max = 120) {
  const line = String(text ?? "").split("\n").find((l) => !/^\s*(```|~~~)/.test(l) && /[^\s`*_#>|\-+=~]/.test(l)) ?? "";
  let out = line;
  for (let prev = ""; prev !== out; ) (prev = out), (out = out.replace(/^\s*(#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+)/, ""));
  return out
    .replace(/^\s*(\*\*|__)(.+?)\1/, "$2")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

// 書きかけ（draft）：{ text, images, replyTo }。送れなかった控え（back）を足す：文は後ろに足し、画像は並べ、引用は書きかけに別のものがあればそれを守る（上書きしない）
export function mergeDraft(d, back) {
  const text = d?.text ? (back.text ? `${d.text}\n${back.text}` : d.text) : (back.text ?? "");
  return { text, images: [...(d?.images ?? []), ...(back.images ?? [])], replyTo: d?.replyTo || back.replyTo || null };
}
// 何も入っていない書きかけは、控えない
export const draftEmpty = (d) => !d || (!d.text && !d.images?.length && !d.replyTo);

// ---------------- 送れなかったときの戻し先 ----------------

// サーバーが「その付け先に送れない」と断ったときの文（lib の noTodo の書き出し）：t は「TODO がない」、秘書の chat_post の付け先なしは「付け先（todos）がない」（ユーザーの送信には来ないが同じに見る）。画面は、秘書向けの長い文でなく、短く言い換える
export const NO_TODO_RE = /^(TODO |付け先（todos）)がない/;
// 引用の元を断った文（lib の checkReply の書き出し）
export const NO_REPLY_RE = /^引用の元のメッセージがない/;
// 送れなかった（chatAck の error）控え back（inflightAck の返り値）の、戻し先と知らせ。
// 詳細の欄から送ったもの：欄の下書き（todo.<ID>）へ。ただし、その TODO がもうないときは、チャットの書く欄へ（詳細の欄は出ない）
export function failPlan(back) {
  const gone = !!back.todo && NO_TODO_RE.test(back.error);
  if (back.todo && !gone) return { to: "todo", todo: back.todo, replyTo: null, toast: `送れませんでした：${back.error}。書く欄に戻しました` };
  if (gone) return { to: "chat", todo: null, replyTo: null, toast: "送れませんでした：この TODO はもうありません。チャットの書く欄に戻しました" };
  // 引用の元がなくて断られたものは、引用を外して戻す（そのまま戻すと、同じ失敗を繰り返す）
  if (back.replyTo && NO_REPLY_RE.test(back.error)) return { to: "chat", todo: null, replyTo: null, toast: "送れませんでした：引用の元がありません。引用を外して書く欄に戻しました" };
  return { to: "chat", todo: null, replyTo: back.replyTo ?? null, toast: `送れませんでした：${back.error}` };
}
// 送る前に断った理由（submitChat の why）の知らせ
export const whyText = (why) => (why === "readonly" ? "いまは読み取り専用で、書き込めません" : why === "backup" ? "送信の控えを残せないので、送っていません" : "サーバーにつながっていません");

// ---------------- 画像の寸法の控え（読み込む前に枠を取る） ----------------
// チャットの画像は loading="lazy" で寸法が書かれておらず、読み込むまで高さが 0 で、読み込むと下の中身が押し出される。
// 読み込んだ画像の寸法を端末（localStorage）に控え、次に描くときは width・height を付けて先に枠を取り、読み込めたら外す（見た目は読み込んだあとと同じ：.msg-card img は height:auto なので、比率だけが効く。.bubble-imgs img は max-height があるので、収めた寸法を付ける）。
// 控えは、画像のパス → [幅, 高さ]。件数に上限（IMG_CAP）があり、古いものから捨てる

export const IMG_CAP = 300;
const IMG_STORE_KEY = "all";

// <img> の src（/api/file?p=パス）から、控えのキー（パス）。サーバーのファイルでなければ null
export function imgKey(src) {
  const m = /^\/api\/file\?p=([^&]+)/.exec(String(src ?? ""));
  if (!m) return null;
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return null;
  }
}

const sizeOk = (n) => Number.isFinite(n) && n > 0;

// st＝webStore。控えは手元（Map。入れた順＝古い順）で引く。入れ直した（寸法が変わった）ものは、新しい側へ回る。
// 書くときは、端末の控えを読み直して混ぜる（ほかのタブが足した分を消さない）。手元にだけあるもの（書けなかった分）は、古い側に残す
const readSizes = (st) => {
  const map = new Map();
  const saved = st.get(IMG_STORE_KEY);
  for (const e of Array.isArray(saved) ? saved : []) if (Array.isArray(e) && typeof e[0] === "string" && sizeOk(e[1]) && sizeOk(e[2])) map.set(e[0], [e[1], e[2]]);
  return map;
};
export function imgSizes(st, cap = IMG_CAP) {
  let map = readSizes(st);
  while (map.size > cap) map.delete(map.keys().next().value);
  // 書く：混ぜて、上限を超えた分を古い方から捨て、端末へ。書けたら true
  const save = (change) => {
    const disk = readSizes(st);
    const merged = new Map([...map].filter(([k]) => !disk.has(k)));
    for (const [k, v] of disk) merged.set(k, v);
    change(merged);
    while (merged.size > cap) merged.delete(merged.keys().next().value);
    map = merged;
    return st.set(IMG_STORE_KEY, [...map].map(([k, v]) => [k, v[0], v[1]])) !== false;
  };
  return {
    get(key) {
      const v = map.get(key);
      return v ? { w: v[0], h: v[1] } : null;
    },
    // 控える。同じ寸法がもうあれば何もしない。変わった・新しいものは、新しい側に入れる。端末に書けたら true（書けなければ、手元にだけ残して false）
    put(key, w, h) {
      if (!key || !sizeOk(w) || !sizeOk(h)) return false;
      const old = readSizes(st).get(key) ?? map.get(key);
      if (old && old[0] === w && old[1] === h) return false;
      return save((m) => (m.delete(key), m.set(key, [w, h])));
    },
    // 忘れる（読み込めなかった画像）。あって消せたら true
    forget(key) {
      if (!key || !(map.has(key) || readSizes(st).has(key))) return false;
      return save((m) => m.delete(key));
    },
    get size() {
      return map.size;
    },
  };
}

// 描くとき：控えがあれば、width・height を付けて枠を取る（なければ何もしない。すでに付いていれば、付け直さない）。
// maxH：画像の高さに上限（CSS の max-height）があるときは、上限に収めた寸法を付ける（幅を実寸のまま決めると、上限で高さだけ縮んで形が変わる）
export function imgReserve(sizes, im, maxH = Infinity) {
  const key = imgKey(im.getAttribute("src"));
  const v = key && sizes.get(key);
  if (!v || im.getAttribute("width") || im.getAttribute("height")) return false;
  const k = Math.min(1, maxH / v.h);
  im.setAttribute("width", String(Math.round(v.w * k)));
  im.setAttribute("height", String(Math.round(v.h * k)));
  return true;
}

// 読み込めたとき：寸法を控え、付けた枠は外す（読み込んだ画像は、枠がなくても同じ大きさで、ファイルが差し替わっていても実寸に従う）
export function imgRemember(sizes, im) {
  const key = imgKey(im.getAttribute("src"));
  const w = im.naturalWidth;
  const h = im.naturalHeight;
  if (!key || !sizeOk(w) || !sizeOk(h)) return false;
  im.removeAttribute("width");
  im.removeAttribute("height");
  return sizes.put(key, w, h);
}

// 読み込めなかったとき：付けた枠を外し、控えも忘れる（枠だけ残って、空の場所が空いたままにならない）
export function imgFail(sizes, im) {
  im.removeAttribute("width");
  im.removeAttribute("height");
  return sizes.forget(imgKey(im.getAttribute("src")));
}

// ユーザーが付けた画像（.bubble-imgs img）の高さの上限。style.css の max-height と同じ（試験が突き合わせる）
export const BUBBLE_IMG_MAX_H = 160;

// 吹き出しの本文を使い回すかの印。本文が同じなら同じ印。ID（t・k・m・s）らしいものを含む本文は、リンクになるかが机（TODO・作業・最後のメッセージ）で変わるので、机の印も入れる
export const hasRefText = (text) => /[tkms][0-9]+/.test(String(text ?? ""));
export const refSig = (desk) => (desk ? [desk.chatLast, (desk.works ?? []).map((w) => w.id).join(","), (desk.todos ?? []).map((t) => t.id).join(",")].join("|") : "");
export const bodyKey = (m, text, desk) => [m.id, text, desk ? 1 : 0, hasRefText(text) ? refSig(desk) : ""].join(String.fromCharCode(1));

// ---------------- 既読 ----------------
// 既読の位置は 1 つ（全端末で共通。サーバーが持つ。chatRead＝そこまで読んだメッセージの ID、"" は 1 通も読んでいない）。位置より新しいメッセージが未読。
// あなた自身の書き込みは読むものではないので、未読には数えない（別の端末で書いても、未読の線はその下の秘書のメッセージに引く）

// 未読の最初のメッセージ（位置より新しい、あなた以外のメッセージのうち最初のもの）。なければ null
export const firstUnread = (items, readId) => items.find((m) => m.by !== "user" && numOf(m.id) > numOf(readId)) ?? null;

// 読んだメッセージ：下の縁が画面（上端 top・下端 bottom）の中にあるもののうち、いちばん新しいもの（長くて上がはみ出しているものも、下の縁が見えていれば読んだ）。rows＝[{ id, bottom }]（古い順）。なければ ""
export function newestSeen(rows, top, bottom, slack = 1) {
  for (let i = rows.length - 1; i >= 0; i--) if (rows[i].bottom >= top && rows[i].bottom <= bottom + slack) return rows[i].id;
  return "";
}

// 位置を進める先：いま見えた seenId が、手元で最も進んだ位置（server の位置・もう送った位置）より新しければそれ。進まなければ ""（送らない。位置は戻さない）
export const readAdvance = (seenId, ...known) => (seenId && numOf(seenId) > Math.max(0, ...known.map(numOf)) ? seenId : "");

// 既読を進めてよい上限：いまの位置（readId）より新しく、隠れている（畳んだ帯の中の）メッセージのうち、いちばん古いものの番号。隠れがなければ Infinity。
// 隠れたメッセージを飛び越えて既読を進めない（見えていないものを読んだことにしない。帯を開けば、そこから進む）
export function readLimit(readId, hiddenIds) {
  const r = numOf(readId);
  return hiddenIds.reduce((lim, id) => {
    const n = numOf(id);
    return n > r && n < lim ? n : lim;
  }, Infinity);
}

// 読んだことにしてよいか。決め直し中（deciding）・最初の窓や机がまだ（loaded・desk）・前に出ていない（visible）・フォーカスがない（focused。PC の窓を出したまま別の窓を使っている間）・詳細のダイアログが開いている（dialog）・log に高さがない（height）間は付けない
export const canMark = ({ shown, deciding, loaded, desk, visible, focused, dialog, height }) => !!(shown && !deciding && loaded && desk && visible && focused && !dialog && height > 0);

// 戻った・フォーカスが戻った・つながりが切れた：未読の最初を決め直す状態（最新の窓が届くまで待つ：wait）。
// 開いた直後の「そこへ置く」（prev.move）は引き継ぐが、戻ったときは線を引き直すだけでスクロールは動かさない。
// 戻ったときに置くと、開き直す前の位置（いちばん下）から線（会話の途中）へ奪われる
export const resumeUnread = (prev) => ({ seek: 0, move: !!prev?.move, wait: true });

// 開いたとき・決め直すとき、どこへ置くか。items・hasMore＝手元、readId＝既読の位置、seek＝読み足した回数、max＝上限（回）、wait＝最新の窓を待っている。
// { kind: "line", id }＝未読の最初（ここに線を引いて、ここへ置く）／{ kind: "none" }＝未読がない（いちばん下）／{ kind: "older" }＝古い方を読み足す（位置の境目が手元にまだ来ていない）／{ kind: "wait" }＝最新の窓が届くまで決めない。
// 未読の最初と言えるのは、位置より前のメッセージが手元にある（境目がある）か、これ以上古いものがないとき。上限を超えたら、探すのをやめる（いちばん下）
export function unreadPlan({ items, hasMore, readId, seek, max, wait = false }) {
  if (wait) return { kind: "wait" }; // 決め直し中で、最新の窓がまだ届いていない：古い手元では決めない
  const r = numOf(readId);
  if (!items.length || numOf(items.at(-1).id) <= r) return { kind: "none" }; // 手元の最後まで読んである
  const edge = !hasMore || items.some((m) => numOf(m.id) <= r);
  if (!edge) return seek >= max ? { kind: "none" } : { kind: "older" };
  const u = firstUnread(items, readId);
  return u ? { kind: "line", id: u.id } : { kind: "none" };
}

// エンジンの版が上がったとき、開いたままの画面を 1 度だけ読み込み直す（画面の JS・CSS は読み込んだ時の版のまま残るため）。
// 版はサーバーが sessions に載せる（ver）。画面は最初につながったときの版を覚え、つなぎ直したときに違っていれば読み込み直す。
// 読み込み直しても同じ版にならないとき（控えが残っているなど）に回り続けないよう、読み込み直した先の版を sessionStorage に控え、同じ版では 2 度目をしない。

// 読み込み直すか。loaded＝この画面が覚えている版、server＝今つながっているサーバーの版、tried＝すでに読み込み直した先の版（なければ空）
export const shouldReload = (loaded, server, tried) => !!loaded && !!server && loaded !== server && tried !== server;

// 設定の画面に出す版（sessions の ver）。版が載っていない sessions（古いサーバー）でも、前に分かった版のまま
export const keepVer = (prev, ver) => (typeof ver === "string" && ver ? ver : prev);

const KEY = "ws.reloadedFor";
let loaded = "";

// sessions が届くたびに呼ぶ。st は sessionStorage に似たもの（get・set）、reload は読み込み直す関数（どちらも試験で差し替える）
export function checkVersion(server, st, reload) {
  if (typeof server !== "string" || !server) return false;
  if (!loaded) {
    loaded = server;
    return false;
  }
  const tried = st.get(KEY);
  if (tried === null || !shouldReload(loaded, server, tried)) return false; // null＝控えが使えない（止める手がないので読み込み直さない）
  st.set(KEY, server);
  reload();
  return true;
}
export const resetLoadedVersion = () => {
  loaded = "";
};

// このタブの控え（sessionStorage。使えないときは控えなし＝同じ版で 2 度目を止められないので、読み込み直しは行わない）
export const tabStore = {
  get: (k) => {
    try {
      return sessionStorage.getItem(k) ?? "";
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      sessionStorage.setItem(k, v);
    } catch {}
  },
};

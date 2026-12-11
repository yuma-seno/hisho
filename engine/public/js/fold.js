// 畳む・開くの控え（この端末）。1 つのキー（fold）に、既定と違うものだけ置く（既定のままなら何も残らない）。
// キー：todo:<区分>（TODO の一覧の区分）・todo:<区分>:m:<印>／todo:<区分>:pj:<PJ>（TODO の一覧の、区分の中のまとまり）・todo:done（済んだ TODO）・dlg:memo・dlg:thread（TODO の詳細の欄）・agent:pj:<PJ>（エージェントの一覧の PJ ごとのまとめ）・band:<t の ID>（チャットの TODO の帯。同じ TODO が別の日の帯として現れても同じ控え。既定は開く）
import { store } from "./util.js";

const KEY = "fold";

// st は { get(k, d), set(k, v), del(k) }（localStorage を包んだ store。試験では Map で差し替える）
export function makeFold(st) {
  const read = () => {
    const v = st.get(KEY, {});
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  };
  return {
    // 開いているか。dflt は、控えがないときの開き具合
    get(k, dflt) {
      const v = read()[k];
      return typeof v === "boolean" ? v : dflt;
    },
    // 開け閉めを控える。既定と同じなら控えを消す（残すのは既定と違うものだけ）
    set(k, open, dflt) {
      const all = { ...read() };
      if (open === dflt) delete all[k];
      else all[k] = open;
      if (Object.keys(all).length) st.set(KEY, all);
      else st.del(KEY);
    },
  };
}

export const fold = makeFold(store);

// 前の版の控え（todo.doneOpen：済んだ TODO を開いているか）を、新しい控えへ移す。移したら前のものは消す
export function migrateFold(st, f) {
  const old = st.get("todo.doneOpen");
  if (old === undefined) return;
  if (old === true) f.set("todo:done", true, false);
  st.del("todo.doneOpen");
}

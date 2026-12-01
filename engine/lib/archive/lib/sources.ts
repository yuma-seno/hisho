// 設定（settings.json の sources）から読む先（Source）を組み立てる。どの取り込み口で読むかは sources の adapter で決める（必ず書く）。
// 収集役は本物の道具（書き込める DB・状態。ブラウザを使う取り込み口には Edge も）を渡し、知らせ・生存確認・検索は読み取りだけの道具を渡す
import { ReadError, type Adapter, type Clock, type Deps, type Source, type SourceAlerts, type SourceStatus, type ItemStore } from "./source.ts";
import { SETTINGS_PATH, type Settings } from "./paths.ts";

// 本物の時計。sleep は signal が立てば待たずに戻る
export const realClock: Clock = {
  now: () => Date.now(),
  sleep: (ms, signal) =>
    new Promise<void>((resolve) => {
      if (signal?.aborted) return resolve();
      const done = () => {
        clearTimeout(timer);
        signal?.removeEventListener("abort", done);
        resolve();
      };
      const timer = setTimeout(done, ms);
      signal?.addEventListener("abort", done, { once: true });
    }),
  timer: (ms, cancel) =>
    new Promise<boolean>((resolve) => {
      if (cancel?.aborted) return resolve(false);
      const t = setTimeout(() => { cancel?.removeEventListener("abort", stop); resolve(true); }, ms);
      const stop = () => { clearTimeout(t); resolve(false); };
      cancel?.addEventListener("abort", stop, { once: true });
    }),
};

// 読み込めなかった部品（adapters/registry.ts の loadAdapters が集める）。その部品を設定が指していれば、設定の誤りの文に理由を添える
export type AdapterLoadError = { dir: string; error: string };

// 利用者に見せる理由の文から、URL の ? 以降・# 以降・URL の中の認証情報・Bearer・「token=…」などの値を消し、1 行に収める（既定 200 字）（設定の値や URL が入った例外の文が、そのまま異常・ログに出ないように）
// 値は空白・引用符・句読点（、。，）・閉じ括弧で止める（後ろの「直し方：…」まで消さない）
export function scrubReason(e: unknown, max = 200): string {
  const raw = e instanceof Error ? e.message : String(e);
  return raw
    .replace(/([a-z][a-z0-9+.-]*:\/\/)[^\s/?#"'<>]*@/gi, "$1") // 認証情報（パスワードに @ があっても最後の @ まで）
    .replace(/([a-z][a-z0-9+.-]*:\/\/[^\s?#"'<>、。，）」)]*)[?#][^\s"'<>、。，）」)]*/gi, "$1") // URL の ? # 以降（句読点で止める）
    .replace(/\?[A-Za-z0-9_.%-]+=[^\s"'<>、。，）」)]*/g, "") // スキームのない ?名前=値
    .replace(/\bbearer\s+[^\s"'<>、。，）」)]+/gi, "Bearer ***")
    .replace(/(token|secret|password|passwd|pwd|api[-_]?key|key|sig|signature|authorization|cookie)(["']?\s*[=:]\s*["']?)[^\s"'<>、。，）」)]+/gi, "$1$2***")
    .replace(/\s+/g, " ").trim().slice(0, max);
}

// 作れなかった読む先の代わり。ほかの読む先は読み続け、これは読むたびに ReadError "config" を返す（異常は開いたときに 1 回知らせ、直るまで開いたまま。直して起こし直せば読めて閉じる）。
// 知らせ・検索・生存確認からも普通の読む先として扱える（新着は部品の絞り込みなしで出す。
// 知らせ側でだけ壊れている（収集役は前の設定・部品で読んでいる）とき、行を飛ばすと直しても出ないため、条件なしで出す）
// fix：直し方の文（理由の切り詰めの外に置く。理由が長くても切れないように）
function brokenSource(key: string, cfg: unknown, why: string, fix: string): Source {
  const c = (cfg ?? {}) as { label?: unknown; adapter?: unknown };
  const label = typeof c.label === "string" && c.label ? c.label : key;
  const detail = `設定の誤りで読めない（${why}）。${fix}。ほかの読む先は読んでいる`;
  return {
    key, label, intervalMs: 5 * 60_000, staleMs: 15 * 60_000, quietWorkHours: null, clearOnOk: [],
    readRound: async () => { throw new ReadError("config", detail); },
    newsCondition: () => ({ sql: "1 = 1", params: [] }),
    urgentWhy: () => null,
    mentionsMe: () => false,
    placeName: (place) => place,
    link: () => "",
    ref: (place, id) => `${place}/${id}`,
    summary: () => "設定の誤り",
    allowWrite: () => false,
  };
}

// readDirs：読んだ置き場所（設定の誤りの文に添える。init の記録が別の場所に切り替わっていても、どこを見たかが分かる）
// 読む先 1 つの組み立てが失敗しても（adapter がない・登録されていない・create が投げた）、全体は投げない。その読む先だけを brokenSource にして、ほかは動かす
export function buildSources<D extends Deps = Deps>(settings: Settings, adapters: Adapter[], depsFor: (key: string) => D, loadErrors: AdapterLoadError[] = [], readDirs: string[] = []): Source[] {
  return Object.entries(settings.sources).map(([key, cfg]) => {
    // 直し方の文。部品が読めない・名前の書き違い（登録されていない）は、親ごと起こし直す（部品は親が起動のときに読む。常駐の子も読み直す）。ほかは設定を直して収集役を起こし直せば足りる
    let fix = `${SETTINGS_PATH} の sources.${key} を直す（使わないなら消す）。直したら hisho archive supervise restart で収集役を起こし直す`;
    try {
      const name = (cfg as { adapter?: unknown } | null)?.adapter;
      if (typeof name !== "string" || !name) throw new Error(`adapter がない（あるのは ${adapters.map((x) => x.name).join("・") || "なし"}）`);
      const a = adapters.find((x) => x.name === name);
      if (!a) {
        fix = `sources.${key} の adapter の名前か、読み込めなかった部品を直す。直したら hisho archive supervise stop（親ごと起こし直す。常駐の子も読み直す）`;
        const why = loadErrors.map((e) => `${e.dir}：${e.error}`).join(" / ");
        throw new Error(`adapter「${name}」は登録されていない（あるのは ${adapters.map((x) => x.name).join("・") || "なし"}）${why ? `。読み込めなかった部品：${why}` : ""}${readDirs.length ? `。読んだ置き場所：${readDirs.join("・")}` : ""}`);
      }
      try {
        return a.create(key, cfg, depsFor(key));
      } catch (e) {
        throw new Error(`adapter「${name}」の設定が合わない：${scrubReason(e)}`);
      }
    } catch (e) {
      return brokenSource(key, cfg, scrubReason(e, 600), fix); // 登録されていない理由（読めなかった部品・置き場所）は長めに残す
    }
  });
}

export const noAlerts: SourceAlerts = { open() {}, close() {}, once() {}, isOpen: () => false };

// 読み取りだけの道具（知らせ・生存確認・検索）。ブラウザは渡さず、異常は出さず、状態は捨てる
export function readerDeps(store: ItemStore, settings: Settings): (key: string) => Deps {
  return () => ({
    store, alerts: noAlerts, settings, clock: realClock, progress: () => {}, log: () => {},
    status: { last_ok: 0, last_try: 0, last_error: null, login_required: false, messages: 0, last_arrival: 0 } as SourceStatus,
  });
}

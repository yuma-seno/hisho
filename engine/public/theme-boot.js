// 画面の明るさ（自動・ライト・ダーク）。ふつうのスクリプトで、最初の描画より前に動く（ちらつきを防ぐ）。<html data-theme="light|dark"> を付け、style.css の暗い色はそれだけで決まる。
// 選びはこの端末の localStorage（ws.theme。値は JSON の文字列。store.get("theme") と同じ形）。画面の JS（設定）は window.wsTheme を使う
(() => {
  const KEY = "ws.theme";
  const CHOICES = ["auto", "light", "dark"];
  const mq = matchMedia("(prefers-color-scheme: dark)");
  // 実際に使う明るさ。auto は端末に合わせる
  const resolve = (choice, prefersDark) => (choice === "dark" || (choice !== "light" && !!prefersDark) ? "dark" : "light");
  const read = () => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY));
      return CHOICES.includes(v) ? v : "auto";
    } catch {
      return "auto";
    }
  };
  const apply = (choice = read()) => {
    const root = document.documentElement;
    root.dataset.theme = resolve(choice, mq.matches);
    // スマホのバー（theme-color）は、画面の地の色（--surface）に合わせる。色はここに書かず、style.css から読む
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && typeof getComputedStyle === "function") {
      const c = getComputedStyle(root).getPropertyValue("--surface").trim();
      if (c) meta.setAttribute("content", c);
    }
  };
  const set = (choice) => {
    if (!CHOICES.includes(choice)) return false;
    try {
      localStorage.setItem(KEY, JSON.stringify(choice));
    } catch {} // 控えを残せなくても、今の画面には効かせる
    apply(choice);
    return true;
  };
  window.wsTheme = { CHOICES, resolve, read, set, apply };
  apply();
  // 追いかける仕掛けは最後に付ける（古いブラウザーで addEventListener がなくて投げても、明るさの適用と選びは残る）
  mq.addEventListener("change", () => apply());
  addEventListener("storage", (e) => e.key === KEY && apply()); // 別のタブで変えたとき
})();

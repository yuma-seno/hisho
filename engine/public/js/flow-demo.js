// フローの画面の見本データ（架空）。机（todo.json）に「前後関係・親子・担当」を持たせるまでの仮の中身。
// どのノードも同じ形（中にノードがあれば親）。どれにも note・card・due・会話を持たせられる。
// type：decide・check・hand・teach は「あなた」、ai はエージェント、ext は外の人。after は先に終わる必要があるもの。
export const TODAY = "2026-12-21";
const N = (id, parent, title, o = {}) => ({ id, in: parent, title, after: [], askRev: 0, ...o });
// 選択肢：[値, 名前, 説明?]
const O = (...rows) => rows.map(([value, label, desc]) => ({ value, label, desc }));

export const ITEMS = [
  N("pa", null, "A社改修", { note: "注文画面と帳票の刷新。1/29 納品" }),
  N("pb", null, "B社保守", { note: "月次の保守と障害対応" }),
  N("pc", null, "採用", { note: "エンジニア 1 名" }),
  N("req", "pa", "要件を固める"),
  N("r1", "req", "打ち合わせメモから要件を起こす", { kind: "ai", who: "設計担当", doneAt: TODAY, doneNote: "12/8 要件一覧 32 件" }),
  N("r2", "req", "要件一覧を確かめる", { kind: "check", after: ["r1"], doneAt: TODAY, doneNote: "12/10 2 件を直して確定", todo: "t301" }),

  N("adj", "pa", "前倒しの調整", { note: "A社の前倒し依頼への返事", due: "2026-12-22",
    card: { ask: "A社の前倒し依頼に、12/22 までに返事をします。", why: ["返事が遅れると、先方の社内の調整が間に合わない"], refs: ["先方メール（12/17）"], unknown: ["先方の社内発表の範囲"] } }),
  N("a1", "adj", "前倒しした場合の日程を引き直す", { kind: "ai", after: ["r2"], who: "進行担当", doneAt: TODAY, doneNote: "12/18 案を 3 つ作った" }),
  N("a2", "adj", "納期を決める", { kind: "decide", after: ["a1"], todo: "t318", due: "2026-12-22", priority: 90, weight: "mid", mins: 10, note: "おすすめは B（帳票だけ後から）",
    card: {
      ask: "A社から「1/29 の納品を 1/15 に早められないか」と来ています。どう返しますか。",
      rec: "B：注文画面は 1/15、帳票は 1/29 の 2 回に分ける",
      why: ["注文画面は今の進み方なら 1/12 に試験まで終わる", "帳票は先方の項目の回答がまだで、早めると作り直しが出やすい"],
      materials: [
        { type: "table", title: "3 つの案を比べる", by: "plan", pick: "B", cols: [["A", "全部 1/15"], ["B", "2 回に分ける"], ["C", "1/29 のまま"]],
          rows: [["社内発表 1/18 に", ["ok", "両方出せる"], ["ok", "注文画面を出せる"], ["ng", "何も出せない"]],
            ["試験の日数", ["ng", "3 日"], ["ok", "8 日"], ["ok", "8 日"]],
            ["年末年始の稼働", ["ng", "あり"], ["ok", "なし"], ["ok", "なし"]],
            ["先方の立ち会い", ["ok", "1 回"], ["mid", "2 回"], ["ok", "1 回"]],
            ["作り直しの心配", ["ng", "高い"], ["mid", "低い"], ["ok", "低い"]]] },
        { type: "timeline", title: "選んだ案の日程", by: "plan", pick: "B", from: "2026-12-21", to: "2027-01-31", mark: ["2027-01-18", "社内発表"],
          plans: {
            A: [["注文画面", "2026-12-21", "2027-01-15"], ["帳票", "2026-12-24", "2027-01-15", "warn"], ["試験", "2027-01-12", "2027-01-15", "warn"]],
            B: [["注文画面", "2026-12-21", "2027-01-15"], ["帳票", "2027-01-08", "2027-01-29"], ["試験", "2027-01-05", "2027-01-14"]],
            C: [["注文画面", "2026-12-21", "2027-01-22"], ["帳票", "2027-01-05", "2027-01-27"], ["試験", "2027-01-20", "2027-01-29"]],
          } },
        { type: "images", title: "今できているもの・まだのもの", items: [["/demo/flow/order.png", "注文画面（12/19 の時点。一覧の絞り込みだけ作成中）"], ["/demo/flow/report.png", "帳票の見本（灰色の項目は先方の回答待ち）"]] },
        { type: "video", title: "B の場合、1/15〜1/29 の月末作業はこうなります", src: "/demo/flow/manual.webm", poster: "/demo/flow/manual-poster.png", caption: "12 秒。帳票ができるまで、一覧を表計算に移して手で集計します（月末 1 回・約 40 分）" },
        { type: "quote", title: "先方の依頼", text: "「1/18 の社内発表で注文画面を見せたいので、15 日に間に合いませんか」", from: "山本さん 12/17 のメール",
          full: "いつもお世話になっております。\n急なご相談で恐縮ですが、1/18 に社内発表が決まりました。\n1/18 の社内発表で注文画面を見せたいので、15 日に間に合いませんか。\n帳票については、経理にも確認します。" },
      ],
      unknown: ["帳票も 1/18 に必要かは、聞けていません"],
      fields: [
        { key: "plan", type: "radio", label: "返し方", required: true, options: O(["A", "A　全部 1/15", "年末年始も稼働"], ["B", "B　2 回に分ける", "秘書のおすすめ"], ["C", "C　1/29 のまま"], ["other", "どれでもない", "すぐ下の欄に書く"]) },
        { key: "alt", type: "textarea", label: "別の案", required: true, when: { plan: "other" } },
        { key: "report", type: "select", label: "帳票の納品日", required: true, when: { plan: "B" }, options: O(["0129", "1/29（元の納期）"], ["0205", "2/5（余裕をみる）"], ["ask", "先方に希望を聞く"]) },
        { key: "holiday", type: "checks", label: "年末年始に稼働する担当", required: true, when: { plan: "A" }, options: O(["impl", "実装担当"], ["test", "試験担当"], ["me", "自分"]) },
        { key: "mail", type: "checks", label: "返信に入れること", when: { plan: ["B", "C"] }, options: O(["visit", "立ち会いの候補日"], ["limit", "帳票の項目の回答期限"]) },
        { key: "limit", type: "text", label: "回答期限", required: true, when: { mail: "limit" }, placeholder: "例：12/25" },
        { key: "urgent", type: "check", label: "返信の下書きは今日中にほしい" },
      ],
    } }),
  N("a3", "adj", "先方への返信の下書きを作る", { kind: "ai", after: ["a2"], who: "秘書" }),
  N("a4", "adj", "返信を確かめて送る", { kind: "check", after: ["a3"], mins: 5 }),
  N("a5", "adj", "先方の了承", { kind: "wait", after: ["a4"], who: "山本さん（A社）" }),

  N("ord", "pa", "注文画面"),
  N("o1", "ord", "画面の設計", { kind: "ai", after: ["r2"], who: "設計担当", doneAt: TODAY, doneNote: "12/12 3 画面" }),
  N("o2", "ord", "設計を確かめる", { kind: "check", after: ["o1"], doneAt: TODAY, doneNote: "12/15 一覧の列を 2 つ追加", todo: "t309" }),
  N("imp", "ord", "実装", { after: ["o2"] }),
  N("i1", "imp", "登録の画面", { kind: "ai", who: "実装担当", doneAt: TODAY, doneNote: "12/19 試験 24 件が通過" }),
  N("i2", "imp", "一覧の画面", { kind: "ai", who: "実装担当", note: "絞り込みを作成中", prog: [3, 5] }),
  N("i3", "imp", "確認メールの送信", { kind: "ai", after: ["i1"], who: "実装担当2", note: "文面の差し込みを作成中", prog: [1, 4] }),
  N("o3", "ord", "通しの試験", { kind: "ai", after: ["i2", "i3"], who: "試験担当" }),
  N("o4", "ord", "実機で注文してみる", { kind: "hand", after: ["o3"], mins: 20, note: "社内の端末が要る" }),

  N("rep", "pa", "帳票", { after: ["r2"] }),
  N("p1", "rep", "帳票の項目の回答", { kind: "wait", who: "佐藤さん（A社）", since: "2026-12-16", note: "12/23 に再確認する" }),
  N("p2", "rep", "今の帳票の使われ方を教える", { kind: "teach", todo: "t320", mins: 5, priority: 60, weight: "light", note: "月末に誰が何を見るか",
    card: { ask: "今の帳票を、月末に誰がどの順で見ているかを教えてください。", why: ["並び順と改ページの位置が、これで決まる"], refs: ["現行の帳票.pdf"], materials: [{ type: "images", title: "今の帳票", items: [["/demo/flow/report.png", "いまの帳票を写した見本"]] }],
      fields: [
        { key: "who", type: "checks", label: "月末に見る人", required: true, options: O(["acc", "経理"], ["sales", "営業"], ["boss", "役員"], ["other", "ほか"]) },
        { key: "whoelse", type: "text", label: "ほかに見る人", required: true, when: { who: "other" } },
        { key: "order", type: "select", label: "並べる順", required: true, options: O(["date", "日付順"], ["client", "取引先ごと"], ["staff", "担当ごと"], ["unknown", "分からない"]) },
      ], unknown: ["経理以外が見ているかは分かりません"] } }),
  N("p3", "rep", "帳票の実装", { kind: "ai", after: ["p1", "p2", "a5", "i2"], who: "実装担当2" }),
  N("p4", "rep", "帳票の見本を確かめる", { kind: "check", after: ["p3"], mins: 10 }),

  N("rel", "pa", "テストと納品"),
  N("d1", "rel", "受け入れ試験の手順書", { kind: "ai", after: ["r2"], who: "試験担当", note: "32 件中 18 件を作成", prog: [18, 32] }),
  N("d2", "rel", "先方の立ち会い", { kind: "hand", after: ["o4", "p4", "d1"], due: "2027-01-28", mins: 120 }),
  N("d3", "rel", "納品してよいか決める", { kind: "decide", after: ["d2"], due: "2027-01-29" }),

  N("inc", "pb", "ログインできない不具合"),
  N("b1", "inc", "原因を調べる", { kind: "ai", who: "保守担当", doneAt: TODAY, doneNote: "12/20 期限切れの証明書" }),
  N("b2", "inc", "今夜直すか、定期の停止日に直すか", { kind: "decide", after: ["b1"], todo: "t322", due: "2026-12-21", priority: 100, weight: "light", mins: 3, note: "利用者 12 人が入れない",
    card: { ask: "証明書の期限切れで、B社の 12 人がログインできません。いつ直しますか。", rec: "A：今夜 22 時に直す（停止 5 分）",
      why: ["回避の手順がなく、明日の朝から業務が止まる"], materials: [{ type: "images", title: "利用者に出ている画面", items: [["/demo/flow/error.png", "ログインすると、この警告で先へ進めません"]] },
        { type: "table", title: "2 つの案を比べる", by: "plan", pick: "A", cols: [["A", "今夜 22 時"], ["B", "12/27 の定期停止"]],
          rows: [["入れない期間", ["ok", "今夜まで"], ["ng", "あと 6 日"]], ["サービスの停止", ["mid", "5 分"], ["ok", "定期の枠内"]], ["先方への連絡", ["mid", "今すぐ要る"], ["ok", "定例の案内"]]] }],
      fields: [
        { key: "plan", type: "radio", label: "いつ直すか", required: true, options: O(["A", "A　今夜 22 時", "秘書のおすすめ"], ["B", "B　12/27 の定期停止"], ["other", "どれでもない", "すぐ下の欄に書く"]) },
        { key: "alt", type: "textarea", label: "別の案", required: true, when: { plan: "other" } },
        { key: "tell", type: "select", label: "先方への連絡", required: true, when: { plan: "A" }, options: O(["draft", "下書きを見てから自分で送る"], ["call", "自分で電話する"]) },
      ], refs: ["調査の記録.md"], unknown: ["夜間に使う人がいるかは未確認"] } }),
  N("b3", "inc", "証明書を入れ替える", { kind: "ai", after: ["b2"], who: "保守担当" }),
  N("b4", "inc", "入れるようになったか確かめる", { kind: "check", after: ["b3"], mins: 5 }),
  N("mon", "pb", "12 月の月次報告"),
  N("m1", "mon", "稼働と問い合わせを集計する", { kind: "ai", who: "保守担当", note: "問い合わせ 41 件を分類中", prog: [2, 3] }),
  N("m2", "mon", "先方に伝えたいことを足す", { kind: "teach", after: ["m1"], due: "2026-12-24", mins: 5 }),
  N("m3", "mon", "報告書を確かめて送る", { kind: "check", after: ["m2", "b4"], due: "2026-12-28", mins: 15 }),

  N("hire", "pc", "候補者 2 名の選考"),
  N("h1", "hire", "書類の要点をまとめる", { kind: "ai", who: "秘書", doneAt: TODAY, doneNote: "12/19 2 名分" }),
  N("h2", "hire", "面接に進む人を決める", { kind: "decide", after: ["h1"], todo: "t315", due: "2026-12-23", priority: 70, weight: "mid", mins: 15, note: "2 名とも進める案",
    card: { ask: "書類が 2 名分そろいました。誰を面接に呼びますか。", rec: "2 名とも呼ぶ", why: ["経験の偏りが違い、書類だけでは比べにくい"], refs: ["候補者の要点.md"], unknown: ["希望年収は 1 名分しか分かりません"] } }),
  N("h3", "hire", "日程の候補を送る", { kind: "ai", after: ["h2"], who: "秘書" }),
  N("h4", "hire", "面接する", { kind: "hand", after: ["h3"], mins: 60 }),
];

// ノードごとの会話の見本（[誰が, 文]）
export const CHATS = {
  a2: [["user", "B にした場合、立ち会いは何日必要？"], ["secretary", "2 回で合わせて 1 日半です。1/14 の午後と 1/28 の終日を候補にしています。"]],
  adj: [["secretary", "返信の期限は明日です。決まれば、下書きはこちらで作ります。"]],
  i2: [["user", "絞り込みに担当者も足して"], ["secretary", "実装担当に伝えました。今の作業に含めます。"]],
};

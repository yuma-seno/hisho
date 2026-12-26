f='public/js/flow-demo.js'; s=open(f).read()
i=s.index('  N("a2", "adj"'); j=s.index('  N("a3", "adj"')
a2='''  N("a2", "adj", "納期を決める", { type: "decide", after: ["a1"], todo: "t318", due: "2026-12-22", priority: 90, weight: "mid", mins: 10, note: "おすすめは B（帳票だけ後から）",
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
          full: "いつもお世話になっております。\\n急なご相談で恐縮ですが、1/18 に社内発表が決まりました。\\n1/18 の社内発表で注文画面を見せたいので、15 日に間に合いませんか。\\n帳票については、経理にも確認します。" },
      ],
      unknown: ["帳票も 1/18 に必要かは、聞けていません"],
      form: [
        { key: "plan", type: "radio", label: "返し方", required: true, options: [["A", "A　全部 1/15", "年末年始も稼働"], ["B", "B　2 回に分ける", "秘書のおすすめ"], ["C", "C　1/29 のまま"], ["other", "どれでもない", "下の自由記述に書く"]] },
        { key: "report", type: "select", label: "帳票の納品日", required: true, when: { plan: "B" }, options: [["0129", "1/29（元の納期）"], ["0205", "2/5（余裕をみる）"], ["ask", "先方に希望を聞く"]] },
        { key: "holiday", type: "checks", label: "年末年始に稼働する担当", required: true, when: { plan: "A" }, options: [["impl", "実装担当"], ["test", "試験担当"], ["me", "自分"]] },
        { key: "mail", type: "checks", label: "返信に入れること", when: { plan: ["B", "C"] }, options: [["visit", "立ち会いの候補日"], ["limit", "帳票の項目の回答期限"]] },
        { key: "limit", type: "text", label: "回答期限", required: true, when: { mail: "limit" }, placeholder: "例：12/25" },
        { key: "urgent", type: "check", label: "返信の下書きは今日中にほしい" },
      ],
    } }),
'''
s=s[:i]+a2+s[j:]
def rep(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)
rep('options: [["A", "今夜 22 時", "停止 5 分。先方へ今すぐ連絡が要る"], ["B", "12/27 の定期停止", "6 日間入れないまま"]], ',
    '''materials: [{ type: "images", title: "利用者に出ている画面", items: [["/demo/flow/error.png", "ログインすると、この警告で先へ進めません"]] },
        { type: "table", title: "2 つの案を比べる", by: "plan", pick: "A", cols: [["A", "今夜 22 時"], ["B", "12/27 の定期停止"]],
          rows: [["入れない期間", ["ok", "今夜まで"], ["ng", "あと 6 日"]], ["サービスの停止", ["mid", "5 分"], ["ok", "定期の枠内"]], ["先方への連絡", ["mid", "今すぐ要る"], ["ok", "定例の案内"]]] }],
      form: [
        { key: "plan", type: "radio", label: "いつ直すか", required: true, options: [["A", "A　今夜 22 時", "秘書のおすすめ"], ["B", "B　12/27 の定期停止"], ["other", "どれでもない", "下の自由記述に書く"]] },
        { key: "tell", type: "select", label: "先方への連絡", required: true, when: { plan: "A" }, options: [["draft", "下書きを見てから自分で送る"], ["call", "自分で電話する"]] },
      ], ''')
rep('refs: ["現行の帳票.pdf"], ','''refs: ["現行の帳票.pdf"], materials: [{ type: "images", title: "今の帳票", items: [["/demo/flow/report.png", "いまの帳票を写した見本"]] }],
      form: [
        { key: "who", type: "checks", label: "月末に見る人", required: true, options: [["acc", "経理"], ["sales", "営業"], ["boss", "役員"], ["other", "ほか"]] },
        { key: "whoelse", type: "text", label: "ほかに見る人", required: true, when: { who: "other" } },
        { key: "order", type: "select", label: "並べる順", required: true, options: [["date", "日付順"], ["client", "取引先ごと"], ["staff", "担当ごと"], ["unknown", "分からない"]] },
      ], ''')
# 別案の扱い：「どれでもない」のときは自由記述が必須
s=s.replace('["other", "どれでもない", "下の自由記述に書く"]] },\n        { key: "report"','["other", "どれでもない", "下の自由記述に書く"]] },\n        { key: "alt", type: "textarea", label: "別の案", required: true, when: { plan: "other" } },\n        { key: "report"')
s=s.replace('["other", "どれでもない", "下の自由記述に書く"]] },\n        { key: "tell"','["other", "どれでもない", "下の自由記述に書く"]] },\n        { key: "alt", type: "textarea", label: "別の案", required: true, when: { plan: "other" } },\n        { key: "tell"')
s=s.replace('"下の自由記述に書く"','"すぐ下の欄に書く"')
open(f,'w').write(s)

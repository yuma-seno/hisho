# #583 実装メモ（試験だけの PR を出した後）
## 方針
- mins: node-types.ts / node-edit.ts FIELDS / tools.ts(zod) / desk-view.ts(node_read の fields) / flow.js(boxHtml, renderList の合計と行) / style.css(.fl-mins) から削除。desk-migrate.ts readNodes で `delete x.mins`。
- diff: desk.ts edit() の appendChange で title/priority/weight/due の前後（文字列、無い側はキーなし）。差がなければ diff キーなし。
  desk-view.ts changesPage は diff をこの 4 欄に絞って返す（古い版の turn/body などは出さない）。desk-types.ts の Field もそこに合わせて整理。
- changes-logic.js: actionLabel(action) / diffRows(diff)（due は M/D、weight は 軽中重、無い値は「なし」）。groupByDay/mergeHead はそのまま。
- パネル: flow-changes.js を native <dialog>（右寄せ、860px 以下は全面。app.js の backdropCloses 相当で外側押下で閉じる）に。
  route は今のまま（tab "changes"）。flow.js は tab==="changes" のとき下の画面のタブ(base、直接開いたら flow)を描き、その上に dialog。
  開く: setHead actions の iconBtn("changes"=時計の矢印アイコンが util.js にある) → go("#/changes")。
  閉じる: アプリ内から開いた(from !== null)なら history.back()、直接開いたなら go(base, true)。
  行を押す: base が list なら #/yours/<ID>、flow なら #/flow/<ID>（詳細が右に出る。戻るで履歴に戻る）。「詳しく」「さらに読む」「絞り込みを外す」は残す。
  KINDS などの「表示」フィルタの tab==="changes" 分岐、dom.changes は削除。subtab から変化を削除。
- 一覧の行: .fl-q を grid(40px 1fr)。左に priorityTag と weightTag（無ければ「—」.w-none）。「優先度」「重さ」の small は付けない。
- 見た目: /tmp/atomaton-workspace/mock/design.mjs の css が正。完了の色は固定値でなく var(--fl-ai) の color-mix でダークも見る。
- docs/dev/design.md:266 付近、dev/mutate/cases/ui-dialog.ts、README の「変化」の記述も直す。
- 撮影: cd mock && ./server.sh start && node shoot.mjs --label after （1 コマンドで）

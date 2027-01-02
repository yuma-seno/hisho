# #648 実装の引き継ぎ（engineer）
状態：テストだけの PR を出した。実装は完成済みで impl/ にある（リポジトリと同じ相対パス。そのままコピーすれば戻る）。
戻し方：cp -r /tmp/atomaton-workspace/v648/impl/. /home/runner/work/hisho/hisho/ → bun install → テスト → commit_and_push → update_pr（下の本文。Tests only の行を消す）→ hand_off_after_ci(reviewer, engineer)
main が進んでいたら、上書きコピーの前に git diff で衝突を確かめる。

## PR 本文の材料（実測は Linux x64・4コア）
- 全テスト（CI の test と同じコマンド）：2626 pass / 32 skip / 0 fail
- 実物を取得して CLI で日本語の動画を作成：https://github.com/yuma-seno/hisho/blob/business-docs/designs/648/impl-sample.mp4
  markdown: [![impl-sample](https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/designs/648/impl-sample.mp4.thumb.png)](https://github.com/yuma-seno/hisho/blob/business-docs/designs/648/impl-sample.mp4)
- 通信遮断：seccomp で AF_INET/AF_INET6 の socket と io_uring を拒否（scripts/nonet.c。子孫すべてに効く）。bun の fetch が失敗することを確認した上で、取得後の make --narrate は成功。未取得なら rc=2 で理由を出す。
- 秒数の式：1.2 + 漢字かな/6 + 数字/4 + 英字/13 + 0.3×途中の句読点（声0。5・9 も同じ長さ、3 は短め）。日英 37 行で測定。最大の下振れは 2 文 53 字の行で 1.0 秒（make は実測の長さで止まるので、はみ出した動画は出ない）
- ディスク 174M（du）。声の耳での確認はしていない。
- 設計との差：wav は JS で書き、モデルは model フォルダに chdir して名前だけで渡す（Windows の日本語パス対策、未検証）。表示「音声は合成です」は別 canvas に重ねる。check のプレビューには出ない。英字だけの台本は lang=en。ひな形の「Enter」はカタカナに直した。SKILL.md と secretary.md の「秘密情報は無音」を削除。
- Windows の懸念：System32 にも onnxruntime.dll があるので、アドオンの隣の DLL が読まれるかは実機で要確認。sherpa-onnx.node の node.exe は delay load（静的に確認）。Mac は @loader_path rpath（静的に確認）、minos x64 10.15 / arm64 11。

## マージ後に人が Windows / Mac で試す手順
1. hisho update。日本語のユーザー名の Windows アカウントがあればそこで
2. video doctor → 「読み上げ：未取得」
3. video init p.html → video make p.html a.mp4 --narrate（取得して成功。音声と右上の表示を確認）
4. ネットワークを切って同じコマンドがもう一度成功する
5. hisho uninstall で <家>/tts が消える

import pathlib
def sub(p,a,b,n=1):
    f=pathlib.Path(p); s=f.read_text()
    assert s.count(a)==n,(p,a,s.count(a))
    f.write_text(s.replace(a,b))
p='base/common/secretary.md'
sub(p,'これまで・困っていること・おすすめ・材料・メモ・優先度の変更では届かない','問いの文のほかの説明・おすすめ・メモ・優先度の変更では届かない')
sub(p,'材料の `quote` の `text` に文面の全文、`from` に「送り先：…」（宛先・CC・投稿先・件名・添付のうち、あるもの）を書く。','カードの `html` の `<blockquote>` に文面の全文を書き（改行は `<br>`）、その近くに「送り先：…」（宛先・CC・投稿先・件名・添付のうち、あるもの）を書く。')
sub('base/claude-code/plugins/hisho-secretary/skills/onboarding/SKILL.md','カードの材料に写した','カードの `html` に写した')
sub('tools/render/skills/diagram/SKILL.md','PNG のパスを、そのまま材料の `images` に書く。','`html` に `<img data-shows="mockup" src="PNG のパス" alt="説明">` と書く。')
sub('tools/render/skills/explainer-video/SKILL.md','問いのカードの材料に、そのパスを書く。','問いのカードの `html` に `<video data-shows="mockup" src="そのパス" controls></video>` と書く。')
p='docs/dev/design.md'
sub(p,'（材料の `quote` に文面の全文と送り先を載せる。画面は改行を残して描く）','（`html` の `<blockquote>` に文面の全文を載せ、送り先を添える。改行は `<br>`）')
sub(p,'説明が HTML のときは `mdHtml`（同じ `localImages` と `linkAnchors`）を通るので、どちらも同じ規則で出る','カードの説明（HTML）は `views/card-desc.js` が描き、ファイルのパスとリンクの行き先は同じ `localPath`（`js/path.js`）と `openLink` で決める')
s=pathlib.Path(p).read_text()
i=s.index('- **説明の中の画像とリンク**'); j=s.index('\n',i)
s=s[:i]+'- **説明の中の画像とリンク**：`img` の `src` は、この PC のファイルのパスを `/api/file?p=…` にする。`a`・`area` の `href` は、http と https の URL は別のタブ（`target="_blank"`・`rel="noopener noreferrer"`）で開き、この PC のファイルのパスは `href` を外して `.file-link` にして、押すと文中のパスと同じく開く（画像と文字のファイルは画面、Office・PDF などはアプリ）。メモは `js/md.js` の `md`（`localImages`・`linkAnchors`）、カードの説明は `js/views/card-desc.js`（行き先の判定は `js/card-view.js`）が行う。配信の口は増やさず、`/api/file` の断り（秘密の置き場所など）がそのまま効く。'+s[j:]
pathlib.Path(p).write_text(s)
sub('engine/lib/core/card-upgrade.ts','`<blockquote>${esc(m.text)}${','`<blockquote>${esc(m.text).replaceAll("\\n", "<br>")}${')
sub('engine/test/card-upgrade.test.ts','{ type: "quote", text: "引用の文",','{ type: "quote", text: "引用の文\\n次の行",')

def sub(path, old, new):
    s=open(path,encoding='utf-8').read()
    assert s.count(old)==1,(path,old,s.count(old))
    open(path,'w',encoding='utf-8').write(s.replace(old,new))

U='docs/usage.md'
s=open(U,encoding='utf-8').read()
a=s.index('Chrome か Edge などのブラウザ、ffmpeg、日本語の書体が要り')
b=s.index('\n',a)
s=s[:a]+'Chrome か Edge などのブラウザと日本語の書体が要ります（hisho は入れません）。ffmpeg は、PATH に使えるもの（libx264 と aac）が無ければ、入れるときか最初の書き出しで hisho が配布元から取得します（30MB ほど。家の `ffmpeg/`）。手元のものを使うなら `HISHO_FFMPEG` にその場所を指定します。声を付ける edge-tts の代わりの部品は内蔵で、Python は要りません。有無は `video doctor` で分かります（この道具を選んだエージェントに頼むと実行します）。**声を付けると、ナレーションの文章を外部（Microsoft の音声サービス）へ送るので、秘密の内容を読ませないでください。** このサービスは公式の API ではないため、使えなくなることがあります（そのときは `hisho update`）。'+s[b:]
open(U,'w',encoding='utf-8').write(s)
sub(U,'| `HTTPS_PROXY` | プロキシの下で使うとき |','| `HISHO_FFMPEG` | `video` が使う ffmpeg の場所（指定すると取得しない） |\n| `HTTPS_PROXY` | プロキシの下で使うとき（ffmpeg の取得と、`video` の音声も） |')

sub('docs/customize.md','（ffmpeg が要る。音声解説は edge-tts で、','（ffmpeg は無ければ取得する。音声解説は内蔵の edge-tts で、')
sub('docs/dev/design.md','ffmpeg・edge-tts は同梱しない。edge-tts は `--narrate`・`--voice` のときだけ起こす（文章が外部へ出るため））',
 'ffmpeg は配布物に入れず、PATH に使えるものが無ければ使う PC が版と sha256 を固定した配布元から取って `<家>\\\\ffmpeg` に置く（`install/ffmpeg.ts`。`setup.ts` と `video` が使う）。声は依存の `node-edge-tts` で、`--narrate`・`--voice` のときだけ Microsoft へ接続する（文章が外部へ出るため））')
sub('docs/dev/design.md','`<家>\\current`・`versions` を消す','`<家>\\current`・`versions`・`ffmpeg`（取得分）を消す')
sub('docs/install.md','版の写し（家の `versions/`・`current`）と入口','版の写し（家の `versions/`・`current`）、取得した ffmpeg（家の `ffmpeg/`）と入口')

K='tools/render/skills/explainer-video/SKILL.md'
sub(K,'1. `video doctor`：ブラウザ・ffmpeg・日本語の書体・edge-tts の有無と入れ方が出る。足りないものは勝手に入れず、出た 1 行を人に伝える。',
 '1. `video doctor`：ブラウザ・ffmpeg・日本語の書体・edge-tts の状態が出る。ブラウザや書体が足りなければ勝手に入れず、出た 1 行を人に伝える。ffmpeg の「未取得」は、`video make` が自分で取得するので、そのまま進める。')
sub(K,'edge-tts が無いのに `--narrate` を付けると、入れ方を出して止まる。黙って無音にしたものは出さない。',
 'edge-tts は内蔵で、入れるものは無い。音声サービスにつながらなければ理由と次の手を出して止まる。黙って無音にしたものは出さない。')

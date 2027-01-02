import re
p='docs/dev/design.md'
lines=open(p).read().split('\n')
def sw(prefix,new):
    i=[k for k,l in enumerate(lines) if l.startswith(prefix)]
    assert len(i)==1,(prefix,i)
    if new is None: del lines[i[0]]
    elif callable(new): lines[i[0]]=new(lines[i[0]])
    else: lines[i[0]:i[0]+1]=new.split('\n')
def rep(a,b):
    def f(l):
        assert a in l,a
        return l.replace(a,b)
    return f
sw('| `#/flow`・`#/flow/n12` |', lambda l: rep('`#/flow`・`#/flow/n12`','`#/flow`')(rep('ノードを選ぶと右の欄に出す。','ノードを選ぶと詳細を開く。')(l)))
sw('| `#/yours` |','| `#/yours` | あなたの番（同 `flow.js`） | ユーザーの番のノードの一覧。開いた直後は何も選ばない |')
sw('| `#/changes`・', None)
sw('| `#/todo/<ID>`・','''| `…?node=<ID>` | ノードの詳細（`views/node-pane.js`。中身は `views/flow-side.js`） | どの行き先の URL にも足せて、その画面の上に開く。仕事では右の欄として画面を寄せ、ほかの画面では上に重ねる（860px 以下は下からのシート） |
| `#/flow?changes`・`…?changes=<ID>` | 履歴のパネル（`views/flow-changes.js`） | 右に開く（860px 以下は全面）。変化の記録を日ごとに、題名・優先度・重さ・期限の前後と一緒に出す。`changes=<ID>` はそのノードだけに絞る。`agent` 向けの記録と、前の版のユーザーの発言の写しは出さない |
| `#/flow/<ID>`・`#/yours/<ID>`・`#/todo/<ID>`・`#/tasks/<ID>`・`#/changes` | 前の書き方 | 本文・通知・ブックマークに残るもので、`route.js` が今の形に読み替える |''')
sw('- **右の欄**','- **ノードの詳細**（`views/flow-side.js`）：' + [l for l in lines if l.startswith('- **右の欄**')][0].split('：',1)[1] + '仕事の「全体の流れ」の上のほかでは「流れで見る」を出し、図のそのノードへ移って強調する（図にないノードには出さない）。')
sw('- 「戻る」はブラウザの履歴に従う。', rep('「戻る」はブラウザの履歴に従う。',''))
sw('- 「戻る」は直接開いた画面','''- **画面の移り方と「戻る」**（`js/nav.js`。ブラウザーの履歴を触るのはここだけ）：
  - 場所（チャット・仕事・エージェントなど）を移ると履歴に積む。「全体の流れ」と「あなたの番」の切り替えは置き換える。下のタブの「仕事」は最後に見ていたほうを開く。
  - 詳細・履歴のパネル・ダイアログを開くのも積むので、「戻る」は上に重ねたものから 1 つずつ閉じる。詳細の中の番号をたどったときも積み、図や一覧で別のノードを選び直したときは置き換える。× は詳細を全部閉じる。
  - 読んでいた位置は、場所を開いた回ごとに控え、「戻る」で帰ると戻す。
  - URL から直接開いたときは、下の画面を敷いてからその上に重ねる。見出しの「戻る」は、アプリの中で移ってきていなければ親の画面へ移る。
  - ブラウザーの戻るボタンは、画面を一度も押していないページが自分で積んだ履歴を飛ばす（Chromium の [history manipulation intervention](https://chromium.googlesource.com/chromium/src/+/main/docs/history_manipulation_intervention.md)）。直接開いて何も押さずに戻ると、下の画面ではなく前のサイトへ出る。アプリ側では変えられない。''')
sw('- **ダイアログ**', rep('背景を押すか Esc で閉じる（`dlg-nav.js`）','背景を押すか Esc、「戻る」で閉じる（開くのは `nav.js` の `openModal`、背景の押下は `dlg-nav.js`）'))
sw('- **キー**', rep('仕事の図で Esc は選んだノードを外す（`flow.js`）','詳細が開いていれば Esc で閉じる（入力欄に打っている間は閉じない）'))
open(p,'w').write('\n'.join(lines))

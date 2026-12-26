# tree page
def n(badge,cls,text,note='',kids='',extra=''):
    return f'<li class="{extra}"><div class="row"><span class="b {cls}">{badge}</span><span>{text}</span><span class="note">{note}</span></div>{"<ul>"+kids+"</ul>" if kids else ""}</li>'
g=lambda text,note,kids:f'<li><div class="row g"><span>▾ {text}</span><span class="note">{note}</span></div><ul>{kids}</ul></li>'
tree=g('A社改修','7件中2件完了',
  n('済','done','要件をまとめる')+n('済','done','影響範囲を調べる')+
  g('前倒し対応','',n('決める','you','納期の回答案を選ぶ','今日まで',extra='sel')+n('AI','ai','返信を下書きする','↑の後')+n('手を動かす','you','返信を送る','下書きの後'))+
  g('実装','3日遅れ',n('AI作業中','ai','注文画面を作る')+n('未着手','todo','帳票を作る','納期の回答しだい')))
tree+=g('B社保守','',n('教える','you','定例で出た要望の中身')+n('待ち','wait','先方の再現手順','12/22に依頼'))
tree+=g('社内','',n('確かめる','you','経費の申請内容'))
html=f'''<meta charset="utf-8"><link rel="stylesheet" href="common.css"><style>
body{{display:flex;gap:14px}}ul{{list-style:none}}ul ul{{margin-left:12px;border-left:2px solid #e3e6ea;padding-left:10px}}
.row{{display:flex;align-items:center;padding:5px 8px;border-radius:6px}}.g{{font-weight:700}}
.note{{margin-left:auto;font-size:12px;color:#6b7280;font-weight:400;padding-left:8px}}
.sel>.row{{background:#eff5ff;outline:2px solid #2563eb}}
.sw{{display:flex;gap:6px;margin-bottom:12px}}.sw span{{border:1px solid #cbd0d8;border-radius:20px;padding:2px 14px;font-size:13px}}.sw .on{{background:#1f2328;color:#fff}}
</style><body>
<div class="box" style="width:520px"><div class="sw"><span class="on">全体</span><span>あなたの番だけ（4）</span></div><ul>{tree}</ul></div>
<div class="box" style="flex:1"><div class="sm">A社改修 › 前倒し対応</div><h2><span class="b you">決める</span>納期の回答案を選ぶ</h2>
<h3>選んだ葉の中身がここに開く（詳しくは2枚目）</h3>
<div class="sm">A社が帳票を含む全体の納品を2週間早めたいと言っています。実装は3日遅れています。</div>
<h3>葉の種類で、右側の中身が変わる</h3>
<p><span class="b you">決める</span>問い・根拠・選択肢</p><p><span class="b you">確かめる</span>成果物と、直したい点の書き込み欄</p><p><span class="b you">手を動かす</span>手順と「済んだ」ボタン</p><p><span class="b ai">AI作業中</span>途中の状況と成果物。口を挟める</p><p><span class="b done">済</span>何を決めたか・何ができたかの記録</p>
<div style="margin-top:150px;border:1px dashed #9aa2ad;border-radius:8px;padding:10px 12px;color:#6b7280">この葉について話す／新しい依頼を書く（チャット）</div></div></body>'''
open('tree.html','w').write(html)

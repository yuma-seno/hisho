import json,os
ws='/tmp/shot570/ws'; d=ws+'/agents/secretary/desk'; os.makedirs(d,exist_ok=True)
for n,l,p in [('keiri','経理','経費と請求'),('saiyo','採用','採用計画と面接の調整'),('chosa','調査','相場と競合の調べもの'),('gijiroku','議事録','打ち合わせの記録')]:
    os.makedirs(f'{ws}/agents/{n}',exist_ok=True)
    open(f'{ws}/agents/{n}/agent.md','w').write(f'---\nlabel: {l}\npurpose: {p}\n---\n{p}\n')
AT='2026-12-31T09:00:00+09:00'
def node(i,title,parent=None,kind=None,pri=50,after=(),**o):
    x=dict(id=i,title=title,after=list(after),askRev=1,createdAt=AT,updatedAt=AT,**o)
    if parent: x['in']=parent
    if kind: x['kind']=kind; x['priority']=pri
    return x
q=lambda t:dict(quote=t,link='https://example.com/mail')
card=dict(background='A 社の契約が 1 月末で切れる',problem='単価と期間が決まらず、見積を出せない',ask='どの条件で更新するか',
  options=[dict(value='y1',label='+3% で 1 年',outcome='来期にまた交渉できる',good='値上げの余地が残る',risk='1 年後に条件が変わる'),
           dict(value='y2',label='据え置きで 2 年',outcome='2 年間は同じ単価',good='売上が読める',risk='値上げ交渉ができない')],
  recommend=dict(value='y1',why='先方の予算に収まる'),meanwhile='比較表と見積の下書きを作る',unknown=['先方の決裁日'])
nodes=[
 node('n1','A 社との契約を更新する',**q('A 社の更新、早めに進めて')),
 node('s1','料金の比較表を作る','n1','ai',80,doneAt=AT,doneBy='secretary'),
 node('d1','更新の条件を決める','n1','decide',90,['s1'],due='2027-01-08',mins=10,card=card),
 node('s2','見積を作る','n1','ai',70,['d1']),
 node('h1','見積を A 社に送る','n1','hand',60,['s2'],mins=5),
 node('w1','A 社の返事','n1','wait',50,['h1'],due='2027-01-15'),
 node('n2','11 月分の経費精算を締める',**q('今月の精算、締め切りまでに')),
 node('w2','タクシー代の領収書（田中さん）','n2','wait',70,due='2027-01-04'),
 node('s3','精算の一覧を作る','n2','ai',60,['w2']),
 node('c1','精算の一覧を確かめる','n2','check',80,['s3'],mins=15,due='2027-01-05'),
 node('n3','来期の採用計画を承認する',**q('採用計画、来週の役員会に出したい')),
 node('s4','営業 1 名の根拠を詰める','n3','ai',60),
 node('c2','エンジニア 2 名の根拠を確かめる','n3','check',75,mins=10,due='2027-01-07'),
 node('h2','役員会に出す','n3','hand',50,['s4','c2'],mins=5),
]
json.dump(dict(version=4,seq=40,workSeq=30,nodes=nodes),open(d+'/todo.json','w'),ensure_ascii=False)
msgs=[('secretary','09:00','おはようございます。A 社の比較表を置きました。+3% は先方の予算に収まりますが、2 年にすると来期の値上げ交渉ができません。条件を「あなたの番」に出したので、選んでください。',['d1']),
 ('user','09:04','おはよう。打ち合わせのあとで決める。比較表には先方の決裁日も足して。',['d1']),
 ('secretary','09:05','足しました。決裁日は先方に確認中です。',['d1']),
 ('user','11:32','採用計画、エンジニア 2 名の根拠だけ先に見せて。',['c2']),
 ('secretary','11:35','エンジニア 2 名は、来期の受注見込み 3 件から逆算して説明できます。営業 1 名の根拠はまだ弱いので、今日中に詰めます。',['c2']),
 ('user','15:18','15:30 から外出。急ぎの連絡だけ通知して。',[]),
 ('secretary','15:19','承知しました。急ぎだけ通知します。',[])]
open(d+'/chat.jsonl','w').write(''.join(json.dumps(dict(k='msg',id=f'm{i+1}',ts=f'2026-12-31T{t}:00+09:00',by=b,text=x,todos=n),ensure_ascii=False)+'\n' for i,(b,t,x,n) in enumerate(msgs)))

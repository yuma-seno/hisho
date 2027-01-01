import json
d={
'cycle':{"title":"仕事の回し方","steps":["依頼を受ける","担当を決める","作る","確かめる","直すところを集める"]},
'before_after':{"title":"図の作り方の変化","before":["HTML を毎回手で書く","配置を目で合わせる","文字があふれる"],"after":["JSON の指定を書く","配置は種類が決める","PNG をそのままカードに渡す"]},
'swimlane':{"title":"依頼から確認まで","lanes":["ユーザー","秘書","担当エージェント"],"steps":[{"lane":"ユーザー","text":"依頼する"},{"lane":"秘書","text":"担当に頼む"},{"lane":"担当エージェント","text":"資料を作る"},{"lane":"秘書","text":"証拠を確かめる"},{"lane":"ユーザー","text":"判断する"}]},
'decision':{"title":"撮り方の選び方","nodes":[{"id":"a","text":"7 種類に当てはまる?","shape":"diamond"},{"id":"b","text":"diagram で JSON を書く"},{"id":"c","text":"render で HTML を書く"}],"edges":[{"from":"a","to":"b","label":"はい"},{"from":"a","to":"c","label":"いいえ"}]},
'sequence':{"title":"問いのカードを出す","actors":["秘書","diagram","問いのカード"],"messages":[{"from":"秘書","to":"diagram","text":"JSON の指定"},{"from":"diagram","to":"秘書","text":"PNG のパス"},{"from":"秘書","to":"秘書","text":"画像を開いて確かめる"},{"from":"秘書","to":"問いのカード","text":"images に渡す"}]},
'tree':{"title":"道具の分け方","root":"render の道具","children":[{"text":"render","children":[{"text":"画面の見本"},{"text":"比較表の画像"}]},{"text":"diagram","children":[{"text":"流れ"},{"text":"受け渡し"}]}]},
'metrics':{"title":"今月の結果","items":[{"value":"42%","label":"手戻りの削減"},{"value":"3 件","label":"未回答の問い"},{"value":"1.8x","label":"処理の速さ"}]},
}
for k,v in d.items(): json.dump({"kind":k,**v},open(f'/tmp/atomaton-workspace/specs/{k}.json','w'),ensure_ascii=False)

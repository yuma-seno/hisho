set -e
R=/home/runner/work/hisho/hisho
rm -rf /tmp/e2e570; mkdir -p /tmp/e2e570
export XDG_DATA_HOME=/tmp/e2e570/home CLOCK_HOME=/tmp/e2e570/clock CLAUDE_CONFIG_DIR=/tmp/e2e570/claude HISHO_WORKSPACE=/tmp/e2e570/ws
cd $R/engine
bun main.ts init /tmp/e2e570/ws >/dev/null 2>&1 || true
python3 -I - <<'P'
import json,os
ws='/tmp/e2e570/ws'; d=ws+'/agents/secretary/desk'; os.makedirs(d,exist_ok=True); os.makedirs(ws+'/agents/helper',exist_ok=True)
open(ws+'/agents/helper/agent.md','w').write('---\nlabel: 手伝い\npurpose: 下書き\n---\n下書きを作る\n')
AT='2026-12-01T00:00:00.000Z'
q={'quote':'元の言葉','link':'https://example.com/x','createdAt':AT,'updatedAt':AT}
todo=lambda i,**o: dict(id=i,title='題'+i,priority=50,**q,**o)
work=lambda i,**o: dict(id=i,title='作業'+i,priority=50,createdAt=AT,updatedAt=AT,**o)
json.dump({'version':3,'seq':40,'workSeq':30,'items':[todo('t1',pj='経費精算',body='<p>説明の本文</p>'),todo('t2',pj='経費精算',turn='waiting'),todo('t3'),todo('t4',doneAt=AT,doneBy='user')],'works':[work('s1',todo='t1'),work('s2',doneAt=AT)]},open(d+'/todo.json','w'),ensure_ascii=False)
open(d+'/chat.jsonl','w').write(json.dumps({'k':'msg','id':'m1','ts':AT,'by':'user','text':'この件お願い','todos':['t3']},ensure_ascii=False)+'\n')
P
timeout 90 bun /tmp/atomaton-workspace/570/e2e.ts

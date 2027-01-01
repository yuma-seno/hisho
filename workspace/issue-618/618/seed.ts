const E="/home/runner/work/hisho/hisho/engine";
const { desk } = await import(E+"/lib/app/desk-instance.ts");
const { userActions } = await import(E+"/lib/app/user-actions.ts");
const { CARD, QUOTE, WHY } = await import(E+"/test/node-helpers.ts");
const id = desk.edit("secretary",{ops:[{op:"add",title:"締め日を決める",kind:"decide",priority:50,card:{...CARD,options:[...CARD.options,{value:"c",label:"20日",outcome:"来月から",good:"余裕がある",risk:"今月分が漏れる"}]},...QUOTE}],...WHY}).added[0].id;
desk.chatPost("secretary",{text:"経費の締め日について、問いを出しました。",todos:[id]});
const act = userActions({deliverAsUser:()=>{}, write:(x)=>x});
try { const r = act.answerSend({nonce:"s1",id,rev:1,values:{choice:"a",note:"周知は私がします"}}); console.log(id, r); } catch(e) { console.log(String(e)) }
console.log(desk.messages.at(-1));

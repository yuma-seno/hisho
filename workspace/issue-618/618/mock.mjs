const { chromium } = await import("/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs");
import {readFileSync} from "node:fs";
const D="/tmp/atomaton-workspace/618";
const link='<a class="todo-link" href="#/flow/n2">締め日を決める <small>n2</small> ›</a>';
const A=`<div class="md"><p><strong>回答：</strong>${link}<br>問い：締め日を何日にするか</p><p style="line-height:2">● <strong>25日</strong>（選んだ）<br>○ 末日<br>○ 20日</p><p>補足・別の案：<br>周知は私がします</p></div>`;
const row=(t,on)=>`<div style="display:flex;gap:8px;align-items:center;padding:7px 10px;border-radius:9px;margin-top:6px;border:1px solid ${on?"var(--accent)":"var(--line)"};background:${on?"var(--surface)":"transparent"};color:${on?"var(--text)":"var(--muted)"};font-weight:${on?700:400}"><span style="width:1.2em;color:var(--accent)">${on?"✓":""}</span>${t}</div>`;
const B=`<div style="width:min(380px,62vw)"><a href="#/flow/n2" style="display:flex;justify-content:space-between;gap:8px;text-decoration:none;color:var(--accent);font-weight:700;padding-bottom:8px;border-bottom:1px solid var(--line)"><span>締め日を決める <small style="color:var(--muted);font-weight:400">n2</small></span><span>›</span></a><div style="margin-top:10px">締め日を何日にするか</div>${row("25日",true)}${row("末日")}${row("20日")}<div style="margin-top:12px;padding-left:10px;border-left:3px solid var(--line)"><small style="color:var(--muted)">補足・別の案</small><br>周知は私がします</div></div>`;
const C=`<div class="md"><p>${link}<br>締め日を何日にするか</p><p style="font-size:1.25em">→ <strong>25日</strong></p><p>ほかの候補：末日・20日</p><blockquote>周知は私がします</blockquote></div>`;
const b = await chromium.launch({executablePath:"/usr/bin/chromium",args:["--no-sandbox"]});
const shot=async(html,vp,clip)=>{const p=await b.newPage({viewport:vp,locale:"ja-JP",serviceWorkers:"block",deviceScaleFactor:2,hasTouch:vp.width<500,isMobile:vp.width<500});
 await p.goto("http://127.0.0.1:8799/#/chat");await p.waitForSelector(".msg.me .bubble");await p.waitForTimeout(1200);
 if(html){await p.evaluate(h=>{const x=[...document.querySelectorAll(".msg.me .bubble")].pop();x.className="bubble md-bubble";x.innerHTML=h;},html);await p.waitForTimeout(300);
 await p.evaluate(()=>{const x=[...document.querySelectorAll(".msg.me")].pop();x.scrollIntoView({block:"end"});});}
 const png=await p.screenshot(clip?{clip}:{});await p.close();return "data:image/png;base64,"+png.toString("base64");};
for(const [k,title,h] of [["A","案A 文章型：今の吹き出しのまま、本文を整える",A],["B","案B カード型：回答専用の見た目を作る",B],["C","案C 要約型：選んだ答えを大きく、ほかの候補は 1 行",C]]){
 const pc=await shot(h,{width:1100,height:820},{x:288,y:58,width:812,height:660});
 const sp=await shot(h,{width:390,height:780});
 const p=await b.newPage({viewport:{width:1250,height:800},deviceScaleFactor:1});
 await p.setContent(`<html lang="ja"><body style="margin:0;padding:18px;font-family:'Noto Sans CJK JP',sans-serif;background:#fff"><div style="font-size:24px;font-weight:700;margin-bottom:12px">${title}</div><div style="display:flex;gap:20px;align-items:flex-start"><div><div>PC 幅（1100px）</div><img src="${pc}" style="width:812px;border:1px solid #bbb"></div><div><div>スマホ幅（390px）</div><img src="${sp}" style="width:360px;border:1px solid #bbb"></div></div></body></html>`);
 await p.screenshot({path:`${D}/plan-${k}.png`,fullPage:true});await p.close();}
await b.close();

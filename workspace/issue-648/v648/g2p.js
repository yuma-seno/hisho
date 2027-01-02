// 試作: kuromoji の読み → misaki(ja) の音素表 → Kokoro のトークン
const fs=require('fs');
const kuromoji=require('/tmp/tts/node/node_modules/kuromoji');
const ROWS='ア a,イ i,ウ u,エ e,オ o,ァ a,ィ i,ゥ u,ェ e,ォ o,カ ka,キ ki,ク ku,ケ ke,コ ko,ガ ga,ギ gi,グ gu,ゲ ge,ゴ go,サ sa,シ ɕi,ス su,セ se,ソ so,ザ za,ジ ʥi,ズ zu,ゼ ze,ゾ zo,タ ta,チ ʨi,ツ ʦu,テ te,ト to,ダ da,ヂ ʥi,ヅ zu,デ de,ド do,ナ na,ニ ni,ヌ nu,ネ ne,ノ no,ハ ha,ヒ hi,フ fu,ヘ he,ホ ho,バ ba,ビ bi,ブ bu,ベ be,ボ bo,パ pa,ピ pi,プ pu,ペ pe,ポ po,マ ma,ミ mi,ム mu,メ me,モ mo,ヤ ja,ユ ju,ヨ jo,ャ ja,ュ ju,ョ jo,ラ ra,リ ri,ル ru,レ re,ロ ro,ワ wa,ヲ o,ヴ vu,ッ ʔ,ン ɴ,ー ː'.split(',').map(s=>s.split(' '));
const M=Object.fromEntries(ROWS);
const Y={'ャ':'a','ュ':'u','ョ':'o','ェ':'e'};
for(const [k,c] of Object.entries({キ:'ᶄ',ギ:'ᶃ',ニ:'ɲ',ヒ:'ç',ビ:'ᶀ',ピ:'ᶈ',ミ:'ᶆ',リ:'ᶉ',シ:'ɕ',ジ:'ʥ',チ:'ʨ'}))for(const [s,v] of Object.entries(Y))M[k+s]=c+v;
Object.assign(M,{ファ:'fa',フィ:'fi',フェ:'fe',フォ:'fo',ティ:'ti',ディ:'di',デュ:'ᶁu',ウィ:'wi',ウェ:'we',ウォ:'wo',ヴァ:'va',ヴィ:'vi',ヴェ:'ve',ヴォ:'vo',ツァ:'ʦa',トゥ:'tu',ドゥ:'du'});
const kata2ps=k=>{let o='';for(let i=0;i<k.length;i++){const two=k.slice(i,i+2);if(M[two]){o+=M[two];i++;}else o+=M[k[i]]??'';}return o;};
const D='0123456789';const N=['','イチ','ニ','サン','ヨン','ゴ','ロク','ナナ','ハチ','キュー'];
const four=n=>{let s='';const t=Math.floor(n/1000),h=Math.floor(n/100)%10,te=Math.floor(n/10)%10,o=n%10;if(t)s+=({1:'セン',3:'サンゼン',8:'ハッセン'})[t]??N[t]+'セン';if(h)s+=({1:'ヒャク',3:'サンビャク',6:'ロッピャク',8:'ハッピャク'})[h]??N[h]+'ヒャク';if(te)s+=(te===1?'':N[te])+'ジュー';return s+N[o];};
const num=n=>{if(n==0)return'ゼロ';let s='';for(const [u,w] of [[1e12,'チョー'],[1e8,'オク'],[1e4,'マン'],[1,'']]){const q=Math.floor(n/u)%10000;if(q)s+=four(q)+w;}return s;};
const numText=t=>t.replace(/(\d),(?=\d{3})/g,'$1').replace(/\d+(\.\d+)+/g,m=>m.split('.').map(p=>num(+p)).join('テン')).replace(/\d+/g,m=>num(+m)).replace(/%/g,'パーセント');
const EN=new Map(fs.readFileSync('/tmp/tts/ex/kokoro-int8-multi-lang-v1_0/kokoro-int8-multi-lang-v1_0/lexicon-us-en.txt','utf8').split('\n').map(l=>{const [w,...p]=l.split(' ');return[w,p.join('')]}));
const PUNCT={'、':',','。':'.','！':'!','？':'?','「':'“','」':'”','（':'(','）':')',',':',','.':'.'};
const VOCAB=JSON.parse(fs.readFileSync('/tmp/tts/kk/tokenizer.json')).model.vocab;
let tk;
module.exports.init=()=>new Promise((res,rej)=>kuromoji.builder({dicPath:'/tmp/tts/node/node_modules/kuromoji/dict'}).build((e,t)=>{if(e)return rej(e);tk=t;res();}));
module.exports.phonemes=text=>{
 let out=[];
 for(const part of text.split(/([A-Za-z][A-Za-z']*)/)){
  if(/^[A-Za-z]/.test(part)){
   const words=part.replace(/([a-z])([A-Z])/g,'$1 $2').split(' ');
   out.push(words.map(w=>EN.get(w.toLowerCase())??[...w.toLowerCase()].map(c=>EN.get(c+'.')??EN.get(c)??'').join('')).join(''));continue;}
  for(const t of tk.tokenize(numText(part))){
   const s=t.surface_form;
   if(PUNCT[s]){out.push(PUNCT[s]);continue;}
   const r=t.pronunciation&&t.pronunciation!=='*'?t.pronunciation:s.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));
   const p=kata2ps(r); if(!p)continue;
   // 助詞・助動詞は前の語に続ける
   if(/^(助詞|助動詞)$/.test(t.pos)&&out.length) out[out.length-1]+=p; else out.push(p);
  }
 }
 return out.join(' ').replace(/ ([,.!?”)])/g,'$1');
};
module.exports.ids=ps=>[...ps].map(c=>VOCAB[c]).filter(x=>x!==undefined);

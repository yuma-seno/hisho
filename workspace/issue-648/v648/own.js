const fs=require('fs');
const {TEXTS,sherpa}=require('./common.js');
const g=require('./g2p.js');
const engine=process.argv[2], model=process.argv[3];
const ort=require('/tmp/tts/node/node_modules/'+engine);
(async()=>{
 let t=performance.now();
 await g.init();
 if(engine==='onnxruntime-web') ort.env.wasm.numThreads=4;
 const s=await ort.InferenceSession.create(engine==='onnxruntime-web'?new Uint8Array(fs.readFileSync('/tmp/tts/kk/'+model)):'/tmp/tts/kk/'+model);
 console.log(engine,model,'load s',((performance.now()-t)/1000).toFixed(2));
 const vb=fs.readFileSync('/tmp/tts/kk/jf_alpha.bin');const voice=new Float32Array(vb.buffer.slice(vb.byteOffset,vb.byteOffset+vb.length));
 let A=0,G=0;const tag=model.replace('.onnx','');
 for(let i=0;i<TEXTS.length;i++){
  const ps=g.phonemes(TEXTS[i]);const ids=g.ids(ps);
  t=performance.now();
  const r=await s.run({input_ids:new ort.Tensor('int64',BigInt64Array.from([0,...ids,0].map(BigInt)),[1,ids.length+2]),style:new ort.Tensor('float32',voice.slice(ids.length*256,ids.length*256+256),[1,256]),speed:new ort.Tensor('float32',Float32Array.from([1]),[1])});
  const w=r[s.outputNames[0]].data;const sec=(performance.now()-t)/1000;G+=sec;A+=w.length/24000;
  if(engine==='onnxruntime-node'){sherpa.writeWave(`/tmp/tts/out/own-${tag}-${i}.wav`,{samples:Float32Array.from(w),sampleRate:24000});console.log(i,ps);}
 }
 console.log(engine,model,'audio',A.toFixed(1),'gen',G.toFixed(1),'RTF',(G/A).toFixed(2),'rss MB',(process.memoryUsage.rss()/1e6)|0);
 process.exit(0);
})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});

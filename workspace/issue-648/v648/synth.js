const {sherpa,TEXTS}=require('./common.js');
const k='/tmp/tts/ex/';
const kokoro=(dir,m,lang)=>({kokoro:{model:`${k}${dir}/${dir}/${m}`,voices:`${k}${dir}/${dir}/voices.bin`,tokens:`${k}${dir}/${dir}/tokens.txt`,dataDir:`${k}${dir}/${dir}/espeak-ng-data`,lexicon:`${k}${dir}/${dir}/lexicon-us-en.txt,${k}${dir}/${dir}/lexicon-zh.txt`,lang}});
const st=`${k}sherpa-onnx-supertonic-3-tts-int8-2026-05-11/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/`;
const which=process.argv[2];
const cfg={'kokoro-int8':kokoro('kokoro-int8-multi-lang-v1_0','model.int8.onnx','ja'),'kokoro-fp32':kokoro('kokoro-multi-lang-v1_0','model.onnx','ja'),
 supertonic:{supertonic:{durationPredictor:st+'duration_predictor.int8.onnx',textEncoder:st+'text_encoder.int8.onnx',vectorEstimator:st+'vector_estimator.int8.onnx',vocoder:st+'vocoder.int8.onnx',ttsJson:st+'tts.json',unicodeIndexer:st+'unicode_indexer.bin',voiceStyle:st+'voice.bin'}}}[which];
let t=performance.now();
const tts=new sherpa.OfflineTts({model:{...cfg,numThreads:4,provider:'cpu',debug:0},maxNumSentences:1});
console.log(which,'load s',((performance.now()-t)/1000).toFixed(2));
let A=0,G=0;
TEXTS.forEach((text,i)=>{
 t=performance.now();
 const opts=which==='supertonic'?{text,generationConfig:new sherpa.GenerationConfig({sid:0,speed:1.0,numSteps:8,extra:{lang:'ja'}})}:{text,sid:37,speed:1.0};
 const a=tts.generate(opts); const g=(performance.now()-t)/1000; const d=a.samples.length/a.sampleRate; A+=d;G+=g;
 sherpa.writeWave(`/tmp/tts/out/${which}-${i}.wav`,a);
 console.log(i,'audio',d.toFixed(1),'gen',g.toFixed(1));
});
console.log(which,'total audio',A.toFixed(1),'gen',G.toFixed(1),'RTF',(G/A).toFixed(2),'peakRSS MB',(process.resourceUsage().maxRSS/1024)|0);

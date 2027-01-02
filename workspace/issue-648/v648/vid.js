const {sherpa,TEXTS}=require('./common.js');
const fs=require('fs'),cp=require('child_process');
const st='/tmp/tts/ex/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/';
const tts=new sherpa.OfflineTts({model:{supertonic:{durationPredictor:st+'duration_predictor.int8.onnx',textEncoder:st+'text_encoder.int8.onnx',vectorEstimator:st+'vector_estimator.int8.onnx',vocoder:st+'vocoder.int8.onnx',ttsJson:st+'tts.json',unicodeIndexer:st+'unicode_indexer.bin',voiceStyle:st+'voice.bin'},numThreads:4,provider:'cpu',debug:0},maxNumSentences:1});
function video(name,label,wavs){
 const list=[];
 wavs.forEach((w,i)=>{
  fs.writeFileSync('vid/t.txt',`${label}\n\n${i+1}/${TEXTS.length}\n${TEXTS[i].replace(/(.{28})/g,'$1\n')}`);
  const out=`vid/${name}-${i}.mp4`;
  cp.execFileSync('ffmpeg',['-y','-loglevel','error','-f','lavfi','-i','color=c=0x1e293b:s=1280x720:r=10','-i',w,'-vf',"drawtext=fontfile=/usr/local/share/fonts/atomaton/NotoSansCJK-Regular.ttc:textfile=vid/t.txt:expansion=none:fontcolor=white:fontsize=40:line_spacing=16:x=60:y=120",'-af','apad=pad_dur=0.6,aresample=44100','-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac','-shortest',out]);
  list.push(`file '${name}-${i}.mp4'`);
 });
 fs.writeFileSync(`vid/${name}.list`,list.join('\n'));
 cp.execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',`vid/${name}.list`,'-c','copy',`vid/${name}.mp4`]);
}
for(const [name,sid,label] of [['supertonic-a',0,'Supertonic 3（声 0）'],['supertonic-b',5,'Supertonic 3（声 5）']]){
 video(name,label,TEXTS.map((text,i)=>{const a=tts.generate({text:text.replace(/(\d),(?=\d{3})/g,'$1'),generationConfig:new sherpa.GenerationConfig({sid,speed:1.0,numSteps:8,extra:{lang:'ja'}})});const f=`vid/${name}-${i}.wav`;sherpa.writeWave(f,a);return f;}));
}
video('kokoro-own','Kokoro-82M int8（自作の読み変換・試作）',TEXTS.map((_,i)=>`out/own-model_quantized-${i}.wav`));

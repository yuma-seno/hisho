const {sherpa,TEXTS}=require('./common.js');
const d='/tmp/tts/ex/sherpa-onnx-whisper-turbo/sherpa-onnx-whisper-turbo/';
const r=new sherpa.OfflineRecognizer({featConfig:{sampleRate:16000,featureDim:80},modelConfig:{whisper:{encoder:d+'turbo-encoder.int8.onnx',decoder:d+'turbo-decoder.int8.onnx',language:'ja',task:'transcribe'},tokens:d+'turbo-tokens.txt',numThreads:4,debug:0}});
for(const name of process.argv.slice(2)){
 for(let i=0;i<TEXTS.length;i++){const s=r.createStream();const w=sherpa.readWave(`/tmp/tts/out/${name}-${i}.wav`);s.acceptWaveform({samples:w.samples,sampleRate:w.sampleRate});r.decode(s);console.log(name,i,r.getResult(s).text);}
}

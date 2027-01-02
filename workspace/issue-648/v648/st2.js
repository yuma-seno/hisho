const {sherpa}=require('./common.js');
const st='/tmp/tts/ex/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/';
const tts=new sherpa.OfflineTts({model:{supertonic:{durationPredictor:st+'duration_predictor.int8.onnx',textEncoder:st+'text_encoder.int8.onnx',vectorEstimator:st+'vector_estimator.int8.onnx',vocoder:st+'vocoder.int8.onnx',ttsJson:st+'tts.json',unicodeIndexer:st+'unicode_indexer.bin',voiceStyle:st+'voice.bin'},numThreads:4,provider:'cpu',debug:0},maxNumSentences:1});
console.log('speakers',tts.numSpeakers,'rate',tts.sampleRate);
const d='/tmp/tts/ex/sherpa-onnx-whisper-turbo/sherpa-onnx-whisper-turbo/';
const r=new sherpa.OfflineRecognizer({featConfig:{sampleRate:16000,featureDim:80},modelConfig:{whisper:{encoder:d+'turbo-encoder.int8.onnx',decoder:d+'turbo-decoder.int8.onnx',language:'ja',task:'transcribe'},tokens:d+'turbo-tokens.txt',numThreads:4,debug:0}});
const T=['売上は1,234万円です。','売上は1234万円です。','売上は千二百三十四万円です。','8月20日の午前9時に、3本のPRと1人の担当を確認します。','この辛い料理を食べるのは辛い。今日の市場と上手な人。','APIのエラーは404です。CIが緑になったら、v0.14.6をリリースします。','Pull Requestを確認します。','プルリクエストを確認します。'];
let rss=0;
T.forEach((text,i)=>{for(const sid of [0]){const a=tts.generate({text,generationConfig:new sherpa.GenerationConfig({sid,speed:1.0,numSteps:8,extra:{lang:'ja'}})});const s=r.createStream();s.acceptWaveform({samples:a.samples,sampleRate:a.sampleRate});r.decode(s);console.log(i,text,'=>',r.getResult(s).text);}});

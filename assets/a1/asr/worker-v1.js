/* Local Mandarin speech-to-text. Audio samples never leave this Worker. */
'use strict';
importScripts('sherpa-onnx-wasm-nodejs.js','sherpa-onnx-asr.js');
const wasmURL='https://cdn.jsdelivr.net/npm/sherpa-onnx@2.0.3/sherpa-onnx-wasm-nodejs.wasm';
const modelURL='https://huggingface.co/csukuangfj/sherpa-onnx-streaming-zipformer-small-ctc-zh-int8-2025-04-01/resolve/763e4e5169ede1a08c65ee03b20ee6adb797ad0a/model.int8.onnx';
const wasmSHA='FMvbzSSo8HocjfWkrbB69747pNlSUz9oIaMKJi7PyinOpqSYvFZ+pZKGcSGJVsCH';
const modelSHA='PJ5KJFyB2ZU2pk6b/HE8LXfuW14YxjlqU17HEdO6l+MuZdimF2iLFH4bypbgQLQ3';
const tokensSHA='QdDt6fGM669rsHaEotpAvt+K1OAM1R++FwTUxQfrVjxDml/YUNbKiDwTJQRHAjQk';

async function resource(path,sha,size,store=true) {
  const url=new URL(path,self.location.href).href;
  let cache;
  if(store) try { cache=await caches.open('hz5-a1-asr-v1'); } catch { /* Private browsing can disallow persistent cache. */ }
  if(cache) try{
    const entry=await cache.match(url);
    if(entry){
      const cached=await entry.arrayBuffer();
      const digest=await crypto.subtle.digest('SHA-384',cached);
      if(cached.byteLength===size&&btoa(String.fromCharCode(...new Uint8Array(digest)))===sha) return new Uint8Array(cached);
      await cache.delete(url);
    }
  }catch{/* Fetch a validated copy. */}
  const r=await fetch(url,{integrity:'sha384-'+sha,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!r.ok) throw Error('Model resource unavailable');
  const bytes=new Uint8Array(await r.arrayBuffer());
  if(bytes.length!==size) throw Error('Bad model resource size');
  if(cache) try {await cache.put(url,new Response(bytes));} catch {/* Internet cache quota is optional. */}
  return bytes;
}
let loading;
function recognizer() {
  return loading??=(async()=>{
    const [wasm,model,tokens]=await Promise.all([
      resource(wasmURL,wasmSHA,15660851),
      resource(modelURL,modelSHA,26342340),
      resource('tokens.txt',tokensSHA,13366,false)
    ]);
    // Pinned 2.0.3 memory section: 8192→2048 initial 64-KiB pages, still grows to 32768.
    // The byte sequence is guarded by the SHA-384 check above and this local check.
    if(wasm[23538]!==0x80 || wasm[23539]!==0x40) throw Error('Unexpected WASM memory section');
    wasm[23539]=0x10;
    const instance=await Module({wasmBinary:wasm,print:()=>{},printErr:()=>{}});
    instance.FS.writeFile('/model.int8.onnx',model,{canOwn:true});
    instance.FS.writeFile('/tokens.txt',tokens,{canOwn:true});
    const r=createOnlineRecognizer(instance,{
      featConfig:{sampleRate:16000,featureDim:80},
      modelConfig:{zipformer2Ctc:{model:'/model.int8.onnx'},tokens:'/tokens.txt',numThreads:1,provider:'cpu',debug:0},
      decodingMethod:'greedy_search',maxActivePaths:4,enableEndpoint:0
    });
    if(!r.handle)throw Error('Cannot create recognizer');
    return r;
  })().catch(e=>{loading=undefined;throw e;});
}
self.onmessage=async({data})=>{
  const {id,rate,pcm}=data;
  try {
    if(!(pcm instanceof Float32Array) || !Number.isInteger(rate) || rate<8000||rate>96000||pcm.length>rate*12.5)throw Error('Bad PCM');
    const asr=await recognizer();
    const stream=asr.createStream();
    try {
      stream.acceptWaveform(rate,pcm);
      stream.acceptWaveform(rate,new Float32Array(Math.round(rate*.52)));
      stream.inputFinished();
      let budget=1000;
      while(asr.isReady(stream)&&budget-->0) asr.decode(stream);
      if(budget<0) throw Error('Decoder stalled');
      const text=asr.getResult(stream)?.text;
      self.postMessage({id,text:typeof text==='string'?text.trim().slice(0,180):''});
    } finally {stream.free();}
  } catch (error) {console.warn('A1 model:',error?.message); self.postMessage({id,failed:true});}
};

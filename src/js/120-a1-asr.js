// The only dispatch of microphone PCM is a transferable buffer to our same-origin worker.
const a1ASR = (() => {
  let worker=null,pending=null,serial=0;
  const available=()=>!!(globalThis.isSecureContext&&globalThis.Worker&&globalThis.WebAssembly&&/^https?:$/.test(location.protocol));
  function fail(error,reset=true) {
    const job=pending; pending=null;
    if(reset){worker?.terminate();worker=null;}
    if(!job)return;
    clearTimeout(job.timer);
    job.signal?.removeEventListener('abort',job.cancel);
    job.reject(error);
  }
  function startWorker() {
    const url=new URL('assets/a1/asr/worker-v1.js',location.href);
    const ready=worker=new Worker(url);
    ready.onerror=()=>{if(worker===ready) fail(new Error('Модуль речи не загрузился.'));};
    ready.onmessage=({data})=>{
      if(worker!==ready||!pending||data?.id!==pending.id)return;
      if(data.failed){fail(new Error('Не удалось загрузить модель или распознать запись.'));return;}
      const job=pending;pending=null;
      clearTimeout(job.timer);
      job.signal?.removeEventListener('abort',job.cancel);
      job.resolve(data.text);
    };
    return ready;
  }
  function transcribe(pcm,rate,{signal}={}) {
    if(!available()) return Promise.reject(new Error('Проверка речи здесь недоступна.'));
    if(signal?.aborted) return Promise.reject(new DOMException('Запись отменена','AbortError'));
    if(pending)fail(new DOMException('Начата другая проверка','AbortError'));
    return new Promise((resolve,reject)=>{
      const id=++serial, cancel=()=>fail(new DOMException('Проверка отменена','AbortError'));
      const timer=setTimeout(()=>fail(new Error('Проверка заняла слишком много времени.')),70000);
      pending={id,resolve,reject,signal,cancel,timer};
      signal?.addEventListener('abort',cancel,{once:true});
      try {
        const samples=new Float32Array(pcm);
        (worker??startWorker()).postMessage({id,rate,pcm:samples},[samples.buffer]);
      }catch(error){fail(error);}
    });
  }
  return Object.freeze({available,transcribe});
})();

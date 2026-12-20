const base=new URL('./vendor/',import.meta.url),by=id=>document.getElementById(id);
const input=by('request-pdf'), status=by('request-pdf-status'), review=by('request-pdf-text'), button=by('request-scan');
let version=0,currentFile=null,abortRun=null;
const discard=()=>{version++;currentFile=null;abortRun?.();};
input.addEventListener('change',()=>{discard();currentFile=input.files[0]??null;},true);
by('case-form')?.addEventListener('reset',discard);
if(by('cases'))new MutationObserver(()=>{if(by('cases').hidden||by('desk')?.hidden)discard();}).observe(by('cases'),{attributes:true,attributeFilter:['hidden']});
if(by('desk'))new MutationObserver(()=>{if(by('desk').hidden)discard();}).observe(by('desk'),{attributes:true,attributeFilter:['hidden']});
window.addEventListener('pagehide',discard);
button.addEventListener('click',async()=>{
 const f=currentFile, v=version;
 if(!f||f.size>20*1024*1024){status.textContent='20 MiB以内の画像PDFを選択してください。';return;}
 button.disabled=true;status.textContent='端末内OCRを準備中…';
 let pdf,worker,timer,timedOut=false;
 const live=()=>!timedOut&&v===version&&currentFile===f;
 const deadline=new Promise((_,reject)=>{abortRun=()=>{timedOut=true;reject(new Error('OCR cancelled or timed out'));};timer=setTimeout(abortRun,45000);});
 const race=p=>Promise.race([p,deadline]);
 try {
  const lib=await import(new URL('pdf.min.mjs',base));lib.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',base).href;
  const loading=lib.getDocument({data:await race(f.arrayBuffer()),isEvalSupported:false,useWasm:false,disableFontFace:true,enableXfa:false,maxImageSize:16000000,stopAtErrors:true});loading.promise.then(x=>{if(timedOut)x.destroy();}).catch(()=>{});pdf=await race(loading.promise);
  if(pdf.numPages>3){status.textContent='画像OCRは3ページまでです。';return;}
  const creating=globalThis.Tesseract.createWorker(by('request-scan-lang')?.value==='eng'?'eng':'jpn+eng',1,{workerPath:new URL('worker.min.js',base).href,corePath:new URL('tesseract-core-lstm.js',base).href,langPath:new URL('lang/',base).href,workerBlobURL:false,cacheMethod:'none'});creating.then(w=>{if(timedOut)w.terminate();}).catch(()=>{});worker=await race(creating);
  const text=[];
  for(let i=1;i<=pdf.numPages;i++){
   if(!live())return;
   status.textContent='端末内OCR '+i+' / '+pdf.numPages;
   const p=await race(pdf.getPage(i)),a=p.getViewport({scale:1}),viewport=p.getViewport({scale:Math.min(2.5,2000/a.width,2800/a.height)}),canvas=document.createElement('canvas');
   canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);await race(p.render({canvas,canvasContext:canvas.getContext('2d'),viewport}).promise);
   text.push((await race(worker.recognize(canvas))).data.text.trim());canvas.width=canvas.height=0;p.cleanup();
  }
  if(!live())return;
  const candidate=text.filter(Boolean).join('\n\n');
  if(candidate.length>12000){status.textContent='OCR文字が上限12,000字を超えました。PDFを分けてください。';return;}
  if(!candidate){status.textContent='文字を読み取れませんでした。';return;}
  if(review.value.trim()&&!window.confirm('確認欄をOCR候補に置き換えますか？'))return;
  review.value=candidate;by('request-pdf-review').hidden=false;
  status.textContent='OCR候補です。原本と照合し、空欄への反映を選択してください。';
 }catch{if(v===version)status.textContent='OCRを完了できませんでした。手入力してください。';}
 finally{clearTimeout(timer);abortRun=null;try{await worker?.terminate();}finally{await pdf?.destroy();button.disabled=false;}}
});

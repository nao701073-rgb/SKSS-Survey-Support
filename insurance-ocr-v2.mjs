// Insurance document OCR. Existing self-origin PDF.js / Tesseract assets only. Results are unverified candidate text.
const base=new URL('./ocr/vendor/',import.meta.url);
export const OCR_LIMITS=Object.freeze({pdfBytes:20*1024*1024,imageBytes:5*1024*1024,pages:3,renderPixels:3600000,sourceImagePixels:50000000,chars:12000,timeout:45000});
export function locatedPages(records){
 let full='';const pages=[];
 for(const r of records){const text=String(r.text||'').trim();if(!text)continue;
  if(full)full+='\n\n';const start=full.length;full+=text;
  pages.push({...r,text,start,end:full.length});
 }
 return {full,pages};
}
function lineOf(text,i){return text.slice(0,Math.max(0,i)).split('\n').length;}
export function locator(page,offset,len){
 const first=lineOf(page.text,offset),last=lineOf(page.text,offset+Math.max(0,len-1));
 const pos='行 '+first+(last!==first?'–'+last:'');
 return (page.isPdf?'PDF p.'+page.page:'画像')+'（'+(page.mode==='ocr'?'OCR候補':'文字層候補')+'・'+pos+'）';
}
export function locateQuote(result,text,selectionStart=null){
 if(!result||!text)return null;const full=result.full;let start=selectionStart;
 if(!Number.isInteger(start)||start<0||full.slice(start,start+text.length)!==text){
  start=full.indexOf(text);if(start<0||full.indexOf(text,start+1)>=0)return null;
 }
 const p=result.pages.find(p=>start>=p.start&&start+text.length<=p.end);if(!p)return null;
 return {locator:locator(p,start-p.start,text.length),isOCR:p.mode==='ocr'};
}
function magic(ext,head){if(ext==='pdf')return String.fromCharCode(...head.slice(0,5))==='%PDF-';if(ext==='png')return [137,80,78,71,13,10,26,10].every((v,i)=>head[i]===v);if(ext==='jpg'||ext==='jpeg')return head[0]===255&&head[1]===216&&head[2]===255;if(ext==='webp')return String.fromCharCode(...head.slice(0,4))==='RIFF'&&String.fromCharCode(...head.slice(8,12))==='WEBP';return false;}
export async function readInsuranceDocument(file,{signal,lang='jpn+eng',mode='auto',onProgress=()=>{},timeoutMs=OCR_LIMITS.timeout}={}){
 if(!file||!['eng','jpn+eng'].includes(lang)||!['auto','image'].includes(mode))throw Error('読取ファイル・設定を確認してください。');
 const ext=file.name.toLowerCase().split('.').pop(),isPdf=ext==='pdf';
 if(!['pdf','jpg','jpeg','png','webp'].includes(ext)||file.size<=0||file.size>(isPdf?OCR_LIMITS.pdfBytes:OCR_LIMITS.imageBytes))throw Error('PDFは20 MiB、画像は5 MiB以内の対応形式を選んでください。');
 if(!Number.isFinite(timeoutMs)||timeoutMs<1||timeoutMs>OCR_LIMITS.timeout)throw Error('時間制限が不正です。');
 let worker,loading,pdf,renderTask,bitmap,canvas,timer,done=false,rejectStop;
 const stop=new Promise((_,reject)=>{rejectStop=reject;});
 // Attach immediately, even if already cancelled.
 stop.catch(()=>{});
 const abort=(message='読み取りを取り消しました。')=>{if(done)return;done=true;try{renderTask?.cancel()}catch{}rejectStop(Error(message));};
 const aborter=()=>abort();
 signal?.addEventListener('abort',aborter,{once:true});if(signal?.aborted)abort();
 timer=setTimeout(()=>abort('OCRの45秒時間制限に達しました。'),timeoutMs);
 const race=p=>Promise.race([p,stop]);const live=()=>{if(done||signal?.aborted)throw Error('読み取りを取り消しました。');};
 const recognize=async c=>{
  live();if(!worker){const creating=globalThis.Tesseract.createWorker(lang,1,{workerPath:new URL('worker.min.js',base).href,corePath:new URL('tesseract-core-lstm.js',base).href,langPath:new URL('lang/',base).href,workerBlobURL:false,cacheMethod:'none'});
   creating.then(w=>{if(done)w.terminate().catch(()=>{})}).catch(()=>{});worker=await race(creating);
  }
  const d=(await race(worker.recognize(c))).data;return {text:String(d.text||'').trim(),mode:'ocr',confidence:Number.isFinite(d.confidence)?Math.round(d.confidence):null};
 };
 const canvasFor=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.floor(w));c.height=Math.max(1,Math.floor(h));if(c.width*c.height>OCR_LIMITS.renderPixels)throw Error('描画上限を超えました。');return c;};
 const scale=(w,h)=>Math.min(2.5,2000/w,2500/h,Math.sqrt(OCR_LIMITS.renderPixels/(w*h)));
 try{
  live();const head=new Uint8Array(await race(file.slice(0,12).arrayBuffer()));if(!magic(ext,head))throw Error('ファイル形式と原本が一致しません。');
  const records=[];
  if(isPdf){const lib=await race(import(new URL('pdf.min.mjs',base)));lib.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',base).href;
   loading=lib.getDocument({data:await race(file.arrayBuffer()),isEvalSupported:false,useWasm:false,disableFontFace:true,enableXfa:false,maxImageSize:16000000,stopAtErrors:true});pdf=await race(loading.promise);if(pdf.numPages>OCR_LIMITS.pages)throw Error('1回3ページ以内のPDFを選んでください。');
   for(let n=1;n<=pdf.numPages;n++){live();onProgress('端末内読取 '+n+' / '+pdf.numPages);const p=await race(pdf.getPage(n));try{
    let t='';if(mode==='auto'){const c=await race(p.getTextContent());t=c.items.map(x=>(x.str||'')+(x.hasEOL?'\n':' ')).join('').trim();}
    if(t){records.push({page:n,isPdf:true,text:t,mode:'text',confidence:null});}
    else{const a=p.getViewport({scale:1}),v=p.getViewport({scale:scale(a.width,a.height)});canvas=canvasFor(v.width,v.height);renderTask=p.render({canvas,canvasContext:canvas.getContext('2d'),viewport:v});await race(renderTask.promise);renderTask=null;records.push({page:n,isPdf:true,...await recognize(canvas)});canvas.width=canvas.height=0;canvas=null;}
   }finally{try{p.cleanup()}catch{}}}
  }else{
   const creating=createImageBitmap(file);creating.then(b=>{if(done)b.close()}).catch(()=>{});bitmap=await race(creating);live();
   if(!bitmap.width||!bitmap.height||bitmap.width*bitmap.height>OCR_LIMITS.sourceImagePixels)throw Error('画像サイズを縮小してください。');
   const k=Math.min(1,2000/Math.max(bitmap.width,bitmap.height),Math.sqrt(OCR_LIMITS.renderPixels/(bitmap.width*bitmap.height)));
   canvas=canvasFor(bitmap.width*k,bitmap.height*k);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();bitmap=null;
   onProgress('端末内画像OCR');records.push({page:1,isPdf:false,...await recognize(canvas)});
  }
  live();const result=locatedPages(records);if(!result.full)throw Error('文字を読み取れませんでした。');if(result.full.length>OCR_LIMITS.chars)throw Error('12,000文字を超えます。資料を分割してください。');return result;
 }finally{done=true;clearTimeout(timer);signal?.removeEventListener('abort',aborter);try{renderTask?.cancel()}catch{}try{bitmap?.close()}catch{}if(canvas)canvas.width=canvas.height=0;
  const cleanup=[];if(worker)cleanup.push(Promise.resolve().then(()=>worker.terminate()));if(loading)cleanup.push(Promise.resolve().then(()=>loading.destroy()));await Promise.race([Promise.allSettled(cleanup),new Promise(resolve=>setTimeout(resolve,1000))]);
 }
}

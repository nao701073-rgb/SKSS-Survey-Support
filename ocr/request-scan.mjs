const base=new URL('./vendor/',import.meta.url),by=id=>document.getElementById(id);
const input=by('request-pdf'), status=by('request-pdf-status'), review=by('request-pdf-text'), button=by('request-scan');
const header=document.createElement('button');header.id='request-scan-header';header.type='button';header.textContent='1頁目上部だけをOCR';header.title='依頼書の1頁目上部48%のみ。全頁の読取ではありません。';button.after(header);
const preset=document.createElement('button');preset.id='request-scan-preset';preset.type='button';preset.textContent='上部主要欄（受注番号＋記入欄・英数字優先）';preset.title='英語OCR。最初の頁の上端10〜18%、29〜43%の目安。日本語欄は選択範囲・日本語OCRで別に確認してください。';header.after(preset);
const cancel=document.createElement('button');cancel.type='button';cancel.id='request-scan-cancel';cancel.textContent='OCRを取消';cancel.disabled=true;preset.after(cancel);
const range=document.createElement('div'),start=document.createElement('input'),end=document.createElement('input'),left=document.createElement('input'),right=document.createElement('input'),rangeButton=document.createElement('button');
function rangeLabel(label,control,n){const l=document.createElement('label');l.textContent=label;control.type='number';control.min='0';control.max='100';control.step='1';control.value=String(n);l.append(control);range.append(l);}
start.id='request-scan-start';end.id='request-scan-end';rangeLabel('1頁目 上端から開始（%）',start,27);rangeLabel('1頁目 上端から終了（%）',end,43);left.id='request-scan-left';right.id='request-scan-right';rangeLabel('1頁目 左端から開始（%）',left,0);rangeLabel('1頁目 左端から終了（%）',right,100);
rangeButton.id='request-scan-range';rangeButton.type='button';rangeButton.textContent='1頁目の選択範囲だけをOCR';range.append(rangeButton,document.createTextNode(' 選択範囲以外・続頁は未読です。原本で位置を確認してください。'));cancel.after(range);

let version=0,currentFile=null,abortRun=null,reviewRequired=false;
const reviewPanel=by('request-pdf-review'),cards=document.createElement('div'),ackLabel=document.createElement('label'),ack=document.createElement('input');cards.id='request-scan-cards';cards.hidden=true;ack.type='checkbox';ack.id='request-scan-reviewed';ackLabel.append(ack,document.createTextNode(' 原本と候補文字を照合し、誤読・未確認値を訂正しました。'));ackLabel.hidden=true;reviewPanel.append(cards,ackLabel);
function clearCards(){cards.replaceChildren();cards.hidden=true;ack.checked=false;ackLabel.hidden=true;reviewRequired=false;delete review.dataset.reviewOcr;}
function guardReview(){reviewRequired=true;ack.checked=false;ackLabel.hidden=false;review.dataset.reviewOcr='1';}
review.addEventListener('input',()=>{if(reviewRequired)ack.checked=false;});
for(const id of ['request-pdf-append','request-pdf-fill'])by(id)?.addEventListener('click',e=>{if(reviewRequired&&!ack.checked){e.stopImmediatePropagation();e.preventDefault();status.textContent='OCR候補を原本と照合し、誤読・未確認値を訂正した後に確認欄をチェックしてください。';}},true);
function addCards(texts,labels){
 cards.replaceChildren();cards.hidden=false;const heading=document.createElement('p');heading.textContent='上部OCRの個別候補（未確定・元文字と照合してください）';cards.append(heading);
 function card(field,label,value,line,locator,pattern){
  const wrap=document.createElement('div'),lbl=document.createElement('label'),ctl=document.createElement('input'),src=document.createElement('p'),apply=document.createElement('button');lbl.textContent=label;ctl.value=value;ctl.maxLength=100;lbl.append(ctl);src.textContent=locator+' ｜ OCR原文字：'+line;apply.type='button';apply.textContent='この候補を確認し空欄に入れる';wrap.append(src,lbl,apply);cards.append(wrap);
  const v=version,f=currentFile;apply.addEventListener('click',()=>{if(v!==version||f!==currentFile)return;const input=by('case-form')?.elements.namedItem(field),val=ctl.value.trim();if(!input||input.value||!pattern(val)){status.textContent='既存値は保持します。候補の形式または空欄を確認してください。';return;}if(!window.confirm('原本でこの項目を確認しましたか？：'+val))return;input.value=val;input.dispatchEvent(new Event('input',{bubbles:true}));status.textContent=label+'を空欄に入れました。案件は未保存です。';});
 }
 for(let i=0;i<texts.length;i++){const t=texts[i],loc=labels[i]||'';if(loc.includes('受注番号')){const rows=t.split(/\r?\n/).filter(x=>/\b\d{4}[A-Z]{2,4}\d{4}\b/.test(x));if(rows.length===1){const values=[...rows[0].matchAll(/\b\d{4}[A-Z]{2,4}\d{4}\b/g)];if(values.length===1)card('number','受注番号候補',values[0][0],rows[0],loc,x=>/^\d{4}[A-Z]{2,4}\d{4}$/.test(x));}}
 if(loc.includes('記入欄')){const rows=t.split(/\r?\n/).filter(x=>/^Loading\s+at\s*\/\s*on\s*[:;]\s*[^:;]{1,100}$/i.test(x.trim()));if(rows.length===1)card('loadPort','積地候補',rows[0].trim().replace(/^Loading\s+at\s*\/\s*on\s*[:;]\s*/i,''),rows[0],loc,x=>x.length>0&&x.length<=100);}}
}
const discard=()=>{version++;currentFile=null;abortRun?.();clearCards();};
input.addEventListener('change',()=>{discard();currentFile=input.files[0]??null;},true);
by('case-form')?.addEventListener('reset',discard);
if(by('cases'))new MutationObserver(()=>{if(by('cases').hidden||by('desk')?.hidden)discard();}).observe(by('cases'),{attributes:true,attributeFilter:['hidden']});
if(by('desk'))new MutationObserver(()=>{if(by('desk').hidden)discard();}).observe(by('desk'),{attributes:true,attributeFilter:['hidden']});
window.addEventListener('pagehide',discard);
async function runOCR(scope='full'){
 let lo=0,hi=100,xlo=0,xhi=100;if(scope==='header')hi=48;else if(scope==='range'){lo=Number(start.value);hi=Number(end.value);xlo=Number(left.value);xhi=Number(right.value);if(![lo,hi,xlo,xhi].every(Number.isInteger)||lo<0||hi>100||hi-lo<5||hi-lo>50||xlo<0||xhi>100||xhi-xlo<5){status.textContent='選択範囲は整数%で、上下5〜50%、左右5〜100%の幅にしてください。';return;}}
 const isPreset=scope==='preset';const partial=scope!=='full',region=isPreset?'1頁目 上部主要欄':partial?'1頁目 上端 '+lo+'〜'+hi+'%・左端 '+xlo+'〜'+xhi+'%':'全頁';
 const f=currentFile, v=version;
 if(!f||f.size>20*1024*1024){status.textContent='20 MiB以内のPDFを選択してください。';return;}
 button.disabled=header.disabled=preset.disabled=rangeButton.disabled=start.disabled=end.disabled=left.disabled=right.disabled=true;cancel.disabled=false;status.textContent=region+' OCR準備中…';let phase='PDF準備';
 let pdf,worker,timer,timedOut=false,cancelled=false;const text=[],completed=[],remaining=isPreset?['受注番号付近（10〜18%）','記入欄付近（29〜43%）']:[];
 const live=()=>!timedOut&&v===version&&currentFile===f;
 const deadline=new Promise((_,reject)=>{abortRun=()=>{cancelled=true;timedOut=true;reject(new Error('OCR cancelled'));};timer=setTimeout(()=>{timedOut=true;reject(new Error('OCR timed out'));},45000);});
 const race=p=>Promise.race([p,deadline]);
 try {
  const lib=await import(new URL('pdf.min.mjs',base));lib.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',base).href;
  const loading=lib.getDocument({data:await race(f.arrayBuffer()),isEvalSupported:false,useWasm:false,cMapUrl:new URL('../vendor/pdfjs/cmaps/',import.meta.url).href,cMapPacked:true,disableFontFace:true,enableXfa:false,maxImageSize:16000000,stopAtErrors:true});loading.promise.then(x=>{if(timedOut)x.destroy();}).catch(()=>{});pdf=await race(loading.promise);
  if(scope==='full'&&pdf.numPages>3){status.textContent='全頁OCRは3ページまでです。1頁目上部だけをOCRすることもできます。';return;}
  const pageLimit=partial?1:pdf.numPages;
  phase='OCRエンジン準備';status.textContent=region+' '+phase+'中…';const creating=globalThis.Tesseract.createWorker(isPreset||by('request-scan-lang')?.value==='eng'?'eng':'jpn+eng',1,{workerPath:new URL('worker.min.js',base).href,corePath:new URL('tesseract-core-lstm.js',base).href,langPath:new URL('lang/',base).href,workerBlobURL:false,cacheMethod:'none'});creating.then(w=>{if(timedOut)w.terminate();}).catch(()=>{});worker=await race(creating);
  if(isPreset||scope==='range')await race(worker.setParameters({tessedit_pageseg_mode:"6"}));
  for(let i=1;i<=pageLimit;i++){
   if(!live())return;
   phase='画像描画';status.textContent=region+' '+phase+'中…';
   const p=await race(pdf.getPage(i)),a=p.getViewport({scale:1}),viewport=p.getViewport({scale:Math.min(partial?(scope==='range'?3.2:1.6):2.5,2000/a.width,2800/a.height)}),canvas=document.createElement('canvas');
   canvas.width=Math.floor(viewport.width);canvas.height=Math.floor(viewport.height);await race(p.render({canvas,canvasContext:canvas.getContext('2d'),viewport}).promise);
   if(isPreset){for(const [a,b,label] of [[10,18,remaining[0]],[29,43,remaining[1]]]){if(!live())return;const crop=document.createElement('canvas'),y=Math.floor(canvas.height*a/100);crop.width=canvas.width;crop.height=Math.ceil(canvas.height*b/100)-y;crop.getContext('2d').drawImage(canvas,0,y,crop.width,crop.height,0,0,crop.width,crop.height);phase='文字認識 '+label;status.textContent=region+' '+phase+'中…';try{const t=(await race(worker.recognize(crop))).data.text.trim();if(t){text.push(t);completed.push(label);}}finally{crop.width=crop.height=0;}}canvas.width=canvas.height=0;p.cleanup();continue;}
   let crop=null,target=canvas;
   if(partial){crop=document.createElement('canvas');const y=Math.floor(canvas.height*lo/100),bottom=Math.ceil(canvas.height*hi/100),x=Math.floor(canvas.width*xlo/100),endX=Math.ceil(canvas.width*xhi/100);crop.width=endX-x;crop.height=bottom-y;crop.getContext('2d').drawImage(canvas,x,y,crop.width,crop.height,0,0,crop.width,crop.height);target=crop;canvas.width=canvas.height=0;}
   phase='文字認識';status.textContent=region+' '+phase+'中…';try{text.push((await race(worker.recognize(target))).data.text.trim());}finally{if(crop)crop.width=crop.height=0;canvas.width=canvas.height=0;}p.cleanup();
  }
  if(!live())return;
  const candidate=text.filter(Boolean).join('\n\n');
  if(candidate.length>12000){status.textContent='OCR文字が上限12,000字を超えました。PDFを分けてください。';return;}
  if(!candidate){status.textContent='文字を読み取れませんでした。';return;}
  if(review.value.trim()){if(!window.confirm('現在のOCR候補を保持し、今回の候補を追記しますか？'))return;const combined=review.value+'\n\n'+candidate;if(combined.length>12000){status.textContent='候補合計12,000字を超えるため追記できません。';return;}review.value=combined;}else review.value=candidate;by('request-pdf-review').hidden=false;guardReview();if(isPreset)addCards(text,completed);
  status.textContent=(isPreset?'OCR候補です。読取済み範囲：'+completed.join('、')+'。他の範囲・続頁は未読です。':partial?region+'のみのOCR候補です。範囲外・続頁は今回未読です。':'OCR候補です。')+' 原本と照合し、空欄への反映を選択してください。';
 }catch(e){if(v===version&&currentFile===f&&isPreset&&!cancelled&&timedOut&&text.length){const candidate=text.join('\n\n');const combined=review.value.trim()?review.value+'\n\n'+candidate:candidate;if(combined.length<=12000&&(!review.value.trim()||window.confirm('現在の候補に完了済み範囲だけを追記しますか？'))){review.value=combined;by('request-pdf-review').hidden=false;guardReview();addCards(text,completed);status.textContent='OCR候補です（45秒で停止）。完了済み：'+completed.join('、')+'。残部・続頁は未読。原本と照合してください。';}else status.textContent='OCR候補の追記を中止しました。';}else if(v===version)status.textContent=cancelled?'OCRを取り消しました。今回の候補は反映しません。':timedOut?region+' '+phase+'が45秒で停止しました。'+(scope==='full'?'1頁目の選択範囲だけをOCRするか、原本を確認して手入力してください。':'範囲を狭めるか原本を確認して手入力してください。'):'OCRを完了できませんでした。原本を確認して手入力してください。';}
 finally{clearTimeout(timer);abortRun=null;try{await worker?.terminate();}finally{await pdf?.destroy();button.disabled=header.disabled=preset.disabled=rangeButton.disabled=start.disabled=end.disabled=left.disabled=right.disabled=false;cancel.disabled=true;}}
}
button.addEventListener('click',()=>runOCR('full'));header.addEventListener('click',()=>runOCR('header'));rangeButton.addEventListener('click',()=>runOCR('range'));

preset.addEventListener('click',()=>runOCR('preset'));cancel.addEventListener('click',()=>abortRun?.());

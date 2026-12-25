const base=new URL('./vendor/',import.meta.url),by=id=>document.getElementById(id);
const input=by('request-pdf'), status=by('request-pdf-status'), review=by('request-pdf-text'), button=by('request-scan');
const header=document.createElement('button');header.id='request-scan-header';header.type='button';header.textContent='1頁目上部だけをOCR';header.title='依頼書の1頁目上部48%のみ。全頁の読取ではありません。';button.after(header);
const preset=document.createElement('button');preset.id='request-scan-preset';preset.type='button';preset.textContent='上部主要欄（受注番号＋記入欄・英数字優先）';preset.title='英語OCR。最初の頁の上端10〜18%、29〜43%の目安。日本語欄は選択範囲・日本語OCRで別に確認してください。';header.after(preset);
const cancel=document.createElement('button');cancel.type='button';cancel.id='request-scan-cancel';cancel.textContent='OCRを取消';cancel.disabled=true;preset.after(cancel);
const range=document.createElement('div'),start=document.createElement('input'),end=document.createElement('input'),left=document.createElement('input'),right=document.createElement('input'),rangeButton=document.createElement('button');
function rangeLabel(label,control,n){const l=document.createElement('label');l.textContent=label;control.type='number';control.min='0';control.max='100';control.step='1';control.defaultValue=String(n);control.value=String(n);l.append(control);range.append(l);}
start.id='request-scan-start';end.id='request-scan-end';rangeLabel('1頁目 上端から開始（%）',start,27);rangeLabel('1頁目 上端から終了（%）',end,43);left.id='request-scan-left';right.id='request-scan-right';rangeLabel('1頁目 左端から開始（%）',left,0);rangeLabel('1頁目 左端から終了（%）',right,100);
rangeButton.id='request-scan-range';rangeButton.type='button';rangeButton.textContent='1頁目の選択範囲だけをOCR';range.append(rangeButton,document.createTextNode(' 選択範囲以外・続頁は未読です。原本で位置を確認してください。'));preset.after(range);by('request-advanced').after(cancel);cancel.hidden=true;

let version=0,currentFile=null,abortRun=null,reviewRequired=false,cellPlans=[],activeJob=null,autoQueued=null;
const cellButton=document.createElement('button');cellButton.id='request-scan-cells';cellButton.type='button';cellButton.textContent='認識した追加欄を高精細OCR';cellButton.hidden=true;cellButton.disabled=true;range.append(cellButton);
const reviewPanel=by('request-pdf-review'),cards=document.createElement('div'),ackLabel=document.createElement('label'),ack=document.createElement('input');cards.id='request-scan-cards';cards.hidden=true;ack.type='checkbox';ack.id='request-scan-reviewed';ackLabel.append(ack,document.createTextNode(' 原本と候補文字を照合し、誤読・未確認値を訂正しました。'));ackLabel.hidden=true;reviewPanel.insertBefore(cards,by('request-pdf-fill'));reviewPanel.insertBefore(ackLabel,by('request-pdf-fill'));
function clearCards(){cards.replaceChildren();cards.hidden=true;ack.checked=false;ackLabel.hidden=true;reviewRequired=false;delete review.dataset.reviewOcr;clearCellPlans();}
function guardReview(ocr=true){reviewRequired=true;ack.checked=false;ackLabel.hidden=false;if(ocr)review.dataset.reviewOcr='1';else delete review.dataset.reviewOcr;}
function previewReview(autoDraft=false){if(typeof readRequestCandidates==='function')readRequestCandidates(review.value,review.dataset.reviewOcr==='1',true,autoDraft);}
review.addEventListener('input',()=>{if(reviewRequired)ack.checked=false;previewReview();});
for(const id of ['request-pdf-append','request-pdf-fill'])by(id)?.addEventListener('click',e=>{if(activeJob||reviewRequired&&!ack.checked){e.stopImmediatePropagation();e.preventDefault();status.textContent='OCR候補を原本と照合し、誤読・未確認値を訂正した後に確認欄をチェックしてください。';}},true);
function addCards(texts,labels){
 cards.replaceChildren();cards.hidden=false;const heading=document.createElement('p');heading.textContent='上部OCRの個別候補（未確定・元文字と照合してください）';cards.append(heading);
 function card(field,label,value,line,locator,pattern){
  const wrap=document.createElement('div'),lbl=document.createElement('label'),ctl=document.createElement('input'),src=document.createElement('p'),apply=document.createElement('button');lbl.textContent=label;ctl.value=value;ctl.maxLength=100;lbl.append(ctl);src.textContent=locator+' ｜ OCR原文字：'+line;apply.type='button';apply.textContent='この候補を確認し空欄に入れる';wrap.append(src,lbl,apply);cards.append(wrap);
  const v=version,f=currentFile;apply.addEventListener('click',()=>{if(v!==version||f!==currentFile)return;const input=by('case-form')?.elements.namedItem(field),val=ctl.value.trim();if(!input||input.value||!pattern(val)){status.textContent='既存値は保持します。候補の形式または空欄を確認してください。';return;}if(!window.confirm('原本でこの項目を確認しましたか？：'+val))return;input.value=val;input.dispatchEvent(new Event('input',{bubbles:true}));status.textContent=label+'を空欄に入れました。案件は未保存です。';});
 }
 for(let i=0;i<texts.length;i++){const t=texts[i],loc=labels[i]||'';if(loc.includes('受注番号')){const rows=t.split(/\r?\n/).filter(x=>/\b\d{4}[A-Z]{2,4}\d{4}\b/.test(x));if(rows.length===1){const values=[...rows[0].matchAll(/\b\d{4}[A-Z]{2,4}\d{4}\b/g)];if(values.length===1)card('number','受注番号候補',values[0][0],rows[0],loc,x=>/^\d{4}[A-Z]{2,4}\d{4}$/.test(x));}}
 if(loc.includes('記入欄')){const rows=t.split(/\r?\n/).filter(x=>/^Loading\s+at\s*\/\s*on\s*[:;]\s*[^:;]{1,100}$/i.test(x.trim()));if(rows.length===1)card('loadPort','積地候補',rows[0].trim().replace(/^Loading\s+at\s*\/\s*on\s*[:;]\s*/i,''),rows[0],loc,x=>x.length>0&&x.length<=100);}}
}
function clearCellPlans(){cellPlans=[];cellButton.hidden=true;cellButton.disabled=true;document.getElementById('request-cell-results')?.remove();}
function deriveCellPlans(data,geom){
 const lines=(data||[]).flatMap(b=>(b.paragraphs||[]).flatMap(p=>p.lines||[])).filter(l=>l.bbox&&Array.isArray(l.words)).sort((a,b)=>a.bbox.y0-b.bbox.y0);
 const picks=[];
 for(let li=0;li<lines.length;li++){
  const l=lines[li],words=l.words,text=words.map(w=>String(w.text||'')).join(' ').normalize('NFKC');
  const cargo=/^Cargo\s*\/\s*(?:Quantity|Quanjty|Quantty|Quantlty)\b/i.test(text),discharge=/^Discharging(?:\s+at\s*\/\s*on|\s+port)\b/i.test(text);
  if(!cargo&&!discharge)continue;
  const labelPattern=cargo?/^Cargo\s*\/\s*(?:Quantity|Quanjty|Quantty|Quantlty)\s*[:;>]$/i:/^Discharging(?:\s+at\s*\/\s*on|\s+port)\s*[:;>]$/i;const ci=words.findIndex((w,i)=>labelPattern.test(words.slice(0,i+1).map(x=>String(x.text||'')).join(' ').normalize('NFKC').trim()));if(ci<1)continue;
  const slashes=words.map((w,i)=>i>ci&&/^\/$/.test(String(w.text||'').normalize('NFKC'))?i:-1).filter(i=>i>=0);
  if(slashes.length!==1)continue;const si=slashes[0];if(si<=ci+1||si>=words.length-1||!words[ci].bbox||!words[si].bbox)continue;
  const h=l.bbox.y1-l.bbox.y0;if(!Number.isFinite(h)||h<3)continue;
  const midBefore=li?(lines[li-1].bbox.y1+l.bbox.y0)/2:0,midAfter=li+1<lines.length?(l.bbox.y1+lines[li+1].bbox.y0)/2:geom.height;
  function plan(field,ws,minX,maxX,label){
   if(!ws.length||ws.some(w=>!w.bbox))return;
   const x0=Math.max(minX,Math.min(...ws.map(w=>w.bbox.x0))-Math.min(12,h*.3)),x1=Math.min(maxX,Math.max(...ws.map(w=>w.bbox.x1))+Math.min(16,h*.4));
   const y0=Math.max(0,midBefore,Math.min(l.bbox.y0,...ws.map(w=>w.bbox.y0))-Math.min(6,h*.15)),y1=Math.min(geom.height,midAfter,Math.max(l.bbox.y1,...ws.map(w=>w.bbox.y1))+Math.min(6,h*.15));
   if(![x0,x1,y0,y1].every(Number.isFinite)||x1-x0<10||y1-y0<4||x0<0||x1>geom.width)return;
   picks.push({field,label,x0:(geom.x+x0)/geom.fullW,x1:(geom.x+x1)/geom.fullW,y0:(geom.y+y0)/geom.fullH,y1:(geom.y+y1)/geom.fullH});
  }
  if(cargo)plan('plannedQuantity',words.slice(si+1),words[si].bbox.x1,geom.width,'Cargo / Quantity の数量欄');
  if(discharge){plan('dischargePlace',words.slice(ci+1,si),words[ci].bbox.x1,words[si].bbox.x0,'Discharging の場所欄');plan('plannedDate',words.slice(si+1),words[si].bbox.x1,geom.width,'Discharging の日付欄');}
 }
 return picks.filter(p=>picks.filter(x=>x.field===p.field).length===1).slice(0,3);
}
function cellValue(field,v){
 v=String(v).trim();
 if(!v||/[\u0000-\u001f\u007f]/u.test(v))return '';
 if(field==='plannedQuantity'){const m=v.match(/^(約\s*|~\s*)?((?:\d{1,3}(?:,\s*\d{3})+|\d+)(?:\.\d+)?)\s*(MT|M\/T|T|KL|kg)$/i);if(!m||/^\d{1,3}\.\d{3}$/.test(m[2]))return '';return (m[1]||'').trim()+m[2].replace(/,\s+/g,',')+' '+m[3].toUpperCase().replace(/^KG$/,'kg');}
 if(field==='plannedDate'){
  const names=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  const m=v.match(/^(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2})\s*(頃)?\s*[,、]\s*((?:19|20)\d{2})(?:\s*[（(](頃)[）)])?$/i);
  if(!m)return '';const mo=names.indexOf(m[1].slice(0,3).toLowerCase())+1,day=Number(m[2]),year=Number(m[4]);if(day<1||day>new Date(Date.UTC(year,mo,0)).getUTCDate())return '';return m[1]+' '+day+', '+year+((m[3]||m[5])?'（頃）':'');
 }
 if(field==='dischargePlace'&&v.length<=160&&/\p{L}/u.test(v)&&!/\d[^\p{L}\p{N}\s/.,()\-]/u.test(v)&&!/\s+[^\p{L}\p{N}\s]+$/u.test(v))return v;
 return '';
}
function showCellCards(items){
 cards.hidden=false;const group=document.createElement('section'),title=document.createElement('h3');title.textContent='追加欄の個別OCR候補（原本確認後のみ反映）';group.id='request-cell-results';group.append(title);document.getElementById(group.id)?.remove();cards.append(group);
 const names={plannedQuantity:'依頼数量・単位',dischargePlace:'揚地',plannedDate:'揚荷予定'};
 for(const r of items){
  const box=document.createElement('div'),label=document.createElement('strong'),raw=document.createElement('p'),hint=document.createElement('p');label.textContent=names[r.plan.field]+' ｜ '+r.plan.label;raw.textContent='OCR原文 1：'+(r.first||'未読')+' ／ OCR原文 2：'+(r.second||'未読')+(r.third!==undefined?' ／ OCR原文 3：'+(r.third||'未読'):'');box.append(label,raw,hint);group.append(box);
  const norm=x=>String(x||'').replace(/\s+/g,' ').trim(),same12=!!r.first&&norm(r.first)===norm(r.second),same13=!!r.first&&r.third!==undefined&&norm(r.first)===norm(r.third),value=(same12||same13)?cellValue(r.plan.field,r.first):'';
  if(!value){hint.textContent='2条件不一致、形式不明または未確認のため自動反映できません。原本で確認して入力してください。';continue;}
  hint.textContent=(same13&&!same12?'原画2条件の文字が一致しましたが二値化結果は異なります。':'2条件の文字が一致しました。')+'原本と一致・項目の意味を確認し、必要なら訂正してから反映してください。';
  const ctl=document.createElement('input'),apply=document.createElement('button');ctl.value=value;ctl.maxLength=r.plan.field==='dischargePlace'?160:80;ctl.setAttribute('aria-label',names[r.plan.field]+'の確認候補');apply.type='button';apply.textContent='確認した候補を空欄に入れる';box.append(ctl,apply);
  const v=version,f=currentFile;ctl.addEventListener('input',()=>{ack.checked=false;});
  apply.addEventListener('click',()=>{if(v!==version||f!==currentFile||!ack.checked){status.textContent='原本照合・候補の訂正後に確認欄をチェックしてください。';return;}const input=by('case-form')?.elements.namedItem(r.plan.field),val=cellValue(r.plan.field,ctl.value);if(!input||input.value||!val){status.textContent='既存値は保持します。候補の形式または空欄を確認してください。';return;}if(!window.confirm('原本で値と項目の意味を確認しましたか？：'+val))return;input.value=val;input.dispatchEvent(new Event('input',{bubbles:true}));status.textContent=names[r.plan.field]+'を空欄に入れました。案件は未保存です。';});
  if(r.plan.field==='dischargePlace'){const place=document.createElement('button');place.type='button';place.textContent='施検場所として確認・反映';box.append(place);place.addEventListener('click',()=>{if(v!==version||f!==currentFile||!ack.checked){status.textContent='原本照合・候補の訂正後に確認欄をチェックしてください。';return;}const input=by('case-form')?.elements.namedItem('inspectionPlace'),val=cellValue('dischargePlace',ctl.value);if(!input||input.value||!val){status.textContent='既存の施検場所は保持します。候補の形式または空欄を確認してください。';return;}if(!window.confirm('原本で、この場所が施検場所であることを確認しましたか？：'+val))return;input.value=val;input.dispatchEvent(new Event('input',{bubbles:true}));status.textContent='施検場所を空欄に入れました。案件は未保存です。';});}

 }
}
async function runCells(){
 const f=currentFile,v=version,plans=cellPlans.slice();if(!f||!plans.length)return;
 button.disabled=header.disabled=preset.disabled=rangeButton.disabled=start.disabled=end.disabled=left.disabled=right.disabled=cellButton.disabled=true;cancel.disabled=false;cancel.hidden=false;status.textContent='追加欄の高精細OCR準備中…';
 let pdf,worker,timer,timedOut=false,cancelled=false;const items=[];
 const live=()=>!timedOut&&v===version&&currentFile===f;
 const deadline=new Promise((_,reject)=>{abortRun=()=>{cancelled=true;timedOut=true;reject(new Error('OCR cancelled'));};timer=setTimeout(()=>{timedOut=true;reject(new Error('OCR timed out'));},45000);});const race=p=>Promise.race([p,deadline]);
 try{
  const lib=await import(new URL('pdf.min.mjs',base));lib.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',base).href;
  const loading=lib.getDocument({data:await race(f.arrayBuffer()),isEvalSupported:false,useWasm:false,cMapUrl:new URL('../vendor/pdfjs/cmaps/',import.meta.url).href,cMapPacked:true,disableFontFace:true,enableXfa:false,maxImageSize:16000000,stopAtErrors:true});loading.promise.then(x=>{if(timedOut)x.destroy();}).catch(()=>{});pdf=await race(loading.promise);
  const page=await race(pdf.getPage(1)),viewport=page.getViewport({scale:5.55});
  const creating=globalThis.Tesseract.createWorker(by('request-scan-lang')?.value==='eng'?'eng':'jpn+eng',1,{workerPath:new URL('worker.min.js',base).href,corePath:new URL('tesseract-core-lstm.js',base).href,langPath:new URL('lang/',base).href,workerBlobURL:false,cacheMethod:'none'});creating.then(w=>{if(timedOut)w.terminate();}).catch(()=>{});worker=await race(creating);await race(worker.setParameters({tessedit_pageseg_mode:'7'}));
  for(const plan of plans){
   if(!live())return;status.textContent=plan.label+'を高精細OCR中…';const x0=Math.floor(viewport.width*plan.x0),x1=Math.ceil(viewport.width*plan.x1),y0=Math.floor(viewport.height*plan.y0),y1=Math.ceil(viewport.height*plan.y1),w=x1-x0,h=y1-y0;
   if(w<5||h<5||w>2000||h>1000||w*h>1500000)continue;
   const canvas=document.createElement('canvas'),gray=document.createElement('canvas'),binary=document.createElement('canvas');canvas.width=w;canvas.height=h;
   try{
    await race(page.render({canvas,canvasContext:canvas.getContext('2d'),viewport,transform:[1,0,0,1,-x0,-y0]}).promise);
    gray.width=binary.width=w+28;gray.height=binary.height=h+28;const g=gray.getContext('2d');g.fillStyle='white';g.fillRect(0,0,gray.width,gray.height);g.drawImage(canvas,14,14);
    const b=binary.getContext('2d');b.drawImage(gray,0,0);const pixels=b.getImageData(0,0,binary.width,binary.height);for(let i=0;i<pixels.data.length;i+=4){const v=(pixels.data[i]*.299+pixels.data[i+1]*.587+pixels.data[i+2]*.114)<175?0:255;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;}b.putImageData(pixels,0,0);
    const first=(await race(worker.recognize(gray))).data.text.trim(),second=(await race(worker.recognize(binary))).data.text.trim();let third;if(plan.field==='plannedDate'&&first&&first!==second&&cellValue(plan.field,first)){await race(worker.setParameters({tessedit_pageseg_mode:'6'}));try{third=(await race(worker.recognize(gray))).data.text.trim();}finally{await race(worker.setParameters({tessedit_pageseg_mode:'7'}));}}if(first.length<=200&&second.length<=200&&(third===undefined||third.length<=200))items.push({plan,first,second,third});
   }finally{canvas.width=canvas.height=gray.width=gray.height=binary.width=binary.height=0;}
  }
  if(!live())return;showCellCards(items);guardReview();status.textContent='追加欄の個別OCR候補です。2条件一致でも原本確認・訂正後に欄ごとに反映してください。';
 }catch(e){if(v===version&&currentFile===f){if(!cancelled&&items.length){showCellCards(items);guardReview();}status.textContent=cancelled?'追加欄OCRを取り消しました。元の候補は保持します。':timedOut?'追加欄OCRが45秒で停止しました。元の候補は保持します。未完了欄は手入力してください。':'追加欄OCRを完了できませんでした。元の候補は保持します。';}}
 finally{clearTimeout(timer);abortRun=null;try{await worker?.terminate();}finally{await pdf?.destroy();button.disabled=header.disabled=preset.disabled=rangeButton.disabled=start.disabled=end.disabled=left.disabled=right.disabled=false;cellButton.disabled=!cellPlans.length;cancel.disabled=true;cancel.hidden=true;}}
}

const discard=()=>{version++;currentFile=null;autoQueued=null;abortRun?.();clearCards();};
input.addEventListener('change',()=>{discard();currentFile=input.files[0]??null;},true);
by('case-form')?.addEventListener('reset',discard);
if(by('cases'))new MutationObserver(()=>{if(by('cases').hidden||by('desk')?.hidden)discard();}).observe(by('cases'),{attributes:true,attributeFilter:['hidden']});
if(by('desk'))new MutationObserver(()=>{if(by('desk').hidden)discard();}).observe(by('desk'),{attributes:true,attributeFilter:['hidden']});
window.addEventListener('pagehide',discard);
async function runOCR(scope='full',auto=false){
 clearCellPlans();
 let lo=0,hi=100,xlo=0,xhi=100;if(scope==='header')hi=48;else if(scope==='range'){lo=Number(start.value);hi=Number(end.value);xlo=Number(left.value);xhi=Number(right.value);if(![lo,hi,xlo,xhi].every(Number.isInteger)||lo<0||hi>100||hi-lo<5||hi-lo>50||xlo<0||xhi>100||xhi-xlo<5){status.textContent='選択範囲は整数%で、上下5〜50%、左右5〜100%の幅にしてください。';return;}}
 const isPreset=scope==='preset';const partial=scope!=='full',region=isPreset?'1頁目 上部主要欄':partial?'1頁目 上端 '+lo+'〜'+hi+'%・左端 '+xlo+'〜'+xhi+'%':'全頁';
 const f=currentFile, v=version;
 if(!f||f.size>20*1024*1024){status.textContent='20 MiB以内のPDFを選択してください。';return;}
 button.disabled=header.disabled=preset.disabled=rangeButton.disabled=start.disabled=end.disabled=left.disabled=right.disabled=true;cancel.disabled=false;cancel.hidden=false;status.textContent=region+' OCR準備中…';let phase='PDF準備';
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
   let crop=null,target=canvas,geom=null;
   if(partial){crop=document.createElement('canvas');const y=Math.floor(canvas.height*lo/100),bottom=Math.ceil(canvas.height*hi/100),x=Math.floor(canvas.width*xlo/100),endX=Math.ceil(canvas.width*xhi/100);crop.width=endX-x;crop.height=bottom-y;crop.getContext('2d').drawImage(canvas,x,y,crop.width,crop.height,0,0,crop.width,crop.height);target=crop;geom={x,y,width:crop.width,height:crop.height,fullW:canvas.width,fullH:canvas.height};canvas.width=canvas.height=0;}
   phase='文字認識';status.textContent=region+' '+phase+'中…';try{const result=scope==='range'?await race(worker.recognize(target,{},{text:true,blocks:true})):await race(worker.recognize(target));text.push(result.data.text.trim());if(scope==='range'&&geom){cellPlans=deriveCellPlans(result.data.blocks,geom);cellButton.hidden=!cellPlans.length;cellButton.disabled=true;}}finally{if(crop)crop.width=crop.height=0;canvas.width=canvas.height=0;}p.cleanup();
  }
  if(!live())return;
  const candidate=text.filter(Boolean).join('\n\n');
  if(candidate.length>12000){status.textContent='OCR文字が上限12,000字を超えました。PDFを分けてください。';return;}
  if(!candidate){status.textContent='文字を読み取れませんでした。';return;}
  if(review.value.trim()){if(!auto&&!window.confirm('現在のOCR候補を保持し、今回の候補を追記しますか？'))return;const combined=review.value+'\n\n'+candidate;if(combined.length>12000){status.textContent='候補合計12,000字を超えるため追記できません。';return;}review.value=combined;}else review.value=candidate;by('request-pdf-review').hidden=false;guardReview();previewReview();if(isPreset)addCards(text,completed);
  status.textContent=(isPreset?'OCR候補です。読取済み範囲：'+completed.join('、')+'。他の範囲・続頁は未読です。':partial?region+'のみのOCR候補です。範囲外・続頁は今回未読です。':'OCR候補です。')+' 原本と照合し、空欄への反映を選択してください。';return true;
 }catch(e){if(v===version&&currentFile===f&&isPreset&&!cancelled&&timedOut&&text.length){const candidate=text.join('\n\n');const combined=review.value.trim()?review.value+'\n\n'+candidate:candidate;if(combined.length<=12000&&(auto||!review.value.trim()||window.confirm('現在の候補に完了済み範囲だけを追記しますか？'))){review.value=combined;by('request-pdf-review').hidden=false;guardReview();previewReview();addCards(text,completed);status.textContent='OCR候補です（45秒で停止）。完了済み：'+completed.join('、')+'。残部・続頁は未読。原本と照合してください。';}else status.textContent='OCR候補の追記を中止しました。';}else if(v===version)status.textContent=cancelled?'OCRを取り消しました。今回の候補は反映しません。':timedOut?region+' '+phase+'が45秒で停止しました。'+(scope==='full'?'1頁目の選択範囲だけをOCRするか、原本を確認して手入力してください。':'範囲を狭めるか原本を確認して手入力してください。'):'OCRを完了できませんでした。原本を確認して手入力してください。';}
 finally{clearTimeout(timer);abortRun=null;try{await worker?.terminate();}finally{await pdf?.destroy();button.disabled=header.disabled=preset.disabled=rangeButton.disabled=start.disabled=end.disabled=left.disabled=right.disabled=false;cellButton.disabled=!cellPlans.length;cancel.disabled=true;cancel.hidden=true;}}
}
async function job(task){if(activeJob)return;const promise=Promise.resolve().then(task);activeJob=promise;by('case-form').dataset.ocrBusy='1';by('case-submit').disabled=true;by('request-pdf-fill').disabled=true;try{await promise;}finally{if(activeJob===promise){activeJob=null;delete by('case-form').dataset.ocrBusy;by('case-submit').disabled=by('case-form').dataset.pdfTextBusy==='1';by('request-pdf-fill').disabled=false;const next=autoQueued;autoQueued=null;if(next)void autoRead(next);}}}
async function autoRead(detail){if(!detail||detail.file!==currentFile||by('cases').hidden||by('desk').hidden)return;if(activeJob){autoQueued=detail;return;}if(!detail.empty){guardReview(false);previewReview();}if(!detail.empty&&!detail.partial&&detail.count>=4){previewReview(true);return;}
 const v=version;let scope=detail.pages<=3?'full':'header';if(detail.region&&detail.pages===1&&!detail.empty){const r=detail.region;start.value=r.lo;end.value=r.hi;left.value=r.left;right.value=r.right;scope='range';}
 await job(async()=>{const complete=await runOCR(scope,true);if(version!==v||detail.file!==currentFile||reviewPanel.hidden)return;if(complete){previewReview(true);status.textContent='基本項目は下書き入力済みです。原本と照合し、必要な項目を確認・修正してください。';}if(cellPlans.length)await runCells();});
}
document.addEventListener('skss-request-text-ready',e=>void autoRead(e.detail));
button.addEventListener('click',()=>void job(()=>runOCR('full')));header.addEventListener('click',()=>void job(()=>runOCR('header')));rangeButton.addEventListener('click',()=>void job(()=>runOCR('range')));
preset.addEventListener('click',()=>void job(()=>runOCR('preset')));cancel.addEventListener('click',()=>{autoQueued=null;clearCellPlans();abortRun?.();});
cellButton.addEventListener('click',()=>void job(runCells));for(const ctl of [start,end,left,right])ctl.addEventListener('input',clearCellPlans);

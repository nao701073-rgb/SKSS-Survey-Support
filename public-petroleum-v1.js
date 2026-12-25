'use strict';
// Supplied original printed values only; lookup never performs conversion, inverse or interpolation.
(()=>{
 const $=n=>document.getElementById('petroleum-'+n),desk=document.getElementById('desk');
 if(!$('box')||!desk)return;
 const cfg={"tables":24,"directValues":26292,"raw":"public-petroleum-xi-xii-v1.json","rawSize":576722,"rawSHA":"8316e984da0cf1773a2b86964f0a47751ed9a0063acc9d6eb357e75cfdcd6aad","gzip":"public-petroleum-xi-xii-v1.json.gz","gzipSize":122309,"gzipSHA":"76c9f8030c61e495c8860918413a5a15b73ef99dd359e7d747e8adc4189b89d0"};
 if(!cfg)return;
 const live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 const hash=async a=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',a))].map(x=>x.toString(16).padStart(2,'0')).join('');
 const numberKey=s=>{s=String(s).normalize('NFKC').trim();if(!/^[+-]?(?:\d{1,10}(?:\.\d{1,8})?|\.\d{1,8})$/.test(s))return null;let neg=s[0]==='-';if(neg||s[0]==='+')s=s.slice(1);const [w,f='']=s.split('.');return (neg?-1n:1n)*(BigInt(w||'0')*100000000n+BigInt(f.padEnd(8,'0')||'0'));};
 const cleanText=s=>typeof s==='string'&&s.length>0&&s.length<=600&&!/[\u0000-\u001f\u007f]/.test(s);
 const valueText=s=>typeof s==='string'&&/^[+-]?(?:\d{1,12}(?:\.\d{1,12})?|\.\d{1,12})$/.test(s);
 let data=null,epoch=0,ctrl=null;
 const make=(tag,s)=>{const e=document.createElement(tag);e.textContent=s;return e;};
 const status=s=>$('status').textContent=s;
 const option=(v,t)=>{const e=make('option',t);e.value=v;return e;};
 function resetInputs(){ $('mode').replaceChildren(option('','表を選択'));$('mode-wrap').hidden=true;$('choice').replaceChildren(option('','条件を選択'));$('choice-wrap').hidden=true;$('input-wrap').hidden=true;$('input2-wrap').hidden=true;$('input').value=$('input2').value='';$('ack').checked=false;$('ack-wrap').hidden=true;$('definition').textContent='';$('result').replaceChildren();}
 function clear(){epoch++;ctrl?.abort();ctrl=null;data=null;$('table').replaceChildren(option('','表を選択'));$('retry').hidden=true;resetInputs();status('支給原表の数値を準備します。');}
 function validate(d){
  if(d.format!=='skss-public-petroleum-xi-xii-v1'||!Array.isArray(d.tables)||d.tables.length!==cfg.tables||d.edition!=='ASTM D1250-80 / API 2540 / IP 200, 1982')throw Error('資料の版・形式不一致');
  const seen=new Set(),map=new Map();
  for(const t of d.tables){
   if(!/^\d{1,2}$/.test(t.table)||seen.has(t.table)||!['XI','XII'].includes(t.volume)||!cleanText(t.title)||!cleanText(t.scope)||!cleanText(t.coverage)||!Array.isArray(t.modes)||!t.modes.length||!t.counts)throw Error('表の定義不一致');
   seen.add(t.table);const mm=new Map();let valueCount=0,modeRows=0;
   for(const m of t.modes){
    if(!cleanText(m.id)||mm.has(m.id)||!cleanText(m.label)||!cleanText(m.input)||!['exact','interval','choice','grid','gridrange'].includes(m.kind)||(['grid','gridrange'].includes(m.kind)&&!cleanText(m.input2))||!Array.isArray(m.outputs)||!m.outputs.length||!m.outputs.every(cleanText)||!Array.isArray(m.rows)||!m.rows.length)throw Error('検索条件の定義不一致');
    const rm=new Map(),ranges=[],tempRanges=new Map();let lastHi=null;
    for(const row of m.rows){
     if(!Array.isArray(row)||row.length!==({interval:5,grid:5,gridrange:6}[m.kind]||4))throw Error('原表行形式不一致');
     const kind=m.kind,vi=({interval:2,grid:2,gridrange:3}[kind]||1),key=kind==='interval'?row.slice(0,2):row[0],values=row[vi],pages=row[vi+1],note=row.at(-1);
     if(!Array.isArray(values)||values.length!==m.outputs.length||!values.every(valueText)||!Array.isArray(pages)||!pages.length||!pages.every(p=>Number.isInteger(p)&&p>0&&p<300)||new Set(pages).size!==pages.length||!(note===''||cleanText(note)))throw Error('出典または原印字値不一致');
     modeRows++;valueCount+=values.length;
     if(m.kind==='grid'){const a=numberKey(row[0]),b=numberKey(row[1]);if(a===null||b===null||rm.has(a+':'+b))throw Error('二条件キー重複');rm.set(a+':'+b,row);}
     else if(m.kind==='gridrange'){const lo=numberKey(row[0]),hi=numberKey(row[1]),temp=numberKey(row[2]);if(lo===null||hi===null||temp===null||lo>hi)throw Error('範囲条件不一致');const a=tempRanges.get(temp)||[];if(a.some(x=>lo<=x.hi&&hi>=x.lo))throw Error('同温度条件の範囲重複');a.push({lo,hi,row});tempRanges.set(temp,a);}
     else if(m.kind==='interval'){const lo=numberKey(key[0]),hi=numberKey(key[1]);if(lo===null||hi===null||lo>hi||lastHi!==null&&lo<=lastHi)throw Error('区間の重複・順序不一致');lastHi=hi;ranges.push({lo,hi,row});}
     else {const k=m.kind==='choice'?key:numberKey(key);if(k===null||m.kind==='choice'&&!cleanText(k)||rm.has(k))throw Error('条件キー重複・不一致');rm.set(k,row);}
    }
    mm.set(m.id,{...m,map:rm,ranges,tempRanges});
   }
   if(t.counts.modeRows!==modeRows||t.counts.values!==valueCount||!Number.isInteger(t.counts.sourceConditions)||t.counts.sourceConditions<1||!Number.isInteger(t.counts.excluded)||t.counts.excluded<0)throw Error('台帳件数不一致');
   map.set(t.table,{...t,modeMap:mm});
  }
  if([...map.values()].reduce((n,t)=>n+t.counts.values,0)!==cfg.directValues)throw Error('原印字値総件数不一致');return map;
 }
 async function load(){
  if(!live()||data||ctrl)return;const id=++epoch;ctrl=new AbortController();$('retry').hidden=true;status('支給原表の照合済み数値を読み込んでいます。');
  try{
   const opt={cache:'no-cache',credentials:'same-origin',signal:ctrl.signal};let raw;
   if(typeof DecompressionStream==='function'){
    const r=await fetch(cfg.gzip,opt);if(!r.ok)throw Error('通信エラー');const b=await r.arrayBuffer();if(b.byteLength!==cfg.gzipSize||await hash(b)!==cfg.gzipSHA)throw Error('圧縮派生SHA不一致');
    raw=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   }else{const r=await fetch(cfg.raw,opt);if(!r.ok)throw Error('圧縮未対応。最新版ブラウザーをご利用ください。');raw=await r.arrayBuffer();}
   if(raw.byteLength!==cfg.rawSize||await hash(raw)!==cfg.rawSHA)throw Error('原表派生SHA不一致');
   const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));const map=validate(d);
   if(id!==epoch||!live())return;data=map;$('table').replaceChildren(option('','表を選択'),...[...map.values()].map(t=>option(t.table,'Table '+Number(t.table)+'｜'+t.title)));status('追加支給原表 '+map.size+'表・'+cfg.directValues.toLocaleString('ja-JP')+'直接印字値（多出力・区間別）照合済み。表を選択してください。');
  }catch(e){if(id===epoch&&live()){$('retry').hidden=false;status('支給原表を読み込めませんでした。'+e.message);}}finally{if(id===epoch)ctrl=null;}
 }
 function current(){const t=data?.get($('table').value),m=t?.modeMap.get($('mode').value);return [t,m];}
 function selectTable(){resetInputs();const t=data?.get($('table').value);if(!t)return;$('mode').replaceChildren(...[...t.modeMap.values()].map(m=>option(m.id,m.label)));$('mode-wrap').hidden=t.modeMap.size===1;selectMode();}
 function selectMode(){const[t,m]=current();if(!t||!m)return;$('input').value=$('input2').value='';$('choice').replaceChildren(option('','条件を選択'));$('choice-wrap').hidden=m.kind!=='choice';$('input-wrap').hidden=m.kind==='choice';$('input2-wrap').hidden=!['grid','gridrange'].includes(m.kind);$('input2-label').textContent=m.input2||'';$('ack-wrap').hidden=false;$('ack').checked=false;$('result').replaceChildren();$('input-label').textContent=m.input;$('choice-label').textContent=m.input;
  if(m.kind==='choice')$('choice').append(...[...m.map.keys()].map(v=>option(v,v)));
  $('definition').textContent=t.scope+' '+m.label+'。'+t.coverage+' 条件群 '+t.counts.sourceConditions+'／原印字値 '+t.counts.values+'／検索除外 '+t.counts.excluded+'（方向・複数出力は別値）。';
 }
 function lookup(){const out=$('result');out.replaceChildren();if(!live())return;const[t,m]=current();if(!t||!m)return;const raw=(m.kind==='choice'?$('choice'):$('input')).value.trim();if(!raw)return;if(!$('ack').checked){out.textContent='原票の基準・単位を確認してください。';return;}
  const k=m.kind==='choice'?raw:numberKey(raw);if(k===null){out.textContent='原表と同じ基準の数値を入力してください。';return;}
  let row;if(m.kind==='grid'||m.kind==='gridrange'){const raw2=$('input2').value.trim();if(!raw2)return;const k2=numberKey(raw2);if(k2===null){out.textContent='原表温度条件を入力してください。';return;}if(m.kind==='grid')row=m.map.get(k+':'+k2);else{if(!/^\d\.\d{3}$/.test(raw.normalize('NFKC'))||!/^[-+]?\d{1,3}$/.test(raw2.normalize('NFKC'))){out.textContent='比重は原表3桁、測定温度は整数°Fで入力してください。';return;}row=m.tempRanges.get(k2)?.find(x=>k>=x.lo&&k<=x.hi)?.row;}}else if(m.kind==='interval'){const step=numberKey(m.step);if(step===null||step<=0n||k%step!==0n){out.textContent='原表の刻み条件に一致しません。丸めません。';return;}row=m.ranges.find(x=>k>=x.lo&&k<=x.hi)?.row;}else row=m.map.get(k);
  if(!row){out.textContent='照合済み原表条件に一致する値はありません。範囲外・刻み外・欠測・疑義・未登録は補間しません。';return;}
  const interval=m.kind==='interval'||m.kind==='gridrange',grid=m.kind==='grid'||m.kind==='gridrange',vi=({interval:2,grid:2,gridrange:3}[m.kind]||1),keys=interval?row[0]+'～'+row[1]:row[0],values=row[vi],pages=row[vi+1],note=row.at(-1);
  out.append(make('h3','原表記載値'),make('p',m.input+'：'+keys));if(grid)out.append(make('p',m.input2+'：'+row[m.kind==='gridrange'?2:1]));const dl=make('dl','');for(let i=0;i<values.length;i++){dl.append(make('dt',m.outputs[i]),make('dd',values[i]));}out.append(dl,make('p','出典：本人支給 PETROLEUM MEASUREMENT TABLES Vol. '+t.volume+'（1982｜ASTM D1250-80 / API 2540 / IP 200）Table '+Number(t.table)+'、紙面 '+pages.join('・')+'頁。'));
  if(note)out.append(make('p',note));out.append(make('small','原表の記載値のみ。換算計算・補間・逆算・丸めは行いません。現行適用は別途原典をご確認ください。'));
 }
 $('table').addEventListener('change',selectTable);$('mode').addEventListener('change',selectMode);$('input').addEventListener('input',lookup);$('input2').addEventListener('input',lookup);$('choice').addEventListener('change',lookup);$('ack').addEventListener('input',lookup);$('retry').addEventListener('click',()=>void load());
 new MutationObserver(()=>{if(live())void load();else clear();}).observe(desk,{attributes:true,attributeFilter:['hidden']});window.addEventListener('pagehide',clear);clear();if(live())void load();
})();

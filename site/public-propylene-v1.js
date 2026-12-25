'use strict';
// Separate exact reference dataset. No conversion, interpolation, or private storage writes.
(()=>{
 const $=n=>document.getElementById('propylene-'+n),desk=document.getElementById('desk');if(!$('box')||!desk)return;
 const rawHash='62b17795dbeada4ed0b4ddbdcf333373bd10cbb4aa8c9f722d383f8c4a4e59b3',gzHash='6907b7b4d0d57fb1c4e51a3d194992f5a7e508a0f1318d3fa350a41dc745d084';
 const digest=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
 const live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 let index=null,index521=null,index522=null,index523=null,controller=null,epoch=0;
 const status=t=>$('status').textContent=t;
 const fixed=(v,scale)=>{v=String(v).normalize('NFKC').trim();if(!/^(?:\d{1,5}(?:\.\d{1,6})?|\.\d{1,6})$/.test(v))return null;const parts=v.split('.'),a=parts[0]||'0',f=(parts[1]||'').replace(/0+$/,'');if(f.length>scale)return null;return Number(a)*10**scale+Number(f.padEnd(scale,'0'));};
 const makeKey=(p,t)=>p+':'+t;
 function clear(){epoch++;controller?.abort();controller=null;index=null;index521=null;index522=null;index523=null;$('form').reset();$('result').replaceChildren();$('search').disabled=true;$('retry').hidden=true;status('原表照合済み数表を準備します。');}
 async function load(){if(!live()||(index&&index521&&index522&&index523)||controller)return;const id=++epoch;controller=new AbortController();$('retry').hidden=true;status('数表を読み込んでいます。');try{
  if(typeof DecompressionStream!=='function')throw Error('このブラウザーは圧縮形式に対応していません。最新版ブラウザーで再確認してください。');
  const r=await fetch('public-propylene-sg520-v1.json.gz',{cache:'no-cache',credentials:'same-origin',signal:controller.signal});if(!r.ok)throw Error('通信エラー');
  const zipped=await r.arrayBuffer();if(zipped.byteLength!==94269||await digest(zipped)!==gzHash)throw Error('圧縮データ照合不一致');
  const ab=await new Response(new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();if(ab.byteLength!==495142||await digest(ab)!==rawHash)throw Error('原表派生データ照合不一致');
  const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(ab));if(d.format!=='skss-public-propylene-sg520-v1'||d.sg!=='0.520'||!Array.isArray(d.rows)||d.rows.length!==16199)throw Error('数表形式不一致');
  const m=new Map();for(const row of d.rows){if(!Array.isArray(row)||row.length!==5)throw Error('行形式不一致');const [p,t,value,frame,page]=row;if(typeof p!=='string'||typeof t!=='string'||typeof value!=='string'||!/^\d{1,2}\.\d$/.test(p)||!/^\d{1,2}\.[05]$/.test(t)||!/^\d{1,3}\.\d{4}$/.test(value)||Number(value)<=0)throw Error('値形式不一致');const pp=fixed(p,1),tt=fixed(t,1)/5;if(pp<0||pp>199||!Number.isInteger(tt)||tt<0||tt>80||frame!==Math.floor(tt/9)*4+Math.floor(pp/50)+1||page!==frame+2)throw Error('出典・条件不一致');const k=makeKey(pp,tt);if(m.has(k)||k==='171:7')throw Error('重複・保留条件混入');m.set(k,row);}
  for(let p=0;p<200;p++)for(let t=0;t<81;t++)if((p!==171||t!==7)&&!m.has(makeKey(p,t)))throw Error('条件欠落');
  if(id!==epoch||!live())return;index=m;
  try{const r521=await fetch('public-propylene-sg521-v5.json',{cache:'no-cache',credentials:'same-origin',signal:controller.signal});if(!r521.ok)throw Error('SG .521通信エラー');const b521=await r521.arrayBuffer();if(b521.byteLength!==498321||await digest(b521)!=='19cb13902e399e1685514e7f0260cfb455d83551033965e91b5dc0432827d598')throw Error('SG .521派生SHA不一致');const d521=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b521));if(d521.format!=='skss-public-propylene-sg521-v5'||d521.sg!=='0.521'||!Array.isArray(d521.rows)||d521.rows.length!==16200)throw Error('SG .521形式不一致');
  const m521=new Map();for(const row of d521.rows){if(!Array.isArray(row)||row.length!==5)throw Error('SG .521行不一致');const [p,t,v,frame,page]=row;if(typeof p!=='string'||typeof t!=='string'||typeof v!=='string'||!/^\d{1,2}\.\d$/.test(p)||!/^\d{1,2}\.[05]$/.test(t)||!/^\d{1,3}\.\d{4}$/.test(v)||Number(v)<=0)throw Error('SG .521値形式不一致');const pp=fixed(p,1),tt=fixed(t,1)/5;if(pp<0||pp>199||!Number.isInteger(tt)||tt<0||tt>80||frame!==Math.floor(tt/9)*4+Math.floor(pp/50)+1||page!==frame+38||frame>36)throw Error('SG .521出典・条件不一致');const k=makeKey(pp,tt);if(m521.has(k))throw Error('SG .521重複');m521.set(k,row);}
  for(let p=0;p<200;p++)for(let t=0;t<81;t++)if(Math.floor(t/9)*4+Math.floor(p/50)+1<=36&&!m521.has(makeKey(p,t)))throw Error('SG .521条件欠落');if(id!==epoch||!live())return;index521=m521;status('SG .520｜36頁・16,199件（疑義1件除外）／SG .521｜36頁・16,200件照合済み');
  }catch(e){if(id!==epoch||!live())return;index521=null;status('SG .520｜16,199件照合済み。SG .521の取得失敗：'+e.message);$('retry').hidden=false;}
  try{const r522=await fetch('public-propylene-sg522-v4.json',{cache:'no-cache',credentials:'same-origin',signal:controller.signal});if(!r522.ok)throw Error('SG .522通信エラー');const b522=await r522.arrayBuffer();if(b522.byteLength!==503241||await digest(b522)!=='542dd359c069c5fba61c433a5058f50a5965954472560a4939d8bf32ddaadd75')throw Error('SG .522派生SHA不一致');const d522=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b522));if(d522.format!=='skss-public-propylene-sg522-v4'||d522.sg!=='0.522'||!Array.isArray(d522.rows)||d522.rows.length!==16199)throw Error('SG .522形式不一致');
  const m522=new Map();for(const row of d522.rows){if(!Array.isArray(row)||row.length!==5)throw Error('SG .522行不一致');const [p,t,v,frame,page]=row;if(typeof p!=='string'||typeof t!=='string'||typeof v!=='string'||!/^\d{1,2}\.\d$/.test(p)||!/^\d{1,2}\.[05]$/.test(t)||!/^\d{1,3}\.\d{4}$/.test(v)||Number(v)<=0)throw Error('SG .522値形式不一致');const pp=fixed(p,1),tt=fixed(t,1)/5;if(pp<0||pp>199||!Number.isInteger(tt)||tt<0||tt>80||frame!==Math.floor(tt/9)*4+Math.floor(pp/50)+1||page!==frame+74||frame>36)throw Error('SG .522出典・条件不一致');const k=makeKey(pp,tt);if(m522.has(k)||k==='149:0')throw Error('SG .522重複');m522.set(k,row);}
  for(let p=0;p<200;p++)for(let t=0;t<81;t++)if(Math.floor(t/9)*4+Math.floor(p/50)+1<=36&&(p!==149||t!==0)&&!m522.has(makeKey(p,t)))throw Error('SG .522条件欠落');if(id!==epoch||!live())return;index522=m522;status($('status').textContent+'／SG .522｜36頁・16,199件照合済み（疑義1件除外）');
  }catch(e){if(id!==epoch||!live())return;index522=null;status($('status').textContent+'／SG .522の取得失敗：'+e.message);$('retry').hidden=false;}
  try{const r523=await fetch('public-propylene-sg523-v2.json',{cache:'no-cache',credentials:'same-origin',signal:controller.signal});if(!r523.ok)throw Error('SG .523通信エラー');const b523=await r523.arrayBuffer();if(b523.byteLength!==314712||await digest(b523)!=='d2c9c1a288f20c693a4781623a9983b03a794df662261afa8bd25cea15729c5b')throw Error('SG .523派生SHA不一致');const d523=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b523));if(d523.format!=='skss-public-propylene-sg523-v2'||d523.sg!=='0.523'||!Array.isArray(d523.rows)||d523.rows.length!==9898)throw Error('SG .523形式不一致');
  const m523=new Map();for(const row of d523.rows){if(!Array.isArray(row)||row.length!==5)throw Error('SG .523行不一致');const [p,t,v,frame,page]=row;if(typeof p!=='string'||typeof t!=='string'||typeof v!=='string'||!/^\d{1,2}\.\d$/.test(p)||!/^\d{1,2}\.[05]$/.test(t)||!/^\d{1,3}\.\d{4}$/.test(v)||Number(v)<=0)throw Error('SG .523値形式不一致');const pp=fixed(p,1),tt=fixed(t,1)/5;if(pp<0||pp>199||!Number.isInteger(tt)||tt<0||tt>53||frame!==36-Math.floor(tt/9)*4-Math.floor(pp/50)||page!==147-frame||37-frame>22)throw Error('SG .523出典・条件不一致');const k=makeKey(pp,tt);if(m523.has(k)||['150:4','150:5'].includes(k))throw Error('SG .523重複');m523.set(k,row);}
  for(let p=0;p<200;p++)for(let t=0;t<81;t++)if(Math.floor(t/9)*4+Math.floor(p/50)+1<=22&&(p!==150||![4,5].includes(t))&&!m523.has(makeKey(p,t)))throw Error('SG .523条件欠落');if(id!==epoch||!live())return;index523=m523;status($('status').textContent+'／SG .523｜22頁・9,898件照合済み（疑義2件除外）');
  }catch(e){if(id!==epoch||!live())return;index523=null;status($('status').textContent+'／SG .523の取得失敗：'+e.message);$('retry').hidden=false;}
  $('search').disabled=false;lookup();
 }catch(e){if(id===epoch&&live()){$('retry').hidden=false;status('数表を読み込めませんでした。 '+e.message);}}
 finally{if(id===epoch)controller=null;}}
 $('retry').addEventListener('click',()=>void load());
 $('form').addEventListener('input',lookup);$('sg').addEventListener('input',()=>{$('ack').checked=false;const n=fixed($('sg').value,3);$('temperature').placeholder=n===523?'0.0～26.5（0.5刻み）':'0.0～40.0（0.5刻み）';lookup();});
 $('form').addEventListener('submit',e=>{e.preventDefault();lookup();});
 function lookup(){const out=$('result');out.replaceChildren();if(!live()||!index)return;
  if(['sg','pressure','temperature'].some(k=>!$(k).value.trim())){out.textContent='SG・ゲージ圧・観測温度をすべて入力してください。';return;}
  if(!$('ack').checked){out.textContent='原表・条件・単位の確認欄を選んでください。';return;}
  const sg=fixed($('sg').value,3),p=fixed($('pressure').value,1),t10=fixed($('temperature').value,1);
  if(![520,521,522,523].includes(sg)||p===null||p<0||p>199||t10===null||t10<0||t10>(sg===523?265:400)||t10%5){out.textContent='完全一致の照合済み条件はありません。SG .520は0.0～40.0℃、SG .521は0.0～40.0℃（全圧力）、SG .522は0.0～40.0℃（全圧力）、SG .523は0.0～22.0℃（全圧力）、22.5～26.5℃（0.0～9.9 kg/cm²）、ゲージ圧0.0～19.9（0.1刻み）・温度0.5刻みの3条件を確認してください。補間しません。';return;}if(sg===521&&!index521){out.textContent='SG .521 数表未取得。再取得してください。';return;}
  if(sg===522&&!index522){out.textContent='SG .522 数表未取得。再取得してください。';return;}
  if(sg===523&&!index523){out.textContent='SG .523 数表未取得。再取得してください。';return;}
  const row=(sg===523?index523:sg===522?index522:sg===521?index521:index).get(makeKey(p,t10/5));if(!row){out.textContent='当該条件の照合済み値はありません（未照合・疑義・保留）。補間しません。';return;}
  const add=(tag,text,host=out)=>{const x=document.createElement(tag);x.textContent=text;host.append(x);return x;};add('h3','プロピレン 気相換算係数');const dl=add('dl','');
  for(const [k,v] of [['液体SG 15/4℃',(sg/1000).toFixed(3)],['ゲージ圧 kg/cm²',row[0]],['観測温度 ℃',row[1]],['換算係数 kg in air/kL',row[2]]]){add('dt',k,dl);add('dd',v,dl);}
  add('p','出典：CONVERSION TABLE PROPYLENE GAS｜KENTEI SHIN NIPPON SHA｜冊子 '+row[4]+'頁（画像 '+row[3]+'、版未確認）');add('small','原表の完全一致参照のみ。計算、補間、現行適用・運用可否の判断は行いません。');
 }
 new MutationObserver(()=>{if(live())void load();else clear();}).observe(desk,{attributes:true,attributeFilter:['hidden']});window.addEventListener('pagehide',clear);clear();if(live())void load();
})();

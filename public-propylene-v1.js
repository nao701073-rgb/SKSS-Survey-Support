'use strict';
// Separate exact reference dataset. No conversion, interpolation, or private storage writes.
(()=>{
 const $=n=>document.getElementById('propylene-'+n),desk=document.getElementById('desk');if(!$('box')||!desk)return;
 const rawHash='62b17795dbeada4ed0b4ddbdcf333373bd10cbb4aa8c9f722d383f8c4a4e59b3',gzHash='6907b7b4d0d57fb1c4e51a3d194992f5a7e508a0f1318d3fa350a41dc745d084';
 const digest=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
 const live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 let index=null,controller=null,epoch=0;
 const status=t=>$('status').textContent=t;
 const fixed=(v,scale)=>{v=String(v).normalize('NFKC').trim();if(!/^(?:\d{1,5}(?:\.\d{1,6})?|\.\d{1,6})$/.test(v))return null;const parts=v.split('.'),a=parts[0]||'0',f=(parts[1]||'').replace(/0+$/,'');if(f.length>scale)return null;return Number(a)*10**scale+Number(f.padEnd(scale,'0'));};
 const makeKey=(p,t)=>p+':'+t;
 function clear(){epoch++;controller?.abort();controller=null;index=null;$('form').reset();$('result').replaceChildren();$('search').disabled=true;$('retry').hidden=true;status('原表照合済み数表を準備します。');}
 async function load(){if(!live()||index||controller)return;const id=++epoch;controller=new AbortController();$('retry').hidden=true;status('数表を読み込んでいます。');try{
  if(typeof DecompressionStream!=='function')throw Error('このブラウザーは圧縮形式に対応していません。最新版ブラウザーで再確認してください。');
  const r=await fetch('public-propylene-sg520-v1.json.gz',{cache:'no-cache',credentials:'same-origin',signal:controller.signal});if(!r.ok)throw Error('通信エラー');
  const zipped=await r.arrayBuffer();if(zipped.byteLength!==94269||await digest(zipped)!==gzHash)throw Error('圧縮データ照合不一致');
  const ab=await new Response(new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();if(ab.byteLength!==495142||await digest(ab)!==rawHash)throw Error('原表派生データ照合不一致');
  const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(ab));if(d.format!=='skss-public-propylene-sg520-v1'||d.sg!=='0.520'||!Array.isArray(d.rows)||d.rows.length!==16199)throw Error('数表形式不一致');
  const m=new Map();for(const row of d.rows){if(!Array.isArray(row)||row.length!==5)throw Error('行形式不一致');const [p,t,value,frame,page]=row;if(typeof p!=='string'||typeof t!=='string'||typeof value!=='string'||!/^\d{1,2}\.\d$/.test(p)||!/^\d{1,2}\.[05]$/.test(t)||!/^\d{1,3}\.\d{4}$/.test(value)||Number(value)<=0)throw Error('値形式不一致');const pp=fixed(p,1),tt=fixed(t,1)/5;if(pp<0||pp>199||!Number.isInteger(tt)||tt<0||tt>80||frame!==Math.floor(tt/9)*4+Math.floor(pp/50)+1||page!==frame+2)throw Error('出典・条件不一致');const k=makeKey(pp,tt);if(m.has(k)||k==='171:7')throw Error('重複・保留条件混入');m.set(k,row);}
  for(let p=0;p<200;p++)for(let t=0;t<81;t++)if((p!==171||t!==7)&&!m.has(makeKey(p,t)))throw Error('条件欠落');
  if(id!==epoch||!live())return;index=m;status('SG .520｜36頁・16,199件照合済み（疑義1件除外）');$('search').disabled=false;lookup();
 }catch(e){if(id===epoch&&live()){$('retry').hidden=false;status('数表を読み込めませんでした。 '+e.message);}}
 finally{if(id===epoch)controller=null;}}
 $('retry').addEventListener('click',()=>void load());
 $('form').addEventListener('input',lookup);
 $('form').addEventListener('submit',e=>{e.preventDefault();lookup();});
 function lookup(){const out=$('result');out.replaceChildren();if(!live()||!index)return;
  if(['sg','pressure','temperature'].some(k=>!$(k).value.trim())){out.textContent='SG・ゲージ圧・観測温度をすべて入力してください。';return;}
  if(!$('ack').checked){out.textContent='原表・条件・単位の確認欄を選んでください。';return;}
  const sg=fixed($('sg').value,3),p=fixed($('pressure').value,1),t10=fixed($('temperature').value,1);
  if(sg!==520||p===null||p<0||p>199||t10===null||t10<0||t10>400||t10%5){out.textContent='完全一致の照合済み条件はありません。SG .520、ゲージ圧0.0～19.9（0.1刻み）、観測温度0.0～40.0（0.5刻み）の3条件を確認してください。補間しません。';return;}
  const row=index.get(makeKey(p,t10/5));if(!row){out.textContent='当該条件の照合済み値はありません（疑義・保留）。補間しません。';return;}
  const add=(tag,text,host=out)=>{const x=document.createElement(tag);x.textContent=text;host.append(x);return x;};add('h3','プロピレン 気相換算係数');const dl=add('dl','');
  for(const [k,v] of [['液体SG 15/4℃','0.520'],['ゲージ圧 kg/cm²',row[0]],['観測温度 ℃',row[1]],['換算係数 kg in air/kL',row[2]]]){add('dt',k,dl);add('dd',v,dl);}
  add('p','出典：CONVERSION TABLE PROPYLENE GAS｜KENTEI SHIN NIPPON SHA｜冊子 '+row[4]+'頁（画像 '+row[3]+'、版未確認）');add('small','原表の完全一致参照のみ。計算、補間、現行適用・運用可否の判断は行いません。');
 }
 new MutationObserver(()=>{if(live())void load();else clear();}).observe(desk,{attributes:true,attributeFilter:['hidden']});window.addEventListener('pagehide',clear);clear();if(live())void load();
})();

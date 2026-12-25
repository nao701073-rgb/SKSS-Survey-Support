'use strict';
// Public derived, user-authorized exact-look-up only. Never writes the private vault.
(()=>{
 const $=id=>document.getElementById('public-num-'+id),box=$('box'),desk=document.getElementById('desk');if(!box||!desk)return;
 const sha='f89296d144744e925b9ba77533cc1504c85f4ccbd926c9724ec25ed6a925259c',max=7569808;
 const types={t56:{title:'ASTM D1250-80 Table 56',n:1,source:[5],inputs:['15℃密度 kg/m³'],count:422},'ethylene-gas':{title:'エチレン 純ガス密度',n:2,source:[8,9,10],inputs:['原表の蒸気圧 kgf/cm²','ガス温度 ℃'],count:56838},'ethylene-liquid':{title:'エチレン 飽和液密度',n:1,source:[7],inputs:['液温 ℃'],count:1484}};
 const names={5:'本人支給 PETROLEUM MEASUREMENT TABLES Vol. XII（ASTM D1250-80、1982刊）｜Table 56',7:'CONVERSION TABLE(Ethylene) / liquid_density_table.tif',8:'CONVERSION TABLE(Ethylene) / vapor_density_table250.tif',9:'CONVERSION TABLE(Ethylene) / vapor_density_table500.tif',10:'CONVERSION TABLE(Ethylene) / vapor_density_table750.tif'};
 const decimal=v=>{const s=String(v).normalize('NFKC').trim();if(s.length>20||!/^[-]?\d+(?:\.\d+)?$/.test(s))throw Error('条件には半角の数値を入力してください。');const neg=s[0]==='-',p=(neg?s.slice(1):s).split('.'),a=p[0].replace(/^0+(?=\d)/,''),b=(p[1]||'').replace(/0+$/,'');return (neg&&(a!=='0'||b)?'-':'')+a+(b?'.'+b:'');};
 const makeKey=(t,v)=>JSON.stringify([t,...v.slice(0,types[t].n).map(decimal)]);
 const live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 const status=t=>{ $('status').textContent=t;const home=document.getElementById('public-num-home-status');if(home)home.textContent=t;};
 let index=null,epoch=0,controller=null;
 function clear(){$('retry').hidden=true;epoch++;controller?.abort();controller=null;index=null;$('type').value='';$('first').value=$('second').value='';$('ack').checked=false;$('result').replaceChildren();status('公開数表を準備します。');$('lookup').disabled=true;}
 function fields(){const t=types[$('type').value];$('first-label').textContent=t?.inputs[0]||'条件1';$('second-label').textContent=t?.inputs[1]||'条件2';$('second-wrap').hidden=t?.n!==2;$('first').value=$('second').value='';$('ack').checked=false;$('result').replaceChildren();}
 async function load(){
  if(!live()||index||controller)return;
  const id=++epoch;controller=new AbortController();$('retry').hidden=true;status('公開許可済み数表を読み込んでいます。');try{
   const compressed=typeof DecompressionStream==='function';
   if(!compressed)throw Error('このブラウザーは圧縮形式に未対応です。最新版ブラウザーまたは個人用パックを利用してください。');
   const parts=await Promise.all(['public-numeric-v198.p01.bin','public-numeric-v198.p02.bin'].map(async name=>{const r=await fetch(name,{cache:'no-cache',credentials:'same-origin',signal:controller.signal});if(!r.ok)throw Error('通信エラー');const a=await r.arrayBuffer();if(a.byteLength!==156243)throw Error('分割ファイルサイズ照合不一致');return new Uint8Array(a);}));
   const joined=new Uint8Array(312486);joined.set(parts[0],0);joined.set(parts[1],156243);let ab=joined.buffer;
   const hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(v=>v.toString(16).padStart(2,'0')).join('');
   if(compressed&&ab.byteLength===312486){if(await hash(ab)!=='b8974df76fdd7e3b27327b42b12dce59267e7364cfdf858fe5cc68364ad6015c')throw Error('圧縮ファイルSHA照合不一致');ab=await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}
   if(ab.byteLength!==max)throw Error('サイズ照合不一致');
   if(await hash(ab)!==sha)throw Error('SHA照合不一致');
   const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(ab));if(d.format!=='skss-public-exact-reference-v1'||d.sourceEdition!==198||d.rows.length!==58744)throw Error('データ版不一致');
   const m=new Map(),counts={};for(const row of d.rows){const [t,s,p,b,f,v]=row,e=types[t];if(row.length!==6||!e||!e.source.includes(s)||!Number.isInteger(p)||p<1||!/^\d{1,4}$/.test(b)||!Array.isArray(f)||!f.every(x=>typeof x==='string'&&x.length<50)||!Array.isArray(v)||v.length!==f.length||v.length!==e.n+1+(t==='t56'?1:0)||!v.every(x=>typeof x==='string'&&decimal(x)))throw Error('行構造不一致');
    const k=makeKey(t,v);if(m.has(k))throw Error('重複条件');m.set(k,row);counts[t]=(counts[t]||0)+1;}
   for(const [t,e] of Object.entries(types))if(counts[t]!==e.count)throw Error('件数不一致');
   if(id!==epoch||!live())return;index=m;status('公開用 第198版派生｜58,744件読込済み（保留・未再照合・所在未記録を含みません）');$('lookup').disabled=false;lookup();
  }catch(e){if(id===epoch&&live()){$('retry').hidden=false;status('数表を読み込めませんでした。再取得してください。 '+e.message);}}
  finally{if(id===epoch)controller=null;}
 }
 $('retry').addEventListener('click',()=>void load());$('type').addEventListener('change',fields);
 for(const n of ['first','second','ack'])$(n).addEventListener('input',lookup);
 $('lookup').addEventListener('click',lookup);
 function lookup(){
  const out=$('result');out.replaceChildren();if(!live()||!index)return;
  const t=$('type').value;if(!types[t])return;if(!$('first').value.trim()||(types[t].n===2&&!$('second').value.trim())){out.textContent='原表に必要な条件をすべて入力してください。';return;}if(!$('ack').checked){out.textContent='原表・条件・単位の確認欄を選んでください。';return;}
  const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;out.append(e);return e;};
  try{const row=index.get(makeKey(t,[$('first').value,$('second').value]));if(!row){out.textContent='完全一致の照合済み値がありません。未収録・保留・範囲外を含みます。補間しません。';return;}
   const [,s,p,b,f,v]=row;add('h3',types[t].title);const dl=document.createElement('dl');for(let i=0;i<f.length;i++){for(const [tag,text] of [['dt',f[i]],['dd',v[i]]]){const e=document.createElement(tag);e.textContent=text;dl.append(e);}}out.append(dl);
   add('p','出典：'+names[s]+'｜供給画像 '+p+'｜冊子 '+b+'頁');add('small','原表の完全一致参照のみ。現行適用・計算・転記には別途確認が必要です。');
  }catch(e){out.textContent=e.message;}
 }
 new MutationObserver(()=>{if(live())void load();else clear();}).observe(desk,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('pagehide',clear);fields();clear();if(live())void load();
})();


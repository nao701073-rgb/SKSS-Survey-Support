'use strict';
// User-provided SK Manual 3, independently checked exact references only.
(()=>{
 const $=n=>document.getElementById('sk-manual-'+n),desk=document.getElementById('desk');if(!$('box')||!desk)return;
 const tables={
  '53b':{file:'public-sk53b-low-v1.json',size:54792,sha:'2da34133b11e0bbbd0092a1eca36a5fb9e2917e5a4954413a275df43b1af15d6',format:'skss-public-sk-manual3-53b-low-v1',count:1714,input:'測定密度 g/cm³（測定温度時）',output:'15℃密度 g/cm³',title:'53B（付表Ⅱ表1Bの外挿）',maxDensity:6520,maxTemp:5000,pageCount:8,guide:'53B：低密度0.6220～0.6520・測定温度0～50℃（範囲内1,714件）。容量換算係数ではありません。'},
  '53b-high':{file:'public-sk53b-high-v8.json',size:689413,sha:'736af71c7b0ce9dbaf7eb542a6ea39e79b3d2910ff618ad109e8c5c78f5b8423',format:'skss-public-sk-manual3-53b-high-v8',count:20829,input:'測定密度 g/cm³（測定温度時）',output:'15℃密度 g/cm³',title:'53B（付表Ⅱ表1Bの外挿・高密度）',minDensity:10740,maxDensity:12000,maxTemp:10000,pageCount:64,guide:'53B高密度：重質油（エチレンボトム、FCCボトム、カーボンブラックオイル、コールタール等）・測定密度1.0720超。原表の入力・出力密度1.0740～1.2000、測定温度0～100℃。登録済み入力範囲1.0740～1.2000（20,829件）のみ。原表のダッシュ・空欄・適用範囲外は結果なし。容量換算係数ではありません。'},
  '54b-high':{file:'public-sk54b-high-v8.json',size:850253,sha:'afe5955c2606e3f79b9961fa93f89c47d0b4dcdd7fd23f272a0cb72302dcbaec',format:'skss-public-sk-manual3-54b-high-v8',count:25664,input:'15℃基準密度 g/cm³',output:'15℃への容量換算係数（無次元）',title:'54B（付表Ⅱ表2Bの外挿・高密度）',minDensity:10740,maxDensity:12000,maxTemp:10000,pageCount:64,guide:'54B高密度：重質油（エチレンボトム、FCCボトム、カーボンブラックオイル、コールタール等）・15℃密度1.0720超。原表の15℃基準密度1.0740～1.2000、測定温度0～100℃。登録済み入力範囲1.0740～1.2000（25,664件）のみ。容量換算係数（無次元）です。'},
  '54b':{file:'public-sk54b-low-v2.json',size:102831,sha:'37a05e61429db9c6b64a35011b004b494c0dfe1411daddba1bcabbebdd2cc71b',format:'skss-public-sk-manual3-54b-low-v2',count:3216,input:'15℃基準密度 g/cm³',output:'15℃への容量換算係数（無次元）',title:'54B（付表Ⅱ表2Bの外挿）',maxDensity:6520,maxTemp:5000,pageCount:8,guide:'54B：照合済み低密度0.6220～0.6520・測定温度0～50℃（表8頁、3,216件）。容量換算係数（無次元）です。'}
 };
 const digest=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
 const live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 const scaled=(v,n)=>{v=String(v).normalize('NFKC').trim();if(!/^(?:\d{1,5}(?:\.\d{1,8})?|\.\d{1,8})$/.test(v))return null;let [a,f='']=v.split('.');f=f.replace(/0+$/,'');if(f.length>n)return null;return Number(a||'0')*10**n+Number(f.padEnd(n,'0'));};
 const mapKey=(d,t)=>d+':'+t;
 let maps=null,controller=null,epoch=0;
 const status=t=>$('status').textContent=t;
 const field=()=>tables[$('type').value];
 function setGuide(){const c=field();if(!c)return;$('first-label').textContent=c.input;$('first').placeholder=((c.minDensity||6220)/10000).toFixed(4)+'～'+(c.maxDensity/10000).toFixed(4);$('temperature').placeholder='0～'+(c.maxTemp/100).toFixed(2)+'（0.25刻み）';$('guide').textContent=c.guide;}
 function clear(){epoch++;controller?.abort();controller=null;maps=null;$('type').value='53b';setGuide();$('first').value=$('temperature').value='';$('ack').checked=false;$('result').replaceChildren();$('retry').hidden=true;status('原表照合済みデータを準備します。');}
 function expectedPages(d,t,pageCount,type){const result=[];if(type==='53b-high'||type==='54b-high'){for(let page=1;page<=pageCount;page++){const block=Math.floor((page-1)/8),band=(page-1)%8;if(d>=10740+160*block&&d<=10900+160*block&&t>=band*1250&&t<=(band+1)*1250)result.push(page);}return result;}for(let page=1;page<=pageCount;page++){const block=page<=4?0:1,band=(page-1)%4;if(d>=6200+160*block&&d<=6360+160*block&&t>=band*1250&&t<=(band+1)*1250)result.push(page);}return result;}
 async function load(){if(!live()||maps||controller)return;const id=++epoch;controller=new AbortController();$('retry').hidden=true;status('SK原表を読み込んでいます。');try{
  const m=new Map();for(const [type,c] of Object.entries(tables)){const r=await fetch(c.file,{cache:'no-cache',credentials:'same-origin',signal:controller.signal});if(!r.ok)throw Error('通信エラー');const b=await r.arrayBuffer();if(b.byteLength!==c.size||await digest(b)!==c.sha)throw Error('原表派生SHA照合不一致');const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));if(data.format!==c.format||!Array.isArray(data.rows)||data.rows.length!==c.count)throw Error('形式・件数不一致');
   const idx=new Map();for(const row of data.rows){if(!Array.isArray(row)||row.length!==4)throw Error('行形式不一致');const [a,b,v,pages]=row;if(!/^\d\.\d{4}$/.test(a)||!/^\d{1,3}\.\d{2}$/.test(b)||!/^\d+\.\d{4}$/.test(v))throw Error('値形式不一致');const d=scaled(a,4),t=scaled(b,2),value=scaled(v,4);if(d<(c.minDensity||6220)||d>c.maxDensity||(d-(c.minDensity||6220))%20||t<0||t>c.maxTemp||t%25||(type==='53b'?(value<6220||value>6520):type==='53b-high'?(value<10740||value>12000):value<=0)||!Array.isArray(pages)||JSON.stringify(pages)!==JSON.stringify(expectedPages(d,t,c.pageCount,type)))throw Error('適用範囲・原典所在不一致');const k=mapKey(d,t);if(idx.has(k))throw Error('重複条件');idx.set(k,row);}
   m.set(type,idx);
  }
  if(id!==epoch||!live())return;maps=m;status('53B低密度1,714件／54B低密度3,216件／53B高密度20,829件／54B高密度25,664件照合済み');lookup();
 }catch(e){if(id===epoch&&live()){$('retry').hidden=false;status('SK原表を読み込めませんでした。 '+e.message);}}
 finally{if(id===epoch)controller=null;}}
 function lookup(){const out=$('result');out.replaceChildren();if(!live()||!maps)return;const type=$('type').value,c=field();if(!c)return;const a=$('first').value.trim(),b=$('temperature').value.trim();if(!a||!b){out.textContent='密度と測定温度を入力してください。';return;}
  if(!$('ack').checked){out.textContent='対象貨物・基準・単位の確認欄を選んでください。';return;}
  const d=scaled(a,4),t=scaled(b,2);if(d===null||t===null||d<(c.minDensity||6220)||d>c.maxDensity||(d-(c.minDensity||6220))%20||t<0||t>c.maxTemp||t%25){out.textContent='原表条件に完全一致しません。密度'+((c.minDensity||6220)/10000).toFixed(4)+'～'+(c.maxDensity/10000).toFixed(4)+'（0.0020刻み）、温度0～'+(c.maxTemp/100).toFixed(2)+'℃（0.25刻み）の照合済み範囲を入力してください。補間しません。';return;}
  const row=maps.get(type)?.get(mapKey(d,t));if(!row){out.textContent='適用範囲内に照合済み値がありません（未登録・原表ダッシュまたは適用範囲外）。補間しません。';return;}
  const add=(tag,text,host=out)=>{const e=document.createElement(tag);e.textContent=text;host.append(e);return e;};
  add('h3',c.output+'：'+row[2]);const dl=add('dl','');for(const [label,value] of [[c.input,row[0]],['測定温度 ℃',row[1]],[c.output,row[2]]]){add('dt',label,dl);add('dd',value,dl);}
  add('p','出典：新日本検定協会 SKマニュアル3 JIS K2249-1987 付表Ⅱ表1B及び2Bの外挿テーブル（1992年3月）｜'+c.title+'｜表記載 '+row[3].join('・')+'頁');
  add('small',((type==='53b-high'||type==='54b-high')?'重質油・高密度限定。':'ライトナフサ・低密度限定。')+'原表の完全一致参照のみ、現行適用・業務計算には別途確認が必要です。');
 }
 $('retry').addEventListener('click',()=>void load());$('type').addEventListener('change',()=>{setGuide();$('first').value=$('temperature').value='';$('ack').checked=false;lookup();});
 for(const n of ['first','temperature','ack'])$(n).addEventListener('input',lookup);
 new MutationObserver(()=>{if(live())void load();else clear();}).observe(desk,{attributes:true,attributeFilter:['hidden']});window.addEventListener('pagehide',clear);clear();if(live())void load();
})();

'use strict';
// Public coefficient subset: visually checked Word only; optional matching Excel source.
(()=>{
 const $=id=>document.getElementById('public-cargo-'+id),desk=document.getElementById('desk');if(!$('box')||!desk)return;
 const live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 const sha='685b1f869ed682b8ac56928c16779c9356fa379fdf55f19538bd729eb17d613d';
 const normalize=x=>String(x).normalize('NFKC').trim().toLowerCase(),aliases={methanol:'メタノール',toluene:'トルエン',isohexane:'イソヘキサン','iso hexane':'イソヘキサン'};
 let rows=null,epoch=0,ctrl=null;
 function status(t){$('status').textContent=t;const h=document.getElementById('public-cargo-home-status');if(h)h.textContent=t;}
 function clear(){epoch++;ctrl?.abort();ctrl=null;rows=null;$('query').value='';$('results').replaceChildren();$('retry').hidden=true;status('公開用ケミカル係数を準備します。');}
 async function load(){
  if(!live()||rows||ctrl)return;const id=++epoch;ctrl=new AbortController();$('retry').hidden=true;
  try{const r=await fetch('public-cargo-v86.json',{cache:'no-cache',credentials:'same-origin',signal:ctrl.signal});if(!r.ok)throw Error('通信エラー');
   const ab=await r.arrayBuffer();if(ab.byteLength!==20750)throw Error('サイズ不一致');
   const got=[...new Uint8Array(await crypto.subtle.digest('SHA-256',ab))].map(v=>v.toString(16).padStart(2,'0')).join('');if(got!==sha)throw Error('SHA不一致');
   const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(ab));if(d.format!=='skss-public-cargo-word-v1'||d.sourceEdition!=='v86-derived'||d.rows?.length!==309)throw Error('版・件数不一致');
   const seen=new Set();let cross=0,complete=0;for(const r of d.rows){const [n,v,src,x]=r;if(r.length!==4||typeof n!=='string'||n.length>33||!n.trim()||!Array.isArray(v)||v.length!==3||!v.some(a=>a!==null)||!v.every(a=>a===null||(typeof a==='string'&&/^\d+(?:\.\d+)?$/.test(a)))||!Array.isArray(src)||src.length!==3||!src.every(a=>Number.isInteger(a)&&a>0&&a<1000)||!(x===null||(Number.isInteger(x)&&x>0&&x<1000))||seen.has(normalize(n)))throw Error('行形式不一致');seen.add(normalize(n));cross+=x===null?0:1;complete+=v.every(a=>a!==null)?1:0;}
   if(cross!==34||complete!==304)throw Error('内訳不一致');if(id!==epoch||!live())return;rows=d.rows;status('公開用係数309品目 読込済み（協会Word原表目視済。版未確認・一部空欄あり）');
  }catch(e){if(id===epoch&&live()){$('retry').hidden=false;status('係数を読み込めませんでした。再取得してください。 '+e.message);}}
  finally{if(id===epoch)ctrl=null;}
 }
 function search(){
  const out=$('results');out.replaceChildren();if(!rows||!live())return;const q=normalize($('query').value);if(!q)return;const hits=rows.filter(([n])=>normalize(n+' '+(aliases[normalize(n)]||'')).includes(q));
  const make=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e;};
  out.append(make('p',hits.length?hits.length+'件（最大40件表示）':'公開用の目視済候補はありません。未確認・未収録を含みます。'));
  for(const [n,v,s,x] of hits.slice(0,40)){const d=make('details','');d.append(make('summary',n));const table=make('table',''),hr=table.insertRow();for(const h of ['△SG/℃','△Vol/℃','SG 15/4℃']){const th=make('th',h);th.scope='col';hr.append(th);}const row=table.insertRow();for(const a of v)row.insertCell().textContent=a===null?'未収録':a;d.append(table,make('p','出典：協会Word原表 No.'+s[0]+'・紙面'+s[1]+'・PDF'+s[2]+'頁（版未確認）'));
   if(x!==null)d.append(make('p','△SG・△Vol の2欄一致：ケミカル検索 Ver.1.1｜データベース '+x+'行（密度の定義は別）'));
   d.append(make('small','原表値の参照です。適用条件・物性・現行版を別途確認してください。未記載の値は推定しません。'));out.append(d);}
 }
 $('query').addEventListener('input',search);$('retry').addEventListener('click',()=>void load());
 new MutationObserver(()=>{if(live())void load();else clear();}).observe(desk,{attributes:true,attributeFilter:['hidden']});window.addEventListener('pagehide',clear);clear();if(live())void load();
})();


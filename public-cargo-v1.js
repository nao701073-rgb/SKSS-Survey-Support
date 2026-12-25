'use strict';
// Public coefficient subset: visually checked Word only; optional matching Excel source.
(()=>{
 const $=id=>document.getElementById('public-cargo-'+id),desk=document.getElementById('desk');if(!$('box')||!desk)return;
 const legacy=document.getElementById('local-legacy-cargo');if(legacy&&typeof sharedGuest!=='undefined'&&!sharedGuest)legacy.hidden=false;
 const live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 const sha='685b1f869ed682b8ac56928c16779c9356fa379fdf55f19538bd729eb17d613d';
 const normalize=x=>String(x).normalize('NFKC').trim().toLowerCase(),aliases={methanol:'メタノール',toluene:'トルエン',isohexane:'イソヘキサン','iso hexane':'イソヘキサン'};
 let rows=null,epoch=0,ctrl=null;
 function status(t){$('status').textContent=t;const h=document.getElementById('public-cargo-home-status');if(h)h.textContent=t;}
 function clear(){epoch++;ctrl?.abort();ctrl=null;rows=null;$('query').value='';$('results').replaceChildren();$('retry').hidden=true;status('ケミカル検索を準備します。');}
 async function load(){
  if(!live()||rows||ctrl)return;const id=++epoch;ctrl=new AbortController();$('retry').hidden=true;
  try{const r=await fetch('public-cargo-v86.json',{cache:'no-cache',credentials:'same-origin',signal:ctrl.signal});if(!r.ok)throw Error('通信エラー');
   const ab=await r.arrayBuffer();if(ab.byteLength!==20750)throw Error('サイズ不一致');
   const got=[...new Uint8Array(await crypto.subtle.digest('SHA-256',ab))].map(v=>v.toString(16).padStart(2,'0')).join('');if(got!==sha)throw Error('SHA不一致');
   const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(ab));if(d.format!=='skss-public-cargo-word-v1'||d.sourceEdition!=='v86-derived'||d.rows?.length!==309)throw Error('版・件数不一致');
   const seen=new Set();let cross=0,complete=0;for(const r of d.rows){const [n,v,src,x]=r;if(r.length!==4||typeof n!=='string'||n.length>33||!n.trim()||!Array.isArray(v)||v.length!==3||!v.some(a=>a!==null)||!v.every(a=>a===null||(typeof a==='string'&&/^\d+(?:\.\d+)?$/.test(a)))||!Array.isArray(src)||src.length!==3||!src.every(a=>Number.isInteger(a)&&a>0&&a<1000)||!(x===null||(Number.isInteger(x)&&x>0&&x<1000))||seen.has(normalize(n)))throw Error('行形式不一致');seen.add(normalize(n));cross+=x===null?0:1;complete+=v.every(a=>a!==null)?1:0;}
   if(cross!==34||complete!==304)throw Error('内訳不一致');if(id!==epoch||!live())return;rows=d.rows;status('309品目 読込済み（協会Word原表目視済。版未確認・一部空欄あり）');
  }catch(e){if(id===epoch&&live()){$('retry').hidden=false;status('ケミカル検索を読み込めませんでした。再取得してください。 '+e.message);}}
  finally{if(id===epoch)ctrl=null;}
 }
 const make=(tag,t='')=>{const e=document.createElement(tag);e.textContent=t;return e;};
 function showCard(row,parent){
  const [n,v,s,x]=row,detail=make('article');detail.className='public-cargo-detail';detail.setAttribute('aria-label',n+'の詳細');
  const back=make('button','検索結果に戻る');back.type='button';back.className='public-cargo-back';back.addEventListener('click',()=>{search();const button=[...$('results').querySelectorAll('button')].find(b=>b.dataset.cargoName===n);button?.focus();});
  const h=make('h4',n);h.tabIndex=-1;detail.append(back,h);
  const dl=make('dl');dl.className='public-cargo-values';
  for(let i=0;i<3;i++){const box=make('div');box.append(make('dt',['△SG/℃','△Vol/℃','SG 15/4℃'][i]),make('dd',v[i]===null?'未収録':v[i]));dl.append(box);}
  detail.append(dl,make('p','出典：協会Word原表 No.'+s[0]+'（版未確認）'));
  if(x!==null)detail.append(make('p','△SG・△Vol の2欄一致：ケミカル検索 Ver.1.1｜データベース '+x+'行（密度の定義は別）'));
  detail.append(make('small','原表値の参照です。適用条件・物性・現行版を別途確認してください。未記載の値は推定しません。'));
  parent.replaceChildren(detail);h.focus();
 }
 function search(){
  const out=$('results');out.replaceChildren();if(!rows||!live())return;const q=normalize($('query').value);if(!q)return;const hits=rows.filter(([n])=>normalize(n+' '+(aliases[normalize(n)]||'')).includes(q));
  const result=make('p',hits.length?hits.length+'件（最大40件表示）':'目視済みの品名はありません。未確認・未収録を含みます。');result.setAttribute('role','status');out.append(result);
  const cards=make('div');cards.className='public-cargo-grid';for(const row of hits.slice(0,40)){const n=row[0],button=make('button');button.type='button';button.className='public-cargo-card';button.dataset.cargoName=n;button.append(make('strong',n),make('span','詳細を見る ›'));button.setAttribute('aria-label',n+'の詳細を見る');button.addEventListener('click',()=>showCard(row,out));cards.append(button);}out.append(cards);
 }
 window.SkssCargoReference=Object.freeze({findExact(name){if(!rows||!live())return null;const q=normalize(name),hits=rows.filter(([n])=>normalize(n)===q||normalize(aliases[normalize(n)]||'')===q);if(hits.length!==1||!q)return null;const [n,v,src,x]=hits[0];return {name:n,values:v.slice(),wordNo:src[0],excelRow:x};}});
 $('query').addEventListener('input',search);$('retry').addEventListener('click',()=>void load());
 new MutationObserver(()=>{if(live())void load();else clear();}).observe(desk,{attributes:true,attributeFilter:['hidden']});window.addEventListener('pagehide',clear);clear();if(live())void load();
})();


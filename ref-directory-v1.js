'use strict';
(()=>{
 const refs=document.getElementById('refs'),tabs=document.getElementById('ref-work-categories'),host=document.getElementById('ref-directory-links');
 if(!refs||!tabs||!host)return;
 const items=[
 ['ibc-sections-box','IBC Code 条項索引','chemical oil marine shared'],
 ['api-sections-box','API 条項索引','chemical oil marine shared'],
 ['local-reference-box','ケミカル検索','chemical'],
 ['ref-tank-work','Tank Cleaning Guide','chemical oil'],
 ['sk-manual-box','SK原表 53B・54B','chemical oil shared'],
 ['petroleum-box','石油計量表 XI／XII','oil shared'],
 ['table52-box','Table 52','oil shared'],
 ['public-num-box','計量・ガス数表','chemical oil shared'],
 ['propylene-box','プロピレン 気相換算','chemical oil shared'],
 ['unit-factors','単位換算','chemical oil shared'],
 ['gomo-public-guide','GOMO','marine'],
 ['api-bibliography-box','API書誌案内（本文なし）','oil marine'],
 ['other-bibliography-box','貨物・貿易・マリン書誌（本文なし）','chemical oil marine bulk shared'],
 ['international-bibliography-box','国際規格・IMO書誌（本文なし）','chemical oil marine bulk'],
 ['local-standard-box','規格・登録資料','all'],
 ];
 let previous='';
 function render(){
  const selected=tabs.querySelector('[data-ref-work][aria-pressed="true"]')?.dataset.refWork||'all';
  const list=items.filter(([id,label,cats])=>selected==='all'||cats==='all'||cats.split(' ').includes(selected));
  const shown=list.filter(([id])=>{const e=document.getElementById(id);return e&&!e.hidden});
  const signature=shown.map(x=>x[0]).join('|');if(signature===previous)return;previous=signature;
  host.replaceChildren();
  for(const [id,label] of shown){
   const target=document.getElementById(id);if(!target||target.hidden)continue;
   const button=document.createElement('button');button.type='button';button.textContent=label;button.dataset.refJump=id;
   button.addEventListener('click',()=>{
    if(target.hidden)return;for(let e=target.parentElement;e;e=e.parentElement){if(e.tagName==='DETAILS')e.open=true;}if(target.tagName==='DETAILS')target.open=true;
    const focus=target.querySelector('summary,h2,h3,input,select');if(focus){if(!focus.matches('summary,input,select,button,a'))focus.tabIndex=-1;focus.focus({preventScroll:true});}
    target.scrollIntoView({block:'start'});
   });host.append(button);
  }
 }
 tabs.addEventListener('click',render);
 new MutationObserver(render).observe(refs,{attributes:true,subtree:true,attributeFilter:['hidden','aria-pressed']});
 render();
})();
;(()=>{
 const $=id=>document.getElementById(id),box=$('api-bibliography-box'),desk=$('desk'),tabs=$('ref-work-categories');
 if(!box||!desk||!tabs)return;
 const norm=v=>String(v).normalize('NFKC').toLowerCase().trim();
 const live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 const status=$('api-bibliography-status'),query=$('api-bibliography-query'),results=$('api-bibliography-results'),retry=$('api-bibliography-retry');
 let rows=null,epoch=0,ctrl=null;
 function clear(){epoch++;ctrl?.abort();ctrl=null;rows=null;query.value='';results.replaceChildren();status.textContent='';retry.hidden=true;}
 const el=(tag,t)=>{const d=document.createElement(tag);d.textContent=t;return d};
 function draw(){results.replaceChildren();if(!rows||!live())return;
  const selected=tabs.querySelector('[data-ref-work][aria-pressed="true"]')?.dataset.refWork||'all',q=norm(query.value);
  const hits=rows.filter(r=>(selected==='marine'?r.category==='マリン':selected==='oil'?r.category==='オイル／規格':true)&&norm([r.designation,r.topic_ja,r.edition].join(' ')).includes(q));
  results.append(el('p',hits.length+'件（書誌のみ）'));for(const r of hits){const a=el('article','');a.className='api-bib-card';a.append(el('h4',r.designation+'｜'+r.topic_ja),el('p',r.edition),el('small','支給物理ページ：'+r.supplied_physical_pages+'｜'+r.category+'｜'+r.availability));results.append(a);}
 }
 async function load(){if(!live()||!box.open||rows||ctrl)return;let id=++epoch;ctrl=new AbortController();retry.hidden=true;status.textContent='書誌を取得中…';
  try{const r=await fetch('public-api-bibliography-v1.json',{cache:'no-cache',credentials:'same-origin',signal:ctrl.signal});if(!r.ok)throw Error('取得失敗');const a=await r.arrayBuffer();const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',a))].map(x=>x.toString(16).padStart(2,'0')).join('');if(a.byteLength!==22952||sha!=='19518085d94913e437ea00861fefa0a29c5d8073a888533a287e0fe94eb28cd0')throw Error('照合不一致');const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(a));if(d.format!=='skss-public-bibliography-v1'||d.records?.length!==73||!d.records.every(r=>Object.keys(r).sort().join(',')==='availability,category,designation,edition,status,supplied_physical_pages,topic_ja'&&Number.isInteger(r.supplied_physical_pages)&&r.supplied_physical_pages>0&&['オイル／規格','マリン'].includes(r.category)&&['designation','topic_ja','edition','status','availability'].every(k=>typeof r[k]==='string'&&r[k].trim()))||d.records.reduce((n,r)=>n+r.supplied_physical_pages,0)!==2581)throw Error('構成不一致');if(id!==epoch||!live())return;rows=d.records;status.textContent='73件・書誌読込済み（原本本文なし）';draw();
  }catch(e){if(id===epoch&&live()){status.textContent='書誌を取得できませんでした。'+e.message;retry.hidden=false;}}finally{if(id===epoch)ctrl=null;}
 }
 box.addEventListener('toggle',load);query.addEventListener('input',draw);retry.addEventListener('click',load);tabs.addEventListener('click',draw);
 new MutationObserver(()=>{if(!live())clear();else void load()}).observe(desk,{attributes:true,attributeFilter:['hidden']});window.addEventListener('pagehide',clear);if(live())void load();
})();
;(()=>{
 const $=id=>document.getElementById(id),box=$('other-bibliography-box'),desk=$('desk'),tabs=$('ref-work-categories');
 if(!box||!desk||!tabs)return;
 const norm=v=>String(v).normalize('NFKC').toLowerCase().trim(),live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 const status=$('other-bibliography-status'),query=$('other-bibliography-query'),results=$('other-bibliography-results'),retry=$('other-bibliography-retry');
 let rows=null,epoch=0,ctrl=null;
 const cats={chemical:'ケミカル',oil:'オイル',marine:'マリン',bulk:'バルク',shared:'規格／貿易'};
 function clear(){epoch++;ctrl?.abort();ctrl=null;rows=null;query.value='';results.replaceChildren();status.textContent='';retry.hidden=true;}
 const el=(tag,t)=>{const d=document.createElement(tag);d.textContent=t;return d};
 function draw(){results.replaceChildren();if(!rows||!live())return;
  const selected=tabs.querySelector('[data-ref-work][aria-pressed="true"]')?.dataset.refWork||'all',q=norm(query.value),hits=rows.filter(r=>(selected==='all'||r.category.includes(cats[selected]||'\u0000'))&&norm([r.group,r.designation,r.topic_ja,r.edition].join(' ')).includes(q));
  results.append(el('p',hits.length+'件（章別書誌を含む・本文なし）'));
  for(const group of [...new Set(hits.map(r=>r.group))]){const sub=hits.filter(r=>r.group===group);const heading=el('h3',group+(group==='Carefully to Carry 2023'?'（1書籍・章別）':''));results.append(heading);for(const r of sub){const a=el('article','');a.className='api-bib-card';a.append(el('h4',r.designation+'｜'+r.topic_ja),el('p',r.edition),el('small','支給物理ページ：'+r.supplied_physical_pages+'｜'+r.category+'｜'+r.availability));results.append(a);}}
 }
 async function load(){if(!live()||!box.open||rows||ctrl)return;let id=++epoch;ctrl=new AbortController();retry.hidden=true;status.textContent='書誌を取得中…';
  try{const r=await fetch('public-other-bibliography-v1.json',{cache:'no-cache',credentials:'same-origin',signal:ctrl.signal});if(!r.ok)throw Error('取得失敗');const a=await r.arrayBuffer();const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',a))].map(x=>x.toString(16).padStart(2,'0')).join('');if(a.byteLength!==12511||sha!=='ba6632ebf68c4cbe62e95809d9b38d03502af63297e61f43c216184889803a46')throw Error('照合不一致');const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(a));if(d.format!=='skss-public-other-bibliography-v1'||d.records?.length!==39||!d.records.every(r=>Object.keys(r).sort().join(',')==='availability,category,designation,edition,group,status,supplied_physical_pages,topic_ja'&&Number.isInteger(r.supplied_physical_pages)&&r.supplied_physical_pages>0&&['group','category','designation','topic_ja','edition','status','availability'].every(k=>typeof r[k]==='string'&&r[k].trim()))||d.records.filter(r=>r.group==='Carefully to Carry 2023').length!==33||d.records.filter(r=>r.group==='Incoterms 2020').length!==1||d.records.filter(r=>r.group.startsWith('UK P&I')).length!==5)throw Error('構成不一致');if(id!==epoch||!live())return;rows=d.records;status.textContent='39件・書誌読込済み（章別書誌を含む・本文なし）';draw();
  }catch(e){if(id===epoch&&live()){status.textContent='書誌を取得できませんでした。'+e.message;retry.hidden=false;}}finally{if(id===epoch)ctrl=null;}
 }
 box.addEventListener('toggle',load);query.addEventListener('input',draw);retry.addEventListener('click',load);tabs.addEventListener('click',draw);
 new MutationObserver(()=>{if(!live())clear();else void load()}).observe(desk,{attributes:true,attributeFilter:['hidden']});window.addEventListener('pagehide',clear);if(live())void load();
})();
;(()=>{
 const $=id=>document.getElementById(id),box=$('international-bibliography-box'),desk=$('desk'),tabs=$('ref-work-categories');
 if(!box||!desk||!tabs)return;
 const norm=v=>String(v).normalize('NFKC').toLowerCase().trim(),live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 const status=$('international-bibliography-status'),query=$('international-bibliography-query'),results=$('international-bibliography-results'),retry=$('international-bibliography-retry');
 let rows=null,epoch=0,ctrl=null;
 const cats={chemical:'ケミカル',oil:'オイル',marine:'マリン',bulk:'バルク',shared:'規格／貿易'};
 function clear(){epoch++;ctrl?.abort();ctrl=null;rows=null;query.value='';results.replaceChildren();status.textContent='';retry.hidden=true;}
 const el=(tag,t)=>{const d=document.createElement(tag);d.textContent=t;return d};
 function draw(){results.replaceChildren();if(!rows||!live())return;
  const selected=tabs.querySelector('[data-ref-work][aria-pressed="true"]')?.dataset.refWork||'all',q=norm(query.value),hits=rows.filter(r=>(selected==='all'||r.category.includes(cats[selected]||'\u0000'))&&norm([r.group,r.designation,r.topic_ja,r.edition,r.status].join(' ')).includes(q));
  results.append(el('p',hits.length+'件（書誌のみ・本文なし）'));
  for(const group of [...new Set(hits.map(r=>r.group))]){const sub=hits.filter(r=>r.group===group);const heading=el('h3',group);results.append(heading);for(const r of sub){const a=el('article','');a.className='api-bib-card';a.append(el('h4',r.designation+'｜'+r.topic_ja),el('p',r.edition+'｜'+r.status),el('small','支給物理ページ：'+r.supplied_physical_pages+'｜'+r.category+'｜'+r.availability));results.append(a);}}
 }
 async function load(){if(!live()||!box.open||rows||ctrl)return;let id=++epoch;ctrl=new AbortController();retry.hidden=true;status.textContent='書誌を取得中…';
  try{const r=await fetch('public-international-bibliography-v1.json',{cache:'no-cache',credentials:'same-origin',signal:ctrl.signal});if(!r.ok)throw Error('取得失敗');const a=await r.arrayBuffer();const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',a))].map(x=>x.toString(16).padStart(2,'0')).join('');if(a.byteLength!==20358||sha!=='3dc7907274d659b6db64ebc680b06d335aa3104c39e78bd62400eae1f9c0ee6f')throw Error('照合不一致');const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(a));if(d.format!=='skss-public-international-bibliography-v1'||d.records?.length!==67||!d.records.every(r=>Object.keys(r).sort().join(',')==='availability,category,designation,edition,group,status,supplied_physical_pages,topic_ja'&&Number.isInteger(r.supplied_physical_pages)&&r.supplied_physical_pages>0&&['group','category','designation','topic_ja','edition','status','availability'].every(k=>typeof r[k]==='string'&&r[k].trim()))||new Set(d.records.map(r=>r.designation)).size!==67)throw Error('構成不一致');if(id!==epoch||!live())return;rows=d.records;status.textContent='67件・書誌読込済み（本文なし）';draw();
  }catch(e){if(id===epoch&&live()){status.textContent='書誌を取得できませんでした。'+e.message;retry.hidden=false;}}finally{if(id===epoch)ctrl=null;}
 }
 box.addEventListener('toggle',load);query.addEventListener('input',draw);retry.addEventListener('click',load);tabs.addEventListener('click',draw);
 new MutationObserver(()=>{if(!live())clear();else void load()}).observe(desk,{attributes:true,attributeFilter:['hidden']});window.addEventListener('pagehide',clear);if(live())void load();
})();

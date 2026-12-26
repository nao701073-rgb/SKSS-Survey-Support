'use strict';
(()=>{
 const $=id=>document.getElementById(id),desk=$('desk');
 if(!desk)return;
 const norm=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[‐‑‒–—−]/g,'-').trim();
 const live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 const allowedIbc=new Set([
 'https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.460%28101%29.pdf',
 'https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.460%28101%29.pdf#page=52',
 'https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.460%28101%29.pdf#page=111',
 'https://wwwcdn.imo.org/localresources/en/publications/Documents/Supplements/English/QE100E_supplement_July2024_PQ.pdf#page=2',
 'https://wwwcdn.imo.org/localresources/en/OurWork/Environment/Documents/TripartiteAgreementsWeb/MEPC.2-Circ.32.pdf#page=1'
 ]);
 const keys='adoption,designation,edition,entry_into_force,id,page_end,page_start,page_type,section,source_kind,source_url,tags,title_ja';
 const specs=[
 {name:'ibc',file:'public-ibc-section-index-v1.json',count:11,hash:'f907cd47c7f0b4138cb5fc643dd850f4f2e54f4460d74cfea54231d50289eff8',size:8116},
 {name:'api',file:'public-api-section-index-v1.json',count:47,hash:'9b60a90310102d37a8ac9937fe423d62502b299abac58a7061ead30c675f5d36',size:28291}
 ];
 function el(tag,txt){const d=document.createElement(tag);d.textContent=txt;return d}
 function valid(row,kind){return row&&Object.keys(row).sort().join(',')===keys&&
  ['id','section','title_ja','designation','edition','page_type','source_kind'].every(k=>typeof row[k]==='string'&&row[k].trim()&&row[k].length<=500)&&
  ['adoption','entry_into_force'].every(k=>row[k]===null||typeof row[k]==='string'&&row[k].length<=100)&&
  Number.isInteger(row.page_start)&&row.page_start>0&&Number.isInteger(row.page_end)&&row.page_end>=row.page_start&&row.page_end<100000&&
  Array.isArray(row.tags)&&row.tags.length<=50&&row.tags.every(t=>typeof t==='string'&&t.trim()&&t.length<=120)&&
  (kind==='ibc'?allowedIbc.has(row.source_url):row.source_url===null)}
 function manager(spec){
  const p=spec.name+'-sections-',box=$(p+'box'),query=$(p+'query'),page=$(p+'page'),edition=$(p+'edition'),status=$(p+'status'),results=$(p+'results'),retry=$(p+'retry');
  if(!box||!query||!page||!edition||!status||!results||!retry)return;
  let rows=null,epoch=0,ctrl=null;
  function clear(){epoch++;ctrl?.abort();ctrl=null;rows=null;query.value='';page.value='';edition.replaceChildren(el('option','すべての版・文書'));edition.options[0].value='';results.replaceChildren();status.textContent='';retry.hidden=true;}
  function draw(){
   results.replaceChildren();if(!rows||!live())return;
   const terms=norm(query.value).split(/\s+/).filter(Boolean),ed=edition.value,pg=norm(page.value);
   if(pg&&!/^[0-9]{1,5}$/.test(pg)){results.append(el('p','ページ番号は正の整数で入力してください。'));return}
   const hits=rows.filter(r=>(!ed||r.edition===ed)&&(!pg||+pg>=r.page_start&&+pg<=r.page_end)&&terms.every(t=>norm([r.designation,r.section,r.edition,r.title_ja,r.source_kind,r.adoption,r.entry_into_force,r.page_type,r.page_start,r.page_end,...r.tags].join(' ')).includes(t)));
   results.append(el('p',hits.length+'件（所在・検索タグのみ）'));
   for(const r of hits){
    const a=el('article','');a.className='section-index-card';
    a.append(el('h4',r.section+'｜'+r.title_ja),el('p',r.designation+'｜'+r.edition),el('p',r.page_type+' '+r.page_start+(r.page_end===r.page_start?'':'–'+r.page_end)));
    if(r.adoption||r.entry_into_force)a.append(el('small',[r.adoption?'採択：'+r.adoption:'',r.entry_into_force?'施行：'+r.entry_into_force:''].filter(Boolean).join('｜')));
    const tag=el('p',r.tags.join(' ・ '));tag.className='hint';a.append(tag);
    a.append(el('small',r.source_kind+'｜本文・適用判定なし'));
    if(spec.name==='ibc'){const link=el('a','IMO公式資料を開く');link.href=r.source_url;link.target='_blank';link.rel='noopener noreferrer';a.append(link)}
    results.append(a);
   }
  }
  async function load(){
   if(!live()||!box.open||rows||ctrl)return;const id=++epoch;ctrl=new AbortController();retry.hidden=true;status.textContent='参照索引を取得中…';
   try{
    const response=await fetch(spec.file,{cache:'no-cache',credentials:'same-origin',signal:ctrl.signal});if(!response.ok)throw Error('取得失敗');
    const b=await response.arrayBuffer(),hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
    if(b.byteLength!==spec.size||hash!==spec.hash)throw Error('照合不一致');
    const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));
    if(d.format!=='skss-public-section-index-v1'||d.family!==spec.name||!Array.isArray(d.records)||d.records.length!==spec.count||!d.records.every(r=>valid(r,spec.name))||new Set(d.records.map(r=>r.id)).size!==spec.count)throw Error('構成不一致');
    if(id!==epoch||!live())return;rows=d.records;
    for(const e of [...new Set(rows.map(r=>r.edition))]){const o=el('option',e);o.value=e;edition.append(o)}
    status.textContent=rows.length+'件・条項所在索引を読込済み（書誌件数とは別集計）';draw();
   }catch(e){if(id===epoch&&live()){status.textContent='参照索引を取得できませんでした。'+e.message;retry.hidden=false;}}finally{if(id===epoch)ctrl=null;}
  }
  box.addEventListener('toggle',load);query.addEventListener('input',draw);page.addEventListener('input',draw);edition.addEventListener('change',draw);retry.addEventListener('click',load);
  new MutationObserver(()=>{if(!live())clear();else void load()}).observe(desk,{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('pagehide',clear);if(live())void load();
 }
 specs.forEach(manager);
})();
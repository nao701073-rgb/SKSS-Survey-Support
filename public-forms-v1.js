'use strict';
// Public review-form copies, never written to the private original/template store.
(()=>{
 const desk=document.getElementById('desk');if(!desk)return;
 const live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 const specs={
  label:{path:'label-public-derived-v1.json',raw:355659,gz:67167,zipSha:'15dced38c2eec795831121a837dd7c204071821f8b824e2e83011ae542d2cd7c',rawSha:'ad1db9192859ab523640400d54f6713cc8c0f6703c07e37125dac926cd6ace73',parse:f=>SkssLabelExcel.parsePublic(f)},
  record:{path:'record-public-derived-v1.json',raw:2331205,gz:170707,zipSha:'cbe260f543bdef19c9e296a8a3f32f4b4319672555263d9602cd21ffe64619de',rawSha:'2168db18ff1f34c24a445e77650249bb82a9a5cc218f6bf6d64fa02e100b3553',parse:f=>SkssRecordWord.parsePublic(f)}
 };
 let epoch=0;const packs={},pending={},controllers={};
 const hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
 function clear(){epoch++;for(const t of Object.keys(specs)){controllers[t]?.abort();delete controllers[t];delete packs[t];delete pending[t];}}
 async function load(t){
  if(!live())return null;if(packs[t])return packs[t];if(pending[t])return pending[t];
  const id=epoch,s=specs[t],controller=new AbortController();controllers[t]=controller;
  const task=(async()=>{try{
   const zip=typeof DecompressionStream==='function',r=await fetch(s.path+(zip?'.gz':''),{credentials:'same-origin',cache:'no-cache',signal:controller.signal});if(!r.ok)throw Error(zip?'公開用確認版を取得できませんでした。':'圧縮形式非対応。最新版ブラウザーをご利用ください。');
   let ab=await r.arrayBuffer();if(zip&&ab.byteLength===s.gz){if(await hash(ab)!==s.zipSha)throw Error('公開用圧縮SHA不一致');ab=await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}
   if(ab.byteLength!==s.raw||await hash(ab)!==s.rawSha)throw Error('公開用確認版SHA不一致');
   const pack=await s.parse(new Blob([ab]));if(id!==epoch||!live())return null;packs[t]=pack;return pack;
  }catch{return null;}finally{if(id===epoch){delete pending[t];delete controllers[t];}}})();pending[t]=task;return task;
 }
 window.SkssPublicForms=Object.freeze({getLabelPack:()=>load('label'),getRecordPack:()=>load('record')});
 new MutationObserver(()=>{if(live()){void load('label');void load('record');}else clear();}).observe(desk,{attributes:true,attributeFilter:['hidden']});window.addEventListener('pagehide',clear);if(live()){void load('label');void load('record');}
})();


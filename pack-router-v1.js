'use strict';
(()=>{
 if(typeof sharedGuest==='undefined'||sharedGuest)return;
 const source=document.getElementById('local-reference-import'),home=document.getElementById('home');
 if(!source||!home)return;
 const $id=id=>document.getElementById(id);
 const box=document.createElement('section'),label=document.createElement('label'),input=document.createElement('input'),status=document.createElement('p');
 box.id='pack-router';label.textContent='資料・初回セット・数表を登録（ファイルを自動判別）';input.type='file';input.accept='.json,application/json';input.id='pack-router-file';status.setAttribute('role','status');label.append(input);box.append(label,status);home.prepend(box);
 let running=false,forwarding=false;
 const authenticated=()=>!sharedGuest&&state&&key&&!$id('desk').hidden;
 const inform=s=>{status.textContent=s;if($id('local-reference-status'))$id('local-reference-status').textContent=s;};
 async function route(f){
  if(!f||running||busy||!authenticated())return;
  running=true;input.disabled=true;const active=key,before=state;
  try{
   if(f.size>10000000)throw Error('10,000,000バイトを超えるため、対応した専用ファイルか確認してください。');
   const o=JSON.parse((await f.text()).replace(/^\uFEFF/,''));
   if(!authenticated()||active!==key||before!==state||busy)return;
   let target;
   if(o?.format==='skss-private-initial-set-v1'){
    if(vault.v===1&&typeof o.references==='string'&&new TextEncoder().encode(o.references).length>2000000){
     $id('backup').closest('details').open=true;$id('capacity-mode').scrollIntoView();
     inform('初回セットです。先に暗号化バックアップの照合と容量拡張を行ってから、このファイルをもう一度選択してください。');return;
    }
    const wrap=$id('skss-initial-set');if(!wrap)throw Error('初回セットの登録欄がありません。');
    if(current!=='home'&&!page('home'))return;wrap.open=true;target=wrap.querySelector('input[type=file]');
   }else if(o?.format==='skss-private-exact-numeric-v1'){
    if(current!=='refs'&&!page('refs'))return;
    setReferenceWork('chemical');target=$id('numeric-file');
    $id('private-numeric-search').open=true;
   }else if(o?.format==='skss-reference-pack/1')target=source;
   else throw Error('対応する私用JSONの種類を確認できません。既存データは変更していません。');
   if(!target||target.disabled)throw Error('登録欄が準備できませんでした。');
   const dt=new DataTransfer();dt.items.add(f);target.files=dt.files;
   forwarding=true;try{target.dispatchEvent(new Event('change',{bubbles:true}));}finally{forwarding=false;}
   target.scrollIntoView();
   status.textContent='対応する登録欄で照合しています。登録結果・必要な同意は各欄でご確認ください。';
  }catch(e){if(active===key)inform(e instanceof SyntaxError?'JSON形式を確認してください。既存データは変更していません。':e.message);}
  finally{running=false;input.value='';input.disabled=false;}
 }
 input.addEventListener('change',()=>void route(input.files[0]));
 // Preserve the old PDF and small reference importer behavior. Identify large wrong-selection JSON before old fixed cap.
 source.addEventListener('change',e=>{
  const f=source.files[0];if(forwarding||!f||!/\.json$/i.test(f.name))return;
  e.stopImmediatePropagation();source.value='';void route(f);
 },true);
})();

'use strict';
// Private initial-set importer. Data never leaves the current browser.
(() => {
 const root=document.getElementById('home');if(!root||typeof sharedGuest==='undefined'||sharedGuest)return;
 const box=document.createElement('details'),summary=document.createElement('summary'),hint=document.createElement('p'),label=document.createElement('label'),input=document.createElement('input'),msg=document.createElement('p');
 box.id='skss-initial-set';summary.textContent='新しいPC・ブラウザーの初回セット登録';hint.textContent='権限のある方に配布された私用セットを選択すると、参考資料・記録簿原本・サンプルラベル原本をまとめてこのブラウザーに初回1回だけ登録します。案件の共有や中央ログインではありません。別の原本が登録済みの場合は上書きしません。';label.textContent='初回セット（JSON）';input.type='file';input.accept='.json,application/json';input.id='skss-initial-set-file';label.append(input);msg.id='skss-initial-set-status';msg.setAttribute('role','status');box.append(summary,hint,label,msg);root.append(box);
 const storeLabel='label-template-pack-v2';
 const parseJSON=s=>JSON.parse(s.replace(/^\uFEFF/,''));
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const prepareReferences=async p=>{
  const prior=state.referencePack?validateReferencePack(state.referencePack):{cargo:[],references:[]};
  const unique=(a,b)=>[...new Map([...a,...b].map(r=>[JSON.stringify(r),r])).values()];
  const mergedBodies=await mergeReferenceBodies(prior.referenceBodies||[],p.referenceBodies);
  return validateReferencePack({format:p.format,tankSource:prior.tankSource||p.tankSource,tankPages:{...p.tankPages,...prior.tankPages},tankChart:mergeTankChart(prior.tankChart,p.tankChart),cargoDetail:{...prior.cargoDetail,...p.cargoDetail},cargoProfiles:{...prior.cargoProfiles,...p.cargoProfiles},cargoImdg:{...prior.cargoImdg,...p.cargoImdg},cargoIbc:{...prior.cargoIbc,...p.cargoIbc},imdgLocal:{...prior.imdgLocal,...p.imdgLocal},cargo:mergeCargoRows(prior.cargo,p.cargo),references:unique(prior.references,p.references),referenceOriginals:unique(prior.referenceOriginals||[],p.referenceOriginals),referenceBodies:mergedBodies,referenceParallel:mergeReferenceParallel(prior.referenceParallel||[],p.referenceParallel),tank8Matrix:mergeTank8Matrix(prior.tank8Matrix,p.tank8Matrix),apiTranslations:mergeReferenceParallel(prior.apiTranslations||[],p.apiTranslations),referenceSourceLinks:mergeReferenceParallel(prior.referenceSourceLinks||[],p.referenceSourceLinks)});
 };
 let held=null,holdTimer=null,holdEpoch=0;
 const drop=(message='')=>{holdEpoch++;const had=!!held;held=null;clearTimeout(holdTimer);holdTimer=null;if(had&&message)msg.textContent=message;};
 const hold=f=>{
  drop();held={file:f,active:key,uid:vault.uid,salt:vault.s,raw:seen,expiry:Date.now()+300000};
  holdTimer=setTimeout(()=>drop('保留した初回セットは期限切れです。必要な場合はもう一度選択してください。'),300000);
  document.getElementById('backup').closest('details').open=true;
  document.getElementById('capacity-mode').scrollIntoView({block:'start'});
  document.getElementById('backup').focus({preventScroll:true});
 };
 document.addEventListener('change',e=>{if(e.target instanceof HTMLInputElement&&e.target.type==='file'&&e.target.id!=='capacity-backup-verify')drop();},true);
 document.getElementById('lock').addEventListener('click',()=>drop(),true);
 window.addEventListener('pagehide',()=>drop());
 window.addEventListener('storage',()=>drop('別タブの変更があったため初回セットの保留を終了しました。'));
 window.addEventListener('skss-capacity-transition',async e=>{
  if(!held)return;
  const h=held;drop();const epoch=holdEpoch;if(!e.detail?.ok){msg.textContent='容量拡張が完了しなかったため保留を終了しました。';return;}
  if(Date.now()>=h.expiry||key!==h.active||vault?.v!==2||vault.uid!==h.uid||vault.s!==h.salt||e.detail.old!==h.raw||localStorage.getItem(slot)!==seen||busy||!state?.legacyRecovery)return;
  try{
   if(await bytesHash(enc.encode(h.raw))!==state.legacyRecovery||epoch!==holdEpoch||Date.now()>=h.expiry||key!==h.active||localStorage.getItem(slot)!==seen||busy)return;
   const dt=new DataTransfer();dt.items.add(h.file);input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));box.open=true;box.scrollIntoView({block:'start'});
  }catch{msg.textContent='保留ファイルを続けて登録できませんでした。もう一度選択してください。';}
 });
 input.onchange=async()=>{
  const f=input.files?.[0],active=key,priorState=state,priorSeen=seen;
  if(!f||busy||!active||!state)return;
  busy=true;input.disabled=true;let templatesAdded=false;msg.textContent='3種類のパックを照合しています。';
  const sameSession=()=>key===active&&state===priorState&&localStorage.getItem(slot)===priorSeen;
  try{
   if(f.size>(vault.v===2?10000000:8500000))throw Error('初回セットが大きすぎます。');
   const x=parseJSON(await f.text());if(!x||x.format!=='skss-private-initial-set-v1'||Object.keys(x).sort().join(',')!=='format,manifest,recordWord,references,sampleLabel'||![x.references,x.recordWord,x.sampleLabel].every(s=>typeof s==='string'&&s.length>0))throw Error('初回セットの形式を確認してください。');
   const m=x.manifest,types={references:'skss-reference-pack/1',recordWord:'skss-record-template-pack-v2',sampleLabel:'skss-label-template-v2'};
   if(!m||typeof m.version!=='string'||!/^\d{8}-\d{4}$/.test(m.version)||Object.keys(m).sort().join(',')!=='components,version'||!m.components||Object.keys(m.components).sort().join(',')!=='recordWord,references,sampleLabel')throw Error('初回セットの版・構成情報を確認してください。');
   for(const name of Object.keys(types)){
    const bytes=enc.encode(x[name]),item=m.components[name];
    if(!item||item.format!==types[name]||item.bytes!==bytes.length||typeof item.sha256!=='string'||!/^[a-f0-9]{64}$/.test(item.sha256)||Object.keys(item).sort().join(',')!=='bytes,format,sha256')throw Error('初回セットの構成情報が一致しません。');
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
    if(hash!==item.sha256)throw Error('初回セットのファイル照合に失敗しました。登録せず中止しました。');
   }
   if(enc.encode(x.references).length>(vault.v===2?refMax:2000000)){
    if(vault.v===1&&enc.encode(x.references).length<=refMax&&!sharedGuest){
     if(!sameSession())throw Error('ログイン状態が変わりました。');
     hold(f);msg.textContent='初回セットを5分間保留しました。暗号化バックアップを保存し、同じファイルを照合して容量拡張を選択すると、同じ初回セットの登録へ進みます。既存データは変更していません。';return;
    }
    throw Error('参考資料パックが大きすぎます。既存データは変更していません。');
   }
   const ref=validateReferencePack(parseJSON(x.references));
   const wordBlob=new Blob([x.recordWord],{type:'application/json'}), labelBlob=new Blob([x.sampleLabel],{type:'application/json'});
   const word=await SkssRecordWord.parse(wordBlob);if(word.format!=='skss-record-template-pack-v2')throw Error('Word原本形式パックが最新版ではありません。');
   await SkssLabelExcel.parse(labelBlob);
   if(!sameSession())throw Error('ログイン状態が変わりました。開き直してください。');
   const merged=await prepareReferences(ref);
   // Check vault maximum before writing IndexedDB. Existing case data is never replaced.
   const casesOnly={...state};delete casesOnly.referencePack;delete casesOnly.referencePointer;
   if(vault.v===1)checkLegacyReferenceLimits(merged);
   if(vault.v===1?enc.encode(JSON.stringify({...state,referencePack:merged})).length>2600000:(enc.encode(JSON.stringify(merged)).length>refMax||enc.encode(JSON.stringify(casesOnly)).length+256>2600000))throw Error('端末の資料保存容量を超えます。既存データは変更しません。');
   const specs=[[recordWordStore,x.recordWord],[storeLabel,x.sampleLabel]], missing=[],existing=[];
   for(const [name,body] of specs){
    const old=await rememberDB('readonly',s=>s.get(name));
    const params={name:'AES-GCM',additionalData:enc.encode(name+':'+vault.uid+':'+vault.s)};
    if(old){
     if(!old.iv||!old.box)throw Error('既存原本パックが確認できません。個別登録画面で確認してください。');
     const clear=await crypto.subtle.decrypt({...params,iv:old.iv},active,old.box);
     if(!same(parseJSON(dec.decode(clear)),parseJSON(body)))throw Error('異なる原本パックが既にあります。上書きせず中止しました。個別の原本パック登録画面で確認してください。');
     existing.push(name);
    }else{
     const iv=random(12),box=await crypto.subtle.encrypt({...params,iv},active,enc.encode(body));missing.push([name,{iv,box}]);
    }
   }
   if(!sameSession())throw Error('保存状態が変わりました。開き直してください。');
   // IndexedDB add() is atomic for the new entries and rejects any concurrently written key; never put() to an existing original.
   if(missing.length){await rememberDB('readwrite',s=>{let request;for(const [name,item] of missing)request=s.add(item,name);return request;});templatesAdded=true;}
   if(!sameSession())throw Error('保存状態が変わりました。開き直してください。');
   const prior=state.referencePack?validateReferencePack(state.referencePack):null;
   if(!prior||!same(prior,merged))await save({referencePack:merged});
   recordWordPack=word;renderLocalReferences();renderStandardReferences();window.dispatchEvent(new Event('skss-reference-pack-changed'));
   msg.textContent='初回セット登録を確認しました。参考資料・Word原本・Excelラベル原本をこのブラウザーで利用できます。既存案件は保持しています。';
  }catch(e){msg.textContent=templatesAdded?'新規原本の登録は済みましたが、参考資料等の処理が完了しませんでした。既存原本・案件を上書きしていません。同じセットで再試行してください。'+e.message:'初回セットを登録できませんでした。既存の案件・原本は変更していません。'+e.message;}
  finally{busy=false;input.value='';input.disabled=false;}
 };
 // Status should not persist into another login session.
 document.getElementById('lock').addEventListener('click',()=>{if(!busy){msg.textContent='';box.open=false;}});
})();

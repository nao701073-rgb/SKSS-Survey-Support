'use strict';
(()=>{
 if(typeof sharedGuest==='undefined'||sharedGuest)return;
 const source=document.getElementById('local-reference-import'),home=document.getElementById('home');
 if(!source||!home)return;
 const $id=id=>document.getElementById(id);
 const box=document.createElement('section'),label=document.createElement('label'),input=document.createElement('input'),status=document.createElement('p');
 box.id='pack-router';label.textContent='資料・初回セット・数表を登録（分割は同じ組の全ファイルを一括選択）';input.type='file';input.accept='.json,application/json';input.multiple=true;input.id='pack-router-file';status.setAttribute('role','status');label.append(input);box.append(label,status);home.prepend(box);
 let running=false,forwarding=false,routeEpoch=0;
 const authenticated=()=>!sharedGuest&&state&&key&&!$id('desk').hidden;
 const inform=s=>{status.textContent=s;if($id('local-reference-status'))$id('local-reference-status').textContent=s;};
 const splitFormat='skss-private-split-v1',chunkMax=1350000;
 const hash=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),v=>v.toString(16).padStart(2,'0')).join('');
 async function assemble(files,live){
  const parts=[],wanted='chunkBytes,chunkSha256,data,format,kind,part,total,wholeBytes,wholeSha256';
  const hex=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
  for(const f of files){
   if(f.size>=2000000)throw Error('分割ファイルは1点2,000,000バイト未満です。');
   const p=JSON.parse((await f.text()).replace(/^\uFEFF/,''));
   if(!live())throw Error('ログイン状態が変わりました。');
   if(!p||Object.keys(p).sort().join(',')!==wanted||p.format!==splitFormat||!['initial','numeric'].includes(p.kind)||!Number.isInteger(p.wholeBytes)||p.wholeBytes<1||p.wholeBytes>10000000||!hex(p.wholeSha256)||!hex(p.chunkSha256)||!Number.isInteger(p.total)||p.total!==Math.ceil(p.wholeBytes/chunkMax)||p.total<1||p.total>8||!Number.isInteger(p.part)||p.part<1||p.part>p.total||!Number.isInteger(p.chunkBytes)||p.chunkBytes!==Math.min(chunkMax,p.wholeBytes-(p.part-1)*chunkMax)||typeof p.data!=='string'||p.data.length!==4*Math.ceil(p.chunkBytes/3)||!/^[A-Za-z0-9+/]*={0,2}$/.test(p.data))throw Error('分割ファイルの形式を確認してください。');
   const decoded=Uint8Array.from(atob(p.data),c=>c.charCodeAt(0));
   if(decoded.length!==p.chunkBytes||await hash(decoded)!==p.chunkSha256)throw Error('分割ファイルのSHA照合に失敗しました。');
   if(!live())throw Error('ログイン状態が変わりました。');
   if(parts.length){const m=parts[0];if(p.kind!==m.kind||p.wholeSha256!==m.wholeSha256||p.wholeBytes!==m.wholeBytes||p.total!==m.total)throw Error('異なる分割セットが混在しています。');}
   if(parts.some(x=>x.part===p.part))throw Error('同じ分割番号が重複しています。');
   parts.push({kind:p.kind,wholeSha256:p.wholeSha256,wholeBytes:p.wholeBytes,total:p.total,part:p.part,decoded});
  }
  const m=parts[0];if(!m||parts.length!==m.total)throw Error('分割セットが不足しています。同じ組の全'+(m?.total??'')+'ファイルを一括選択してください。');
  const bytes=new Uint8Array(m.wholeBytes);
  for(const p of parts)bytes.set(p.decoded,(p.part-1)*chunkMax);
  if(await hash(bytes)!==m.wholeSha256||!live())throw Error('元ファイルのSHA照合またはログイン状態の照合に失敗しました。');
  return {file:new File([bytes],m.kind==='initial'?'SKSS-initial-reassembled.json':'SKSS-numeric-reassembled.json',{type:'application/json'}),kind:m.kind};
 }
 async function route(files){
  if(!files?.length||busy||!authenticated())return;
  const ticket=++routeEpoch;if(running)return;
  running=true;input.disabled=true;const active=key,before=state,live=()=>ticket===routeEpoch&&authenticated()&&active===key&&before===state&&!busy;
  try{
   if(files.length>8)throw Error('同じ組の全分割ファイルだけを選択してください。');
   let f=files[0],assembled=null;
   if(files.length>1){assembled=await assemble(files,live);f=assembled.file;}
   if(f.size>10000000)throw Error('10,000,000バイトを超えるため、対応した専用ファイルか確認してください。');
   let o=JSON.parse((await f.text()).replace(/^\uFEFF/,''));
   if(o?.format===splitFormat&&!assembled){assembled=await assemble(files,live);f=assembled.file;o=JSON.parse(await f.text());}
   if(!live())return;
   if(assembled&&o?.format!==(assembled.kind==='initial'?'skss-private-initial-set-v1':'skss-private-exact-numeric-v1'))throw Error('組み立てた元ファイルの形式が異なります。');
   let target;
   if(o?.format==='skss-private-initial-set-v1'){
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
  }catch(e){if(active===key&&ticket===routeEpoch)inform(e instanceof SyntaxError?'JSON形式を確認してください。既存データは変更していません。':e.message);}
  finally{running=false;input.value='';input.disabled=false;}
 }
 input.addEventListener('change',()=>void route(Array.from(input.files)));
 // Preserve the old PDF and small reference importer behavior. Identify large wrong-selection JSON before old fixed cap.
 source.addEventListener('change',e=>{
  const f=source.files[0];if(forwarding||!f||!/\.json$/i.test(f.name))return;
  e.stopImmediatePropagation();source.value='';void route([f]);
 },true);
})();

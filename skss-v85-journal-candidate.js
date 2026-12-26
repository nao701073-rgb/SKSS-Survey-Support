'use strict';
const $=id=>document.getElementById(id);
const sharedGuest=new URLSearchParams(location.search).get('mode')!=='personal';
const demoRoles=Object.freeze({administrator:'管理者（公開デモ）',validator:'検証者（公開デモ）',guest:'ゲスト',oura:'大浦（公開デモ）'});
const requestedDemo=new URLSearchParams(location.search).get('role');
let demoId=Object.hasOwn(demoRoles,requestedDemo??'')?requestedDemo:'guest';
let spacePrefix=sharedGuest?(demoId==='guest'?'guest.v1.':'demo.'+demoId+'.v1.'):'';
const switchMode=document.createElement('a');
switchMode.href=sharedGuest?'?mode=personal':'?mode=guest';
switchMode.textContent=sharedGuest?'個人用ログイン・新規登録（従来の保存データ）':'共通ゲストログインへ';
if(!sharedGuest)$('auth').after(switchMode);
if(sharedGuest){
 document.getElementById('public-start-intro')?.remove();
 document.querySelector('#home .skdash-top small')?.remove();
 document.querySelector('footer')?.remove();
 const notice=document.querySelector('#home .skdash-ann'),count=$('count'),cases=$('cases');
 if(notice&&count&&cases){const warning=document.createElement('p');warning.id='case-storage-warning';warning.className='hint';warning.textContent='案件はこのブラウザー内に保存されます。公開操作画面では検証用データのみ入力し、実際の顧客・案件情報は登録しないでください。';cases.querySelector('h1').after(count,warning);notice.remove();}
 const backup=$('home').querySelector('details.migration'),backupPanel=$('backup-panel');if(backup&&backupPanel){backupPanel.append(backup);backup.open=true;backup.querySelector('p').textContent='検証用案件・下書きを暗号化ファイルに保存します。公開操作画面での復元は提供していません。端末間では同期しません。';}
 const refs=$('refs');if(refs){
  const info=refs.querySelector('section[aria-label="初期資料の案内"]');if(info){const folded=document.createElement('details'),title=document.createElement('summary'),note=document.createElement('p');title.textContent='資料の利用範囲';note.textContent='公開資料はログイン前にも取得できます。正式原本や私用資料は、権限のある方の個人用保管庫で確認してください。';folded.append(title,note);const shortcut=info.querySelector('button');if(shortcut)folded.append(shortcut);info.replaceWith(folded);}
  const group=document.createElement('section'),h=document.createElement('h2'),label=document.createElement('label'),selector=document.createElement('select'),tip=document.createElement('p');group.id='calculation-search';group.className='migration';group.dataset.refOnly='chemical oil shared';h.textContent='計量・換算検索';label.textContent='使用する原表・換算を選択';selector.id='calculation-select';tip.className='hint';tip.textContent='原表ごとに密度の基準と必要な条件が異なります。選択した表の条件を入力してください。';
  const choices=[['','選択してください'],['53b','SK 53B｜測定密度＋温度 → 15℃密度（低密度）'],['53b-high','SK 53B｜測定密度＋温度 → 15℃密度（高密度）'],['54b','SK 54B｜15℃基準密度＋温度 → 容量換算係数（低密度）'],['54b-high','SK 54B｜15℃基準密度＋温度 → 容量換算係数（高密度）'],['table52','Table 52｜15℃密度・バレル／m³の方向'],['t56','Table 56｜15℃密度 kg/m³'],['ethylene-liquid','エチレン液相｜液温'],['ethylene-gas','エチレン気相｜原表蒸気圧＋温度'],['propylene','プロピレン気相｜SG 0.520＋ゲージ圧＋温度'],['propylene521','プロピレン気相｜SG 0.521＋ゲージ圧＋温度'],['propylene522','プロピレン気相｜SG 0.522＋ゲージ圧＋温度'],['propylene523','プロピレン気相｜SG 0.523＋ゲージ圧＋温度'],['propylene524','プロピレン気相｜SG 0.524＋ゲージ圧＋温度'],['propylene525','プロピレン気相｜SG 0.525＋ゲージ圧＋温度'],['propylene526','プロピレン気相｜SG 0.526＋ゲージ圧＋温度'],['units','単位換算｜数量・元単位・換算先']];
  for(const [v,t]of choices){const o=document.createElement('option');o.value=v;o.textContent=t;selector.append(o);}label.append(selector);group.append(h,label,tip);($('ref-directory')||refs.querySelector('h1')).after(group);
  const boxes=['sk-manual-box','table52-box','public-num-box','propylene-box','unit-factors'].map($).filter(Boolean);for(const box of boxes){box.open=false;group.append(box);}const unitNote=document.createElement('p');unitNote.className='hint';unitNote.textContent='数量を換算します（密度の換算ではありません）。体積は同じ温度での換算のみ。';$('unit-factors')?.querySelector('summary')?.after(unitNote);
  selector.addEventListener('change',()=>{const v=selector.value;if(!v){for(const b of boxes)b.open=false;return;}const target=['53b','53b-high','54b','54b-high'].includes(v)?$('sk-manual-box'):v==='table52'?$('table52-box'):/^propylene(?:52[1-6])?$/.test(v)?$('propylene-box'):v==='units'?$('unit-factors'):$('public-num-box');for(const b of boxes)b.open=b===target;if(/^propylene(?:52[1-6])?$/.test(v)){const sg=$('propylene-sg');if(sg){sg.value=v==='propylene'?'0.520':'0.'+v.slice(-3);sg.dispatchEvent(new Event('input',{bubbles:true}));}}const type=['53b','53b-high','54b','54b-high'].includes(v)?$('sk-manual-type'):['t56','ethylene-liquid','ethylene-gas'].includes(v)?$('public-num-type'):null;if(type&&type.value!==v){type.value=v;type.dispatchEvent(new Event('change',{bubbles:true}));}const first=target?.querySelector('input:not([type="checkbox"]):not([hidden])');if(first){first.focus({preventScroll:true});}target?.scrollIntoView({block:'nearest'});});
  for(const id of ['sk-manual-type','public-num-type'])$(id)?.addEventListener('change',()=>{const v=$(id).value;if(choices.some(x=>x[0]===v))selector.value=v;});
  for(const box of boxes)box.addEventListener('toggle',()=>{if(!box.open)return;const v=box.id==='sk-manual-box'?$('sk-manual-type')?.value:box.id==='public-num-box'?$('public-num-type')?.value:box.id==='table52-box'?'table52':box.id==='propylene-box'?(/^0\.52[1-6]$/.test($('propylene-sg')?.value||'')?'propylene'+$('propylene-sg').value.slice(-3):'propylene'):'units';if(v&&choices.some(x=>x[0]===v))selector.value=v;});
 }


}else $('menu-backup')?.remove();

let slot=spacePrefix+'skss.personal.vault.20261217.1';
const enc=new TextEncoder(), dec=new TextDecoder('utf-8',{fatal:true});
const b64=a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s);};
const ub64=(s,n)=>{if(typeof s!=='string'||s.length>8000000)throw Error(); const a=Uint8Array.from(atob(s),c=>c.charCodeAt(0));if(n&&a.length!==n)throw Error();return a;};
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const kdf=async(p,s)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:s,iterations:600000},await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const aad=(u,s)=>enc.encode('SKSS-PERSONAL-1:'+u+':'+s);
const pageTrail=[];
let key=null, vault=null, seen=null, state=null, edit='', current='home', busy=false, pendingBackup=null, activeCase='', dirty=false, intake=[], business='';
const labels={report:'サーベイレポート作成',memo:'現場メモ',record:'記録簿作成',label:'サンプルラベル'};
const kinds=['未選択','ケミカル','オイル','バルク','マリン','保険'];
const limits={id:50,number:80,title:120,kind:20,date:20,vessel:200,cargo:200,client:200,status:20,caseMemo:5000,fact:8000,statement:8000,pending:8000};
const requestLimits={loadPort:100,dischargePlace:160,inspectionPlace:160,plannedDate:80,plannedQuantity:80,samplePlan:2000,shipper:120,consignee:120,invoiceNo:120,productMaker:120,documentQtyKind:20,documentQtyValue:80,shoreQtyKind:20,shoreQtyValue:80,shipmentQtyKind:20,shipmentQtyValue:80,shipmentQtyUnit:20}; Object.assign(limits,requestLimits);
const PREP_SAMPLE_FIELDS=['side','tank','planMethod','planCount','planBottle','planSeal','planKind','planSampler','planLocation','planContainer','actualKind','actualSizeCount','actualSeal','actualSampler','actualLocation','actualContainer'];
function validatePreparation(p){
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).sort().join(',')!=='reference,samples,shore,transferConfirmed,vessel'||typeof p.transferConfirmed!=='boolean')throw Error('記録簿事前入力の形式が正しくありません。');
 const cleanText=(v,max)=>typeof v==='string'&&v.length<=max&&!/[\u0000-\u001f\u007f]/u.test(v);
 for(const k of ['shore','vessel'])if(!Array.isArray(p[k])||p[k].length>30||p[k].some(v=>!cleanText(v,40)||!v.trim())||new Set(p[k]).size!==p[k].length)throw Error('タンク番号は重複なし・各30件・40文字以内で指定してください。');
 if(!Array.isArray(p.samples)||p.samples.length>60)throw Error('見本行は60行以内です。');
 for(const r of p.samples){if(r&&typeof r==='object')for(const k of ['planKind','planSampler','planLocation','planContainer'])if(!Object.hasOwn(r,k))r[k]='';if(!r||Object.keys(r).sort().join(',')!==[...PREP_SAMPLE_FIELDS,'actualConfirmed'].sort().join(',')||typeof r.actualConfirmed!=='boolean'||!['shore','vessel'].includes(r.side)||!r.tank.trim()||PREP_SAMPLE_FIELDS.some(k=>!cleanText(r[k],k==='tank'?40:80))||['planCount','planBottle'].some(k=>r[k]&&!/^\d{1,6}$/.test(r[k])))throw Error('見本行の入力形式を確認してください。');}
 if(p.reference!==null){const r=p.reference;if(!r||Object.keys(r).sort().join(',')!=='excelRow,name,selected,values,wordNo'||!cleanText(r.name,80)||!Number.isInteger(r.wordNo)||r.wordNo<1||r.wordNo>999||!(r.excelRow===null||(Number.isInteger(r.excelRow)&&r.excelRow>0&&r.excelRow<1000))||!Array.isArray(r.values)||r.values.length!==3||r.values.some(v=>v!==null&&(typeof v!=='string'||!/^\d+(?:\.\d+)?$/.test(v)))||!Array.isArray(r.selected)||!r.selected.length||new Set(r.selected).size!==r.selected.length||r.selected.some(i=>!Number.isInteger(i)||i<0||i>2||r.values[i]===null))throw Error('ケミカル参考値の形式を確認してください。');}
 return p;
}
const blankPreparation=()=>({shore:[],vessel:[],samples:[],reference:null,transferConfirmed:false});
const sampleFields=[['タンクNo.・採取場所','tank',100],['必要本数（計画）','requiredCount',6],['瓶容量（mL）','bottleMl',6],['実採取本数','actualCount',6],['封印No.','sealNo',100]];
let recordMode='作業記録';
const batchRecordMode='一括作成';
const batchForms=Object.freeze({"S-05-10": {"title": "清掃検査記録簿 (ケミカルタンカー/オイルタンカー)", "pages": 1}, "S-06-02": {"title": "清掃検査記録簿 (陸上タンク)", "pages": 1}, "S-07-03": {"title": "清掃検査記録簿 (タンクローリー)", "pages": 1}, "S-09-02": {"title": "清掃検査記録簿 (タンクコンテナ)", "pages": 1}, "S-10-05": {"title": "液量検定記録簿（陸上タンク）A", "pages": 1}, "S-12-05": {"title": "液量検定記録簿（ケミカルタンカー・オイルタンカー）", "pages": null}, "S-13-03": {"title": "空槽確認検査記録簿（ケミカルタンカー/オイルタンカー）", "pages": 1}, "S-14-05": {"title": "見本採取検査記録簿", "pages": 2}, "S-15-04": {"title": "コンディション検査記録簿（ケミカルタンカー/オイルタンカー）", "pages": 1}, "S-17-03": {"title": "液量検定記録簿（ケミカルタンカー/オイルタンカー）B", "pages": 1}, "S-18-05": {"title": "液量検定記録簿", "pages": 1}, "S-19-03": {"title": "ケミカル一括サーベイ 記録簿表紙", "pages": 1}, "S-21-01": {"title": "液量検定記録簿 (タンクコンテナ・タンクローリー)", "pages": 1}, "S-23-02": {"title": "液量検定記録簿(陸上タンク)B", "pages": 1}});
// One business-order catalog for the single picker, batch picker and batch output.
const recordGroups=[
 ['一括表紙',['S-19-03']],
 ['清掃検査',['S-05-10','S-06-02','S-07-03','S-09-02']],
 ['液量検定',['S-10-05','S-23-02','S-12-05','S-17-03','S-18-05','S-21-01']],
 ['空槽確認',['S-13-03']],
 ['見本採取',['S-14-05']],
 ['コンディション検査',['S-15-04']]
];
const recordOrder=recordGroups.flatMap(([,codes])=>codes);
const codeToRecordMode=code=>({'S-13-03':'空槽確認','S-14-05':'見本採取'})[code]||code;
const modeToRecordCode=new Map(recordOrder.map(code=>[codeToRecordMode(code),code]));
const legacyRecordModes=['作業記録','数量確認','状態確認'];
const recordTypes=[batchRecordMode,...legacyRecordModes,...recordOrder.map(codeToRecordMode)];
const recordChoiceTitle=code=>batchForms[code].title+(code==='S-18-05'?'（流量計）':'')+' ｜ '+code+(batchForms[code].pages===null?'（下書きのみ）':'');

const fields={report:[['見出し（任意）','heading',100]],memo:[['現場メモ','body',8000]],record:[['作業内容・記録','body',8000]],label:[['サンプル番号（未確定の場合は空欄）','number',80],['備考（任意）','body',600]]};
// Ordinary 10 layout: source Excel sheet B-1-2$ 通常ラベル 10, A4 / 2 × 5.
const ordinaryLabelFields=[['採取方法（KIND OF SAMPLE）','labelKind',60],['船舶区分（Vessel／Coaster／Barge）','labelVesselType',20],['船名接頭辞（任意）','labelPrefix',10],['貨物品名（DESCRIPTION）','description',200],['船種・船名（VESSEL）','labelVessel',200],['採取対象区分（SAMPLED FROM）','labelSampleType',30],['採取対象番号・詳細','sampledFrom',100],['採取地（AT）','sampleAt',160],['採取日（ON）','sampleOn',80],['採取者（BY）','sampleBy',100],['依頼者（APPLICANTS）','applicant',200],['積地・揚地（正式ラベル Port From / To、確認して入力）','labelPortRoute',120],['REF（直接入力）','labelRef',100],['瓶容量（mL、任意）','labelBottle',6]];
const subKey=(p,b)=>p+':'+b;
const workKey=()=>current==='record'?subKey(current,recordMode):(['report','memo'].includes(current)?subKey(current,business):current);
const extraKeys=new Set([...['report','memo'].flatMap(p=>kinds.slice(1).map(k=>subKey(p,k))),...recordTypes.map(k=>subKey('record',k))]);
function getDraft(c,p,k){const d=c.outputs[k];if(d)return d;if(p==='record'&&(c.outputs.record?.recordType??'作業記録')===recordMode)return c.outputs.record;return null;}
function validateOutput(k,d){
 const p=k.split(':')[0];if((!Object.hasOwn(fields,k)&&!extraKeys.has(k))||!d||Array.isArray(d))throw Error();
 if(fields[p].some(([,name,n])=>typeof d[name]!=='string'||d[name].length>n))throw Error();
 if(p==='label'){
  if(d.copies!==undefined&&!['1','5','10'].includes(d.copies))throw Error();
  for(const [,name,n] of ordinaryLabelFields)if(d[name]!==undefined&&(typeof d[name]!=='string'||d[name].length>n))throw Error();
  if(d.labelBottle&&!/^\d{1,6}$/.test(d.labelBottle))throw Error('瓶容量は半角数字で入力してください。');
 }
 if(p==='record'&&d.recordType!==undefined&&!recordTypes.includes(d.recordType))throw Error();
 if(k===subKey('record',batchRecordMode)){
  if(d.recordType!==batchRecordMode||!d.qty||typeof d.qty!=='object'||Array.isArray(d.qty))throw Error('一括作成の情報が正しくありません。');
  const quantities=Object.entries(d.qty);
  if(!quantities.length||quantities.some(([code,n])=>!Object.hasOwn(batchForms,code)||!Number.isInteger(n)||n<1||n>30)||quantities.reduce((sum,[,n])=>sum+n,0)>100)throw Error('様式ごとに1～30部、合計100部以内で指定してください。');
 }
 if(k==='record:見本採取')for(const [,name,n] of sampleFields){const v=d[name];if(typeof v!=='string'||v.length>n||(['requiredCount','bottleMl','actualCount'].includes(name)&&v&&!/^\d+$/.test(v)))throw Error();}
}
const say=t=>{$('status').textContent=t;};
const norm=x=>String(x||'').normalize('NFKC').toLocaleLowerCase('ja').trim();
const mayLeave=()=>!busy&&(!dirty||window.confirm('保存していない入力があります。移動しますか？'));
function clean(){dirty=false;}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
function asVault(raw){if(typeof raw!=='string'||raw.length>10000000)throw Error();const v=JSON.parse(raw);if(!v||![1,2].includes(v.v)||typeof v.uid!=='string'||!v.uid.trim()||v.uid.length>40)throw Error();ub64(v.s,16);ub64(v.iv,12);if(ub64(v.box).length<16)throw Error();return v;}
function decodeState(raw){const s=JSON.parse(raw);if(!s||!Array.isArray(s.cases)||s.cases.length>500)throw Error();const ids=new Set();for(const c of s.cases){if(c&&typeof c==='object'){c.client??='';c.status??='作業中';c.caseMemo??='';for(const k of Object.keys(requestLimits))c[k]??='';}if(!c||!c.id||ids.has(c.id)||Object.entries(limits).some(([k,n])=>typeof c[k]!=='string'||c[k].length>n)||!kinds.includes(c.kind))throw Error();ids.add(c.id);if(c.recordPreparation!==undefined)validatePreparation(c.recordPreparation);if(!c.outputs||typeof c.outputs!=='object'||Array.isArray(c.outputs))throw Error();for(const [k,d] of Object.entries(c.outputs))validateOutput(k,d);}return s;}
// v2 stores only referencePack in an immutable, separately encrypted IndexedDB object.
// The authenticated pointer is INSIDE the cases vault, not in plaintext metadata.
const refMax=4500000, refBackupMax=10000000;
let refDB=spacePrefix+'skss-private-reference-v2';const refStore='packs';
const bytesHash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
function refPointerValid(p){return p&&typeof p.id==='string'&&/^[0-9a-f-]{36}$/u.test(p.id)&&typeof p.sha==='string'&&/^[0-9a-f]{64}$/u.test(p.sha)&&Number.isInteger(p.bytes)&&p.bytes>0&&p.bytes<=refMax;}
const refAAD=(v,p)=>enc.encode('SKSS-REFERENCE-2:'+v.uid+':'+v.s+':'+p.id+':'+p.sha+':'+p.bytes);
const accessDenied=dbName=>Object.assign(Error('このブラウザーは暗号化保存領域へのアクセスを制限しています。'),{idbAccessDenied:true,dbName});
function refTransaction(mode,fn,dbName=refDB,storeName=refStore){return new Promise((resolve,reject)=>{
 if(!globalThis.indexedDB){reject(accessDenied(dbName));return;}
 let q;try{q=indexedDB.open(dbName,1);}catch(e){reject(e?.name==='SecurityError'?accessDenied(dbName):e);return;}let blocked=false;
 q.onupgradeneeded=()=>q.result.createObjectStore(storeName);
 q.onerror=()=>reject(q.error?.name==='SecurityError'?accessDenied(dbName):Error('資料の暗号化保存領域を開けません。'));
 q.onblocked=()=>{blocked=true;reject(Error('他のタブを閉じて再実行してください。'));};
 q.onsuccess=()=>{const db=q.result;if(blocked){db.close();return;}try{
  const tx=db.transaction(storeName,mode),r=fn(tx.objectStore(storeName));
  tx.oncomplete=()=>{db.close();resolve(r.result);};
  tx.onerror=tx.onabort=()=>{db.close();reject(Error('資料の暗号化保存に失敗しました。'));};
 }catch(e){db.close();reject(e);}};
});}
// Migration recovery is a separate database, never an alternate active vault.
// Stored raw is the original AES-GCM encrypted v1 envelope, not plaintext.
let recoveryDB=spacePrefix+'skss-private-reference-recovery-v1';const recoveryStore='legacy-vaults';
const recoveryTx=(mode,fn)=>refTransaction(mode,fn,recoveryDB,recoveryStore);
const recoveryIdValid=id=>typeof id==='string'&&/^[0-9a-f]{64}$/u.test(id);
async function readLegacyRecovery(id,k,v){
 if(!recoveryIdValid(id))throw Error('移行前の復旧情報を確認できません。');
 const raw=await recoveryTx('readonly',s=>s.get(id));
 if(typeof raw!=='string'||await bytesHash(enc.encode(raw))!==id)throw Error('この端末の移行前復旧データが不足または破損しています。');
 const old=asVault(raw);if(old.v!==1||old.uid!==v.uid||old.s!==v.s)throw Error('移行前データの鍵情報が一致しません。');
 await openVault(old,k);return raw;
}
async function stageLegacyRecovery(raw,k,v){
 const id=await bytesHash(enc.encode(raw));
 const found=await recoveryTx('readonly',s=>s.get(id));
 if(found===undefined)await recoveryTx('readwrite',s=>s.add(raw,id));
 if(await readLegacyRecovery(id,k,v)!==raw)throw Error('移行前の暗号化データが一致しません。');
 return id;
}
async function readRef(p,v,k,record){
 if(!refPointerValid(p))throw Error('資料参照が正しくありません。');
 const r=record??await refTransaction('readonly',s=>s.get(p.id));
 if(!r||r.iv?.byteLength!==12||!(r.box instanceof ArrayBuffer)||r.box.byteLength!==p.bytes+16)throw Error('登録資料が不足または破損しています。');
 const data=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv,additionalData:refAAD(v,p)},k,r.box));
 if(data.length!==p.bytes||await bytesHash(data)!==p.sha)throw Error('登録資料の照合に失敗しました。');
 const pack=JSON.parse(dec.decode(data));validateReferencePack(pack);return pack;
}
async function putRef(p,record,v,k){
 await refTransaction('readwrite',s=>s.add(record,p.id));
 await readRef(p,v,k);
}
async function stageRef(pack,v,k,prior){
 validateReferencePack(pack);
 const data=enc.encode(JSON.stringify(pack));
 if(data.length>refMax)throw Error('参考資料の保存容量を超えています。');
 const sha=await bytesHash(data);
 if(refPointerValid(prior)&&prior.sha===sha&&prior.bytes===data.length){await readRef(prior,v,k);return prior;}
 const p={id:crypto.randomUUID(),sha,bytes:data.length},iv=random(12);
 const box=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:refAAD(v,p)},k,data);
 await putRef(p,{iv,box},v,k);
 return p;
}
async function seal(s,v,k){const iv=random(12),data=enc.encode(JSON.stringify(s));if(data.length>2600000)throw Error('案件の保存容量の上限に達しました。');const box=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(v.uid,v.s)},k,data);return {v:v.v,uid:v.uid,s:v.s,iv:b64(iv),box:b64(new Uint8Array(box))};}
async function openVault(v,k){const plain=decodeState(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(v.iv,12),additionalData:aad(v.uid,v.s)},k,ub64(v.box))));
 if(v.v===2){if(plain.referencePack||!refPointerValid(plain.referencePointer))throw Error('資料参照が正しくありません。');
  let record;if(v.referenceRecord!==undefined){const r=v.referenceRecord;record={iv:ub64(r.iv,12),box:ub64(r.box).buffer};}
  plain.referencePack=await readRef(plain.referencePointer,v,k,record);
 }else if(plain.referencePointer!==undefined||plain.legacyRecovery!==undefined)throw Error('資料参照が正しくありません。');
 if(plain.legacyRecovery!==undefined&&!recoveryIdValid(plain.legacyRecovery))throw Error('移行前の復旧情報が正しくありません。');
 return plain;}
// Durable authoritative v2 generation journal. HEAD and immutable snapshot are
// committed in a single IDB transaction. localStorage is only a cached vault envelope.
let journalDB=spacePrefix+'skss-private-v2-generation-v1';const journalStore='generations';
const journalTx=(mode,fn)=>refTransaction(mode,fn,journalDB,journalStore);
// Independent authenticated existence witness. This is not a substitute for the
// encrypted generation journal; it prevents a missing journal being mistaken for
// a fresh v1 installation while evidence of an earlier committed v2 survives.
let witnessDB=spacePrefix+'skss-private-v2-established-v1',witnessMarkerSlot=slot+'.v2-established';const witnessStore='receipts';
const witnessTx=(mode,fn)=>refTransaction(mode,fn,witnessDB,witnessStore);
const witnessAAD=(uid,salt)=>enc.encode('SKSS-V2-ESTABLISHED-1:'+uid+':'+salt);
async function ensureWitness(j,k){
 if(!validJournal(j))throw Error('確定済み台帳を確認できません。');
 let found=await witnessTx('readonly',s=>s.get('established'));
 if(!found){
  if(localStorage.getItem(witnessMarkerSlot)!==null)throw Error('独立した保全標識の片方が不足しています。');
  const iv=random(12),box=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:witnessAAD(j.uid,j.salt)},k,enc.encode(JSON.stringify({uid:j.uid,salt:j.salt,firstId:j.id,firstGen:j.gen})));
  try{await witnessTx('readwrite',s=>s.add({iv,box},'established'));}catch(e){
   // Another v2 tab may have established it concurrently; accept only after authentication.
   if(!await witnessTx('readonly',s=>s.get('established')))throw e;
  }
  found=await witnessTx('readonly',s=>s.get('established'));
 }
 if(!found||found.iv?.byteLength!==12||!(found.box instanceof ArrayBuffer))throw Error('確定済み台帳の保全標識が破損しています。');
 const data=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:found.iv,additionalData:witnessAAD(j.uid,j.salt)},k,found.box)));
 if(data.uid!==j.uid||data.salt!==j.salt||!/^[a-f0-9]{64}$/u.test(data.firstId)||!Number.isSafeInteger(data.firstGen)||data.firstGen<1||data.firstGen>j.gen)throw Error('台帳の保全標識が一致しません。');
 const fingerprint=await bytesHash(enc.encode(b64(new Uint8Array(found.iv))+':'+b64(new Uint8Array(found.box))));
 const marker='v2-established:'+fingerprint,existing=localStorage.getItem(witnessMarkerSlot);
 if(existing!==null&&existing!==marker)throw Error('独立した保全標識が一致しません。');
 if(existing===null)localStorage.setItem(witnessMarkerSlot,marker);
 if(localStorage.getItem(witnessMarkerSlot)!==marker)throw Error('独立した保全標識を確認できません。');
}
async function journalHead(){
 const head=await journalTx('readonly',s=>s.get('head'));
 // A partially lost HEAD is never treated as a fresh installation while immutable generations exist.
 if(!head){
  if(await journalTx('readonly',s=>s.count())||await witnessTx('readonly',s=>s.count())||localStorage.getItem(witnessMarkerSlot)!==null)throw Error('以前のv2保存台帳が失われた可能性があります。旧版の初期登録・上書きは行いません。');
  return undefined;
 }
 if(!validJournal(head))throw Error('最新保存台帳のHEADが破損しています。');
 const stored=await journalTx('readonly',s=>s.get('commit:'+head.id));
 if(!validJournal(stored)||stored.gen!==head.gen||stored.uid!==head.uid||stored.salt!==head.salt||stored.id!==head.id||
    b64(new Uint8Array(stored.iv))!==b64(new Uint8Array(head.iv))||await bytesHash(stored.box)!==await bytesHash(head.box))throw Error('最新保存台帳と保存世代が一致しません。');
 return head;
}
let journalSeen=null, recoveryPending=null, recoveryTimer=null, gateRead=0, journalKnown=false, journalHint=null;
const recoveryLifetimeMs=300000;
const journalAAD=j=>enc.encode('SKSS-V2-GENERATION-1:'+j.uid+':'+j.salt+':'+j.gen+':'+j.id);
function validJournal(j){return j&&typeof j.uid==='string'&&j.uid.length<=40&&j.uid.trim()&&typeof j.salt==='string'&&/^[0-9a-f]{64}$/u.test(j.id)&&Number.isSafeInteger(j.gen)&&j.gen>0&&j.iv?.byteLength===12&&j.box instanceof ArrayBuffer&&j.box.byteLength<10000000;}
async function verifyJournal(j,k){
 if(!validJournal(j))throw Error('最新保存台帳を確認できません。');
 ub64(j.salt,16);
 const data=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:j.iv,additionalData:journalAAD(j)},k,j.box)));
 if(data.gen!==j.gen||data.id!==j.id||typeof data.raw!=='string'||await bytesHash(enc.encode(data.raw))!==data.sha||await bytesHash(enc.encode(JSON.stringify([data.gen,data.sha,data.prev])))!==j.id)throw Error('最新保存台帳の照合に失敗しました。');
 const v=asVault(data.raw);if(v.v!==2||v.uid!==j.uid||v.s!==j.salt||v.referenceRecord!==undefined)throw Error('最新保存台帳と暗号鍵が一致しません。');
 const plain=await openVault(v,k);
 return {raw:data.raw,v,plain,prev:data.prev};
}
async function journalCAS(entry,expected){
 return new Promise((resolve,reject)=>{
  const q=indexedDB.open(journalDB,1);let blocked=false;
  q.onupgradeneeded=()=>q.result.createObjectStore(journalStore);
  q.onblocked=()=>{blocked=true;reject(Error('最新保存台帳が別のタブで使用中です。'));};
  q.onerror=()=>reject(Error('最新保存台帳を開けません。'));
  q.onsuccess=()=>{const db=q.result;if(blocked){db.close();return;}let tx;try{
   tx=db.transaction(journalStore,'readwrite');const store=tx.objectStore(journalStore),get=store.get('head');
   get.onsuccess=()=>{try{const current=get.result;if((current?.id??null)!==expected){tx.abort();return;}store.add(entry,'commit:'+entry.id);store.put(entry,'head');}catch{try{tx.abort();}catch{}}};
   tx.oncomplete=()=>{db.close();resolve();};tx.onabort=tx.onerror=()=>{db.close();reject(Error('最新保存台帳の競合または保存失敗です。既存台帳を保持しています。'));};
  }catch(e){db.close();reject(e);}};
 });
}
async function commitJournal(raw,k,expected){
 const v=asVault(raw);if(v.v!==2)throw Error('v2台帳に旧版を登録できません。');
 await openVault(v,k);
 const before=await journalHead();if((before?.id??null)!==expected)throw Error('別タブに新しい保存世代があります。開き直してください。');
 if(before){await verifyJournal(before,k);await ensureWitness(before,k);}
 const gen=(before?.gen??0)+1,sha=await bytesHash(enc.encode(raw)),prev=expected;
 const id=await bytesHash(enc.encode(JSON.stringify([gen,sha,prev]))),iv=random(12),entry={uid:v.uid,salt:v.s,gen,id,iv};
 entry.box=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:journalAAD(entry)},k,enc.encode(JSON.stringify({raw,sha,id,gen,prev})));
 await journalCAS(entry,expected);
 const stored=await journalHead();if(stored?.id!==id||(await verifyJournal(stored,k)).raw!==raw)throw Error('保存台帳が更新されました。ログインし直してください。');
 try{await ensureWitness(stored,k);}catch{throw Error('最新台帳には保存済みですが、独立した保全標識を記録できません。再ログインして復旧を確認してください。');}
 return id;
}
async function preserveConflict(raw,k,v){
 if(raw===null)return;if(typeof raw!=='string'||raw.length>10000000)throw Error('競合データを保全できません。');
 const sha=await bytesHash(enc.encode(raw)),id='conflict:'+sha,aadBytes=enc.encode('SKSS-V2-CONFLICT:'+v.uid+':'+v.s+':'+sha);
 const before=await journalTx('readonly',s=>s.get(id));
 if(!before){const iv=random(12),box=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aadBytes},k,enc.encode(raw));await journalTx('readwrite',s=>s.add({iv,box},id));}
 const r=await journalTx('readonly',s=>s.get(id)),decoded=dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv,additionalData:aadBytes},k,r.box));
 if(decoded!==raw||await bytesHash(enc.encode(decoded))!==sha)throw Error('競合データの保全に失敗しました。');
}
function clearRecoveryPrompt(){if(recoveryTimer!==null){clearTimeout(recoveryTimer);recoveryTimer=null;}recoveryPending=null;const n=$('journal-recovery');if(n){n.hidden=true;n.replaceChildren();}}
function expireRecovery(message){if(!recoveryPending)return;clearRecoveryPrompt();$('auth-message').textContent=message;$('pw').value='';$('pw2').value='';}
document.addEventListener('visibilitychange',()=>{if(document.hidden)expireRecovery('復旧確認を中止しました。もう一度ログインしてください。');});
window.addEventListener('pagehide',()=>expireRecovery('復旧確認を中止しました。もう一度ログインしてください。'));
function promptWitnessBackup(j,verified,k,original){
 clearRecoveryPrompt();recoveryPending={j,verified,k,original,expires:Date.now()+recoveryLifetimeMs};
 recoveryTimer=setTimeout(()=>expireRecovery('復旧確認の有効時間が過ぎました。もう一度ログインしてください。'),recoveryLifetimeMs);
 const n=$('journal-recovery'),p=document.createElement('p'),download=document.createElement('button'),cancel=document.createElement('button');
 p.textContent='最新の暗号化台帳（世代 '+j.gen+'）は認証できました。保全標識が不一致のため、この端末上では保存や復旧による上書きを行いません。最新バックアップを保存し、別の新しいブラウザーで元のパスワードを使って復元してください。';
 download.type=cancel.type='button';download.id='journal-witness-export';download.textContent='最新の暗号化バックアップだけ保存';cancel.textContent='中止';
 download.onclick=async()=>{if(busy||!recoveryPending)return;const r=recoveryPending;if(Date.now()>=r.expires||document.hidden){expireRecovery('復旧確認が失効しました。');return;}busy=true;download.disabled=true;
  try{
   const p=r.verified.plain.referencePointer,record=await refTransaction('readonly',s=>s.get(p.id));await readRef(p,r.verified.v,r.k,record);
   const out=JSON.stringify({...r.verified.v,referenceRecord:{iv:b64(record.iv),box:b64(new Uint8Array(record.box))}});
   if(recoveryPending!==r||Date.now()>=r.expires||document.hidden||(await journalHead())?.id!==j.id||localStorage.getItem(slot)!==original)throw Error('保存状態が変更されました。');
   triggerPreservedDownload(out,'SKSS-encrypted-latest-witness-review.json');$('auth-message').textContent='最新バックアップを保存しました。この端末のデータは変更していません。';
  }catch(e){$('auth-message').textContent='最新バックアップを保存できませんでした。'+e.message;}finally{busy=false;download.disabled=false;}
 };cancel.onclick=()=>{clearRecoveryPrompt();$('auth-message').textContent='中止しました。データは変更していません。';};
 n.append(p,download,cancel);n.hidden=false;
}
function promptRecovery(j,verified,k,original){
 clearRecoveryPrompt();recoveryPending={j,verified,k,original,expires:Date.now()+recoveryLifetimeMs};
 recoveryTimer=setTimeout(()=>expireRecovery('復旧確認の有効時間が過ぎました。もう一度ログインしてください。'),recoveryLifetimeMs);
 const n=$('journal-recovery'),p=document.createElement('p'),b=document.createElement('button'),cancel=document.createElement('button');
 p.textContent='本人認証済み。最新の保存台帳（世代 '+j.gen+'、案件 '+verified.plain.cases.length+'件、参考資料 '+verified.plain.referencePointer.bytes+' bytes）と端末の表示用保存が一致しません。競合データを暗号化保全したうえで台帳の最新状態へ復旧します。確認は5分以内、別のタブに移動した場合は再認証が必要です。';
 b.type=cancel.type='button';b.id='journal-recover-confirm';b.textContent='最新台帳から復旧する';cancel.textContent='中止';b.onclick=async()=>{
  if(busy||!recoveryPending)return;if(Date.now()>=recoveryPending.expires||document.hidden){expireRecovery('復旧確認が失効しました。もう一度ログインしてください。');return;}busy=true;b.disabled=true;
  const r=recoveryPending;
  try{const now=await journalHead();if(now?.id!==r.j.id||localStorage.getItem(slot)!==r.original)throw Error('保存状態が変更されました。再ログインしてください。');await ensureWitness(now,r.k);
   await preserveConflict(r.original,r.k,r.verified.v);
   await ensureWitness(await journalHead(),r.k);
   if((await journalHead())?.id!==r.j.id||localStorage.getItem(slot)!==r.original||recoveryPending!==r||Date.now()>=r.expires||document.hidden)throw Error('保存状態が変更されました。');
   // Do not revise the authoritative IDB generation on recovery. Cache update is one synchronous write.
   localStorage.setItem(slot,r.verified.raw);
   if(localStorage.getItem(slot)!==r.verified.raw)throw Error('表示用保存の復旧を確認できません。');
   journalSeen=r.j.id;key=r.k;vault=r.verified.v;seen=r.verified.raw;state=r.verified.plain;
   clearRecoveryPrompt();await clearRemember();enter();say('最新台帳から復旧しました。競合データは保全しています。');
  }catch(e){$('auth-message').textContent=e.message||'復旧できませんでした。';}
  finally{busy=false;b.disabled=false;}
 };cancel.onclick=()=>{clearRecoveryPrompt();$('auth-message').textContent='復旧を中止しました。データは変更していません。';};
 n.append(p,b,cancel);n.hidden=false;
}
// Legacy v84-capacity mode remains a v1 envelope until a separate explicit consent.
const migrationConsent=Symbol('explicit v2 capacity consent');
function checkLegacyReferenceLimits(pack){
 if(!pack)return;
 const r=validateReferencePack(pack);
 if(r.references.length>600||r.referenceBodies.length>600||r.referenceParallel.length>600||r.referenceOriginals.length>600||r.referenceSourceLinks.length>600||
    r.referenceBodies.reduce((n,a)=>n+enc.encode(a[2]).length,0)>1000000||
    r.referenceParallel.reduce((n,a)=>n+enc.encode(a[2]+a[3]).length,0)>900000)throw Error('従来版の規格資料上限です。容量拡張を明示的に選択するまで既存資料は変更しません。');
}
async function save(next,consent=null){
 next={...state,...next};
 if(!key||localStorage.getItem(slot)!==seen)throw Error('別のタブで変更されました。ロックして開き直してください。');
 const active=key,old=seen,priorVault=vault,currentHead=await journalHead();
 if((currentHead?.id??null)!==journalSeen)throw Error('別の保存世代があります。ログインし直してください。');if(currentHead)await ensureWitness(currentHead,active);
 // No implicit format migration on case save, reference import or initial-set import.
 if(priorVault.v===1&&consent!==migrationConsent){
  checkLegacyReferenceLimits(next.referencePack);
  const v=await seal(next,{...priorVault,v:1},active);
  if(await journalHead()||key!==active||localStorage.getItem(slot)!==old)throw Error('状態が変わったため保存を中止しました。');
  const raw=JSON.stringify(v);localStorage.setItem(slot,raw);vault=v;seen=raw;state=next;renderCapacityMode();return;
 }
 if(priorVault.v===1&&(!migrationProofEligible()||consent!==migrationConsent))throw Error('容量拡張には現在の暗号化バックアップの照合と明示同意が必要です。');
 const disk={...next};delete disk.referencePack;delete disk.referencePointer;
 if(!next.referencePack)throw Error('資料パックを確認できません。');
 if(priorVault.v===1)disk.legacyRecovery=await stageLegacyRecovery(old,active,priorVault);
 const p=await stageRef(next.referencePack,priorVault,active,state.referencePointer);disk.referencePointer=p;
 const v=await seal(disk,{...priorVault,v:2},active);
 if(key!==active||localStorage.getItem(slot)!==old||(priorVault.v===1&&!migrationProofEligible()))throw Error('状態が変わったかバックアップ照合が失効したため保存を中止しました。');
 const raw=JSON.stringify(v),nextHead=await commitJournal(raw,active,journalSeen);
 if(key!==active||localStorage.getItem(slot)!==old||(priorVault.v===1&&!migrationProofEligible()))throw Error('最新台帳には保存済みです。表示用データまたはバックアップ照合状態が変更されたため、再ログインして復旧を選択してください。');
 try{localStorage.setItem(slot,raw);}catch{throw Error('最新台帳には保存済みですが表示用保存に失敗しました。再ログインして復旧してください。');}
 journalSeen=nextHead;vault=v;seen=raw;state={...next,referencePointer:p,...(disk.legacyRecovery?{legacyRecovery:disk.legacyRecovery}:{})};renderCapacityMode();
}
async function restorePortable(v,plain,k){
 if(v.v===1)return v;
 if(!v.referenceRecord)throw Error('このバックアップには参考資料データが含まれていません。');
 const p=plain.referencePointer,r={iv:ub64(v.referenceRecord.iv,12),box:ub64(v.referenceRecord.box).buffer};
 const old=await refTransaction('readonly',s=>s.get(p.id));
 if(old){await readRef(p,v,k,old);}else{await putRef(p,r,v,k);}
 const {referenceRecord,...core}=v;return core;
}
const recoveryArea=document.createElement('section');recoveryArea.id='journal-recovery';recoveryArea.hidden=true;$('auth-message').after(recoveryArea);
// Restricted-mode export is deliberately not authentication into the application.
// Only a proven denied IDB access with an existing unmarked v1 cache is eligible.
// Absence of a marker cannot prove absence of a newer inaccessible v2 journal.
let restrictedRequest=0;
function clearRestricted(){restrictedRequest++;const n=$('restricted-backup');if(n){n.hidden=true;n.replaceChildren();}}
function restrictedEligible(raw){if(!raw||localStorage.getItem(witnessMarkerSlot)!==null||localStorage.getItem(slot)!==raw)return false;try{const v=asVault(raw);return v.v===1&&!v.referenceRecord;}catch{return false;}}
function offerRestrictedBackup(token){
 const raw=localStorage.getItem(slot);if(!restrictedEligible(raw))return;
 const n=$('restricted-backup'),p=document.createElement('p'),b=document.createElement('button'),m=document.createElement('p');n.replaceChildren();
 p.textContent='このブラウザーでは暗号化保存領域を利用できません。最新世代は未確認です。端末に残る旧v1暗号化データのみ、IDとパスワードで本人認証して保存できます。ログイン・本文表示・新規登録・更新・復元・容量拡張はできません。このファイルは案件・参照の旧キャッシュであり、原本Word／Excelや最新台帳を含む完全なバックアップとは限りません。既存ブラウザーデータは消去しないでください。';
 b.type='button';b.id='restricted-backup-download';b.textContent='本人認証して旧暗号化データだけ保存';m.id='restricted-backup-status';m.setAttribute('role','status');n.append(p,b,m);n.hidden=false;
 $('entry-title').textContent='保存制限・旧データの保全のみ';$('entry-guide').textContent='通常ログインは中止しました。元のログインIDとパスワードを入力してください。';$('remember').checked=false;
 b.onclick=async()=>{if(busy||journalKnown||token!==gateRead||document.hidden||!restrictedEligible(raw))return;const req=++restrictedRequest;busy=true;b.disabled=true;
  const pw=$('pw').value,uid=$('uid').value.trim();$('pw').value='';$('pw2').value='';
  try{const v=asVault(raw);if(v.uid!==uid)throw Error();const k=await kdf(pw,ub64(v.s,16));const pl=await openVault(v,k);checkLegacyReferenceLimits(pl.referencePack);
   if(req!==restrictedRequest||token!==gateRead||journalKnown||document.hidden||!restrictedEligible(raw))throw Error();
   // No further IDB access: even an existence probe could create empty stores.
   // The user is exporting a stale-possible cache, never taking it as the latest.
   triggerPreservedDownload(raw,'SKSS-encrypted-OLD-v1-cache-latest-UNKNOWN.json');m.textContent='旧v1暗号化ファイルを保存しました。最新世代は未確認です。このブラウザーのデータは変更していません。';
  }catch{m.textContent='本人認証または保存条件を確認できません。保存を中止しました。';}
  finally{busy=false;b.disabled=false;}
 };
}
const restrictedArea=document.createElement('section');restrictedArea.id='restricted-backup';restrictedArea.hidden=true;$('auth-message').after(restrictedArea);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!restrictedArea.hidden){restrictedRequest++;$('pw').value='';$('pw2').value='';}});
window.addEventListener('pagehide',()=>{if(!restrictedArea.hidden){restrictedRequest++;$('pw').value='';$('pw2').value='';}});
window.addEventListener('storage',e=>{if(e.key===slot||e.key===witnessMarkerSlot||e.key===null){clearRestricted();if(!journalKnown)void showGate();}});
async function showGate(){
 clearRestricted();const token=++gateRead;journalKnown=false;$('enter').disabled=true;$('restore-wrap').hidden=true;$('confirm-wrap').hidden=true;
 try{
  const head=await journalHead();if(token!==gateRead)return;
  journalKnown=true;journalHint=head??null;
  const existing=localStorage.getItem(slot)!==null,exists=existing||Boolean(pendingBackup)||Boolean(head);
  $('restore-wrap').hidden=existing||Boolean(head);
  $('entry-title').textContent=exists?'ログイン':'ログイン（初回登録）';
  $('entry-guide').textContent=exists?'ログインIDとパスワードを入力してください。':'このブラウザー専用のIDとパスワード（12文字以上）を登録します。別のブラウザーや端末とは同期しません。';
  $('confirm-wrap').hidden=exists;$('pw2').required=!exists;$('pw').autocomplete=exists?'current-password':'new-password';$('enter').textContent=exists?'ログイン':'登録して開始';
  if(sharedGuest){
 $('entry-title').textContent='ログイン';
 $('entry-guide').textContent='';$('entry-guide').hidden=true;
 $('uid').value='';$('confirm-wrap').hidden=true;$('pw2').required=false;
 $('pw').autocomplete='current-password';$('enter').textContent='ログイン';
 $('restore-wrap').hidden=true;$('restore').disabled=true;
}
if(!busy)$('enter').disabled=false;
 }catch(e){if(token!==gateRead)return;$('auth-message').textContent='最新保存台帳を確認できません。データ消去や初期登録は行いません。ブラウザーの保存を確認してください。';if(e?.idbAccessDenied===true&&e.dbName===journalDB)try{offerRestrictedBackup(token);}catch{};}
}
function hidePassword(){ $('pw').type='password';$('pw-show').textContent='表示';$('pw-show').setAttribute('aria-label','パスワードを表示');$('pw-show').setAttribute('aria-pressed','false'); }
$('pw-show').onclick=()=>{const button=$('pw-show'),was=$('pw').type==='password';$('pw').type=was?'text':'password';button.textContent=was?'非表示':'表示';button.setAttribute('aria-pressed',String(was));button.setAttribute('aria-label',was?'パスワードを非表示':'パスワードを表示');};
let keepSlot=slot+'.remember';const keepMs=86400000;
let returnWork=null, resumeActive=false;
function rememberDB(mode,action){
 return new Promise((resolve,reject)=>{
  const q=indexedDB.open(spacePrefix+'skss-personal-device',1);
  q.onupgradeneeded=()=>q.result.createObjectStore('device');
  q.onerror=()=>reject(q.error);q.onblocked=()=>reject(Error());
  q.onsuccess=()=>{const db=q.result;let tx;try{tx=db.transaction('device',mode);const request=action(tx.objectStore('device'));tx.oncomplete=()=>{db.close();resolve(request.result);};tx.onabort=tx.onerror=()=>{db.close();reject(tx.error);};}catch(e){db.close();reject(e);}};
 });
}
async function clearRemember(){
 try{localStorage.removeItem(keepSlot);}catch{}
 try{await rememberDB('readwrite',s=>s.delete('resume'));}catch{}
}
async function saveRemember(){
 const token=b64(random(24)), entry={token, uid:vault.uid, salt:vault.s, until:Date.now()+keepMs, key};
 await rememberDB('readwrite',s=>s.put(entry,'resume'));
 localStorage.setItem(keepSlot,token);
}
async function resumeRemember(){
 let token;try{token=localStorage.getItem(keepSlot);}catch{return;}if(!token)return;
 busy=true;$('enter').disabled=true;
 try{
  const raw=localStorage.getItem(slot),v=asVault(raw),r=await rememberDB('readonly',s=>s.get('resume'));
  if(!r||r.token!==token||r.uid!==v.uid||r.salt!==v.s||!Number.isFinite(r.until)||r.until<=Date.now()||!r.key)throw Error();
  const head=await journalHead();if(head){const checked=await verifyJournal(head,r.key);if(checked.raw!==raw)throw Error();await ensureWitness(head,r.key);journalSeen=head.id;}else if(v.v===2){throw Error();}else journalSeen=null;
  const plain=await openVault(v,r.key);
  if(localStorage.getItem(keepSlot)!==token||localStorage.getItem(slot)!==raw)return;
  resumeActive=true;vault=v;seen=raw;state=plain;key=r.key;enter();
 }catch{if(localStorage.getItem(keepSlot)===token)await clearRemember();}
 finally{busy=false;$('enter').disabled=!journalKnown;}
}
function scrub(){hideRecordWordControls(true);if($('calculation-select'))$('calculation-select').value='';clearRecoveryPrompt();wipePreservation();invalidateMigrationProof();journalSeen=null;recordWordPack=null; closeReferenceReader(); clearPrivatePdfs();document.getElementById('insurance-estimate-form')?.reset();pageTrail.length=0;$('go-back').hidden=true;releaseChart();clearReferenceView();returnWork=null;resumeActive=false;$('label-print').replaceChildren();$('label-print').hidden=true;$('resume-work').hidden=true;closeMenu();$('function-search').value='';filterCards();$('work-header').hidden=true;document.body.classList.add('at-entry');hidePassword();key=vault=seen=state=pendingBackup=null;edit=activeCase='';intake=[];$('case-import').value='';$('import-summary').textContent='';$('commit-import').hidden=true;clean();$('case-search').value='';$('desk').hidden=true;$('gate').hidden=false;$('lock').hidden=true;$('auth').reset();$('auth-message').textContent='';$('case-form').reset();$('request-result').textContent='';$('case-list').replaceChildren();$('work-case').replaceChildren();$('work-fields').replaceChildren();$('preview').replaceChildren();$('preview').hidden=true;$('restore').value='';say('');showGate();$('uid').focus();}
function enter(){renderCapacityMode();$('work-header').hidden=false;document.body.classList.remove('at-entry');hidePassword();$('auth').reset();$('auth-message').textContent='';$('gate').hidden=true;$('desk').hidden=false;$('lock').hidden=false;page('home',true);void restoreChart(); }
function selectDemoNamespace(uid){
 if(!sharedGuest||uid===demoId)return;
 if(!Object.hasOwn(demoRoles,uid)||key||state)throw Error('ログアウトしてからログインしてください。');
 // Switch only after the existing public demo password check. No password is stored or transferred.
 demoId=uid;spacePrefix=uid==='guest'?'guest.v1.':'demo.'+uid+'.v1.';
 slot=spacePrefix+'skss.personal.vault.20261217.1';
 refDB=spacePrefix+'skss-private-reference-v2';recoveryDB=spacePrefix+'skss-private-reference-recovery-v1';
 journalDB=spacePrefix+'skss-private-v2-generation-v1';witnessDB=spacePrefix+'skss-private-v2-established-v1';witnessMarkerSlot=slot+'.v2-established';keepSlot=slot+'.remember';
 journalHint=null;journalSeen=null;pendingBackup=null;gateRead++;
 const u=new URL(location.href);u.searchParams.delete('mode');if(uid==='guest')u.searchParams.delete('role');else u.searchParams.set('role',uid);history.replaceState(null,'',u);
}
$('auth').addEventListener('submit',async e=>{e.preventDefault();if(busy||!journalKnown)return;busy=true;$('enter').disabled=true;clearRecoveryPrompt();
try{
 const uid=$('uid').value.trim(),pw=$('pw').value,keep=$('remember').checked;
 if(sharedGuest){
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(pw))),b=>b.toString(16).padStart(2,'0')).join('');
 if(!Object.hasOwn(demoRoles,uid)||hash!=='c8ef84de8b0d7c80c41db9b408c90694122d4b564d9b8cb80cd2d9963799ffbe')throw Error('ログインIDまたはパスワードを確認してください。');
 selectDemoNamespace(uid);
}
 const original=localStorage.getItem(slot),head=await journalHead();
 if(!uid)throw Error('ログインIDを入力してください。');
 if(head){
  if(!validJournal(head)||uid!==head.uid)throw Error('IDまたはパスワードが違うか、保存台帳を開けません。');
  const k=await kdf(pw,ub64(head.salt,16));let checked;
  try{checked=await verifyJournal(head,k);}catch{throw Error('IDまたはパスワードが違うか、保存台帳を開けません。');}
  try{await ensureWitness(head,k);}catch{
   if((await journalHead())?.id!==head.id||localStorage.getItem(slot)!==original)throw Error('保存状態が変更されました。');
   promptWitnessBackup(head,checked,k,original);$('auth-message').textContent='最新台帳は認証できましたが、独立した保全標識が一致しません。データを変更せず暗号化バックアップだけ保存できます。';$('pw').value='';$('pw2').value='';return;
  }
  if((await journalHead())?.id!==head.id||localStorage.getItem(slot)!==original)throw Error('保存状態が変更されました。');
  if(checked.raw!==original){promptRecovery(head,checked,k,original);$('auth-message').textContent='最新台帳と表示用保存が一致しません。復旧の選択が必要です。';$('pw').value='';$('pw2').value='';return;}
  journalSeen=head.id;key=k;vault=checked.v;seen=checked.raw;state=checked.plain;
 }else{
  const raw=original??pendingBackup;
  if(raw===null){
   if(!sharedGuest&&([...pw].length<12||pw!==$('pw2').value))throw Error('パスワードは12文字以上で、確認欄と一致させてください。');
   const salt=random(16),k=await kdf(pw,salt),initial={cases:[]},base={v:sharedGuest?1:2,uid,s:b64(salt)};
   if(await journalHead()||localStorage.getItem(slot)!==null)throw Error('すでに保存されています。ログインしてください。');
   let disk=initial,visible=initial,nextHead=null;
   if(!sharedGuest){
    const referencePack=validateReferencePack({format:'skss-reference-pack/1',cargo:[],references:[]});
    const referencePointer=await stageRef(referencePack,base,k,null);
    disk={...initial,referencePointer};visible={...disk,referencePack};
   }
   const v=await seal(disk,base,k),data=JSON.stringify(v);
   if(await journalHead()||localStorage.getItem(slot)!==null)throw Error('すでに保存されています。ログインしてください。');
   if(v.v===2)nextHead=await commitJournal(data,k,null);
   if(localStorage.getItem(slot)!==null)throw Error('別のタブに保存されています。ログインして確認してください。');
   try{localStorage.setItem(slot,data);}catch{if(nextHead)throw Error('最新台帳に登録済みですが表示用保存に失敗しました。ログインして復旧を選択してください。');throw Error('保存領域に登録できませんでした。');}
   key=k;vault=v;seen=data;state=visible;journalSeen=nextHead;
  }else{
   const v=asVault(raw),k=await kdf(pw,ub64(v.s,16));let plain;
   try{plain=await openVault(v,k);}catch{throw Error('IDまたはパスワードが違うか、保存データを開けません。');}
   if(uid!==v.uid||localStorage.getItem(slot)!==original||await journalHead())throw Error('IDまたはパスワードを確認してください。');
   let committedVault=v,committedRaw=raw;if(original===null){committedVault=await restorePortable(v,plain,k);committedRaw=JSON.stringify(committedVault);}
   if(committedVault.v===2)journalSeen=await commitJournal(committedRaw,k,null);else journalSeen=null;
   if(localStorage.getItem(slot)!==original)throw Error('別のタブで変更されました。');
   if(original===null)localStorage.setItem(slot,committedRaw);
   pendingBackup=null;key=k;vault=committedVault;seen=committedRaw;state=plain;
  }
 }
 if(!sharedGuest&&typeof window.skssNumericAfterAuthenticated==='function'){try{await window.skssNumericAfterAuthenticated(pw,vault.uid,vault.s);}catch{}}
 await clearRemember();let failed=false;if(keep){try{await saveRemember();resumeActive=true;}catch{failed=true;}}enter();if(failed)say('このブラウザーではログイン状態を保持できませんでした。');
}catch(e){$('auth-message').textContent=e.message||'データを開けません。';$('pw').value='';$('pw2').value='';}
finally{busy=false;$('enter').disabled=false;}});
function option(v,t){const o=document.createElement('option');o.value=v;o.textContent=t;return o;}
function lists(){const cases=state.cases,q=norm($('case-search').value);
const matches=cases.filter(c=>[c.number,c.title,c.vessel,c.cargo].some(v=>norm(v).includes(q)));
const choices=edit&&!matches.some(c=>c.id===edit)?[...cases.filter(c=>c.id===edit),...matches]:matches;
$('case-list').replaceChildren(option('','案件を選択'),...choices.map(c=>option(c.id,c.number+' ｜ '+c.title)));
$('case-list').value=edit;
$('case-matches').textContent=q?matches.length+'件が一致':cases.length+'件登録済み';
$('work-case').replaceChildren(option('',cases.length?'対象案件を選択してください':'登録済みの案件がありません'),...cases.map(c=>option(c.id,c.number+' ｜ '+c.title)));
$('work-case').disabled=!cases.length;$('work-case').value=cases.some(c=>c.id===activeCase)?activeCase:'';
$('count').textContent='このブラウザーの登録案件：'+cases.length+'件';}
function checkStoredPlannedDate(){
 const field=$('case-form').elements.namedItem('plannedDate');
 $('planned-date-review').hidden=!field.value.trim()||/[0-9０-９]/u.test(field.value);
}
$('case-form').elements.namedItem('plannedDate').addEventListener('input',checkStoredPlannedDate);
function loadCase(id){edit=id;if(id)activeCase=id;clean();$('request-text').value='';$('request-result').textContent='';const f=$('case-form'),c=state.cases.find(x=>x.id===id);f.reset();$('case-field-notes').hidden=!c;$('case-field-notes').open=false;$('case-extra-doc-fields').open=false;$('case-quantity-fields').open=false;$('case-submit').textContent=c?'案件を更新':'案件登録';for(const k of Object.keys(limits).filter(x=>x!=='id'))if(c)f.elements.namedItem(k).value=c[k];$('case-list').value=id;checkStoredPlannedDate();}
const pageIds=['home','cases','work','refs','insurance','ai','report-hub','memo-hub','backup-panel'];
function filterCards(){const terms=norm($('function-search').value).split(/\s+/).filter(Boolean);let hits=0;for(const c of $('skCards').children){c.hidden=!terms.every(t=>norm(c.textContent).includes(t));if(!c.hidden)hits++;}$('function-count').textContent=hits+'件';$('no-hits').hidden=hits>0;}
function closeMenu(){if($('menu-drawer').open)$('menu-drawer').close();$('menu-open').setAttribute('aria-expanded','false');}
$('menu-open').onclick=()=>{if(!state||$('menu-drawer').open)return;$('menu-drawer').showModal();$('menu-open').setAttribute('aria-expanded','true');};
$('menu-close').onclick=closeMenu;
$('menu-drawer').addEventListener('close',()=> $('menu-open').setAttribute('aria-expanded','false'));
$('menu-drawer').addEventListener('click',e=>{if(e.target===$('menu-drawer')&&(e.clientX>$('menu-drawer').getBoundingClientRect().right||e.clientX<0))closeMenu();});
$('function-search').addEventListener('input',filterCards);filterCards();
function page(p,initial=false,selected='',backFrame=null){if(!state||(!initial&&!mayLeave())||(!pageIds.includes(p)&&!Object.hasOwn(labels,p)))return false;if(backFrame){pageTrail.pop();}else if(p==='home'||initial){pageTrail.length=0;}else if(p!==current||selected!==business){pageTrail.push({page:current,business,recordMode,returnWork});if(pageTrail.length>30)pageTrail.shift();}if(dirty&&current==='cases')loadCase(edit);if(current==='insurance'&&p!=='insurance')document.getElementById('insurance-estimate-form')?.reset();clean();current=p;business=selected;if(p==='record'){recordMode=backFrame?.recordMode||batchRecordMode;$('record-type').value=recordMode;}if(backFrame&&p==='cases')returnWork=backFrame.returnWork;if(p!=='cases')returnWork=null;$('resume-work').hidden=!(p==='cases'&&returnWork);say('');for(const id of pageIds)$(id).hidden=id!==(Object.hasOwn(labels,p)?'work':p);$('go-home').hidden=p==='home';$('go-back').hidden=p==='home'||!pageTrail.length;const nav=p==='report'?'report-hub':p==='memo'?'memo-hub':p==='insurance'?'refs':p;for(const b of document.querySelectorAll('nav [data-page]'))b.setAttribute('aria-current',b.dataset.page===nav?'page':'false');lists();if(p==='refs'){renderLocalReferences();renderStandardReferences();}if(p==='insurance'){drawInsuranceToc();$('insurance-title').focus();}if(Object.hasOwn(labels,p)){ $('work-title').textContent=labels[p]+(business?' ｜ '+business:'');$('work-guide').textContent=p==='report'?'案件の事実・説明・未確認事項を分けた下書きです。':p==='label'?'案件を選んでサンプルラベルを作成。通常ラベルはA4用紙に2列×5段で配置します。':p==='record'?'対象案件を選び、必要な記録簿と部数を指定します。保存すると印刷やWord出力に進めます。':'現場メモの下書きを作成できます。';workFields();}return true;}
$('go-back').onclick=()=>{const f=pageTrail.at(-1);if(f&&page(f.page,false,f.business,f))closeMenu();};
for(const b of document.querySelectorAll('[data-page]'))b.addEventListener('click',()=>{if(page(b.dataset.page,false,b.dataset.business||''))closeMenu();});
$('case-list').addEventListener('change',()=>{if(mayLeave())loadCase($('case-list').value);else $('case-list').value=edit;});
$('case-search').addEventListener('input',()=>{if(state)lists();});
$('case-form').addEventListener('input',()=>{dirty=true;});
$('new').addEventListener('click',()=>{if(!mayLeave())return;loadCase('');lists();$('case-form').elements.number.focus();});
$('case-form').addEventListener('submit',async e=>{e.preventDefault();if(busy||!state||e.currentTarget.dataset.ocrBusy==='1'||e.currentTarget.dataset.pdfTextBusy==='1')return;busy=true;try{const data=Object.fromEntries(new FormData(e.currentTarget));for(const k of Object.keys(data))data[k]=data[k].trim();
if(!data.number||!data.title)throw Error('案件番号と案件名を入力してください。');if(state.cases.some(c=>c.id!==edit&&c.number.normalize('NFKC').toLowerCase()===data.number.normalize('NFKC').toLowerCase()))throw Error('その案件番号はすでに登録されています。');if(!edit&&state.cases.length>=500)throw Error('登録できる案件は500件までです。');const old=state.cases.find(c=>c.id===edit),c={...data,id:old?.id||crypto.randomUUID(),outputs:old?.outputs||{},...(old?.recordPreparation?{recordPreparation:old.recordPreparation}:{})};await save({cases:old?state.cases.map(x=>x.id===c.id?c:x):[c,...state.cases]});edit=activeCase=c.id;clean();lists();loadCase(edit);say('案件を保存しました。');}catch(e){say(e.message||'保存できませんでした。');}finally{busy=false;}});
function openCaseFromWork(fresh){
 const target={page:current,kind:business};
 if(!page('cases'))return;
 returnWork=target;$('resume-work').hidden=false;$('case-search').value='';
 if(fresh){loadCase('');$('case-form').elements.number.focus();}
 lists();
}
$('work-new-case').onclick=()=>openCaseFromWork(true);
$('work-manage-cases').onclick=()=>openCaseFromWork(false);
$('resume-work').onclick=()=>{if(!returnWork)return;if(!edit){say('登録済み案件を選ぶか、新規案件を保存してください。');return;}activeCase=edit;const t=returnWork;page(t.page,false,t.kind);};
const referenceItems=[...$('reference-links').children];
$('reference-search').oninput=()=>{const q=norm($('reference-search').value);let n=0;for(const el of referenceItems){el.hidden=!norm(el.textContent).includes(q);if(!el.hidden)n++;}$('reference-count').textContent=n+'件';};
$('reference-search').oninput();
const recordDisplayTitle=mode=>modeToRecordCode.has(mode)?batchForms[modeToRecordCode.get(mode)].title:mode;
const recordPicker=$('record-type');
recordPicker.append(option(batchRecordMode,'複数様式・部数を指定（標準）'));
for(const [heading,codes] of recordGroups){
 const group=document.createElement('optgroup');group.label=heading;
 for(const code of codes)group.append(option(codeToRecordMode(code),recordChoiceTitle(code)));
 recordPicker.append(group);
}
const legacyRecordGroup=document.createElement('optgroup');legacyRecordGroup.label='既存の下書き';
for(const mode of legacyRecordModes)legacyRecordGroup.append(option(mode,mode+'（旧下書き）'));
recordPicker.append(legacyRecordGroup);
$('record-type').onchange=()=>{const v=$('record-type').value;if(!mayLeave()){$('record-type').value=recordMode;return;}recordMode=v;clean();say('');workFields();};
let recordWordPack=null;
const recordWordStore='record-template-pack-v1';
let recordReadPending=null;
async function lookupRecordWordPack(){
 if(recordWordPack)return recordWordPack;
 if(recordReadPending)return recordReadPending;
 if(!key||!vault)return null;
 const keep=key, salt=vault.s, uid=vault.uid;
 recordReadPending=(async()=>{
  const stored=await rememberDB('readonly',x=>x.get(recordWordStore));
  if(!stored||!stored.iv||!stored.box)return null;
  try{
   const ab=await crypto.subtle.decrypt({name:'AES-GCM',iv:stored.iv,additionalData:enc.encode(recordWordStore+':'+uid+':'+salt)},keep,stored.box);
   const pack=await SkssRecordWord.parse(new Blob([ab]));
   if(keep===key&&salt===vault?.s)recordWordPack=pack;
   return keep===key?pack:null;
  }catch{return null;}
 })();
 try{return await recordReadPending;}finally{recordReadPending=null;}
}
function attachWordControls(preview,c,plan){
 const box=document.createElement('section'), h=document.createElement('h3'), label=document.createElement('label'),file=document.createElement('input'),msg=document.createElement('p'),download=document.createElement('button'),nativeButton=document.createElement('button'),nativeHint=document.createElement('p');
 box.className='batch-word-controls';box.id='record-word-output-panel'; h.textContent='2. Wordで保存・印刷';
 label.textContent='このブラウザーで原本パックを使う（初回のみ）';file.type='file';file.accept='.json,application/json';file.id='record-word-packet';label.append(file);
 msg.setAttribute('role','status');msg.textContent='登録済みの原本パックを確認中です。';
 const transferReport=document.createElement('details'),transferTitle=document.createElement('summary'),transferBody=document.createElement('div');transferTitle.textContent='転記できる項目・未転記の理由';transferReport.append(transferTitle,transferBody);transferReport.hidden=true;function showTransferReport(){transferBody.replaceChildren();for(const r of SkssRecordWord.describePublicTransfer(wordPlan,c)){const a=document.createElement('p');a.textContent=r.formId+' 転記：'+(r.yes.join('・')||'なし')+(r.no.length?'／未転記：'+r.no.join('、'):'');transferBody.append(a);}transferReport.hidden=false;}download.type='button';download.textContent='DOCX変換版の下書きをダウンロード（書式差あり）';download.id='record-word-download';download.className='primary';download.disabled=true;
 nativeButton.type='button';nativeButton.id='record-native-word';nativeButton.className='primary';nativeButton.textContent='元のWord形式のままダウンロード';nativeButton.disabled=true;
 nativeHint.id='record-native-hint';
 const keep=key, salt=vault.s, uid=vault.uid;
 const selected=()=>keep===key&&current==='record'&&recordMode===batchRecordMode&&$('work-case').value===c.id&&box.isConnected&&!dirty;
 const wordPlan=plan.filter(r=>r.formId!=='S-12-05');
 const excluded=wordPlan.length!==plan.length;
 const onlyPreview=wordPlan.length===0;
 const total=wordPlan.reduce((n,r)=>n+r.qty,0);
 const exclusion=excluded?' S-12-05はWordに含まれません。ブラウザーの下書き・印刷には残ります。':'';
 const packOptions=document.createElement('details'),packHeading=document.createElement('summary');
 packHeading.textContent='登録済みの原本パックを入れ替える';
 packOptions.append(packHeading);
 file.setAttribute('aria-label','原本パックを登録または入れ替える');
 function sealNotice(planned){const rows=c.recordPreparation?.samples||[],eligible=rows.filter(x=>planned||(c.recordPreparation.transferConfirmed&&x.actualConfirmed)),vals=eligible.map(x=>planned?x.planSeal:x.actualSeal).filter(Boolean),small=vals.filter(v=>[16,18].includes(SkssRecordWord.sealPointSize(v))).length,skipped=vals.filter(v=>!SkssRecordWord.sealPointSize(v)).length;return (small?' シール '+small+'欄は入力文字のみ9/8ptに調整。':'')+(skipped?' シール '+skipped+'欄は幅・文字種超過のため未転記（入力値は保存済み）。':'');}let publicWordPack=null;const planned=document.createElement('button');planned.type='button';planned.id='record-plan-word';planned.textContent='見本採取・予定下書きWord（ZIP）';planned.hidden=true;planned.onclick=async()=>{if(!selected()||!publicWordPack)return;planned.disabled=true;try{const r=wordPlan.find(x=>x.formId==='S-14-05'),n=Math.max(r.qty,requiredS14(c.recordPreparation));const zip=await SkssRecordWord.generatePublicPlan(publicWordPack,[{formId:'S-14-05',qty:n}],c);if(!selected())return;const url=URL.createObjectURL(zip),a=document.createElement('a');a.href=url;a.download='SKSS_見本採取_予定下書き_'+n+'部.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),20000);msg.textContent='予定下書き '+n+'部を保存しました。紙面に実績未確認と明記。欄幅超過・未対応値は空欄です。正式実績用ではありません。'+sealNotice(true);}catch(e){if(selected())msg.textContent=e.message;}finally{if(selected())planned.disabled=false;}};
 const retry=document.createElement('button');retry.type='button';retry.textContent='公開用確認版を再取得';retry.hidden=true;retry.onclick=()=>void initialize();

 const initialize=async()=>{
  try{const pack=await lookupRecordWordPack();
   if(!selected())return;
   if(pack){publicWordPack=null;retry.hidden=true;planned.hidden=true;transferReport.hidden=true;nativeButton.hidden=false;download.textContent='DOCX変換版の下書きをダウンロード（書式差あり）';
    const ready=pack.format==='skss-record-template-pack-v2';
    nativeButton.disabled=onlyPreview||!ready;
    download.disabled=onlyPreview;download.classList.toggle('primary',!ready);
    if(ready&&!packOptions.contains(label)){packOptions.append(label);packOptions.hidden=false;}
    nativeHint.textContent=(ready?(onlyPreview?'選択した様式にはWord出力できるものがありません。':('Word出力：'+total+'部。'+(wordPlan.some(r=>pack.forms[r.formId]?.native?.type==='blank')?'原本で位置確認済みの共通欄だけを転記します。見本採取S-14-05は半角20字以内の船名・貨物と確認済み採取実績（陸上7行・本船9行／部）。依頼者・日付等は原本書式保護のため未転記（依頼者の保存値をWordの原欄に手入力してください）、S-17-03は船名・品名・積揚地、S-18-05は依頼者・船名・品名、S-19-03は依頼者・船名・品名・積揚地、S-21-01は依頼者・船名・品名・積地・揚地と、明示入力した出荷主・受荷主・送り状番号・製造所（半角20字以内）、S-23-02は依頼者・船名・品名・積揚地。文字幅超過、未確認の現場情報、その他未対応欄は空欄です。原本未記入／原本一部未記入のファイル名をご確認ください。原本形式は保持しますが、Microsoft Word実機・印刷の最終照合が未完のため、業務使用前に書式を確認してください。':'確認済みの依頼者・船名・貨物等の共通欄だけを転記し、現場未確認欄・文字幅超過欄は空欄にします。Microsoft Word実機・印刷の最終照合が未完のため、業務使用前に書式を確認してください。'))):'元のWord形式で出力するには、新しい原本形式パックへの更新が必要です。')+exclusion;
    msg.textContent='原本パック登録済み。このブラウザーでは再登録不要です。';
   }else{
    publicWordPack=await window.SkssPublicForms?.getRecordPack();
    if(!selected())return;
    nativeButton.hidden=true;nativeButton.disabled=true;label.hidden=sharedGuest;
    download.disabled=onlyPreview||!publicWordPack;
    download.textContent='Word確認版（ZIP）をダウンロード';download.classList.add('primary');
    retry.hidden=!!publicWordPack;if(publicWordPack)showTransferReport();planned.hidden=!(publicWordPack&&wordPlan.some(x=>x.formId==='S-14-05')&&c.recordPreparation?.samples?.length);
    msg.textContent=onlyPreview?'S-12-05のみ選択されています。Word出力は未対応です。ブラウザー下書きを印刷できます。':publicWordPack?'Word確認版 '+total+'部をZIPで保存できます。元の原本形式とは書式差があります。':'公開用Word確認版を取得できませんでした。再取得してください。';
    nativeHint.textContent='公開Word確認版13様式：案件の依頼者・船名・品名は確認済みの原本欄へ自動転記（S06/07/09は顧客名・予定貨物）。積揚地はS05/S07/S09/S10/S13/S15/S17/S19/S21/S23（S05受荷主名は推定せず港名のみ）、S21の出荷主・受荷主・送り状番号・製造所は、追加情報欄の明示入力（幅内）のみ転記。S10/S23の数量は原書類・予定・実績を区別した明示入力のみ、単位換算なし・書式維持の幅内で転記。明示登録した施検実績日はS05/S13/S15/S18/S19/S21/S23の対応欄へ。依頼書の予定日とは別です。欄別の転記結果・保留理由を確認できます。許容幅を超える長い英字名は確認済み7様式のみ入力文字を8ptに調整し、合格幅を超える値は切り詰めず空欄にします。見本の予定は別の「予定下書きWord」、確認済み実績は通常のWord確認版へ。未対応・幅超過・実測値は空欄です。正式原本とは書式差があります（S05 A3、S06/07/09罫線等）。'+exclusion;
   }
  }catch{if(selected())msg.textContent='このブラウザーでは原本パックの保存領域を開けません。';}
 };
 file.onchange=async()=>{
  const item=file.files?.[0];if(!item||!selected())return;
  file.disabled=true;download.disabled=true;nativeButton.disabled=true;
  try{
   const pack=await SkssRecordWord.parse(item),iv=random(12),ab=await item.arrayBuffer();
   const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(recordWordStore+':'+uid+':'+salt)},keep,ab);
   if(!selected())return;
   await rememberDB('readwrite',x=>x.put({iv,box:encrypted},recordWordStore));
   if(!selected())return;
   recordWordPack=pack;await initialize();
  }catch(e){if(selected()){await initialize();msg.textContent=e.message||'原本パックを登録できませんでした。';}}
  finally{file.value='';file.disabled=false;}
 };
 download.onclick=async()=>{
  if(!selected()||onlyPreview||(!recordWordPack&&!publicWordPack))return;
  download.disabled=true;
  try{
   if(!recordWordPack)checkPreparationCopies(c.recordPreparation,Object.fromEntries(wordPlan.map(x=>[x.formId,x.qty])));const zip=recordWordPack?await SkssRecordWord.generate(recordWordPack,wordPlan,c):await SkssRecordWord.generatePublicReview(publicWordPack,wordPlan,c);
   if(!selected())return;
   const url=URL.createObjectURL(zip),a=document.createElement('a');a.href=url;a.download=(recordWordPack?'SKSS_記録簿_':'SKSS_公開用_記録簿確認版_')+total+'部.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),20000);
   if(!recordWordPack){showTransferReport();transferReport.open=true;}msg.textContent=(recordWordPack?'Wordファイルを':'公開用Word確認版を')+total+'部出力しました。ダウンロードしたZIPを展開し、Wordで開いて印刷またはPDF保存してください。'+exclusion+(!recordWordPack&&wordPlan.some(r=>r.formId==='S-14-05')?sealNotice(false):'');
  }catch(e){if(selected())msg.textContent=e.message||'Wordを出力できませんでした。';}
  finally{if(selected())download.disabled=false;}
 };
 nativeButton.onclick=async()=>{
  if(!selected()||onlyPreview||!recordWordPack||nativeButton.disabled)return;
  nativeButton.disabled=true;
  try{
   const zip=await SkssRecordWord.generate(recordWordPack,wordPlan,c,'native');
   if(!selected())return;
   const url=URL.createObjectURL(zip),a=document.createElement('a');
   a.href=url;a.download='SKSS_記録簿_原本形式_'+total+'部.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),20000);
   const has14=wordPlan.some(r=>r.formId==='S-14-05'),has21=wordPlan.some(r=>r.formId==='S-21-01');const extraNames={shipper:'出荷主',consignee:'受荷主',invoiceNo:'送り状番号',productMaker:'製造所'},ok=[],held=[];if(has21)for(const[k,label]of Object.entries(extraNames)){const v=String(c[k]??'').trim();if(!v)continue;(/^[A-Za-z0-9 .,'/-]{1,20}$/.test(v)?ok:held).push(label);}
   msg.textContent='元のWord形式で'+total+'部出力しました。ZIPを展開し、Wordで書式を確認してから印刷またはPDF保存してください。'+(has14?' S-14-05は依頼者・その他未対応欄、未確認実績、幅超過を空欄保持します。依頼者は保存済み元値をWordの原欄に手入力してください。'+sealNotice(false):'')+(has21&&ok.length?' S-21-01追加転記：'+ok.join('・')+'。':'')+(has21&&held.length?' S-21-01未転記（欄幅・文字種超過、入力値は保存済み）：'+held.join('・')+'。':'')+exclusion;
  }catch(e){if(selected())msg.textContent=e.message||'原本形式で出力できませんでした。';}
  finally{if(selected())nativeButton.disabled=false;}
 };
 const help=document.createElement('p');help.className='hint';help.textContent='原本に近い書式で出力する場合はWord確認版ZIPを保存 → 展開 → Wordで開いて印刷・PDF保存。「下書きの印刷」はブラウザーのプレビュー用でWordとは別です。';
 packOptions.hidden=true;box.append(h,msg,nativeButton,download,planned,transferReport,help,nativeHint,label,packOptions,retry);const slot=$('record-word-controls');slot.replaceChildren(box);slot.hidden=false;void initialize();
}

function getSavedBatchRecordPlan(c,d=c?.outputs[subKey('record',batchRecordMode)]){
 if(!d)return [];
 return recordOrder.filter(code=>Object.hasOwn(d.qty,code)).map(code=>({formId:code,qty:d.qty[code]}));
}
function hideRecordWordControls(clear=false){const panel=$('record-word-controls');if(panel){panel.hidden=true;if(clear)panel.replaceChildren();}}
function resetBatchPreview(){
 hideRecordWordControls(true);const preview=$('preview');
 if(preview.classList.contains('batch-record-preview')){preview.classList.remove('batch-record-preview');preview.replaceChildren();}
}
function appendRecordPreparation(c){
 const host=document.createElement('section'),title=document.createElement('h2'),hint=document.createElement('p');host.id='record-preparation';title.textContent='記録簿作成前の追加入力';hint.className='hint';hint.textContent='陸上・本船タンクを分けて入力。予定と確認済み実績は別に保存します。原本未確認の欄、測定値・実施日は自動入力しません。';host.append(title,hint);
 const saved=c.recordPreparation||blankPreparation(),grid=document.createElement('div');grid.className='grid';host.append(grid);
 const textarea=(parent,label,id,value,max)=>{const l=document.createElement('label'),x=document.createElement('textarea');l.textContent=label;x.id=id;x.maxLength=max;x.rows=3;x.value=value;l.append(x);parent.append(l);return x;};
 textarea(grid,'陸上タンク番号（1行1番号）','prep-shore',saved.shore.join('\n'),1250);textarea(grid,'本船タンク番号（1行1番号）','prep-vessel',saved.vessel.join('\n'),1250);
 if(c.samplePlan){const q=document.createElement('details'),h=document.createElement('summary'),p=document.createElement('p');h.textContent='依頼書の採取計画・条件';p.textContent=c.samplePlan;q.append(h,p);host.append(q);}
 const samples=document.createElement('div'),add=document.createElement('button'),sh=document.createElement('h3');sh.textContent='見本採取の計画・確認済み実績（予定のみ複製可）';add.type='button';add.textContent='見本行を追加';add.id='prep-add-sample';samples.id='prep-samples';const warnings=document.createElement('p');warnings.setAttribute('role','status');host.append(sh,samples,add,warnings);function refreshWarnings(){const rows=[...samples.children],notes=[];for(const k of ['planSeal','actualSeal']){const vals=rows.map(r=>r.querySelector('[data-prep-field='+k+']')?.value.trim()||'').filter(Boolean);if(new Set(vals).size!==vals.length)notes.push((k==='planSeal'?'予定':'実績')+'シール番号の重複を確認してください。');if(vals.some(v=>!SkssRecordWord.sealPointSize(v)))notes.push('シールの原本欄幅を超える値は保存しますがWord転記しません。');if(vals.some(v=>[16,18].includes(SkssRecordWord.sealPointSize(v))))notes.push('長いシール番号の入力文字のみ9ptまたは8ptで原本欄内に調整します。');}warnings.textContent=notes.join(' ');}
 const makeInput=(parent,name,label,value,max=80,choices=null)=>{const l=document.createElement('label'),x=document.createElement(choices?'select':'input');l.textContent=label;x.dataset.prepField=name;if(choices)for(const [v,t] of choices){const o=document.createElement('option');o.value=v;o.textContent=t;x.append(o);}else{x.maxLength=max;}x.value=value||'';l.append(x);parent.append(l);return x;};
 function renumberSamples(){[...samples.children].forEach((r,i)=>{r.querySelector('legend').textContent='見本 '+(i+1);const b=r.querySelector('.prep-copy-first');if(b)b.hidden=i===0;});refreshWarnings();}
 function invalidateSamplePreview(){dirty=true;$('preview').hidden=true;$('print').disabled=true;hideRecordWordControls();}
 function addRow(savedRow={},after=null){if(samples.children.length>=60){say('見本行は最大60行です。');return false;}const box=document.createElement('fieldset'),legend=document.createElement('legend'),plan=document.createElement('div'),details=document.createElement('details'),sum=document.createElement('summary'),act=document.createElement('div'),ackLabel=document.createElement('label'),ack=document.createElement('input'),del=document.createElement('button');legend.textContent='見本 '+(samples.children.length+1);plan.className=act.className='grid';box.className='prep-sample-row';box.append(legend,plan);
 makeInput(plan,'side','採取対象',savedRow.side||'shore',20,[['shore','陸上タンク'],['vessel','本船タンク']]);makeInput(plan,'tank','タンク番号',savedRow.tank,40);makeInput(plan,'planMethod','予定採取方法',savedRow.planMethod);for(const [k,t]of [['planCount','予定本数'],['planBottle','予定瓶容量 mL']]){const i=makeInput(plan,k,t,savedRow[k],6);i.inputMode='numeric';}makeInput(plan,'planSeal','予定シール番号',savedRow.planSeal);makeInput(plan,'actualSeal','確定シール番号（実績）',savedRow.actualSeal);
 sum.textContent='確認済み採取実績（未確定は空欄）';details.append(sum,act);const codeLists={actualKind:[['A','U/M/L Composite'],['B','Running'],['C','All tanks volumetric composite'],['D','Spot'],['E','Zone'],['F','Line'],['G','Tap'],['H','All levels'],['I','Other']],actualSampler:[['A','底弁式シリンダー'],['B','ケージサンプラー'],['C','とっくり型スポットサンプラー'],['D','見本容器に直接採取'],['E','その他']],actualLocation:[['f','貨物容器より直接'],['g','タンク側面'],['h','循環ライン'],['i','陸ライン'],['j','マニホールド'],['o','その他']],actualContainer:[['a-1','褐色ガラス瓶'],['a-2','褐色ガラス瓶（ホウ珪酸ガラス製）'],['b-1','透明ガラス瓶'],['b-2','透明ガラス瓶（ホウ珪酸ガラス製）'],['c','ポリ瓶'],['d','ボンベ'],['e-1','金属缶（ブリキ缶）'],['e-2','金属缶（エポキシコーティング缶）']]};
 for(const[k,t]of [['planKind','予定 KIND'],['planSampler','予定採取器'],['planLocation','予定採取箇所（本船のみ）'],['planContainer','予定容器']]){const choices=[['','未選択'],...codeLists['actual'+k.slice(4)].map(([v,t])=>[v,v+'：'+t])];makeInput(plan,k,t,savedRow[k],80,choices);}for(const[k,t]of [['actualKind','実績 KIND（原本コード）'],['actualSizeCount','実績 SIZE & NUMBER（原本表記）'],['actualSampler','実績採取器（原本コード）'],['actualLocation','実績採取箇所（本船原本欄のみ転記）'],['actualContainer','実績容器（原本コード）']]){const choices=codeLists[k]?[['','未選択'],...codeLists[k].map(([v,t])=>[v,v+'：'+t])]:null;makeInput(act,k,t,savedRow[k],80,choices);}ack.type='checkbox';ack.dataset.prepField='actualConfirmed';ack.checked=savedRow.actualConfirmed===true;ackLabel.append(ack,document.createTextNode(' この行の採取実績を原本の欄定義と照合し確認した'));details.append(ackLabel);details.open=ack.checked;box.append(details);del.type='button';del.textContent='この行を削除';del.onclick=()=>{box.remove();renumberSamples();invalidateSamplePreview();};const copy=document.createElement('button');copy.type='button';copy.textContent='この行を複製（予定のみ）';copy.className='prep-copy-sample';copy.onclick=()=>{const next={};for(const k of ['side','tank','planMethod','planCount','planBottle','planKind','planSampler','planLocation','planContainer'])next[k]=box.querySelector('[data-prep-field="'+k+'"]').value;if(addRow(next,box))invalidateSamplePreview();};const first=document.createElement('button');first.type='button';first.className='prep-copy-first';first.textContent='1行目の予定条件をコピー（空欄のみ）';first.onclick=()=>{const src=samples.firstElementChild;if(!src||src===box)return;for(const k of ['planMethod','planCount','planBottle','planKind','planSampler','planLocation','planContainer']){const dst=box.querySelector('[data-prep-field='+k+']');if(!dst.value)dst.value=src.querySelector('[data-prep-field='+k+']').value;}invalidateSamplePreview();refreshWarnings();};box.append(copy,first,del);if(after&&after.parentNode===samples)samples.insertBefore(box,after.nextSibling);else samples.append(box);renumberSamples();return true;}
 for(const r of saved.samples)addRow(r);add.onclick=()=>{if(addRow())invalidateSamplePreview();};
 const refBox=document.createElement('section'),refTitle=document.createElement('h3'),refHelp=document.createElement('p'),refList=document.createElement('div'),retry=document.createElement('button');refTitle.textContent='ケミカル原表参考値（実測値ではない）';retry.type='button';retry.textContent='品名から原表参考値を確認';refList.id='prep-chemical-values';refBox.append(refTitle,refHelp,retry,refList);host.append(refBox);
 let selectedRef=null;function showRef(){refList.replaceChildren();selectedRef=null;if(c.kind!=='ケミカル'){refHelp.textContent='案件の業務区分がケミカルの場合に、品名を照合します。石油類の補正値は流用しません。'+(saved.reference?' 以前の選択参考値は保存済みですが現在の品名・区分には適用しません。':'');return;}selectedRef=window.SkssCargoReference?.findExact(c.cargo)||null;if(!selectedRef){refHelp.textContent='一致する目視済み協会Word原表値を取得できません。未照合のExcel値は補完せず、別途原表で確認してください。'+(saved.reference?' 以前の選択参考値は保存済みですが現在の品名には適用しません。':'');return;}
 refHelp.textContent=selectedRef.name+'｜協会Word原表 No.'+selectedRef.wordNo+'（版未確認）'+(selectedRef.excelRow?'／△SG・△Vol一致のみ Excel Ver.1.1 '+selectedRef.excelRow+'行（密度定義は別）':'');for(let i=0;i<3;i++){const l=document.createElement('label'),x=document.createElement('input');x.type='checkbox';x.dataset.prepRef=String(i);x.disabled=selectedRef.values[i]===null;x.checked=!!(saved.reference?.name===selectedRef.name&&saved.reference.wordNo===selectedRef.wordNo&&JSON.stringify(saved.reference.values)===JSON.stringify(selectedRef.values)&&saved.reference.selected.includes(i));l.append(x,document.createTextNode(' '+['△SG/℃','△Vol/℃','SG 15/4℃（比重）'][i]+'：'+(selectedRef.values[i]??'未収録')+'（参考として確認）'));refList.append(l);} }
 retry.onclick=()=>{showRef();dirty=true;};showRef();
 const transfer=document.createElement('label'),confirm=document.createElement('input');confirm.type='checkbox';confirm.id='prep-confirm-transfer';confirm.checked=saved.transferConfirmed;transfer.append(confirm,document.createTextNode(' タンク・確認済み採取実績を公開Word確認版へ転記する（依頼書の対応済み共通欄・予定下書きにはこのチェックは不要）'));host.append(transfer);
 host.addEventListener('input',e=>{refreshWarnings();const x=e.target;if(x===confirm)return;confirm.checked=false;const k=x.dataset?.prepField;if(k&&k!=='actualConfirmed'&&(k==='side'||k==='tank'||k.startsWith('actual'))){const row=x.closest('.prep-sample-row');const ack=row?.querySelector('[data-prep-field="actualConfirmed"]');if(ack)ack.checked=false;}});
 samples.addEventListener('click',e=>{if(e.target instanceof HTMLButtonElement)confirm.checked=false;});add.addEventListener('click',()=>{confirm.checked=false;});
 const note=document.createElement('p');note.textContent='公開Word確認版の追加対応：S10陸上1（英数字4字）、S13本船14（3字）、S14陸7＋船9の確認済み実績（陸番号4字・船番号2字・KIND原本コード・SIZE & NUMBER短表記・SEAL NO.英数字4字・数字8桁は10pt、英数字5字・数字9桁は9pt、数字10桁は8pt（入力文字のみ。これ以上は未転記）・採取器／容器の原本コード、本船採取箇所）。S17のタンク番号と陸上採取方法欄は書式または定義未確定につき保存のみ。超過・未確認・未対応欄は空欄、入力値は保存します。原本形式、化学参考値・実測値には追加転記しません。';host.append(note);
 const saveBtn=document.createElement('button');saveBtn.type='button';saveBtn.id='prep-save';saveBtn.textContent='事前入力だけ保存';host.append(saveBtn);$('work-fields').append(host);
 function read(){const lines=id=>$(id).value.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);const p={shore:lines('prep-shore'),vessel:lines('prep-vessel'),samples:[...samples.children].map(row=>{const r={};for(const x of row.querySelectorAll('[data-prep-field]'))r[x.dataset.prepField]=x.type==='checkbox'?x.checked:x.value.trim();return r;}).filter(r=>r.tank||PREP_SAMPLE_FIELDS.slice(2).some(k=>r[k])||r.actualConfirmed),reference:null,transferConfirmed:confirm.checked};
 const selection=[...refList.querySelectorAll('[data-prep-ref]:checked')].map(x=>Number(x.dataset.prepRef));if(selectedRef&&selection.length)p.reference={...selectedRef,selected:selection};else if(saved.reference&&!selectedRef)p.reference=saved.reference;return validatePreparation(p);}
 host.readRecordPreparation=read;
 saveBtn.onclick=async()=>{if(busy||!state||$('work-case').value!==c.id)return;busy=true;try{const prep=read();await save({cases:state.cases.map(x=>x.id===c.id?{...x,recordPreparation:prep}:x)});if(current==='record'&&$('work-case').value===c.id){clean();workFields();say('事前入力を保存しました。');}}catch(e){say(e.message||'事前入力を保存できません。');}finally{busy=false;}};
}
function requiredS14(prep){return Math.max(1,Math.ceil(prep.samples.filter(x=>x.side==='shore').length/7),Math.ceil(prep.samples.filter(x=>x.side==='vessel').length/9));}
function checkPreparationCopies(prep,qty){if(!prep?.transferConfirmed)return;const required={'S-10-05':prep.shore.length,'S-13-03':Math.ceil(prep.vessel.length/14),'S-14-05':Math.max(Math.ceil(prep.samples.filter(x=>x.side==='shore'&&x.actualConfirmed).length/7),Math.ceil(prep.samples.filter(x=>x.side==='vessel'&&x.actualConfirmed).length/9))};for(const [code,n]of Object.entries(required))if(Object.hasOwn(qty,code)&&qty[code]<n)throw Error(code+' は事前入力を切り捨てないため '+n+'部以上必要です。');}
function renderBatchRecordFields(c,saved){
 if(c)appendRecordPreparation(c);
 const heading=document.createElement('h2'), instructions=document.createElement('p');heading.textContent='記録簿の様式・部数';$('work-fields').append(heading);
 instructions.textContent=c?'1. 様式と部数を指定し、保存してください。次にWord出力を選択できます。現場確認欄は未確認のまま。':'14様式を確認できます。上で対象案件を選ぶか、新規案件を登録すると選択できます。';
 $('work-fields').append(instructions);
 const controls=document.createElement('div');controls.className='batch-record-controls';
 for(const [heading,codes] of recordGroups){
  const group=document.createElement('fieldset'),legend=document.createElement('legend');group.className='batch-record-group';legend.textContent=heading;group.append(legend);
  for(const code of codes){
   const {pages}=batchForms[code];
  const row=document.createElement('div'),label=document.createElement('label'),check=document.createElement('input'),qtyLabel=document.createElement('label'),qty=document.createElement('input');
  row.className='batch-record-row';label.className='batch-record-label';
  check.type='checkbox';check.disabled=!c;check.name='select-'+code;check.checked=Object.hasOwn(saved?.qty||{},code);
  const titleNode=document.createElement('span');
  titleNode.textContent=recordChoiceTitle(code)+(code==='S-12-05'?'（ブラウザー下書きのみ・Word対象外）':pages===null?'':sharedGuest?'（Word確認版）':'（原本 '+pages+'ページ／部）');label.append(check,titleNode);
  qtyLabel.textContent='部数';qty.name='qty-'+code;qty.type='number';qty.min=1;qty.max=30;qty.step=1;qty.required=true;
  qty.inputMode='numeric';qty.value=saved?.qty?.[code]??'1';qty.disabled=!check.checked;qty.setAttribute('aria-label',code+' 部数');
  check.addEventListener('change',()=>{qty.disabled=!check.checked;});
  qtyLabel.append(qty);row.append(label,qtyLabel);group.append(row);
  }
  controls.append(group);
 }
 $('work-fields').append(controls);
 if(saved)drawBatchRecordOutput(c,saved);
}
function drawBatchRecordOutput(c,d){
 const preview=$('preview');preview.replaceChildren();preview.classList.add('batch-record-preview');
 const plan=getSavedBatchRecordPlan(c,d);
 const summary=document.createElement('p');summary.className='batch-summary';const original=plan.reduce((sum,{formId,qty})=>sum+(batchForms[formId].pages??0)*qty,0);
 summary.textContent=sharedGuest?'ブラウザー印刷は1部につき下書き1頁。Word確認版は様式により元形式・ページ数と異なります。':'原本のページ数（照合済み分）：'+original+'ページ'+(plan.some(({formId})=>batchForms[formId].pages===null)?'（S-12-05を除く）':'')+'。ブラウザー印刷は1部につき下書き1ページです。';preview.append(summary);
 if(c.recordPreparation){const panel=document.createElement('section'),heading=document.createElement('h3'),p=document.createElement('p');panel.className='batch-word-controls';heading.textContent='事前入力の保存内容（原本転記の確認）';const r=c.recordPreparation;p.textContent='陸上 '+r.shore.length+'件／本船 '+r.vessel.length+'件／見本 '+r.samples.length+'行（確認済み実績 '+r.samples.filter(x=>x.actualConfirmed).length+'行）／参考係数 '+(r.reference?.selected.length||0)+'項目。'+(r.transferConfirmed?'対応・実績確認済み。公開確認版の短値・確認欄のみ転記します。':'追加転記は未承認です。');panel.append(heading,p);preview.append(panel);}
 const items=[['案件番号',c.number],['案件名',c.title],['業務区分',c.kind==='未選択'?'':c.kind],['依頼者',c.client],['船名',c.vessel],['貨物',c.cargo],['積地',c.loadPort],['揚地',c.dischargePlace],['施検場所（案件登録値）',c.inspectionPlace],['予定日（依頼書）',c.plannedDate],['予定数量（依頼書）',c.plannedQuantity],['施検実績日（明示登録値）',c.date],['記録・測定値（現場記入）','']];
 for(const code of recordOrder){
  const {title}=batchForms[code];
  if(!Object.hasOwn(d.qty,code))continue;
  for(let i=1;i<=d.qty[code];i++){
   const sheet=document.createElement('section'), heading=document.createElement('h2'), sub=document.createElement('p'), dl=document.createElement('dl');
   sheet.className='batch-record-sheet';sheet.dataset.formId=code;
   heading.textContent=title;sub.textContent=code+' ｜ 下書き（正式様式ではありません） ｜ '+i+' / '+d.qty[code]+'部';
   for(const [name,value] of (code==='S-14-05'?[...items,['依頼時の採取計画・条件（実績ではない）',c.samplePlan]]:items)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=name;dd.textContent=value||'';dl.append(dt,dd);}
   sheet.append(heading,sub,dl);preview.append(sheet);
  }
 }
 attachWordControls(preview,c,plan);
 preview.hidden=false;$('print').disabled=false;
}
async function saveBatchRecord(c,form){
 const qty={};
 for(const code of recordOrder)if(form.elements['select-'+code].checked){
  const value=form.elements['qty-'+code].value;
  if(!/^\d+$/.test(value))throw Error('部数は整数で指定してください。');
  qty[code]=Number(value);
 }
 if(!Object.keys(qty).length)throw Error('作成する様式を選んでください。');
 const prep=$('record-preparation')?.readRecordPreparation?.()||c.recordPreparation||blankPreparation();const auto=Object.hasOwn(qty,'S-14-05')&&qty['S-14-05']<requiredS14(prep);if(auto){qty['S-14-05']=requiredS14(prep);form.elements['qty-S-14-05'].value=String(qty['S-14-05']);}checkPreparationCopies(prep,qty);const k=subKey('record',batchRecordMode), d={body:'',recordType:batchRecordMode,qty};
 validateOutput(k,d);
 await save({cases:state.cases.map(x=>x.id===c.id?{...x,recordPreparation:prep,outputs:{...x.outputs,[k]:d}}:x)});
 if(current==='record'&&recordMode===batchRecordMode&&$('work-case').value===c.id){
  clean();drawBatchRecordOutput(state.cases.find(x=>x.id===c.id)||c,d);say((auto?'見本の陸7行・船9行に合わせ '+qty['S-14-05']+'部へ自動追加しました。':'')+'選択した記録簿を保存しました。Word出力へ進んでください。');requestAnimationFrame(()=>$('record-word-output-panel')?.scrollIntoView({block:'start'}));
 }
}
function workFields(){resetBatchPreview();$('label-print').replaceChildren();$('label-print').hidden=true;const c=state.cases.find(x=>x.id===$('work-case').value);$('preview').hidden=true;$('print').disabled=true;$('work-form').hidden=!c&&current!=='record';$('work-submit').disabled=!c;$('work-submit').textContent=current==='record'&&recordMode===batchRecordMode?'1. 選んだ記録簿を保存・プレビュー':'保存してプレビュー';$('print').textContent=current==='record'&&recordMode===batchRecordMode?'下書きの印刷・PDF保存':'印刷・PDF保存';$('record-picker').hidden=current!=='record'||!c;$('work-fields').replaceChildren();$('work-selected').hidden=!c;$('work-selected').textContent=c?c.number+' ｜ '+c.title:'';$('work-case-help').textContent=!state.cases.length?'このブラウザーに案件がありません。「新規案件を登録」から作成できます。':(!c?'プルダウンから対象案件を選んでください。':'');if(!c){if(current==='record')renderBatchRecordFields(null,null);return;}
 const kOut=workKey(),saved=getDraft(c,current,kOut);
 if(current==='record'&&recordMode===batchRecordMode){renderBatchRecordFields(c,saved);return;}
 if(current==='label'){
  const pick=document.createElement('label'),sel=document.createElement('select');pick.textContent='ラベル様式・枚数（同じ内容）';sel.name='copies';
  for(const v of ['1','5','10'])sel.append(option(v,(sharedGuest?{'1':'通常ラベル1枚（Excel未対応）','5':'ラベル5枚（Excel確認版）','10':'通常ラベル10枚（Excel確認版）'}:{'1':'通常ラベル1枚（原本出力準備中）','5':'正式ラベル5枚（Excel原本形式）','10':'通常ラベル10枚（Excel原本形式）'})[v]));
  sel.value=saved?.copies||'10';pick.append(sel);$('work-fields').append(pick);
  const common={description:c.cargo,labelVessel:c.vessel,applicant:c.client};
  for(const [title,key,n] of ordinaryLabelFields){
   const row=document.createElement('label'),selectItems=key==='labelVesselType'?['','VESSEL','COASTER','BARGE']:key==='labelPrefix'?['','M/T','M/V','M/S','C/T']:key==='labelSampleType'?['','Container No.','Drum No.','Shore Tank No.','Tank No.']:null,input=document.createElement(selectItems?'select':'input');
   row.textContent=title;input.name=key;
   if(selectItems){for(const t of selectItems)input.append(option(t,t||'未選択'));}else input.maxLength=n;
   input.value=(saved?.[key]??common[key]??'').slice(0,n);
   if(key==='labelBottle'){input.inputMode='numeric';input.pattern='[0-9]{1,6}';}
   if(key==='labelKind'){
    input.setAttribute('list','skss-label-kind-options');const list=document.createElement('datalist');list.id='skss-label-kind-options';
    for(const kind of ['ALL LEVELS','ALL TANKS VOLUMETRIC COMPOSITE','LINE','RUNNING','SHORE AVERAGE','SPOT','TAP','U/M/L COMPOSITE','ZONE'])list.append(option(kind,kind));row.append(list);
   }
   row.append(input);$('work-fields').append(row);
  }
 }
 if(['memo','report'].includes(current)&&c.outputs[current]){
  const d=document.createElement('details'),h=document.createElement('summary'),t=document.createElement('p');h.textContent='旧版の下書きを確認（業務区分未記録）';t.className='legacy-output';t.textContent=c.outputs[current].body||c.outputs[current].heading||'（空欄）';d.append(h,t);$('work-fields').append(d);
 }
 if(current==='record'&&recordMode==='見本採取'&&c.samplePlan){const s=document.createElement('p');s.className='legacy-output';s.textContent='【依頼書の採取計画】 '+c.samplePlan;$('work-fields').append(s);}
 const fs=current==='record'&&recordMode==='見本採取'?[...sampleFields,...fields[current]]:fields[current];
 for(const [label,k,n] of fs){const l=document.createElement('label');l.textContent=label;const x=document.createElement(n>150?'textarea':'input');x.name=k;x.maxLength=n;x.value=saved?.[k]||'';if(['requiredCount','bottleMl','actualCount'].includes(k)){x.inputMode='numeric';x.pattern='[0-9]{1,6}';}l.append(x);$('work-fields').append(l);}}

$('work-case').addEventListener('change',()=>{if(!mayLeave()){$('work-case').value=activeCase;return;}activeCase=$('work-case').value;clean();say('');workFields();});
$('work-form').addEventListener('input',e=>{if(e.target.id==='record-type')return;dirty=true;$('print').disabled=true;$('preview').hidden=true;$('label-print').hidden=true;hideRecordWordControls();});
$('work-form').addEventListener('submit',async e=>{e.preventDefault();if(busy||!state)return;const p=current,c=state.cases.find(x=>x.id===$('work-case').value);if(!c)return;busy=true;try{if(p==='record'&&recordMode===batchRecordMode){await saveBatchRecord(c,e.currentTarget);return;}const d=Object.fromEntries(new FormData(e.currentTarget));for(const k of Object.keys(d))d[k]=d[k].trim();const k=workKey();if(p==='record')d.recordType=recordMode;validateOutput(k,d);await save({cases:state.cases.map(x=>x.id===c.id?{...x,outputs:{...x.outputs,[k]:d}}:x)});if(current!==p||$('work-case').value!==c.id)return;clean();const lines=[(p==='record'&&modeToRecordCode.has(recordMode)?recordDisplayTitle(recordMode):labels[p])+(business?' ｜ '+business:'')+(p==='label'?(d.copies==='5'?'（正式5枚）':'（通常）'):'（下書き）'),c.number+' ｜ '+c.title,[c.kind,c.date,c.vessel,c.cargo,c.client&&'依頼者：'+c.client].filter(Boolean).join(' ｜ ')];if(p!=='label'&&(c.loadPort||c.dischargePlace))lines.push('積地・揚地：'+[c.loadPort,c.dischargePlace].filter(Boolean).join(' ／ '));if(p!=='label'&&(c.plannedDate||c.plannedQuantity))lines.push('【依頼書の予定・実績ではない】', [c.plannedDate,c.plannedQuantity].filter(Boolean).join(' ｜ '));if(p==='report'){if(d.heading)lines.push(d.heading);lines.push('【確認した事実】',c.fact,'【関係者からの説明】',c.statement,'【未確認事項】',c.pending);}else if(p==='label'){lines.push('サンプル番号：'+(d.number||'（未入力）'),'印刷枚数：'+d.copies+'枚（同じ内容）');fillLabelPrint(c,d);}else if(p==='record'){lines.push('記録簿区分：'+recordDisplayTitle(d.recordType));if(d.recordType==='見本採取'){if(d.tank)lines.push('タンクNo.・採取場所：'+d.tank);if(c.samplePlan||d.requiredCount||d.bottleMl){lines.push('【採取計画】',...[c.samplePlan,d.requiredCount&&('必要本数：'+d.requiredCount),d.bottleMl&&('瓶容量：'+d.bottleMl+' mL')].filter(Boolean));}lines.push('【採取実績】',d.actualCount!==''?'実採取本数：'+d.actualCount:'実採取本数：未入力');if(d.sealNo)lines.push('封印No.：'+d.sealNo);}lines.push('【作業内容・記録】',d.body);}else lines.push(d.body);$('preview').textContent=lines.join('\n');if(p==='label')attachLabelExcel($('preview'),c,d);$('preview').hidden=false;$('print').disabled=p==='label';say('このブラウザーに保存しました。');}catch(e){say(e.message||'保存できませんでした。');}finally{busy=false;}});
function attachLabelExcel(preview,c,d){
 if(!['5','10'].includes(d.copies)){const m=document.createElement('p');m.textContent='通常1枚の原本出力は準備中です。正式5枚または通常10枚を選択してください。';preview.append(m);return;}
 const box=document.createElement('section'),h=document.createElement('h3'),msg=document.createElement('p'),file=document.createElement('input'),label=document.createElement('label'),download=document.createElement('button'),proof=document.createElement('div');
 h.textContent='サンプルラベル（Ver.2.0原本準拠）';proof.className='skss-original-label-preview';
 msg.textContent='新版の原本パックを確認中です。';msg.setAttribute('role','status');
 label.textContent='新版の原本パックを登録（初回のみ）';file.type='file';file.accept='.json,application/json';file.id='label-excel-packet';label.append(file);
 download.type='button';download.id='label-excel-download';download.className='primary';download.textContent='原本形式のExcelをダウンロード';download.disabled=true;
 const store='label-template-pack-v2',keep=key,salt=vault.s,uid=vault.uid;
 const selected=()=>keep===key&&current==='label'&&$('work-case').value===c.id&&box.isConnected&&!dirty;
 const params={name:'AES-GCM',additionalData:enc.encode(store+':'+uid+':'+salt)};
 async function read(){const x=await rememberDB('readonly',s=>s.get(store));if(!x?.iv||!x?.box)return window.SkssPublicForms?.getLabelPack()??null;return SkssLabelExcel.parse(new Blob([await crypto.subtle.decrypt({...params,iv:x.iv},keep,x.box)]));}
 async function initialize(){
  try{const pack=await read();if(!selected())return;proof.replaceChildren();download.disabled=true;const isPublic=pack?.format==='skss-label-public-derived-v1';label.hidden=sharedGuest||!!pack&&!isPublic;
   if(pack){proof.append(SkssLabelExcel.preview(pack,d));download.disabled=false;h.textContent=isPublic?'サンプルラベル（公開用Excel確認版）':'サンプルラベル（Ver.2.0原本準拠）';download.textContent=isPublic?'公開用Excel確認版をダウンロード':'原本形式のExcelをダウンロード';msg.textContent=isPublic?'公開用確認版（登録不要・元変換書式準拠）。Microsoft Excel実印刷は未検証です。':'Ver.2.0原本準拠パック登録済み。このブラウザーで再登録は不要です。';}
   else msg.textContent='公開用ラベル確認版を取得できませんでした。もう一度画面を開いてください。';
  }catch(e){if(selected()){proof.replaceChildren();download.disabled=true;msg.textContent=e.message||'原本パックの読み込みに失敗しました。';}}
 }
 file.onchange=async()=>{const item=file.files?.[0];if(!item||!selected())return;file.disabled=true;
  try{await SkssLabelExcel.parse(item);const iv=random(12),ab=await item.arrayBuffer(),encrypted=await crypto.subtle.encrypt({...params,iv},keep,ab);if(!selected())return;await rememberDB('readwrite',s=>s.put({iv,box:encrypted},store));await initialize();}
  catch(e){if(selected())msg.textContent=e.message||'原本パックを登録できませんでした。';}finally{file.value='';file.disabled=false;}
 };
 download.onclick=async()=>{if(!selected()||download.disabled)return;download.disabled=true;try{const pack=await read();if(!selected())return;const blob=SkssLabelExcel.generate(pack,d),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(pack?.format==='skss-label-public-derived-v1'?'SKSS_公開用確認版_':'SKSS_')+(d.copies==='5'?(pack?.format==='skss-label-public-derived-v1'?'ラベル5':'正式ラベル5'):'通常ラベル10')+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(url),20000);msg.textContent=pack?.format==='skss-label-public-derived-v1'?'公開用Excel確認版を出力しました。':'原本形式Excelを出力しました。';}catch(e){if(selected())msg.textContent=e.message||'Excel出力に失敗しました。';}finally{if(selected())download.disabled=false;}};
 const note=document.createElement('p');note.textContent='画面は出力するExcelの原本セル・罫線・ロゴに基づいたプレビューです。画面上のフォントや縮尺とExcelの実印刷には差があり得ます。サンプル番号・REF・瓶容量・備考は原本に専用欄がないため印字しません。未確認欄は空欄です。';
 box.append(h,msg,label,download,note,proof);preview.append(box);void initialize();
}
function fillLabelPrint(c,d){$('label-print').replaceChildren();$('label-print').hidden=true;}
$('print').onclick=()=>{if(state&&current!=='label'&&!$('preview').hidden)window.print();};
$('backup').onclick=async()=>{if(!state||!key||busy)return;busy=true;const active=key,raw=seen;
 try{let portable=raw;if(vault.v===2){const p=state.referencePointer,v=vault;const record=await refTransaction('readonly',s=>s.get(p.id));await readRef(p,v,active,record);portable=JSON.stringify({...v,referenceRecord:{iv:b64(record.iv),box:b64(new Uint8Array(record.box))}});}
 if(key!==active||seen!==raw||localStorage.getItem(slot)!==raw||(await journalHead())?.id!==(journalSeen??undefined))throw Error('状態が変更されました。再実行してください。');
 const url=URL.createObjectURL(new Blob([portable],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='SKSS-encrypted-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }catch(e){say('バックアップできませんでした。'+e.message);}finally{busy=false;}};

// An explicit offline recovery download; never restores over the active v2 storage.
const capacityBox=document.createElement('section'),capacityStatus=document.createElement('p'),capacityButton=document.createElement('button');
const backupVerifyLabel=document.createElement('label'),backupVerifyInput=document.createElement('input'),tabsClosedLabel=document.createElement('label'),tabsClosedCheck=document.createElement('input'),backupVerifyStatus=document.createElement('p');
capacityBox.id='capacity-mode';capacityButton.type='button';capacityButton.id='capacity-expand';capacityButton.textContent='容量拡張・旧版復旧用バックアップを保全する';capacityButton.disabled=true;
backupVerifyLabel.textContent='上の「暗号化バックアップを保存」で保存した同じファイルを選択（内容は端末内での照合のみ。復元・上書きしません）';
backupVerifyInput.type='file';backupVerifyInput.accept='.json,application/json';backupVerifyInput.id='capacity-backup-verify';backupVerifyLabel.append(backupVerifyInput);
tabsClosedCheck.type='checkbox';tabsClosedCheck.id='capacity-tabs-closed';tabsClosedLabel.append(tabsClosedCheck,document.createTextNode(' 他のSKSSタブをすべて閉じました'));
backupVerifyStatus.id='capacity-backup-status';backupVerifyStatus.setAttribute('role','status');
capacityBox.append(capacityStatus,backupVerifyLabel,backupVerifyStatus,tabsClosedLabel,capacityButton);$('backup').after(capacityBox);
let migrationProof=null,migrationProofTimer=null,proofRequest=0;
const migrationProofMs=300000;
function migrationProofEligible(){try{return !!(!document.hidden&&key&&state&&vault?.v===1&&migrationProof&&Date.now()<migrationProof.expires&&migrationProof.raw===seen&&localStorage.getItem(slot)===seen&&tabsClosedCheck.checked);}catch{return false;}}
function refreshMigrationButton(){capacityButton.disabled=!migrationProofEligible();}
function invalidateMigrationProof(message=''){
 proofRequest++;migrationProof=null;if(migrationProofTimer!==null){clearTimeout(migrationProofTimer);migrationProofTimer=null;}
 backupVerifyInput.value='';tabsClosedCheck.checked=false;backupVerifyStatus.textContent=message;capacityButton.disabled=true;
}
tabsClosedCheck.onchange=refreshMigrationButton;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&vault?.v===1)invalidateMigrationProof('照合の有効性を終了しました。もう一度バックアップを選択してください。');});
window.addEventListener('pagehide',()=>invalidateMigrationProof());
backupVerifyInput.onchange=async()=>{
 const file=backupVerifyInput.files?.[0],active=key,raw=seen,v=vault;
 invalidateMigrationProof();
 if(!file||!state||!active||v?.v!==1||busy)return;
 busy=true;backupVerifyInput.disabled=true;const request=proofRequest;
 try{
  if(file.size>8500000)throw Error('従来版の暗号化バックアップ容量を超えています。');
  const bytes=new Uint8Array(await file.arrayBuffer()),selected=dec.decode(bytes),sha=await bytesHash(bytes),expected=await bytesHash(enc.encode(raw));
  if(selected!==raw||sha!==expected)throw Error('現在の保存状態とSHAが一致しません。最新の暗号化バックアップを保存し、その同じファイルを選択してください。');
  const old=asVault(selected);if(old.v!==1||old.uid!==v.uid||old.s!==v.s)throw Error('従来版のバックアップが一致しません。');
  const plain=await openVault(old,active);checkLegacyReferenceLimits(plain.referencePack);
  if(key!==active||seen!==raw||localStorage.getItem(slot)!==raw||request!==proofRequest||await journalHead())throw Error('保存状態が変わりました。再ログインまたは最新バックアップを確認してください。');
  migrationProof={raw,sha,expires:Date.now()+migrationProofMs};
  migrationProofTimer=setTimeout(()=>invalidateMigrationProof('バックアップ照合は5分で失効しました。もう一度ファイルを選択してください。'),migrationProofMs);
  backupVerifyStatus.textContent='現在の暗号化保存とSHA・復号が一致しました。5分以内に他のSKSSタブを閉じたことを確認して容量拡張を選択してください。';
 }catch(e){window.dispatchEvent(new CustomEvent('skss-capacity-transition',{detail:{ok:false}}));if(key===active&&request===proofRequest)backupVerifyStatus.textContent='バックアップを確認できませんでした。'+e.message;}
 finally{busy=false;backupVerifyInput.disabled=false;refreshMigrationButton();}
};
// Authenticated diagnostics and archived-conflict exports. No deletion/GC or inline restore.
const preservationBox=document.createElement('section'),preserveDiagButton=document.createElement('button'),preserveSummary=document.createElement('p'),preserveArchives=document.createElement('div');
preservationBox.id='preservation-diagnostics';preserveDiagButton.type='button';preserveDiagButton.id='preservation-inspect';preserveDiagButton.textContent='保存容量・復旧保全状況を確認';
preserveSummary.id='preservation-summary';preserveArchives.id='preservation-archives';preservationBox.append(preserveDiagButton,preserveSummary,preserveArchives);capacityBox.after(preservationBox);
let preservationRequest=0;
const storedPayloadBytes=x=>typeof x==='string'?enc.encode(x).length:(x?.iv?.byteLength||0)+(x?.box?.byteLength||0);
function inventoryStore(dbName,storeName,group){
 return new Promise((resolve,reject)=>{
  const q=indexedDB.open(dbName,1);let blocked=false;
  q.onupgradeneeded=()=>q.result.createObjectStore(storeName);
  q.onblocked=()=>{blocked=true;reject(Error('保存領域が使用中です。'));};q.onerror=()=>reject(Error('保存領域を読み取れません。'));
  q.onsuccess=()=>{const db=q.result;if(blocked){db.close();return;}const rows=[];try{
   const tx=db.transaction(storeName,'readonly'),req=tx.objectStore(storeName).openCursor();
   req.onsuccess=()=>{const cur=req.result;if(!cur)return;try{rows.push(group(String(cur.key),cur.value,storedPayloadBytes(cur.value)));cur.continue();}catch{try{tx.abort();}catch{}}};
   tx.onabort=tx.onerror=()=>{db.close();reject(Error('保存領域の確認に失敗しました。'));};
   tx.oncomplete=()=>{db.close();resolve(rows);};
  }catch(e){db.close();reject(e);}};
 });
}
function wipePreservation(){preservationRequest++;preserveSummary.textContent='';preserveArchives.replaceChildren();}
async function readArchivedConflict(id,k,v){
 if(!/^[a-f0-9]{64}$/u.test(id))throw Error('競合保全の識別情報が不正です。');
 const r=await journalTx('readonly',s=>s.get('conflict:'+id));
 if(!r||r.iv?.byteLength!==12||!(r.box instanceof ArrayBuffer)||r.box.byteLength>41000000)throw Error('競合保全が不足または破損しています。');
 const raw=dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv,additionalData:enc.encode('SKSS-V2-CONFLICT:'+v.uid+':'+v.s+':'+id)},k,r.box));
 if(await bytesHash(enc.encode(raw))!==id)throw Error('競合保全を照合できません。');return {raw,r};
}
async function buildConflictDownload(id,k,v){
 const {raw,r}=await readArchivedConflict(id,k,v);
 let portable=null,name='SKSS-conflict-encrypted-preservation.json',kind='preservation';
 try{
  const archived=asVault(raw);
  if(archived.uid!==v.uid||archived.s!==v.s)throw Error();
  const plain=await openVault(archived,k);
  if(archived.v===1){checkLegacyReferenceLimits(plain.referencePack);portable=raw;name='SKSS-conflict-v1-recovery.json';kind='v1';}
  else{
   const record=await refTransaction('readonly',s=>s.get(plain.referencePointer.id));await readRef(plain.referencePointer,archived,k,record);
   const {referenceRecord:old,...envelope}=archived;
   portable=JSON.stringify({...envelope,referenceRecord:{iv:b64(record.iv),box:b64(new Uint8Array(record.box))}});
   if(enc.encode(portable).length>refBackupMax)throw Error();
   name='SKSS-conflict-v2-recovery.json';kind='v2';
  }
 }catch{
  // Raw is authentic as a preserved conflict, but a normal v1/v2 restore is not proven.
  // Export the authenticated encrypted original in a forensic wrapper; regular restore refuses it.
  portable=JSON.stringify({format:'skss-conflict-preservation/1',uid:v.uid,salt:v.s,sha256:id,iv:b64(r.iv),box:b64(new Uint8Array(r.box))});
 }
 return {portable,name,kind};
}
function triggerPreservedDownload(text,name){const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
preserveDiagButton.onclick=async()=>{
 if(!key||!state||busy)return;busy=true;const active=key,v=vault,raw=seen,request=++preservationRequest;
 preserveSummary.textContent='保存領域を確認しています。';preserveArchives.replaceChildren();
 try{
  const head=await journalHead();let previous=null;
  if(head){const checked=await verifyJournal(head,active);if(head.id!==journalSeen||checked.raw!==raw)throw Error('最新保存状態を確認できません。再ログインしてください。');previous=checked.prev;}
  const entries=await inventoryStore(journalDB,journalStore,(id,_v,bytes)=>({id,bytes}));
  const refs=await inventoryStore(refDB,refStore,(id,_v,bytes)=>({id,bytes}));
  const legacy=await inventoryStore(recoveryDB,recoveryStore,(id,_v,bytes)=>({id,bytes}));
  const witnesses=await inventoryStore(witnessDB,witnessStore,(id,_v,bytes)=>({id,bytes}));
  const commits=entries.filter(e=>e.id.startsWith('commit:')),old=commits.filter(e=>e.id!=='commit:'+head?.id&&e.id!=='commit:'+previous);
  const conflicts=entries.filter(e=>/^conflict:[a-f0-9]{64}$/u.test(e.id));
  const sum=rows=>rows.reduce((n,a)=>n+a.bytes,0),fmt=n=>n.toLocaleString('ja-JP')+' bytes';
  const quota=await navigator.storage?.estimate?.().catch(()=>null);
  if(key!==active||seen!==raw||request!==preservationRequest)return;
  preserveSummary.textContent='暗号化台帳：確定 '+commits.length+' 世代、古い世代 '+old.length+' 件（'+fmt(sum(old))+'）。参照保存 '+refs.length+' 件（'+fmt(sum(refs))+'）。移行前保全 '+legacy.length+' 件、競合保全 '+conflicts.length+' 件（'+fmt(sum(conflicts))+'）。概算保存ペイロード '+fmt(sum(entries)+sum(refs)+sum(legacy)+sum(witnesses))+'。'+(quota?.usage!=null&&quota?.quota!=null?'ブラウザーの推定使用量 '+fmt(quota.usage)+' ／ 上限 '+fmt(quota.quota)+'。':'')+' 古い世代は削除可能とは判定していません。容量不足の場合も自動削除しません。';
  for(const [i,c] of conflicts.entries()){
   const row=document.createElement('p'),label=document.createElement('span'),download=document.createElement('button');
   label.textContent='競合保全 '+(i+1)+'（'+fmt(c.bytes)+'） ';download.type='button';download.textContent='暗号化復旧候補を保存';download.dataset.conflictIndex=String(i);
   download.onclick=async()=>{
    if(!key||key!==active||seen!==raw||request!==preservationRequest||busy)return;busy=true;download.disabled=true;
    try{const out=await buildConflictDownload(c.id.slice(9),active,v);
     if(key!==active||seen!==raw||request!==preservationRequest||localStorage.getItem(slot)!==raw||(await journalHead())?.id!==journalSeen)throw Error('保存状態が変更されました。再ログインしてください。');
     triggerPreservedDownload(out.portable,out.name);
     say(out.kind==='preservation'?'競合暗号化保全を保存しました。通常の復元が確認できないため保全専用です。':'暗号化復旧候補を保存しました。元のパスワードを使い、別の新しいブラウザーで復元してください。現行データは変更していません。');
    }catch(e){say('競合保全を保存できませんでした。'+e.message);}finally{busy=false;download.disabled=false;}
   };row.append(label,download);preserveArchives.append(row);
  }
 }catch(e){if(key===active&&request===preservationRequest)preserveSummary.textContent='保存容量を確認できませんでした。'+e.message;}
 finally{busy=false;}
};
function renderCapacityMode(){
 wipePreservation();invalidateMigrationProof();
 const expanded=vault?.v===2;
 capacityStatus.textContent=expanded?'容量拡張済み（参照資料4.5 MB、最新世代の暗号化保全）':'容量拡張は任意です。未同意のまま従来版互換で利用できます。実行前に他のSKSSタブを全て閉じてください。移行前の復旧用暗号化バックアップを端末内に保全します。旧版に自動で戻すことはできません。ブラウザーの全データを消去すると端末内の保全も失われるため、先に暗号化バックアップを別の場所に保存・確認してください。Chrome・iPhone実機は未確認です。';
 capacityButton.hidden=expanded||!state;backupVerifyLabel.hidden=backupVerifyStatus.hidden=tabsClosedLabel.hidden=expanded||!state;recoveryButton.hidden=!expanded||!state?.legacyRecovery;refreshMigrationButton();
}
capacityButton.onclick=async()=>{
 if(!state||!key||busy||vault.v!==1||!migrationProofEligible())return;
 if(!window.confirm('容量拡張は任意です。キャンセルしても従来版互換のまま使用できます。\n実行前に他のSKSSタブを全て閉じてください。\n旧版の復旧用暗号化バックアップを端末内に完全保全してから移行します。旧版へ自動で戻すことはできません。\nブラウザーの全データを消去すると端末内の保全も失われるため、先に暗号化バックアップを別の場所に保存・確認してください。\nChrome・iPhone実機は未確認です。\n容量拡張を実行しますか？')){window.dispatchEvent(new CustomEvent('skss-capacity-transition',{detail:{ok:false}}));return;}
 const old=seen;let migrationSucceeded=false;busy=true;capacityButton.disabled=true;
 try{if(!migrationProofEligible()||await bytesHash(enc.encode(seen))!==migrationProof.sha||await journalHead())throw Error('バックアップ照合が失効しました。最新ファイルを確認してください。');const pack=state.referencePack??{format:'skss-reference-pack/1',cargo:[],references:[]};await save({referencePack:pack},migrationConsent);migrationSucceeded=true;say('容量を拡張しました。移行前の旧版復旧用バックアップを保全しています。');}
 catch(e){say('容量拡張を完了できませんでした。'+e.message);}
 finally{busy=false;refreshMigrationButton();window.dispatchEvent(new CustomEvent('skss-capacity-transition',{detail:{ok:migrationSucceeded,old}}));}
};
const recoveryButton=document.createElement('button');
recoveryButton.type='button';recoveryButton.id='legacy-recovery-backup';
recoveryButton.textContent='移行前の暗号化バックアップ（旧版復旧用）';
$('backup').after(recoveryButton);
recoveryButton.onclick=async()=>{if(!state||!key||busy)return;busy=true;const active=key,raw=seen,v=vault;
 try{
  const snapshot=await readLegacyRecovery(state.legacyRecovery,active,v);
  if(key!==active||seen!==raw||localStorage.getItem(slot)!==raw)throw Error('保存状態が変更されました。');
  const url=URL.createObjectURL(new Blob([snapshot],{type:'application/json'}));const a=document.createElement('a');
  a.href=url;a.download='SKSS-encrypted-legacy-before-migration.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  say('移行前の旧バックアップを保存しました。現行版のデータは変更していません。');
 }catch(e){say('旧バックアップを保存できませんでした。'+e.message);}finally{busy=false;}
};
$('restore').onchange=async()=>{const file=$('restore').files[0];pendingBackup=null;showGate();if(!file||busy||localStorage.getItem(slot)!==null)return;try{if(await journalHead())return;}catch{$('auth-message').textContent='最新保存台帳を確認できないため復元を中止しました。';return;}if(file.size>refBackupMax){$('auth-message').textContent='バックアップが大きすぎます。';return;}try{const raw=await file.text(),v=asVault(raw);if(v.v===2&&!v.referenceRecord)throw Error();pendingBackup=raw;showGate();$('uid').value=v.uid;$('auth-message').textContent='バックアップを選択しました。元のパスワードで開いてください。';$('pw').focus();}catch{$('auth-message').textContent='バックアップを読み込めませんでした。';}};
$('lock').onclick=()=>{if(mayLeave()){scrub();void clearRemember();}};
window.addEventListener('storage',e=>{if((e.key===slot&&state&&e.newValue!==seen)||(e.key===witnessMarkerSlot&&state&&e.newValue!==e.oldValue)||(e.key===keepSlot&&resumeActive&&!e.newValue))scrub();else if((e.key===slot||e.key===witnessMarkerSlot)&&recoveryPending){clearRecoveryPrompt();void showGate();}});
window.addEventListener('pageshow',e=>{if(e.persisted)scrub();});
const startupGate=showGate();

function previewImport(list){if(!Array.isArray(list)||list.length>500)throw Error('案件一覧JSON（最大500件）を選んでください。');const seenNames=new Set(state.cases.map(c=>norm(c.number)));let skip=0,bad=0;const candidates=[];
for(const row of list){const valid=row&&typeof row==='object'&&!Array.isArray(row), text=(k,max)=>{const v=row[k];if(v===null||v===undefined)return '';if(typeof v!=='string'||v.length>max)throw Error();return v.trim();};
try{if(!valid)throw Error();const number=text('no',80),vessel=text('vessel',200),cargo=text('cargo',200),date=text('date',20),client=text('client',200),memo=text('memo',5000),status=text('status',20);
if(!number||(date&&!/^\d{4}-\d{2}-\d{2}$/.test(date)))throw Error();
if(seenNames.has(norm(number))){skip++;continue;}seenNames.add(norm(number));candidates.push({id:crypto.randomUUID(),number,title:number,kind:'未選択',date,vessel,cargo,client,caseMemo:memo,...Object.fromEntries(Object.keys(requestLimits).map(k=>[k,''])),status:['作業中','確認待ち','完了'].includes(status)?status:'作業中',fact:'',statement:'',pending:'',outputs:{}});}catch{bad++;}}
return {candidates,skip,bad};}
$('case-import').onchange=async()=>{const f=$('case-import').files[0];$('case-import').value='';intake=[];$('commit-import').hidden=true;$('import-summary').textContent='';if(!f||busy||!state)return;if(f.size>4500000){$('import-summary').textContent='ファイルが大きすぎます。';return;}const active=state;try{const raw=JSON.parse((await f.text()).replace(/^﻿/,''));if(active!==state)return;const v=previewImport(Array.isArray(raw)?raw:raw?.cases);intake=v.candidates;$('import-summary').textContent=`追加候補 ${intake.length}件／重複 ${v.skip}件／形式不一致 ${v.bad}件。元データに業務区分がないため、取り込み後に案件ごとに確認してください。`;$('commit-import').hidden=!intake.length;}catch(e){$('import-summary').textContent=e.message||'案件一覧JSONを読み込めません。';}};
$('commit-import').onclick=async()=>{if(busy||!state||!intake.length)return;busy=true;try{const names=new Set(state.cases.map(c=>norm(c.number)));const c=intake.filter(x=>!names.has(norm(x.number)));if(state.cases.length+c.length>500)throw Error('取り込み後の案件数が500件を超えるため追加できません。');if(c.length)await save({cases:[...c,...state.cases]});intake=[];$('commit-import').hidden=true;$('import-summary').textContent=c.length+'件を追加しました。他の案件は変更していません。';lists();}catch(e){$('import-summary').textContent=e.message||'追加できませんでした。';}finally{busy=false;}};
// OCR auto-fill is a transient, editable draft, not a saved or confirmed case.
const requestDraftFields=new Set(['number','client','vessel','cargo','loadPort','dischargePlace','inspectionPlace','plannedDate']);
const requestDraftValues=new Map(),requestDraftTouched=new Set();
let requestTitleGenerated='',requestTitleTouched=false;
function requestTerminal(value){return /(?:タンク\s*ターミナル|ターミナル|\bterminal\b)/iu.test(value);}
function syncRequestTitle(){
 const f=$('case-form'),name=f.elements.namedItem('title'),number=f.elements.namedItem('number').value.trim(),cargo=f.elements.namedItem('cargo').value.trim();
 if(edit||!state||requestTitleTouched)return;
 if(name.value&&name.value!==requestTitleGenerated){requestTitleTouched=true;return;}
 const next=number&&cargo?number+' '+cargo:'';
 name.value=next.length<=limits.title?next:'';requestTitleGenerated=name.value;
}
const portMapSlot=()=>slot+'.confirmed-terminal-ports-v1';
function terminalKey(v){return String(v).normalize('NFKC').trim().replace(/\s+/g,' ');}
function portMapRead(){try{const saved=localStorage.getItem(portMapSlot())||'[]';if(saved.length>20000)return [];const raw=JSON.parse(saved);return Array.isArray(raw)?raw.filter(r=>Array.isArray(r)&&r.length===2&&r.every(v=>typeof v==='string'&&v.length>0&&v.length<=160&&!/[\u0000-\u001f]/u.test(v))&&requestTerminal(r[0])).slice(0,50):[];}catch{return [];}}
function fillConfirmedPort(terminal){const matches=portMapRead().filter(r=>r[0]===terminalKey(terminal));if(matches.length===1)putRequestDraft('dischargePlace',matches[0][1],false,'利用者確認済み港名対応');}
$('save-terminal-port').addEventListener('click',()=>{
 const f=$('case-form'),terminal=terminalKey(f.elements.namedItem('inspectionPlace').value),port=terminalKey(f.elements.namedItem('dischargePlace').value);
 if(!state||!key||!requestTerminal(terminal)||!port||terminal.length>160||port.length>160||/[\u0000-\u001f]/u.test(terminal+port)){say('施検場所のターミナル名と揚地の港名を確認して入力してください。');return;}
 const rows=portMapRead(),other=rows.filter(r=>r[0]!==terminal);
 if(other.length>=50){say('港名対応は最大50件です。');return;}
 if(!window.confirm('このターミナルと港名の完全一致対応だけを、このブラウザーに保存しますか？（案件・顧客データなし）'))return;
 try{localStorage.setItem(portMapSlot(),JSON.stringify([...other,[terminal,port]]));say('利用者確認済みの港名対応を保存しました。');}catch{say('港名対応を保存できませんでした。');}
});

function clearRequestDraft(clearValues=true){
 for(const [name,entry] of requestDraftValues){const ctl=$('case-form').elements.namedItem(name);if(clearValues&&ctl&&ctl.value===entry.value)ctl.value='';entry.badge.remove();}
 requestDraftValues.clear();requestDraftTouched.clear();
 if(clearValues)syncRequestTitle();else{requestTitleGenerated='';requestTitleTouched=false;}
}
function putRequestDraft(name,value,fromOcr,source){
 const ctl=$('case-form').elements.namedItem(name);
 if(edit||!state||$('cases').hidden||$('desk').hidden||!requestDraftFields.has(name)||requestDraftTouched.has(name)||!ctl||ctl.value)return false;
 const badge=document.createElement('small');badge.className='hint';badge.textContent=(source||(fromOcr?'PDF・画像OCR':'PDF文字層'))+'の下書き（原本確認・修正可）';ctl.after(badge);ctl.value=value;requestDraftValues.set(name,{value,badge});dirty=true;if(name==='number'||name==='cargo')syncRequestTitle();if(name==='inspectionPlace')fillConfirmedPort(value);return true;
}
$('case-form').addEventListener('input',e=>{const name=e.target.name;if(name==='title'){requestTitleTouched=true;return;}if(!requestDraftFields.has(name))return;requestDraftTouched.add(name);const d=requestDraftValues.get(name);if(d){d.badge.remove();requestDraftValues.delete(name);}if(name==='number'||name==='cargo')syncRequestTitle();});
$('case-form').addEventListener('reset',()=>clearRequestDraft(false));
$('request-pdf-text').addEventListener('input',()=>{for(const [name,d] of requestDraftValues){const ctl=$('case-form').elements.namedItem(name);if(ctl&&ctl.value===d.value)ctl.value='';d.badge.remove();}requestDraftValues.clear();syncRequestTitle();},true);
for(const id of ['cases','desk']){const section=$(id);new MutationObserver(()=>{if(section.hidden)clearRequestDraft(true);}).observe(section,{attributes:true,attributeFilter:['hidden']});}
function readRequestCandidates(rawText=$('request-text').value,fromOcr=$('request-text').dataset.reviewOcr==='1',previewOnly=false,autoDraft=false){
 if(!state)return 0;
 const rules={number:/^(受注番号|案件番号|request no\.?|application no\.?)$/i,client:/^(依頼者|applicant)$/i,vessel:/^(本船|船名|船舶名|re|vessel(?: name)?)$/i,cargo:/^(貨物|貨物名|品名|商品名|cargo(?: name)?)$/i,loadPort:/^(積地|積み地|積港|loading at\/on|loading port|port of loading)$/i,dischargePlace:/^(揚地|揚港|揚地・施検場所|discharging at\/on|discharging port|port of discharge)$/i,plannedDate:/^(揚荷予定|施検予定|予定日|planned date)$/i,plannedQuantity:/^(依頼数量・単位|依頼数量|予定数量|数量|cargo quantity|quantity)$/i};
 const pending=Object.create(null), duplicates=new Set(), check=new Set(), placeCandidates=[],autoSafe=new Set(['number','client','vessel','cargo','loadPort']);
 const manual=[];const manualCandidate=(label,value,reason)=>{if(manual.some(x=>x.label===label&&x.value===value))return;if(manual.length<12)manual.push({label,value:value.length<=160?value:"（長い原文は確認欄を参照）",reason});};
 const placeCandidate=(label,value,semantic)=>{if(placeCandidates.length<24&&value.length<=160&&/[\p{L}\p{N}]/u.test(value)&&!/[\r\n\u0000-\u001f]/u.test(value)&&!placeCandidates.some(x=>x.label===label&&x.value===value))placeCandidates.push({label,value,semantic});};
 const normalizeKey=k=>k.trim().replace(/\s*\/\s*/g,'/').replace(/(?<=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]) +(?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])/gu,'');
 const margin=v=>v.replace(/\s{4,}[iI1l!|¦│]$/u,'').trim();
 const noise=v=>margin(v).replace(/^[!|¦│]+\s+/u,'').replace(/\s+[!|¦│]+$/u,'').trim();
 const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
 const calendarDate=(year,month,day)=>{
  year=Number(year||2000);month=Number(month);day=Number(day);
  if(month<1||month>12||day<1)return false;
  return day<=new Date(Date.UTC(year,month,0)).getUTCDate();
 };
 const dateCandidate=value=>{
  const d=value.trim().replace(/\s*(?:\(\s*頃\s*\)|頃)\s*$/u,'').trim();
  const numeric=d.match(/^(?:(\d{4})[-/.])?(\d{1,2})[-/.](\d{1,2})$/u)||
    d.match(/^(?:(\d{4})年\s*)?(\d{1,2})月\s*(\d{1,2})日$/u);
  if(numeric)return calendarDate(numeric[1],numeric[2],numeric[3]);
  const english=d.match(/^(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2})(?:(?:,\s*|\s+)(\d{4}))?$/i);
  return !!english&&calendarDate(english[3],months.indexOf(english[1].slice(0,3).toLowerCase())+1,english[2]);
 };
 const add=(k,v)=>{
  if(k==='plannedDate'&&!dateCandidate(v.normalize('NFKC'))){check.add('施検日（依頼書予定）');return;}
  if(['vessel','client','cargo','loadPort','dischargePlace'].includes(k))v=noise(v);
  if(k==='loadPort'||k==='dischargePlace')v=v.replace(/^[:;]\s+/u,'');
  // Scanner margin noise after a complete company suffix, not a digit in a name.
  if(k==='client')v=v.replace(/((?:\bCo\.,?\s+Ltd\.|\bLtd\.|\bInc\.))\s{2,}1$/i,'$1');
  // OCR punctuation or a detached final mark is not a confirmed name. Preserve the original as review-only.
  if(k==='client'&&(/[,.;]{2,}/u.test(v.replace(/\bCo\.,\s*Ltd\.(?=$|\s)/giu,'Co Ltd'))||/[.,]\s+[A-Za-z0-9]$/u.test(v))){check.add('依頼者（候補文字の記号・末尾）');manualCandidate('依頼者',v,'原文で誤読を訂正して手入力。自動転記しません');return;}
  if(k==='vessel'&&/(?:\s+[^\p{L}\p{N}\s]+|\s+[A-Za-z])$/u.test(v)){check.add('船名（候補文字の末尾）');manualCandidate('船名',v,'原文で誤読を訂正して手入力。自動転記しません');return;}

  if(k==='loadPort'&&/[A-Za-z][「」]|[「」][A-Za-z]/u.test(v)){check.add('積地');return;}
  if((k==='loadPort'||k==='dischargePlace')&&/\d[^\p{L}\p{N}\s/.,()\-]/u.test(v)){const label=k==='loadPort'?'積地':'揚地';check.add(label+'（候補文字の記号）');manualCandidate(label,v,'原文の数字・記号を確認して手入力。自動転記しません');return;}

  if(pending[k]&&pending[k]!==v)duplicates.add(k);else if(v)pending[k]=v;
 };
 const discharge=v=>{
  const p=v.match(/^(.+?)\s+\/\s+(?=(?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+\d{1,2}\b|\d{1,2}月\s*\d{1,2}日))/i);
  // A mixed place/date OCR line has uncertain boundaries even when a date looks valid.
  if(fromOcr){
   const split=v.match(/^(.+?)\s+\/\s+((?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\b|\d{1,4}(?:[-/.]|月)).*)$/i);
   if(split){check.add('揚地と予定日（OCR複合欄）');manualCandidate('揚地',split[1],'OCR複合欄の原文を確認して手入力。自動転記しません');manualCandidate('予定日',split[2],'OCR複合欄の日付・意味を原本確認して手入力。自動転記しません');return;}
  }
  const loc=p?p[1]:v;if(requestTerminal(loc)){placeCandidate('Discharging／ターミナル',loc,'terminal');}else{add('dischargePlace',loc);placeCandidate('Discharging／揚地',loc,'terminal');}
  if(p){
   const suffix=margin(v.slice(p[0].length));
   const en=suffix.match(/^((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?))\.?\s+(\d{1,2})\s*(頃)?\s*[,、]?\s*((?:19|20)\d{2})[.!|\s]*$/i);
   if(en&&Number(en[2])>=1&&Number(en[2])<=31){add('plannedDate',en[1]+' '+en[2]+', '+en[4]+(en[3]?'（頃）':''));autoSafe.add('plannedDate');}
   else add('plannedDate',suffix);
  }
 };
 const qty=/^(約\s*|~\s*)?((?:\d{1,3}(?:,\s*\d{3})+|\d+)(?:\.\d+)?)\s*(MT|M\/T|T|KL|kg)\s*$/i;
 const qtyCandidate=raw=>{
  const q=margin(raw).replace(/^[′'‘’]\s*(?=[約~\d])/u,'');
  const m=q.match(qty);
  if(!m||/^\d{1,3}\.\d{3}$/.test(m[2])){check.add('依頼数量・単位');if(fromOcr)manualCandidate('依頼数量・単位',raw,'原表の数値・単位を確認して手入力。自動転記しません');return;}
  add('plannedQuantity',(m[1]||'').trim()+m[2].replace(/,\s+/g,',')+' '+m[3].toUpperCase().replace(/^KG$/,'kg'));
 };
 const combined=v=>{
  let cargo=v.trim(), amount='';
  // A separate quantity column may be preceded by a printed slash.
  const division=cargo.match(/^(.+?)\s+\/\s+(\S.*)$/);
  const trailing=cargo.match(/^(.+?)\s+([′'‘’]?\s*[約~]?\s*\d[\d,. ]*\s*(?:MT|M\/T|T|KL|kg))\s*$/i);
  if(division){cargo=division[1];amount=division[2];}
  else if(trailing){cargo=trailing[1];amount=trailing[2];}
  else if(/\s+\d[\d,. ]*$/u.test(cargo)){check.add('貨物・依頼数量');return;}
  // Printed hazard-class tag occupies a separate column; it isn't the commodity name.
  cargo=cargo.replace(/\s+[【\[(]?劇物[】\])]?\s*$/u,'').trim();
  if(cargo&&/\p{L}/u.test(cargo))add('cargo',cargo);
  if(amount)qtyCandidate(amount);
 };
 for(const raw of rawText.normalize('NFKC').split(/\r?\n/)){
  const line=raw.trim();
  const pair=line.match(/^([^:]{1,55}):\s*(.+)$/);
  if(pair){
   const key=normalizeKey(pair[1]),value=margin(pair[2]);
   // Literal labels: from/to ports are distinct; PLACE and bare DATE have no unambiguous automatic destination.
   if(/^PORT\s+FROM$/i.test(key)){add('loadPort',value);continue;}
   if(/^PORT\s+TO$/i.test(key)){if(requestTerminal(value)){placeCandidate(key,value,'terminal');continue;}add('dischargePlace',value);autoSafe.add('dischargePlace');manualCandidate('PORT TO',value,'揚地候補。施検場所とは区別');continue;}
   if(/^(?:PLACE|INSPECTION PLACE|SURVEY PLACE|PLACE OF INSPECTION|PLACE OF SURVEY|INSPECTION LOCATION|SURVEY LOCATION|施検場所|検査場所)$/i.test(key)){placeCandidate(key,value,"explicit");continue;}
   if(/^(?:DATE|ISSUE DATE|INSPECTION DATE|SURVEY DATE)$/i.test(key)){manualCandidate(key.toUpperCase(),value,'予定日・発行日・実測日等を原本で確認。自動転記しません');continue;}

   if(/^Cargo\s*[/7]\s*(?:Quantity|Quanjty|Quantty|Quantlty)$/i.test(key)){combined(value);continue;}
   if(key==='受注番号'||key==='愛注番号'){
    const ticket=value.match(/^(\d{4}[A-Z]{2,4}\d{4})(?:\s{2,}[^\p{L}\p{N}]*[iI1l|!/]?[\s|!/]*)?$/u);
    if(ticket){add('number',ticket[1]);continue;}
    if(key==='愛注番号'){check.add('受注番号');continue;}
   }
   for(const [k,r] of Object.entries(rules))if(r.test(key)){
    if(k==='plannedQuantity')qtyCandidate(value);else if(k==='dischargePlace'){discharge(value);if(/^(?:揚地|揚港|discharging port|port of discharge)$/i.test(key)&&!requestTerminal(value)&&!value.includes(' / '))autoSafe.add(k);}else{add(k,value);if(k==='plannedDate'&&/\b(?:19|20)\d{2}\b/.test(value))autoSafe.add(k);}
   }
   continue;
  }
  const joint=line.match(/^Cargo\s*[/7]\s*(?:Quantity|Quanjty|Quantty|Quantlty)(?:\s{1,})(.+)$/i);
  if(joint){combined(joint[1]);continue;}
  const load=line.match(/^(?:Loading\s+at\s*\/\s*on|Loading\s+port|Port\s+of\s+loading)\s{2,}(.+)$/i);
  if(load){add('loadPort',load[1]);continue;}
  const unload=line.match(/^Discharging(?:\s+at\s*\/\s*on|\s+port)\s{2,}(.+)$/i);
  if(unload){discharge(unload[1]);continue;}
  const place=line.match(/^(PLACE|INSPECTION PLACE|SURVEY PLACE|PLACE OF INSPECTION|PLACE OF SURVEY|INSPECTION LOCATION|SURVEY LOCATION|施検場所|検査場所)\s{2,}(.+)$/i);
  if(place)placeCandidate(place[1],place[2],"explicit");
 }
 const f=$('case-form');let n=0;const accepted=[];
 const specific=placeCandidates.filter(x=>x.semantic==='explicit'&&x.label.toUpperCase()!=='PLACE'||x.semantic==='terminal'&&requestTerminal(x.value));if(specific.length&&new Set(specific.map(x=>x.value)).size===1){add('inspectionPlace',specific[0].value);autoSafe.add('inspectionPlace');}
 for(const [k,label] of Object.entries({loadPort:'積地の候補が複数',dischargePlace:'揚地の候補が複数',plannedDate:'予定日の候補が複数'}))if(duplicates.has(k))check.add(label);
 for(const [k,v] of Object.entries(pending)){
  const ctl=f.elements.namedItem(k);if(!ctl||duplicates.has(k)||v.length>limits[k])continue;
  if(k==='number'&&!/^[A-Za-z0-9][A-Za-z0-9_.\/-]{2,79}$/.test(v))continue;
  if(ctl.value){if(previewOnly&&requestDraftValues.get(k)?.value===ctl.value){accepted.push([k,v,'draft']);n++;}continue;}
  if(autoDraft&&previewOnly&&autoSafe.has(k)&&putRequestDraft(k,v,fromOcr)){accepted.push([k,v,'draft']);n++;continue;}
  accepted.push([k,v,'review']);if(!previewOnly)ctl.value=v;n++;
 }
 if(previewOnly)$('request-pdf-fill').hidden=!accepted.some(x=>x[2]==='review');
 const note=check.size?' 要確認：'+[...check].join('、')+'。原本と照合し、候補欄で修正するか手入力してください。':'';
 $('request-result').textContent=(previewOnly?(n?'読取候補 '+n+'件。'+(requestDraftValues.size?'基本項目 '+requestDraftValues.size+'件を下書きとして入力しました。原本と照合し、修正・確認後に案件登録してください。':'原本と照合してから反映してください。'):'空欄に反映できる候補がありません。原本を確認して手入力してください。'):(n?'候補 '+n+'件を空欄に入れました。原本と照合してから案件登録してください。':'入力できる空欄がありません。重複・読み取り不明の項目は手入力してください。'))+note;
 if(previewOnly&&accepted.length){const labels={number:'案件番号',client:'依頼者',vessel:'船名',cargo:'貨物',loadPort:'積地',dischargePlace:'揚地',inspectionPlace:'施検場所',plannedDate:'施検日（依頼書予定）',plannedQuantity:'依頼数量・単位'},dl=document.createElement('dl');for(const[k,v,kind]of accepted){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=(labels[k]||k)+(kind==='draft'?'（下書き入力済み・未確定）':'（確認後に反映）');dd.textContent=v;dl.append(dt,dd);}$('request-result').append(dl);}
 if(manual.length){const wrap=document.createElement('section'),heading=document.createElement('strong'),list=document.createElement('ul');heading.textContent='別途確認する原文候補';wrap.append(heading,list);for(const x of manual){const li=document.createElement('li');li.textContent=x.label+'：'+x.value+'（'+x.reason+'）';list.append(li);} $('request-result').append(wrap);}
 const rawLines=rawText.split(/\r?\n/),remarks=[];let section=false;
 const stop=/^\s*(?:Applicant|Vessel|Re|Cargo|PORT FROM|PORT TO|DATE|Signature|Signed|Loading|Discharging|受注番号|案件番号|船名|貨物|依頼者|署名)\s*[:：]/i;
 const heading=/^\s*(?:Survey(?: remarks| notes| instructions)?|Remarks|Notes|サーベイ(?:注釈|備考|指示)|注釈|備考|採取計画)\s*[:：]\s*/i;
 const mark=/^\s*(?:[*＊]{1,3}\s*[:：]|[★☆※]\s*|[（(]注[）)]\s*[:：]?)/u;
 for(let i=0;i<rawLines.length;i++){const l=rawLines[i];if(!l.trim()){section=false;continue;}if(stop.test(l)){section=false;continue;}if(heading.test(l)){section=true;remarks.push(l);continue;}if(mark.test(l)){remarks.push(l);section=false;const continuation=[];for(let j=i+1;j<Math.min(rawLines.length,i+5);j++){const q=rawLines[j];if(!q.trim()||stop.test(q)||heading.test(q))break;if(mark.test(q)){if(continuation.length){remarks.push(...continuation);i=j-1;}break;}continuation.push(q);}continue;}if(section&&remarks.length<20)remarks.push(l);}
 const notes=remarks.join('\n');if(notes&&notes.length<=2000){const wrap=document.createElement('section'),title=document.createElement('strong'),ctl=document.createElement('textarea'),btn=document.createElement('button'),hint=document.createElement('p');wrap.id='survey-remarks-candidate';title.textContent='依頼書の注釈候補（原文）';ctl.value=notes;ctl.maxLength=2000;ctl.setAttribute('aria-label','依頼書注釈の確認候補');hint.textContent='明示の注釈見出し・脚注と、短い脚注間の原文字を候補表示しています。原本で区切り・続き・手書き・未判読部分を確認し、必要に応じ訂正してください。';btn.type='button';btn.textContent='確認した注釈を採取計画・依頼時の条件へ反映';wrap.append(title,hint,ctl,btn);$('request-result').append(wrap);btn.onclick=()=>{const field=f.elements.namedItem('samplePlan'),v=ctl.value.trim();if(!state||!wrap.isConnected||$('cases').hidden||field.value||!v||v.length>2000)return;if(!window.confirm('原本で注釈の全文・番号・条件を確認しましたか？'))return;field.value=v;field.dispatchEvent(new Event('input',{bubbles:true}));say('注釈を空欄に反映しました。案件は未登録です。');};}
 const explicit=placeCandidates.filter(x=>x.semantic==='explicit'),selections=explicit.length?explicit:placeCandidates;
 if(selections.length){const wrap=document.createElement('section'),heading=document.createElement('strong');heading.textContent='施検場所の確認候補（揚地とは別）';wrap.id='inspection-place-candidates';wrap.append(heading);
 const distinct=new Set(selections.map(x=>x.value));for(const x of selections.slice(0,12)){const row=document.createElement('p');row.textContent=x.label+'：'+x.value+' ';wrap.append(row);
 if(distinct.size!==1){row.append('（複数候補があります。原本で確認し手入力してください。）');continue;}
 const btn=document.createElement('button');btn.type='button';btn.textContent='施検場所として確認・反映';row.append(btn);btn.addEventListener('click',()=>{if(!state||!wrap.isConnected||$('cases').hidden)return;const input=f.elements.namedItem('inspectionPlace');if(input.value){say('既存の施検場所は保持します。');return;}if(!window.confirm('原本で、この場所が施検場所であることを確認しましたか？：'+x.value))return;input.value=x.value;input.dispatchEvent(new Event('input',{bubbles:true}));say('施検場所を空欄に入れました。案件は未保存です。');});}
 $('request-result').append(wrap);}
 if(n&&!previewOnly){dirty=true;syncRequestTitle();}checkStoredPlannedDate();return n;
}
$('read-request').onclick=()=>readRequestCandidates();
$('request-pdf').addEventListener('change',()=>{clearRequestDraft(true);$('request-result').replaceChildren();},true);
$('request-text').addEventListener('input',()=>document.getElementById('inspection-place-candidates')?.remove());
$('request-pdf-text').addEventListener('input',()=>document.getElementById('inspection-place-candidates')?.remove());
void startupGate.then(()=>{if(journalKnown)return resumeRemember();});

function validateCatalogSection(x,good){
 if(x==null)return {};
 const e=Object.entries(x);
 if(typeof x!=='object'||Array.isArray(x)||e.length>2000||e.some(([k,v])=>!k.trim()||k.length>480||!good(v)))throw Error('国際規定の出典形式が正しくありません。');
 return Object.fromEntries(e);
}
function mergeCargoRows(previous,next){
 const rows=new Map();
 for(const r of [...previous,...next]){
  const id=JSON.stringify([r[0],r[2],r[3]]);
  const old=rows.get(id);
  if(!old||r[5]==='目視済（原表）'||old[5]!=='目視済（原表）')rows.set(id,r);
 }
 return [...rows.values()];
}
function validateCargoIbc(x){
 return validateCatalogSection(x,v=>Array.isArray(v)&&v.length===6&&v.every(s=>typeof s==='string'&&s.length<=260)&&['17','18'].includes(v[2])&&v.slice(3).every(s=>/^\d{1,3}$/.test(s)&&Number(s)>0));
}
function validateImdgLocal(x){
 return validateCatalogSection(x,v=>typeof v==='string'&&/^\d{3}$/.test(v)&&Number(v)>=580&&Number(v)<=780);
}
function validateCargoImdg(x){
 if(x==null)return {};
 const e=Object.entries(x);
 if(typeof x!=='object'||Array.isArray(x)||e.length>2000||e.some(([k,v])=>!k.trim()||k.length>480||!Array.isArray(v)||v.length!==5||v.some(z=>typeof z!=='string'||z.length>200)||!/^\d{4}$/.test(v[0])||!/^\d{3}$/.test(v[2])||Number(v[2])<580||Number(v[2])>750))throw Error('IMDG出典の形式が正しくありません。');
 return Object.fromEntries(e);
}
function validateCargoProfiles(x){
 if(x==null)return {};
 const entries=Object.entries(x);
 if(typeof x!=='object'||Array.isArray(x)||entries.length>2000||entries.some(([k,a])=>!k.trim()||k.length>480||!Array.isArray(a)||a.length!==7||a.some(v=>typeof v!=='string'||v.length>250)||!/^\d{4}$/.test(a[5])||(a[1]&&!/^\d{2,7}-\d{2}-\d$/.test(a[1]))))throw Error('公的資料の品目情報の形式が正しくありません。');
 return Object.fromEntries(entries);
}
function validateCargoDetail(x){
 if(x==null)return {};
 const entries=Object.entries(x);
 if(typeof x!=='object'||Array.isArray(x)||entries.length>2000||entries.some(([k,a])=>!/^検索Excel データベース [1-9][0-9]{0,4}行$/.test(k)||!Array.isArray(a)||a.length!==5||a.some(v=>typeof v!=='string'||v.length>250)))throw Error('品目詳細の形式が正しくありません。');
 return Object.fromEntries(entries);
}
function validateReferenceBodies(x, refs){
 if(x==null)return [];
 const keys=new Set(refs.map(r=>JSON.stringify([r[0],r[2]])));
 if(!Array.isArray(x)||x.length>900)throw Error('原文本文の形式が正しくありません。');
 const seen=new Set();let total=0;
 for(const r of x){
   if(!Array.isArray(r)||r.length!==4||r.some(v=>typeof v!=='string'||!v.trim())||
      r[0].length>480||r[1].length>480||r[2].length>18000||r[3].length>480)throw Error('原文本文の形式が正しくありません。');
   const k=JSON.stringify(r.slice(0,2));if(!keys.has(k)||seen.has(k))throw Error('原文本文の資料・出典が重複または未登録です。');
   seen.add(k);total+=enc.encode(r[2]).length;if(total>1600000)throw Error('原文本文の保存容量を超えています。');
 }
 if(total>1600000)throw Error('原文本文の保存容量を超えています。');
 return x;
}
function referenceBody(pack,r){
 return pack?.referenceBodies?.find(a=>a[0]===r[0]&&a[1]===r[2]);
}
// One verified correction, identified by complete reference-row hashes (title, source, body, citation).
// No source text is embedded. All other disagreements remain hard conflicts.
const referenceBodyCorrection=Object.freeze({old:'291f0e7d30e59c6838fdd782ed45b4e73d7d602e41c6c21f02a15c55e9a544aa',next:'59e6b5fcad4f3dac506d84854cf2f3c3070682b8fe1a2eaff014c9c9c28ea4e3'});
const referenceBodyHash=async row=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(JSON.stringify(row)))),n=>n.toString(16).padStart(2,'0')).join('');
async function mergeReferenceBodies(oldRows,newRows){
 const byKey=new Map(oldRows.map(r=>[JSON.stringify(r.slice(0,2)),r]));
 for(const r of newRows){
  const k=JSON.stringify(r.slice(0,2));
  if(!byKey.has(k))byKey.set(k,r);
  else if(JSON.stringify(r)!==JSON.stringify(byKey.get(k))){
   const prior=byKey.get(k),[a,b]=await Promise.all([referenceBodyHash(prior),referenceBodyHash(r)]);
   if(a===referenceBodyCorrection.old&&b===referenceBodyCorrection.next)byKey.set(k,r);
   else if(a===referenceBodyCorrection.next&&b===referenceBodyCorrection.old)continue;
   else throw Error('同じ資料・出典に異なる原文本文があります。既存データは変更していません。');
  }
 }
 return [...byKey.values()];
}
function validateReferenceOriginals(x){
 if(x==null)return [];
 if(!Array.isArray(x)||x.length>900||x.some(a=>!Array.isArray(a)||a.length!==4||!a.every(s=>typeof s==='string'&&s.trim()&&s.length<=480)))throw Error('規格原文参照の形式が正しくありません。');
 return x;
}

const parallelKey=r=>JSON.stringify(r.slice(0,2));
const plainWords=s=>s.trim().replace(/\s+/gu,' ');
function validateReferenceParallel(x,bodies){
 if(x==null)return [];
 const expected=new Map(bodies.map(r=>[parallelKey(r),r[2]])), seen=new Set();
 let bytes=0;
 if(!Array.isArray(x)||x.length>900)throw Error('参考仮訳の形式が正しくありません。');
 for(const r of x){
  if(!Array.isArray(r)||r.length!==4||r.some(v=>typeof v!=='string'||!v.trim())||r[0].length>480||r[1].length>480||r[2].length>18000||r[3].length>24000)throw Error('参考仮訳の形式が正しくありません。');
  const k=parallelKey(r), raw=expected.get(k);
  if(!raw||seen.has(k)||plainWords(raw)!==plainWords(r[2])||r[2].split(/\r?\n/u).filter(l=>l.trim()).length!==r[3].split(/\r?\n/u).filter(l=>l.trim()).length)throw Error('参考仮訳と原文の対応を確認できません。');
  seen.add(k);bytes+=enc.encode(r[2]+r[3]).length;if(bytes>1800000)throw Error('参考仮訳の容量を超えています。');
 }
 if(bytes>1800000)throw Error('参考仮訳の容量を超えています。');
 return x;
}
function mergeReferenceParallel(prior,next){
 const result=new Map(prior.map(r=>[parallelKey(r),r]));
 for(const r of next){
  const k=parallelKey(r);
  if(result.has(k)&&JSON.stringify(r)!==JSON.stringify(result.get(k)))throw Error('同じ資料・出典の参考仮訳が異なります。既存データは変更していません。');
  result.set(k,r);
 }
 return [...result.values()];
}

function validateReferenceSourceLinks(x,refs){
 if(x==null)return [];
 const keys=new Set(refs.map(r=>JSON.stringify([r[0],r[2]]))),seen=new Set();
 if(!Array.isArray(x)||x.length>900)throw Error('原典リンクの形式が正しくありません。');
 for(const r of x){
  if(!Array.isArray(r)||r.length!==5||r.slice(0,3).some(v=>typeof v!=='string'||!v.trim())||!/^libfile_[a-f0-9]{32}$/u.test(r[2])||!Array.isArray(r[3])||!r[3].length||r[3].length>30||r[3].some(v=>!Number.isInteger(v)||v<1||v>5000)||new Set(r[3]).size!==r[3].length||typeof r[4]!=='string'||!/^([a-f0-9]{64})$/u.test(r[4]))throw Error('原典リンクの形式が正しくありません。');
  const k=parallelKey(r);
  if(!keys.has(k)||seen.has(k))throw Error('原典リンクの資料・出典が重複または未登録です。');
  seen.add(k);
 }
 return x;
}
const privatePdfUrls=new Map();
let privatePdfReader=null;
function clearPrivatePdfs(){
 privatePdfReader?.remove();privatePdfReader=null;
 for(const u of privatePdfUrls.values())URL.revokeObjectURL(u);
 privatePdfUrls.clear();
}
window.addEventListener('pagehide',clearPrivatePdfs);
function openPrivatePdfPage(url,page,trigger){
 privatePdfReader?.remove();
 const doc=trigger.ownerDocument;
 const dlg=doc.createElement('dialog');dlg.setAttribute('aria-label','原典PDF '+page+'ページ');
 Object.assign(dlg.style,{width:'min(76rem, calc(100% - 2rem))',padding:'0.75rem'});
 const close=doc.createElement('button');close.type='button';close.textContent='閉じる';close.onclick=()=>dlg.close();
 const link=doc.createElement('a');link.href=url+'#page='+page;link.target='_blank';link.rel='noopener noreferrer';link.textContent='PDF '+page+'ページを別タブで開く';
 const frame=doc.createElement('iframe');frame.src=link.href;frame.title='原典PDF '+page+'ページ';Object.assign(frame.style,{display:'block',border:'0',width:'100%',height:'75dvh',marginTop:'.5rem'});
 dlg.append(close,doc.createTextNode(' '),link,frame);doc.body.append(dlg);privatePdfReader=dlg;
 dlg.addEventListener('close',()=>{dlg.remove();if(privatePdfReader===dlg)privatePdfReader=null;if(trigger.isConnected)trigger.focus();});
 dlg.showModal();close.focus();
}
function addPrivateSourceLink(parent,entry){
 const doc=parent.ownerDocument,paragraph=doc.createElement('p'),link=doc.createElement('a');
 const destination=new URL('https://chatgpt.com/library');
 destination.searchParams.set('file_id',entry[2]);
 destination.searchParams.set('account_id','personal');
 link.href=destination.toString();link.target='_blank';link.rel='noopener noreferrer';link.textContent='元PDFを確認（ChatGPTのライブラリ）';
 const picker=doc.createElement('input');picker.type='file';picker.accept='application/pdf,.pdf';picker.hidden=true;
 const feedback=doc.createElement('small');feedback.role='status';
 let page=null,trigger=null;
 for(const n of entry[3]){
  const button=doc.createElement('button');button.type='button';button.textContent='原典PDF '+n+'ページを開く';
  button.onclick=()=>{
   if(!key||!state)return;
   const u=privatePdfUrls.get(entry[4]);if(u){openPrivatePdfPage(u,n,button);return;}
   page=n;trigger=button;picker.click();
  };
  paragraph.append(button,doc.createTextNode(' '));
 }
 picker.onchange=async()=>{
  const file=picker.files?.[0],active=key;picker.value='';
  if(!file||!active||!file.size)return;
  const targetPage=page,targetTrigger=trigger;
  if(file.size>40*1024*1024){feedback.textContent='このPDFは40 MBを超えているため確認できません。';return;}
  try{
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('');
   if(active!==key||!state||!targetTrigger?.isConnected)return;
   if(digest!==entry[4]){feedback.textContent='登録した原典と一致しません。元のPDFを選んでください。';return;}
   const prior=privatePdfUrls.get(entry[4]);const u=prior??URL.createObjectURL(file);privatePdfUrls.set(entry[4],u);
   feedback.textContent='';openPrivatePdfPage(u,targetPage,targetTrigger);
  }catch{if(active===key)feedback.textContent='元PDFを確認できませんでした。';}
 };
 paragraph.append(picker,link,doc.createElement('br'),feedback);
 const source=doc.createElement('small');source.textContent='出典：'+entry[1];
 const hint=doc.createElement('small');hint.textContent=' 初回のみ元PDFを選択。本文の取り込みや送信は行いません。';
 parent.append(paragraph,source,hint);
}

const tank8Span=page=>{
 const i=page-15,r=Math.floor(i/17)*25+1,c=(i%17)*25+1;
 return [r,c,Math.min(25,416-r),Math.min(25,416-c)];
};
function validateTank8Matrix(x){
 if(x==null)return null;
 const fail=()=>{throw Error('第8版の組み合わせデータを確認できません。');};
 if(typeof x!=='object'||x.edition!==8||
    typeof x.source!=='string'||!/^[a-f0-9]{64}$/u.test(x.source)||
    !Array.isArray(x.products)||x.products.length>415||!Array.isArray(x.blocks)||x.blocks.length>289)fail();
 const names=new Map(),seen=new Set();
 for(const row of x.products){
  if(!Array.isArray(row)||row.length!==2||!Number.isInteger(row[0])||row[0]<1||row[0]>415||
     names.has(row[0])||typeof row[1]!=='string'||!row[1].trim()||row[1].length>100||/[\x00-\x1F]/.test(row[1]))fail();
  names.set(...row);
 }
 for(const b of x.blocks){
  if(!Array.isArray(b)||b.length!==2||!Number.isInteger(b[0])||b[0]<15||b[0]>303||seen.has(b[0])||!Array.isArray(b[1]))fail();
  seen.add(b[0]);
  const [r,c,h,w]=tank8Span(b[0]);if(b[1].length!==h)fail();
  for(let j=0;j<w;j++)if(!names.has(c+j))fail();
  for(let i=0;i<h;i++){
   const line=b[1][i];
   if(!names.has(r+i)||typeof line!=='string'||line.length>149)fail();
   const cells=line.split(' ');
   if(cells.length!==w||cells.some(v=>!(/^(?:[A-Z]{1,3}|[0-9]{1,2}|[.~])$/u).test(v)))fail();
  }
 }
 const styles=x.styles??[];
 if(!Array.isArray(styles)||styles.length>9522||(styles.length&&x.source!=='0da3a54d3ca206fc45c5cb7b8cdf9a32a251ef2866d89ebcd0e987c05a8f2978'))fail();
 const food=new Set([48,53,65,68,69,182,196,235,238,303,308,309,310,311,312,314,315,353,354,355,358,363,366]),allowedStyles=new Set(['bi','bu','plain','i','iu','u']),knownCodes=new Set('A AA B BB C CC D DD E EE F FF G GG H HH J JJ K KK L LL M MM N NN O OO P R S T U V W Y Z'.split(' ')),cells=new Map(x.blocks),keys=new Set();
 for(const row of styles){
  if(!Array.isArray(row)||row.length!==4)fail();
  const [f,t,code,style]=row,key=f+':'+t;
  if(!Number.isInteger(f)||f<1||f>415||!food.has(t)||f===t||keys.has(key)||typeof code!=='string'||!knownCodes.has(code)||!allowedStyles.has(style))fail();
  const page=15+Math.floor((f-1)/25)*17+Math.floor((t-1)/25),block=cells.get(page);
  if(!block||block[(f-1)%25].split(' ')[(t-1)%25]!=='~')fail();
  keys.add(key);
 }
 const annotations=x.annotations??[],annKeys=new Set();
 if(!Array.isArray(annotations)||annotations.length>1024||(annotations.length&&x.source!=='0da3a54d3ca206fc45c5cb7b8cdf9a32a251ef2866d89ebcd0e987c05a8f2978'))fail();
 const holdKinds=new Set(['handwritten-circle','faint-handwritten-circle','other-unresolved-annotation']);
 for(const row of annotations){
  if(!Array.isArray(row)||row.length!==4)fail();
  const [f,t,code,kind]=row,k=f+':'+t;
  if(!Number.isInteger(f)||!Number.isInteger(t)||f<1||f>415||t<1||t>415||f===t||annKeys.has(k)||!knownCodes.has(code)||!holdKinds.has(kind))fail();
  const p=15+Math.floor((f-1)/25)*17+Math.floor((t-1)/25),block=cells.get(p);
  if(!block||block[(f-1)%25].split(' ')[(t-1)%25]!==code)fail();
  annKeys.add(k);
 }
 return {edition:8,source:x.source,products:x.products,blocks:x.blocks,...(styles.length?{styles}:{}),...(annotations.length?{annotations}:{})};
}
function mergeTank8Matrix(a,b){
 if(!a||!b)return a||b;
 if(a.source!==b.source)throw Error('第8版の原本が一致しないため、既存データは変更しません。');
 const combine=(x,y)=>{
  const m=new Map(x);
  for(const [k,v] of y){
   if(m.has(k)&&JSON.stringify(m.get(k))!==JSON.stringify(v))throw Error('第8版の照合済みデータが一致しないため、既存データは変更しません。');
   m.set(k,v);
  }
  return [...m].sort((u,v)=>u[0]-v[0]);
 };
 const styles=new Map();
 for(const row of [...(a.styles||[]),...(b.styles||[])]){
  const key=row[0]+':'+row[1];
  if(styles.has(key)&&JSON.stringify(styles.get(key))!==JSON.stringify(row))throw Error('第8版の書体照合結果が一致しないため、既存データは変更しません。');
  styles.set(key,row);
 }
 const annotations=new Map();
 for(const row of [...(a.annotations||[]),...(b.annotations||[])]){
  const key=row[0]+':'+row[1];
  if(annotations.has(key)&&JSON.stringify(annotations.get(key))!==JSON.stringify(row))throw Error('原表の注記照合結果が一致しないため、既存データは変更しません。');
  annotations.set(key,row);
 }
 return validateTank8Matrix({edition:8,source:a.source,products:combine(a.products,b.products),blocks:combine(a.blocks,b.blocks),...(styles.size?{styles:[...styles.values()].sort((u,v)=>u[0]-v[0]||u[1]-v[1])}:{}),...(annotations.size?{annotations:[...annotations.values()].sort((u,v)=>u[0]-v[0]||u[1]-v[1])}:{})});
}

function validateApiTranslations(x,refs){
 if(x==null)return [];
 if(!Array.isArray(x)||x.length>600)throw Error('API参考仮訳の形式が正しくありません。');
 const validKeys=new Set(refs.filter(r=>standardFamily(r[0])?.id==='api').map(r=>JSON.stringify([r[0],r[2]])));
 const seen=new Set();let size=0;
 for(const r of x){
  if(!Array.isArray(r)||r.length!==4||r.some(v=>typeof v!=='string'||!v.trim())||
    r[2].length>18000||r[3].length>480||!/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(r[2]))throw Error('API参考仮訳の形式が正しくありません。');
  const k=parallelKey(r);
  if(seen.has(k)||!validKeys.has(k))throw Error('API参考仮訳の出典が重複または未登録です。');
  seen.add(k);size+=enc.encode(r[2]).length;
 }
 if(size>1000000)throw Error('API参考仮訳の保存容量を超えています。');
 return x;
}
function validateReferencePack(x){
 const valid=(r,n)=>Array.isArray(r)&&r.length===n&&r.every(v=>typeof v==='string'&&v.length<=480)&&r[0].trim();
 if(!x||x.format!=='skss-reference-pack/1'||!Array.isArray(x.cargo)||x.cargo.length>2000||
    !Array.isArray(x.references)||x.references.length>900||
    !x.cargo.every(r=>valid(r,12)&&r[2]+r[3]&&['目視済（原表）','目視未確認','機械照合・目視未確認'].includes(r[5]))||
    !x.references.every(r=>valid(r,4)&&r[2].trim()))throw Error('SKSS用の資料移行パックではありません。');
 const tankSource=x.tankSource??'';
 if(typeof tankSource!=='string'||(tankSource&&!/^libfile_[a-f0-9]{32}$/.test(tankSource)))throw Error('原本の参照先が正しくありません。');
 const pages=Object.entries(x.tankPages??{});
 if(pages.length>8||pages.some(([k,b])=>!/^(?:[2-9][0-9]|10[0-3])$/.test(k)||typeof b!=='string'||b.length>175000||!/^UklGR[A-Za-z0-9+/=]+$/.test(b)||atob(b.slice(0,16)).slice(8,12)!=='WEBP'))throw Error('原表の画像形式が正しくありません。');
 const bodies=validateReferenceBodies(x.referenceBodies,x.references);
 return {format:x.format,cargo:x.cargo,references:x.references,referenceOriginals:validateReferenceOriginals(x.referenceOriginals),referenceBodies:bodies,referenceParallel:validateReferenceParallel(x.referenceParallel,bodies),tank8Matrix:validateTank8Matrix(x.tank8Matrix),apiTranslations:validateApiTranslations(x.apiTranslations,x.references),referenceSourceLinks:validateReferenceSourceLinks(x.referenceSourceLinks,x.references),tankSource,tankPages:Object.fromEntries(pages),tankChart:validateTextChart(x.tankChart),cargoDetail:validateCargoDetail(x.cargoDetail),cargoProfiles:validateCargoProfiles(x.cargoProfiles),cargoImdg:validateCargoImdg(x.cargoImdg),cargoIbc:validateCargoIbc(x.cargoIbc),imdgLocal:validateImdgLocal(x.cargoImdgLocalPages??x.imdgLocal)};
}
function clearReferenceView(){
 $('private-unit-table').replaceChildren();$('private-unit-table').hidden=true;$('private-unit-status').hidden=true;
 $('local-reference-import').value='';$('local-reference-search').value='';$('local-standard-search').value='';$('local-standard-results').replaceChildren();$('official-standard-index')?.replaceChildren();$('local-standard-family').value='all';refStandardFilter='all';$('local-standard-count').textContent='';$('local-insurance-results').replaceChildren();$('local-insurance-count').textContent='';
 $('local-reference-status').textContent='';$('local-reference-count').textContent='';
 $('local-reference-results').replaceChildren();$('local-reference-choice').replaceChildren();$('local-reference-choice').disabled=true;$('local-reference-choice-label').hidden=true;referenceChoices=[];renderTankSource(true);
}

const publicCargoProfiles={"Methanol":{"ja":"メタノール","cas":"67-56-1","data":["メチルアルコール／木精アルコール／Methyl alcohol","アルコール臭","無色透明の液体"],"source":"Methanex SDS §1","url":"https://www.methanex.com/wp-content/uploads/UL-METHANEX-JP_Japan_JP_01.25.2024.pdf#page=1"},"Caprolactam":{"ja":"カプロラクタム","cas":"105-60-2","data":["ε-カプロラクタム／2-オキソヘキサメチレンイミン","不快な特異臭","白色の結晶または薄片"],"source":"NIOSH Pocket Guide","url":"https://www.cdc.gov/NIOSH/NPG/npgd0097.html"},"Carbon Black":{"ja":"カーボンブラック","cas":"1333-86-4","data":["","無臭","黒色のペレットまたは微細粉末"],"source":"国際化学物質安全性カード ICSC 0471","url":"https://chemicalsafety.ilo.org/dyn/icsc/showcard.display?p_card_id=0471&p_lang=ja&p_version=2"}};
let referenceChoices=[];
function preferredCargoFactors(r){
 const excel=r[2]?'ケミカル検索 Ver.1.1｜'+r[2]:'';
 const word=r[3]?'協会Word原表｜'+r[3].split(/・(?:紙面|変換PDF)/u)[0]:'';
 const checked=r[5]==='目視済（原表）';
 const have=x=>typeof x==='string'&&x.trim()!==''&&!/^[-–—―－−]+$/.test(x.trim());
 const allowExcel=!word||checked;
 const heads=['△SG/℃','△Vol/℃',excel||!checked?'Density@15℃':'SG 15/4℃'];
 if(!have(r[8])&&checked&&have(r[11]))heads[2]='SG 15/4℃';
 const values=[],src=new Map();
 const item=(idx,value,label)=>{
  values[idx]=value;
  if(!label)return;
  if(!src.has(label))src.set(label,[]);
  src.get(label).push(heads[idx]);
 };
 for(const [idx,wi,ei] of [[0,9,6],[1,10,7]]){
  if(word&&checked&&have(r[wi]))item(idx,r[wi],word);
  else if(allowExcel&&excel&&have(r[ei]))item(idx,r[ei],excel);
  else if(word&&!checked)item(idx,'原表照合中',word+'（数値未確認）');
  else item(idx,'記載なし');
 }
 if(heads[2]==='SG 15/4℃'){
   if(word&&checked&&have(r[11]))item(2,r[11],word);
   else item(2,'記載なし');
 }else if(excel&&have(r[8]))item(2,r[8],excel);
 else item(2,'記載なし');
 return {heads,values,sources:[...src].map(([source,fields])=>fields.join('・')+'：'+source)};
}
function drawReferenceChoice(){
 const out=$('local-reference-results'),choice=$('local-reference-choice');
 out.replaceChildren();
 if(!state||!key||choice.value==='')return;
 const e=referenceChoices[Number(choice.value)];if(!e)return;
 const make=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 const li=make('li');li.append(make('strong',e.title));
 const m=e.coeff;
 if(m){
   const t=make('table'),hr=t.insertRow();
   t.className='cargo-factor-table';
   for(const l of m.heads){const th=make('th',l);th.scope='col';hr.append(th);}
   const row=t.insertRow();
   for(const v of m.values)row.insertCell().textContent=v;
   const foot=make('tfoot'),source=foot.insertRow().insertCell();
   source.colSpan=m.heads.length;source.className='cargo-factor-source';
   if(m.sources.length){source.append(make('strong','出典'));for(const line of m.sources)source.append(make('div',line));}
   else source.textContent='出典：記載なし';
   t.append(foot);li.append(t);
 }else{
   li.append(make('p',e.lines[0]||'表示できる係数はありません。'));
 }
 if(e.detail){
   const d=make('details');d.className='cargo-card';d.append(make('summary','品目詳細'));
   const card=make('div');card.className='cargo-card-body';
   const title=make('div',e.profile?.ja?e.profile.ja+' / '+e.title:e.title);title.className='cargo-card-name';
   title.append(make('small',e.profile?.cas?'CAS '+e.profile.cas:'CAS 未確認'));
   card.append(title);
   const addGroup=(title,rows,src)=>{
     const box=make('section');box.className='cargo-card-group';box.append(make('h4',title));
     const list=make('dl');
     for(const [k,v] of rows){const cell=make('div');cell.append(make('dt',k),make('dd',v||'未確認'));list.append(cell);}
     box.append(list);
     if(src)box.append(src);
     card.append(box);
   };
   const link=(label,href)=>{const a=make('a',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;};
   const sources=make('small');
   if(e.profile){
     sources.append(link(e.profile.source,e.profile.url));
     if(e.title==='Methanol')sources.append(document.createTextNode(' / '),link('SDS §9',e.profile.url.replace('#page=1','#page=6')));
   }
   addGroup('品名・性状',[['別名',e.detail[0]],['外観',e.detail[2]],['におい',e.detail[1]]],e.profile?sources:make('small','性状の出典：未照合'));
   if(e.imdg){
     const [un,psn,pdf,appearance,odor]=e.imdg;
     const citation=link('IMO IMDG 42-24｜第17欄・PDF '+pdf+'頁','https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.556%28108%29.pdf#page='+pdf);
     const src=make('small');src.append(citation);
     if(e.imdgLocal)src.append(document.createTextNode(' ／ IMDG添付版 PDF '+e.imdgLocal+'頁'));
     addGroup('IMDG 性状欄（包装危険物・参考）',[['表の品名',psn],['国連番号','UN '+un],['外観',appearance],['におい',odor]],src);
   }
   if(e.ibc){
     const [indexName,product,ch,pdf,userPdf,printed]=e.ibc;
     const src=make('small');
     src.append(link('IMO公表決議 第19章・PDF '+pdf+'頁','https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.460%28101%29.pdf#page='+pdf),document.createTextNode(' ／ IBC添付版 PDF '+userPdf+'頁（付属書 '+printed+'頁）'));
     addGroup('IBC 品名索引（ばら積み・参考）',[['索引名',indexName],['掲載品名',product],['参照先','第'+ch+'章']],src);
   }
   addGroup('採取情報（台帳記載）',[['採取器',e.detail[3]],['採取容器',e.title==='Methanol'&&/ポリエチレン|ﾎﾟﾘｴﾁﾚﾝ/u.test(e.detail[4]||'')?e.detail[4]+'（ポリエチレン：SDS §10と要照合）':e.detail[4]]],(e.detail[3]||e.detail[4])?make('small','出典：ケミカル検索 Ver.1.1｜'+e.lines[1]):null);
   d.append(card);li.append(d);
 }
 out.append(li);
}
function renderLocalReferences(){
 const out=$('local-reference-results'),note=$('local-reference-count'),choice=$('local-reference-choice');
 out.replaceChildren();choice.replaceChildren();choice.disabled=true;$('local-reference-choice-label').hidden=true;referenceChoices=[];
 if(!state||!key){renderTankSource(true);return;}
 let p;
 if(state.referencePack)try{p=validateReferencePack(state.referencePack);}catch{note.textContent='保存した資料を開けません。ホームの「端末のデータをバックアップ」から取り込み直してください。';}
 renderTankSource();
 const words=norm($('local-reference-search').value).split(/\s+/).filter(Boolean);
 if(!words.length){note.textContent=p?'品名・別名の一部を入力してください。':'品名・別名の一部を入力してください。';return;}
 const alias={methanol:'メタノール',toluene:'トルエン',isohexane:'イソヘキサン','iso hexane':'イソヘキサン'};
 const display=p?[
  ...mergeCargoRows([],p.cargo).map(r=>({title:r[0],match:[r[0],r[1],alias[norm(r[0])]||'',p.cargoDetail?.[r[2]]?.[0]||''].join(' '),detail:[...(p.cargoDetail?.[r[2]]||['','','','',''])],
  coeff:preferredCargoFactors(r),
  lines:[r[1],r[2],r[3]]}))]:[];
 for(const e of display){
   const imdg=p?.cargoImdg;if(imdg&&Object.hasOwn(imdg,e.title))e.imdg=imdg[e.title];
   const ibc=p?.cargoIbc;if(ibc&&Object.hasOwn(ibc,e.title))e.ibc=ibc[e.title];
   const pg=p?.imdgLocal;if(pg&&Object.hasOwn(pg,e.title))e.imdgLocal=pg[e.title];
   const catalog=p?.cargoProfiles;
   const a=catalog&&Object.hasOwn(catalog,e.title)?catalog[e.title]:null;
   if(!a)continue;
   const [ja,cas,aliases,odor,appearance,id,date]=a;
   e.profile={ja,cas,source:'ILO/WHO ICSC '+id+(date?'（'+date+'）':''),url:'https://chemicalsafety.ilo.org/dyn/icsc/showcard.display?p_card_id='+id+'&p_lang=ja&p_version=2'};
   e.detail=[aliases,odor,appearance,...e.detail.slice(3)];
   e.match+=' '+ja+' '+aliases;
 }
 for(const [title,profile] of Object.entries(publicCargoProfiles)){
   const found=display.find(e=>norm(e.title)===norm(title));
   const terms=[profile.ja,profile.data[0]].join(' ');
   if(found){found.profile=profile;found.match+=' '+terms;found.detail=[...profile.data,...(found.detail||[]).slice(3), '', ''].slice(0,5);}
   else display.push({title,match:title+' '+terms,profile,detail:[...profile.data,'',''],lines:['係数は台帳に未登録です。']});
 }
 const hits=display.filter(e=>words.every(w=>norm(e.match).includes(w)));
 note.textContent=hits.length?hits.length+'件'+(hits.length>40?'（先頭40件）':''):(p?'一致する候補がありません。':'候補がありません。参考資料の取込はホームの「端末のデータをバックアップ」から行えます。');
 if(!hits.length)return;
 referenceChoices=hits.slice(0,40);
 if(referenceChoices.length===1){
   const prompt=option('','候補を選んでください');prompt.disabled=true;choice.append(prompt);
 }
 for(const [i,e] of referenceChoices.entries())choice.append(option(String(i),e.title));
 choice.selectedIndex=referenceChoices.length===1?0:-1;
 choice.size=Math.min(5,Math.max(2,choice.options.length));
 choice.disabled=false;$('local-reference-choice-label').hidden=false;
}
$('local-reference-search').addEventListener('input',renderLocalReferences);
$('local-reference-search').addEventListener('keydown',e=>{
 if(e.key!=='ArrowDown'&&e.key!=='Enter')return;
 const c=$('local-reference-choice');if(c.disabled||!referenceChoices.length)return;
 e.preventDefault();c.value='0';c.focus();drawReferenceChoice();
});
$('local-reference-choice').addEventListener('change',drawReferenceChoice);
$('local-reference-add').onclick=()=>$('local-reference-import').click();
$('local-reference-import').onchange=async()=>{
 const f=$('local-reference-import').files[0], active=key;
 if(!f||busy||!state||!active)return;
 busy=true;
 try{
   const kind=await referenceInputKind(f);
   if(key!==active||!state)return;
   if(kind==='chart')throw Error('旧版のTank Cleaning Guide原本は現在の参考資料に登録できません。');
   if(f.size>2000000)throw Error('資料更新用JSONが大きすぎます（2,000,000バイトまで）。既存データは変更していません。');
   const p=validateReferencePack(JSON.parse((await f.text()).replace(/^\uFEFF/,'')));
   if(key!==active||!state)return;
   const prior=state.referencePack?validateReferencePack(state.referencePack):{cargo:[],references:[]};
   const unique=(a,b)=>[...new Map([...a,...b].map(r=>[JSON.stringify(r),r])).values()];
   const priorState=state;
   const mergedBodies=await mergeReferenceBodies(prior.referenceBodies||[],p.referenceBodies);
   if(key!==active||state!==priorState)return;
   const merged=validateReferencePack({format:p.format,tankSource:prior.tankSource||p.tankSource,tankPages:{...p.tankPages,...prior.tankPages},tankChart:mergeTankChart(prior.tankChart,p.tankChart),cargoDetail:{...prior.cargoDetail,...p.cargoDetail},cargoProfiles:{...prior.cargoProfiles,...p.cargoProfiles},cargoImdg:{...prior.cargoImdg,...p.cargoImdg},cargoIbc:{...prior.cargoIbc,...p.cargoIbc},imdgLocal:{...prior.imdgLocal,...p.imdgLocal},cargo:mergeCargoRows(prior.cargo,p.cargo),references:unique(prior.references,p.references),referenceOriginals:unique(prior.referenceOriginals||[],p.referenceOriginals),referenceBodies:mergedBodies,referenceParallel:mergeReferenceParallel(prior.referenceParallel||[],p.referenceParallel),tank8Matrix:mergeTank8Matrix(prior.tank8Matrix,p.tank8Matrix),apiTranslations:mergeReferenceParallel(prior.apiTranslations||[],p.apiTranslations),referenceSourceLinks:mergeReferenceParallel(prior.referenceSourceLinks||[],p.referenceSourceLinks)});
   if(JSON.stringify(merged.cargo)===JSON.stringify(prior.cargo)&&merged.references.length===prior.references.length&&merged.tankSource===(prior.tankSource||'')&&Object.keys(merged.tankPages).length===Object.keys(prior.tankPages||{}).length&&JSON.stringify(merged.tankChart)===JSON.stringify(prior.tankChart||null)&&JSON.stringify(merged.cargoDetail)===JSON.stringify(prior.cargoDetail||{})&&JSON.stringify(merged.cargoProfiles)===JSON.stringify(prior.cargoProfiles||{})&&JSON.stringify(merged.cargoImdg)===JSON.stringify(prior.cargoImdg||{})&&JSON.stringify(merged.cargoIbc)===JSON.stringify(prior.cargoIbc||{})&&JSON.stringify(merged.imdgLocal)===JSON.stringify(prior.imdgLocal||{})&&JSON.stringify(merged.referenceOriginals)===JSON.stringify(prior.referenceOriginals||[])&&JSON.stringify(merged.referenceBodies)===JSON.stringify(prior.referenceBodies||[])&&JSON.stringify(merged.tank8Matrix)===JSON.stringify(prior.tank8Matrix||null)&&JSON.stringify(merged.apiTranslations)===JSON.stringify(prior.apiTranslations||[])&&JSON.stringify(merged.referenceParallel)===JSON.stringify(prior.referenceParallel||[])&&JSON.stringify(merged.referenceSourceLinks)===JSON.stringify(prior.referenceSourceLinks||[])){
     $('local-reference-status').textContent='この資料はすでに取り込み済みです。';
   }else{
     await save({referencePack:merged});$('local-reference-status').textContent='既存の案件と資料を残して追加しました。';
   }
   renderLocalReferences();renderStandardReferences();
   window.dispatchEvent(new Event('skss-reference-pack-changed'));
 }catch(e){if(key===active)$('local-reference-status').textContent='取り込みできませんでした。'+(e instanceof SyntaxError?'JSON形式を確認してください。':e.message);}
 finally{busy=false;$('local-reference-import').value='';}
};



const chartDigest='bb5d99957a549d3e1c88acec6121f6b2c889564609b18894828c14955196a24c';
const chartLength=11998034;
let chartUrl='';
const chartAAD=enc.encode('SKSS Tank Cleaning Guide 1974 local encrypted original v1');
function chartDb(mode,keyName,value){
 return new Promise((resolve,reject)=>{
  const q=indexedDB.open(spacePrefix+'skss-private-reference-pdf-v1',1);
  q.onupgradeneeded=()=>q.result.createObjectStore('documents');
  q.onerror=()=>reject(Error('端末の資料保存を開けません。'));
  q.onblocked=()=>reject(Error('別のタブを閉じて、開き直してください。'));
  q.onsuccess=()=>{
   const db=q.result;
   try{
    const tx=db.transaction('documents',mode),store=tx.objectStore('documents'),req=mode==='readonly'?store.get(keyName):store.put(value,keyName);
    tx.oncomplete=()=>{db.close();resolve(req.result);};tx.onerror=tx.onabort=()=>{db.close();reject(Error('端末の資料保存に失敗しました。'));};
   }catch(e){db.close();reject(e);}
  };
 });
}
function releaseChart(){
 if(chartUrl)URL.revokeObjectURL(chartUrl);chartUrl='';
 const frame=$('tank-full-preview');frame.hidden=true;frame.removeAttribute('src');
}
async function chartHash(raw){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),x=>x.toString(16).padStart(2,'0')).join('');}
async function referenceInputKind(f){
 const prefix=await f.slice(0,1024).text();
 if(/%PDF-\d[.]\d/.test(prefix))return 'chart';
 if(/\.pdf$/i.test(f.name)||f.type==='application/pdf'||f.size===chartLength)throw Error('PDFの中身を読めません。元のTank Cleaning Guide原本PDFをダウンロードし直してください。');
 return 'pack';
}
async function installChart(file){
 const active=key,slotId=vault?.s;if(!active||!slotId)return;
 if(file.size!==chartLength)throw Error('登録対象は1974年版の原本PDFです。');
 const raw=await file.arrayBuffer();
 if(await chartHash(raw)!==chartDigest)throw Error('照合した原本PDFではありません。現在の登録内容は変更していません。');
 const iv=random(12),box=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:chartAAD},active,raw);
 if(key!==active||vault?.s!==slotId)return;
 await chartDb('readwrite',slotId,{iv,box});
 if(key!==active||vault?.s!==slotId)return;
 releaseChart();chartUrl=URL.createObjectURL(new Blob([raw],{type:'application/pdf'}));renderTankSource();
}
async function restoreChart(){
 const active=key,slotId=vault?.s;if(!active||!slotId)return;
 try{
  const data=await chartDb('readonly',slotId);if(!data||!data.iv||data.box?.byteLength!==chartLength+16)return;
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.iv,additionalData:chartAAD},active,data.box);
  if(key!==active||vault?.s!==slotId||chartUrl)return;
  chartUrl=URL.createObjectURL(new Blob([raw],{type:'application/pdf'}));renderTankSource();
 }catch{}
}

function mergeTankChart(previous,next){
 if(!next)return previous;
 const legend={...next.legend},legendOriginal={...next.legendOriginal};
 for(const [k,en] of Object.entries(previous?.legendOriginal||{})){
  if(!Object.hasOwn(legend,k)||Object.hasOwn(legendOriginal,k))continue;
  const prior=previous.legend[k];
  if(prior&&prior[0]===legend[k][0]&&prior[1]===legend[k][1]&&en.length===prior[2].length){
   legend[k]=prior;legendOriginal[k]=en;
  }
 }
 return {...next,legend,legendOriginal,historicalPageNotes:next.historicalPageNotes??previous?.historicalPageNotes};
}
function validateTextChart(c){
 if(c==null)return null;
 if(!c||!Array.isArray(c.symbols)||c.symbols.length<2||c.symbols.length>80||
 !c.symbols.every(s=>typeof s==='string'&&s.length<=12)||typeof c.data!=='string'||c.data.length>60000
 ||!c.legend||typeof c.legend!=='object'||Array.isArray(c.legend)||Object.keys(c.legend).length>65)throw Error('文字版洗浄表の形式が違います。');
 const chars=atob(c.data);
 if(chars.length!==44521||Array.from(chars,s=>s.charCodeAt(0)).some(i=>i>=c.symbols.length))throw Error('文字版洗浄表の行・列が合いません。');
 for(const [k,v] of Object.entries(c.legend)){
 if(!/^[A-Z]{1,2}$/.test(k)||!Array.isArray(v)||v.length!==3||!Number.isInteger(v[0])||v[0]<104||v[0]>110||
 typeof v[1]!=='string'||v[1].length>3||!Array.isArray(v[2])||v[2].length>35||!v[2].every(s=>typeof s==='string'&&s.length<=1300))throw Error('記号凡例の形式が違います。');
 }
 if(c.legendOriginal!=null){
  if(typeof c.legendOriginal!=='object'||Array.isArray(c.legendOriginal)||Object.keys(c.legendOriginal).length>65||
     Object.entries(c.legendOriginal).some(([k,v])=>!Object.hasOwn(c.legend,k)||!Array.isArray(v)||v.length!==c.legend[k][2].length||!v.every(s=>typeof s==='string'&&s.length>0&&s.length<=1300)))throw Error('凡例の原文形式が違います。');
 }
 return c;
}
function renderTextChart(c,n){
 const out=$('tank-word-result'),from=$('tank-from'),to=$('tank-to');
 out.replaceChildren();out.hidden=true;
 const fr=Number(from.value),ds=Number(to.value);
 if(!c||!n||![fr,ds].every(k=>Number.isInteger(k)&&k>=1&&k<=211))return;
 const raw=atob(c.data),get=(r,col)=>c.symbols[raw.charCodeAt((r-1)*211+col-1)];
 const label=x=>x.options[x.selectedIndex]?.textContent||'';
 const symbol=get(fr,ds), def=Object.hasOwn(c.legend,symbol)?c.legend[symbol]:null;
 const make=(tag,t)=>{const e=document.createElement(tag);if(t)e.textContent=t;return e;};
 const pair=make('dl');pair.className='tank-selection';
 const carrier=(tag,select)=>{
   const card=make('div');card.className='tank-selection-cargo';
   const [no,english,...rest]=label(select).split(/[｜|]/u).map(v=>v.trim());
   const jp=rest.join('｜'),value=make('dd');
   card.append(make('dt',tag));
   value.append(make('strong',jp||english||no||'未選択'));
   if(english)value.append(make('small',(jp?english:'')+(/^\d+$/.test(no)?((jp?' · ':'')+'No.'+no):'')));
   card.append(value);return card;
 };
 const badge=make('div');badge.className='tank-selection-symbol';
 const value=make('dd',symbol||'記載なし');
 if(symbol)value.className='tank-symbol-large';
 badge.append(make('dt','原表の記号'),value);
 pair.append(carrier('前荷',from),carrier('次荷',to),badge);out.append(pair);
 out.append(make('p','1974年版の原表・凡例の参照用です。現行の洗浄方法や積載可否の判定には使いません。'));
 if(def){
   const original=c.legendOriginal&&Object.hasOwn(c.legendOriginal,symbol)?c.legendOriginal[symbol]:null;
   const d=make('details');d.open=true;d.append(make('summary','記号 '+def[1]+' の説明（冊子 '+(def[0]-12)+'頁・PDF '+def[0]+'頁）'));
   const section=(head,lang,lines)=>{
     const group=make('section'),ul=make('ul');ul.lang=lang;
     group.append(make('h4',head));
     for(const v of lines)ul.append(make('li',v));group.append(ul);d.append(group);
   };
   if(original)section('原文','en',original);
   section('参考仮訳','ja',def[2]);out.append(d);
 }else out.append(make('p','この記号の定義を確定できません。空欄・横棒・判読保留を判定には使いません。'));
 out.hidden=false;
}
function renderTankSource(clear=false){
 const s=$('tank-source-status'),box=$('tank-preview'),img=$('tank-preview-image'),frame=$('tank-full-preview');
 const p=!clear&&key&&state?.referencePack;
 const n=Number($('tank-match').dataset.pdfPage);
 const mapped=Number.isInteger(n)&&n>=20&&n<=103;
 img.removeAttribute('src');box.hidden=true;frame.hidden=true;frame.removeAttribute('src');
 renderTextChart(p?.tankChart,mapped?n:0);
 s.textContent=!clear&&!p?.tankChart?'文字版の原表は未登録です。ホームの「参考資料を取り込む」から最新の資料を登録してください。':'';
}
window.addEventListener('pagehide',releaseChart);

const referenceKeywordGroups=[
 ['サンプリング','sampling','採取','試料採取'],
 ['試料','サンプル','sample'],
 ['タンク洗浄','タンク清掃','tank cleaning'],
 ['英文','英語','english'],
 ['和文','日本語','和訳','仮訳','japanese'],
 ['安全データシート','sds','msds'],
 ['メタノール','methanol','メチルアルコール'],
 ['係留','mooring'],
 ['曳航','えい航','towing'],
 ['液量検定','液量計測','液量測定'],
 ['船倉','貨物倉','cargo hold']
];
const referenceSectionNorm=s=>norm(s).replace(/\s*([.／/])\s*/g,'$1').replace(/[‐‑‒–−]/g,'-');
function referenceQuery(s){
 return referenceSectionNorm(s).replace(/§+\s*(?=\d)/g,' ').split(/[\s、,]+/).filter(Boolean).map(w=>{
  const set=referenceKeywordGroups.find(a=>a.includes(w));
  return {w,terms:set||[w]};
 });
}
function scoreStandardReference(r,original,words){
 if(!Array.isArray(r)||r.length!==4||!r.every(v=>typeof v==='string'))return -1;
 const [base,topic,src,notes]=r.map(referenceSectionNorm);
 const family=standardFamily(r[0]);
 const name=family?base+' '+referenceSectionNorm(standardDisplay(family))+' '+standardKeys(r[0]).join(' '):base;
 const body=notes+' '+referenceSectionNorm(original?.[2]||'');
 const score=t=>name.includes(t)?10:topic.includes(t)?7:src.includes(t)?5:body.includes(t)?3:0;
 let sum=0;
 for(const {w,terms} of words){
  const highest=Math.max(score(w)+ (score(w)?4:0),...terms.map(score));
  if(!highest)return -1;
  sum+=highest;
 }
 return sum;
}
const isInsuranceReference=title=>/^(?:保険[：:]|貨物賠償責任保険|運送業者受託貨物賠償責任保険|海上保険|貨物保険|運送保険|Institute Cargo Clauses)/iu.test(String(title??''));
let refWorkCategory='all',refWorkMore=40;
const refWorkLabels={all:'すべて',chemical:'ケミカル',oil:'オイル',marine:'マリン',bulk:'バルク',shared:'共通・分類保留'};
const standardsCatalog=[
 {id:'astm',code:'ASTM',en:'ASTM International',ja:'ASTM規格',family:/^(?:ASTM\b|(?:Petroleum Measurement Tables|石油計量表).*?\bASTM\b)/iu,
  aliases:'ASTM 規格 石油 手動採取 サンプリング 体積補正 D4057 D1250 D5854 D5842',keys:['oil','chemical'],url:'https://www.astm.org/'},
 {id:'api',code:'API MPMS',en:'Manual of Petroleum Measurement Standards',ja:'石油計量規格（参考訳名）',family:/^(?:API\s+MPMS|API(?=\s+\d)|Manual of Petroleum Measurement Standards|石油計量規格)(?=$|[^a-z])/iu,
  aliases:'API MPMS American Petroleum Institute 石油計量 米国石油協会',keys:['oil','chemical'],url:'https://www.api.org/products-and-services/standards'},
 {id:'gomo',code:'GOMO',en:'Guidelines for Offshore Marine Operations',ja:'洋上海事作業ガイドライン（参考訳名）',family:/^(?:GOMO\b|(?:Guidelines for|Global) Offshore Marine Operations\b|洋上海事作業ガイドライン)/iu,
  aliases:'GOMO 洋上海事作業 オフショア 海洋作業 ガイドライン',keys:['marine'],url:'https://www.g-omo.info/'},
 {id:'imdg',code:'IMDG Code',en:'International Maritime Dangerous Goods Code',ja:'国際海上危険物規程',family:/^(?:IMDG\b|International Maritime Dangerous Goods\b|国際海上危険物規程)/iu,
  aliases:'IMDG 包装危険物 危険物 海上運送 国連番号 UN',keys:['chemical','marine'],url:'https://www.imo.org/en/ourwork/safety/pages/dangerousgoods-default.aspx'},
 {id:'css',code:'CSS Code',en:'Code of Safe Practice for Cargo Stowage and Securing',ja:'貨物の積付けと固縛に関する安全実施基準',family:/^(?:CSS\b|Code of Safe Practice for Cargo Stowage and Securing\b|貨物の積付けと固縛に関する安全実施基準)/iu,
  aliases:'CSS 固縛 積付 ラッシング securing stowage cargo securing',keys:['marine','bulk'],url:'https://www.imo.org/en/ourwork/safety/pages/css-code.aspx'},
 {id:'ibc',code:'IBC Code',en:'International Code for the Construction and Equipment of Ships Carrying Dangerous Chemicals in Bulk',ja:'国際バルクケミカルコード',family:/^(?:IBC\b|International (?:Bulk Chemical Code|Code for the Construction and Equipment of Ships Carrying Dangerous Chemicals in Bulk)\b|国際バルクケミカルコード)/iu,
  aliases:'IBC 危険化学品 ばら積み液体化学薬品 バルクケミカル chemical tanker',keys:['chemical','marine'],url:'https://www.imo.org/en/ourwork/safety/pages/ibc-code.aspx'},
 {id:'csc',code:'CSC',en:'International Convention for Safe Containers',ja:'安全なコンテナに関する国際条約',family:/^(?:CSC\b|International Convention for Safe Containers\b|安全なコンテナに関する国際条約)/iu,
  aliases:'CSC CSC条約 コンテナ 安全承認板 1972 container',keys:['marine'],url:'https://www.imo.org/en/about/conventions/pages/international-convention-for-safe-containers-%28csc%29.aspx'},
 {id:'ctu',code:'CTU Code',en:'IMO/ILO/UNECE Code of Practice for Packing of Cargo Transport Units',ja:'貨物輸送ユニットの梱包に関する実施規範（参考訳名）',family:/^(?:CTU\b|(?:IMO\/ILO\/UNECE )?Code of Practice for Packing of Cargo Transport Units|貨物輸送ユニットの梱包)/iu,
  aliases:'CTU コンテナ 梱包 積付 固縛',keys:['marine'],url:'https://www.imo.org/en/ourwork/safety/pages/ctu-code.aspx'},
 {id:'imsbc',code:'IMSBC Code',en:'International Maritime Solid Bulk Cargoes Code',ja:'国際海上固体ばら積み貨物コード',family:/^(?:IMSBC\b|International Maritime Solid Bulk Cargoes\b|国際海上固体ばら積み貨物)/iu,
  aliases:'IMSBC 固体ばら積み貨物 固体ばら積貨物 bulk cargoes',keys:['bulk','marine'],url:'https://www.imo.org/en/ourwork/safety/pages/cargoesinbulk-default.aspx'}
];
const standardFamily=name=>standardsCatalog.find(entry=>entry.family.test(String(name??'').trim().normalize('NFKC')));
const standardKeys=name=>{
 const raw=String(name??'').trim().normalize('NFKC'),primary=standardFamily(raw);
 if(!primary)return [];
 // A joint standard is searchable from both names, but keeps its original publication scope.
 const header=raw.split(/[:：]/u,1)[0], ids=[primary.id];
 if(primary.id==='api'&&/\bASTM\s+[A-Z]\s*\d+/iu.test(header))ids.push('astm');
 return ids;
};
const standardDisplay=entry=>entry.en+' ('+entry.code+') ／ '+entry.ja;
let refStandardFilter='all';
const availableStandards=()=>standardsCatalog.filter(r=>refWorkCategory==='all'||r.keys.includes(refWorkCategory));
function syncStandardSelector(){
 const c=$('local-standard-family'),cur=c.value||'all';
 c.replaceChildren(option('all','すべての規格'));
 for(const e of availableStandards())c.append(option(e.id,standardDisplay(e)));
 c.append(option('other','その他の規格・参考資料'));
 c.value=[...c.options].some(o=>o.value===cur)?cur:'all';
 refStandardFilter=c.value;
}
function drawStandardsCatalog(words){
 const dock=$('official-standard-index');if(!dock)return;
 dock.replaceChildren();dock.hidden=true;
 if(sharedGuest||!state||!key)return;
 if(refStandardFilter==='other')return;
 const list=availableStandards().filter(r=>refStandardFilter==='all'?
   words.every(({terms})=>terms.some(w=>norm([r.en,r.code,r.ja,r.aliases].join(' ')).includes(w))):r.id===refStandardFilter);
 if(!list.length)return;
 dock.hidden=false;
 const make=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
 const ul=make('ul','');dock.append(make('h4','規格の発行元（公開案内・登録不要）'),make('p','掲載先へのリンクです。本文・原表が初期登録済みであることを示すものではありません。'),ul);
 for(const ref of list){
  const li=make('li','');const a=make('a','発行元の案内');a.href=ref.url;a.target='_blank';a.rel='noopener noreferrer';
  li.append(make('strong',standardDisplay(ref)),make('br',''),a);ul.append(li);
 }
}

function referenceWorkKeys(title){
 const family=standardFamily(title);if(family)return family.keys;
 const name=String(title??'').normalize('NFKC').trim();
 // Match identified reference families only, not keywords inside excerpt text.
 if(/^(?:GOMO\b|Global Offshore Marine Operations\b|P\s*&\s*I(?=[\s:：・]|$)|船員実務英会話|IMDG(?:\s+Code)?\b|IMSBC(?:\s+Code)?\b)/iu.test(name)){
  if(/^IMSBC\b/iu.test(name))return ['bulk','marine'];
  return ['marine'];
 }
 if(/^(?:IBC(?:\s+Code)?\b|国際バルクケミカルコード|ケミカル検索(?:\s|$)|ケミカル貨物)/iu.test(name))return ['chemical','marine'];
 if(/^(?:API\s+MPMS\b|ASTM\s+D\s*1250\b|石油製品受入|原油計量)/iu.test(name))return ['oil','chemical'];
 if(/^(?:ばら積み固体貨物|固体ばら積み貨物)/u.test(name))return ['bulk','marine'];
 return ['shared'];
}
function setReferenceWork(value){
 if(!Object.hasOwn(refWorkLabels,value))return;
 if(refWorkCategory!==value)refWorkMore=40;
 refWorkCategory=value;
 syncStandardSelector();
 for(const button of $('ref-work-categories').querySelectorAll('[data-ref-work]'))button.setAttribute('aria-pressed',String(button.dataset.refWork===value));
 for(const panel of $('refs').querySelectorAll('[data-ref-only]'))panel.hidden=value!=='all'&&!panel.dataset.refOnly.split(' ').includes(value);
 $('ref-work-status').textContent=value==='all'?'業務を選ぶと、該当資料と共通・分類保留の資料を表示します。':refWorkLabels[value]+'の参考資料';
 drawReferenceGroup('standard');
}
$('ref-work-categories').addEventListener('click',e=>{const button=e.target.closest('[data-ref-work]');if(button)setReferenceWork(button.dataset.refWork);});
$('insurance-shared-refs').addEventListener('click',()=>{if(page('refs')){setReferenceWork('shared');$('local-standard-search').focus();}});
function drawPrivateUnitTable(){
 const node=$('private-unit-table'),status=$('private-unit-status');node.hidden=true;node.replaceChildren();status.hidden=false;
 const t='石油計量表 ASTM D1250-80｜Table 1 単位換算係数（原表）';
 const loc='ASTM D1250-80 Petroleum Measurement Tables Vol. XI｜Table 1｜冊子4頁';
 const found=state?.referencePack?.referenceOriginals?.find(x=>x[0]===t&&x[1]===loc);
 if(!key||!found){if(sharedGuest)status.hidden=true;return;}
 const lines=found[2].split('\n').map(x=>x.split('｜'));
 if(lines.length!==5||lines.some(x=>x.length!==2||!x[0]||!/^\d+(?:\.\d+)?$/.test(x[1])))return;
 const add=(p,tag,text)=>{const el=document.createElement(tag);el.textContent=text;p.append(el);return el;};
 add(node,'h3','支給原表の記載値');
 const dl=document.createElement('dl');node.append(dl);
 for(const [k,v] of lines){add(dl,'dt',k);add(dl,'dd',v);}
 add(node,'p','出典：'+loc);
 add(node,'p','体積の換算係数は同じ温度での換算に限ります。');
 status.hidden=true;node.hidden=false;
}
let referenceReaderWindow=null, referenceReaderDialog=null;
function closeReferenceReader(){
 try{referenceReaderWindow?.close();}catch{}
 referenceReaderWindow=null;
 referenceReaderDialog?.remove();
 referenceReaderDialog=null;
}
window.addEventListener('pagehide',closeReferenceReader);
function longReference(...sections){
 const text=sections.filter(Boolean).join('\n');
 return text.length>1200 || text.split(/\r?\n/u).filter(l=>l.trim()).length>18;
}
function referenceText(parent,text){
 for(const segment of text.split(/\r?\n/u)){
  if(!segment.trim())continue;
  const line=parent.ownerDocument.createElement('p');
  line.lang=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(segment)?'ja':'en';
  line.textContent=segment;
  parent.append(line);
 }
}
function openReferenceReader(title,render,trigger){
 if(!state||!key)return;
 closeReferenceReader();
 let win=null;
 try{win=window.open('about:blank','_blank','popup,width=980,height=800');}catch{}
 if(win&&!win.closed){
  try{
   win.opener=null;
   const doc=win.document;
   doc.documentElement.lang='ja';
   doc.title=title+' | SKSS';
   const viewport=doc.createElement('meta');
   viewport.name='viewport';viewport.content='width=device-width, initial-scale=1';
   doc.head.append(viewport);
   Object.assign(doc.body.style,{margin:'0',padding:'1rem',fontFamily:'system-ui, sans-serif',color:'#162638',background:'#f4f8fc',lineHeight:'1.65'});
   const main=doc.createElement('main');
   Object.assign(main.style,{margin:'0 auto',maxWidth:'70rem',padding:'clamp(1rem, 4vw, 2rem)',overflowWrap:'anywhere',background:'#fff',borderRadius:'0.6rem'});
   const h=doc.createElement('h1');h.textContent=title;h.style.fontSize='1.35rem';
   const close=doc.createElement('button');close.type='button';close.textContent='このウィンドウを閉じる';
   close.onclick=()=>{closeReferenceReader();if(trigger.isConnected)trigger.focus();};
   doc.addEventListener('keydown',e=>{if(e.key==='Escape')close.click();});
   main.append(h,close);render(main);doc.body.replaceChildren(main);
   referenceReaderWindow=win;win.focus();return;
  }catch{try{win.close();}catch{}}
 }
 const dlg=document.createElement('dialog');
 referenceReaderDialog=dlg;
 dlg.setAttribute('aria-label',title);
 Object.assign(dlg.style,{width:'min(70rem, calc(100% - 2rem))',maxHeight:'85dvh',padding:'1rem',overflowWrap:'anywhere',lineHeight:'1.65'});
 const h=document.createElement('h2');h.textContent=title;
 const close=document.createElement('button');close.type='button';close.textContent='閉じる';
 close.onclick=()=>dlg.close();
 dlg.addEventListener('close',()=>{dlg.remove();if(referenceReaderDialog===dlg)referenceReaderDialog=null;if(trigger.isConnected)trigger.focus();});
 dlg.append(h,close);
 render(dlg);
 document.body.append(dlg);dlg.showModal();close.focus();
}
function referenceReaderButton(parent,title,render){
 const button=document.createElement('button');button.type='button';
 button.textContent='本文を別ウィンドウで開く';
 button.addEventListener('click',()=>openReferenceReader(title,render,button));
 parent.append(button);
}
function addReferenceSection(parent,title,text,tag='h2'){
 const heading=parent.ownerDocument.createElement(tag);heading.textContent=title;
 parent.append(heading);referenceText(parent,text);
}
function drawReferenceParallel(parent,paired){
 const doc=parent.ownerDocument, grid=doc.createElement('section');
 grid.className='ref-parallel';grid.setAttribute('aria-label','原文と参考仮訳');
 const labels=['原文','参考仮訳'], langs=['en','ja'];
 for(const label of labels){const h=doc.createElement('h2');h.textContent=label;grid.append(h);}
 const split=s=>s.split(/\r?\n/u).filter(l=>l.trim());
 const ja=split(paired[3]);
 split(paired[2]).forEach((en,i)=>{
  const row=doc.createElement('div');row.className='ref-pair';
  if(/^\d+(?:\.\d+)+\s/u.test(en))row.classList.add('ref-pair-section');
  [en,ja[i]].forEach((text,j)=>{
   const p=doc.createElement('p'), label=doc.createElement('span');
   label.className='ref-mobile-label';label.textContent=labels[j];label.setAttribute('aria-hidden','true');
   const v=doc.createElement('span');v.lang=langs[j];v.textContent=text;
   p.append(label,v);row.append(p);
  });
  grid.append(row);
 });
 parent.append(grid);
 const view=doc.defaultView;
 if(doc!==document&&view){
  const resize=()=>{
   const wide=view.innerWidth>650;
   Object.assign(grid.style,{display:wide?'grid':'block',gridTemplateColumns:'minmax(0, 1fr) minmax(0, 1fr)',margin:'1.2rem 0',overflowWrap:'anywhere'});
   for(const h of grid.querySelectorAll(':scope > h2'))Object.assign(h.style,{display:wide?'block':'none',margin:'0',padding:'.55rem .7rem',fontSize:'1rem',background:'#edf4fa'});
   for(const row of grid.querySelectorAll('.ref-pair')){
    Object.assign(row.style,{display:wide?'contents':'block',borderBottom:wide?'none':'1px solid #c9d9e8',padding:wide?'0':'.35rem 0'});
    for(const [j,p] of [...row.children].entries()){
     Object.assign(p.style,{margin:'0',padding:wide?'.55rem .7rem':'.35rem .4rem',borderBottom:wide?'1px solid #dfe7ef':'none',borderLeft:wide&&j?'1px solid #dfe7ef':'none',fontWeight:row.classList.contains('ref-pair-section')?'700':'400'});
     Object.assign(p.firstElementChild.style,{display:wide?'none':'block',fontSize:'.75rem',fontWeight:'600',color:'#48637b'});
    }
   }
  };
  resize();view.addEventListener('resize',resize);
 }
}
function drawApiReference(parent,sourceCitation,translation,paired,note){
 const doc=parent.ownerDocument,view=doc.defaultView,grid=doc.createElement('section');
 grid.setAttribute('aria-label','出典と参考仮訳');grid.className='ref-api-parallel';
 const make=(tag,txt)=>{const e=doc.createElement(tag);e.textContent=txt;return e;};
 const left=make('section',''),right=make('section','');
 left.append(make('h2','原文の出典'));right.append(make('h2','参考仮訳'));
 for(const c of [left,right]){
  const h=c.firstElementChild;Object.assign(h.style,{fontSize:'1rem',margin:'0 0 .6rem',padding:'.55rem .7rem',background:'#edf4fa'});
  Object.assign(c.style,{minWidth:'0',padding:'0 .65rem .5rem',overflowWrap:'anywhere'});
 }
 if(sourceCitation)left.append(make('p',sourceCitation));
 else left.append(make('p','該当箇所の出典は未登録です。'));
 if(translation){
  right.append(make('small',translation[3]));
  referenceText(right,translation[2]);
 }else if(paired?.[3])referenceText(right,paired[3]);
 else right.append(make('p','参考仮訳は未登録です。'));
 grid.append(left,right);parent.append(grid);
 const resize=()=>{
  const wide=(view?.innerWidth??0)>650;
  Object.assign(grid.style,{display:wide?'grid':'block',gridTemplateColumns:'minmax(0, 1fr) minmax(0, 1fr)',margin:'1.2rem 0',borderBottom:'1px solid #dfe7ef'});
  right.style.borderLeft=wide?'1px solid #dfe7ef':'0';
 };
 resize();if(view&&doc!==document)view.addEventListener('resize',resize);
 if(note)addReferenceSection(parent,'要旨・照合メモ',note);
}
function renderStandardReferences(){drawPrivateUnitTable();setReferenceWork(refWorkCategory);if(current==='insurance')drawInsuranceToc();}
function drawReferenceGroup(group){
 $('local-standard-more').hidden=true;
 const out=$('local-'+group+'-results'),status=$('local-'+group+'-count');
 out.replaceChildren();status.textContent='';
 const words=referenceQuery($('local-'+group+'-search').value);
 drawStandardsCatalog(words);
 if(!state||!key)return;
 let rows=state.referencePack?.references;const registered=$('registered-standard-box');if(registered)registered.hidden=sharedGuest&&(!Array.isArray(rows)||!rows.length);if(!Array.isArray(rows)){status.textContent='この端末では規格・参考資料が未登録です。';return;}
 if(!words.length&&refWorkCategory==='all'&&refStandardFilter==='all'){status.textContent='規格を選ぶか、キーワード・章節番号を入力してください。';return;}
 const hasOriginal=r=>referenceBody(state.referencePack,r)??state.referencePack?.referenceOriginals?.find(a=>a[0]===r?.[0]&&a[1]===r?.[2]);
 const hits=rows.filter(r=>refStandardFilter==='all'||(refStandardFilter==='other'?!standardKeys(r?.[0]).length:standardKeys(r?.[0]).includes(refStandardFilter))).filter(r=>!isInsuranceReference(r?.[0])).filter(r=>!/(?:tank[\s_－-]*cleaning[\s_－-]*guide|タンク[\s・]*クリーニング[\s・]*ガイド)/iu.test(String(r?.[0]??''))).filter(r=>Array.isArray(r)&&r.length===4&&r.every(v=>typeof v==='string')).map((r,i)=>{const keys=referenceWorkKeys(r[0]);return {r,i,keys,score:words.length?scoreStandardReference(r,hasOriginal(r),words):0};}).filter(x=>x.score>=0&&(refWorkCategory==='all'||x.keys.includes(refWorkCategory)||x.keys.includes('shared')))
   .sort((a,b)=>b.score-a.score||(refWorkCategory==='all'?0:Number(b.keys.includes(refWorkCategory))-Number(a.keys.includes(refWorkCategory)))||a.i-b.i);
 status.textContent=hits.length?hits.length+'件'+(hits.length>refWorkMore?'（先頭'+refWorkMore+'件）':''):words.length?'条件に一致する登録項目はありません。':'この規格の本文はまだ登録されていません。';
 for(const {r,keys} of hits.slice(0,refWorkMore)){
  const li=document.createElement('li'),d=document.createElement('details'),h=document.createElement('summary');
  const family=standardFamily(r[0]),label=family?standardDisplay(family):r[0];
  if(family){const docName=document.createElement('strong');docName.textContent=label;h.append(docName,document.createElement('br'),document.createTextNode(r[0]));}
  else h.textContent=r[0];d.append(h);
  const make=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
  const tag=make('small',keys.map(k=>refWorkLabels[k]).join('・'));tag.className='ref-work-tag';d.append(tag);
  const v=hasOriginal(r);
  const note=[['和文参照メモ・原典所在','原典照合済み・和文参照メモ'].includes(r[1])?'':r[1],r[3]].filter(Boolean).join('\n');
  const full=referenceBody(state.referencePack,r);
  const paired=state.referencePack?.referenceParallel?.find(a=>a[0]===r[0]&&a[1]===r[2]);
  const privateSource=state.referencePack?.referenceSourceLinks?.find(a=>a[0]===r[0]&&a[1]===r[2]);
  const draw=parent=>{
   if(family?.id==='api'){
    const translation=state.referencePack?.apiTranslations?.find(a=>a[0]===r[0]&&a[1]===r[2]);
    if(paired){drawReferenceParallel(parent,paired);
     if(v?.[3]){const src=parent.ownerDocument.createElement('small');src.textContent='出典：'+v[3];parent.append(src);}
     if(note)addReferenceSection(parent,'要旨・照合メモ',note);
    }else drawApiReference(parent,v?.[3]||(privateSource?r[2]:''),translation,null,note);
    return;
   }
   if(paired)drawReferenceParallel(parent,paired);
   else if(v)addReferenceSection(parent,full?'原文':'原文（抜粋）',v[2],parent===d?'h4':'h2');
   else if(!privateSource){const missing=parent.ownerDocument.createElement('small');missing.textContent='原文は未掲載です。';parent.append(missing);}
   if(privateSource)addPrivateSourceLink(parent,privateSource);
   if(v?.[3]){const source=parent.ownerDocument.createElement('small');source.textContent='出典：'+v[3];parent.append(source);}
   if(note)addReferenceSection(parent,'要旨・照合メモ',note,parent===d?'h4':'h2');
  };
  if(family?.id==='api'||paired||(!privateSource&&longReference(v?.[2],note)))referenceReaderButton(d,family?label+' ｜ '+r[0]:r[0],draw);else draw(d);
  li.append(d);out.append(li);
 }
 $('local-standard-more').hidden=hits.length<=refWorkMore;
}
$('local-standard-family').addEventListener('change',()=>{refStandardFilter=$('local-standard-family').value;refWorkMore=40;drawReferenceGroup('standard');});
$('local-standard-search').addEventListener('input',()=>{refWorkMore=40;drawReferenceGroup('standard');});
$('local-standard-more').addEventListener('click',()=>{const start=refWorkMore;refWorkMore+=40;drawReferenceGroup('standard');$('local-standard-results').querySelectorAll('summary')[start]?.focus();});

const insuranceCategories=[
 ['保険の基本',/概要|契約|被保険者|保険契約者|保険料|適用範囲/],
 ['輸送区間・対象貨物',/輸送|運送用具|対象貨物|保険の目的/],
 ['補償・免責',/補償|担保|免責|除外|支払限度/],
 ['約款と特約',/約款|特約|条項/],
 ['保険用語',/用語|定義/],
 ['事故対応・保険金請求',/事故|請求|損害|検査|書類/],
];
function drawInsuranceToc(){
 const out=$('local-insurance-results'),status=$('local-insurance-count');
 out.replaceChildren();status.textContent='';
 if(!state||!key)return;
 const make=(tag,content)=>{const el=document.createElement(tag);el.textContent=content;return el;};
 const pack=state.referencePack;
 const rows=(pack?.references||[]).filter(r=>isInsuranceReference(r?.[0]));
 const marker=r=>r[1]==='原本索引';
 const originals=new Map((pack?.referenceOriginals||[]).map(v=>[JSON.stringify(v.slice(0,2)),v[2]]));
 const groups=insuranceCategories.map(([name])=>[name,[]]);
 const other=['その他の保険資料',[]],index=['資料の所在',[]];
 for(const r of rows){
  const topic=r[0].split(/[｜|：:]/u).at(-1);
  const i=[4,3,2,1,5,0].find(i=>insuranceCategories[i][1].test(topic))??-1;
  (marker(r)?index:i<0?other:groups[i])[1].push(r);
 }
 const articles=rows.filter(r=>!marker(r)).length;
 status.textContent=articles?'本文 '+articles+'項目'+(index[1].length?'・資料索引 '+index[1].length+'件':''):rows.length?'この端末には資料索引のみ登録されています。本文は未登録です。':'この端末には保険資料が未登録です。';
 out.append(make('h2','目次'));
 for(const [name,items] of [...groups,other,index]){
  if(!items.length&&(name===other[0]||name===index[0]))continue;
  out.append(make('h3',name));
  if(!items.length){
   const headings={
    '保険の基本':'契約者と被保険者の違い、契約の対象を確認する項目です。',
    '輸送区間・対象貨物':'どの区間と、どの貨物が対象として記載されているかを確認する項目です。',
    '補償・免責':'補償される場合と、補償の対象から外れる場合を確認する項目です。',
    '約款と特約':'約款は契約条件を記したものです。特約で条件が追加・変更される場合があります。',
    '保険用語':'「被保険者」は契約上、補償の対象となる人または法人です。「免責」は、契約上、保険者が支払責任を負わないことを指します。',
    '事故対応・保険金請求':'連絡先、提出書類、請求手続の確認に使う項目です。'
   };
   const d=make('details','');
   d.append(make('summary','この項目で確認すること'),make('p',headings[name]),make('small','資料本文は未登録です。'));
   out.append(d);continue;
  }
  const list=make('ul','');
  for(const r of items){
   const li=make('li',''),detail=make('details',''),summary=make('summary',r[0]),body=make('section','');
   detail.append(summary,body);li.append(detail);list.append(li);
   detail.addEventListener('toggle',()=>{
    if(!state||!key||!detail.open||body.hasChildNodes())return;
    const full=referenceBody(pack,r);
    const original=full?.[2]??originals.get(JSON.stringify([r[0],r[2]]));
    const paired=pack?.referenceParallel?.find(v=>v[0]===r[0]&&v[1]===r[2]);
    const draw=parent=>{
     if(paired)drawReferenceParallel(parent,paired);
     else if(original)addReferenceSection(parent,full?'原文':'原文（抜粋）',original,parent===body?'h4':'h2');
     else{const missing=parent.ownerDocument.createElement('p');missing.textContent='原文は未掲載です。';parent.append(missing);}
     if(full?.[3]){const source=parent.ownerDocument.createElement('small');source.textContent='出典：'+full[3];parent.append(source);}
     if(r[3])addReferenceSection(parent,marker(r)?'登録状況':'要旨',r[3],parent===body?'h4':'h2');
    };
    if(longReference(paired?.[2]??original,paired?.[3],r[3]))referenceReaderButton(body,r[0],draw);else draw(body);
   });
  }
  out.append(list);
 }
}



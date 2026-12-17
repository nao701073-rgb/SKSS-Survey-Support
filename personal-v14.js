'use strict';
const $=id=>document.getElementById(id);
const slot='skss.personal.vault.20261217.1';
const enc=new TextEncoder(), dec=new TextDecoder('utf-8',{fatal:true});
const b64=a=>{let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s);};
const ub64=(s,n)=>{if(typeof s!=='string'||s.length>8000000)throw Error(); const a=Uint8Array.from(atob(s),c=>c.charCodeAt(0));if(n&&a.length!==n)throw Error();return a;};
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const kdf=async(p,s)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:s,iterations:600000},await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const aad=(u,s)=>enc.encode('SKSS-PERSONAL-1:'+u+':'+s);
let key=null, vault=null, seen=null, state=null, edit='', current='home', busy=false, pendingBackup=null, activeCase='', dirty=false, intake=[], business='';
const labels={report:'サーベイレポート作成',memo:'現場メモ',record:'記録簿作成',label:'サンプルラベル'};
const kinds=['未選択','ケミカル','オイル','バルク','マリン','保険'];
const limits={id:50,number:80,title:120,kind:20,date:20,vessel:200,cargo:200,client:200,status:20,caseMemo:5000,fact:8000,statement:8000,pending:8000};
const fields={report:[['見出し（任意）','heading',100]],memo:[['現場メモ','body',8000]],record:[['作業内容・記録','body',8000]],label:[['サンプル番号','number',80],['採取場所・備考','body',600]]};
const say=t=>{$('status').textContent=t;};
const norm=x=>String(x||'').normalize('NFKC').toLocaleLowerCase('ja').trim();
const mayLeave=()=>!busy&&(!dirty||window.confirm('保存していない入力があります。移動しますか？'));
function clean(){dirty=false;}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
function asVault(raw){if(typeof raw!=='string'||raw.length>8500000)throw Error();const v=JSON.parse(raw);if(!v||v.v!==1||typeof v.uid!=='string'||!v.uid.trim()||v.uid.length>40)throw Error();ub64(v.s,16);ub64(v.iv,12);if(ub64(v.box).length<16)throw Error();return v;}
function decodeState(raw){const s=JSON.parse(raw);if(!s||!Array.isArray(s.cases)||s.cases.length>500)throw Error();const ids=new Set();for(const c of s.cases){if(c&&typeof c==='object'){c.client??='';c.status??='作業中';c.caseMemo??='';}if(!c||!c.id||ids.has(c.id)||Object.entries(limits).some(([k,n])=>typeof c[k]!=='string'||c[k].length>n)||!kinds.includes(c.kind))throw Error();ids.add(c.id);if(!c.outputs||typeof c.outputs!=='object')throw Error();for(const k of Object.keys(c.outputs)){const f=fields[k];if(!Object.hasOwn(fields,k)||!c.outputs[k]||f.some(([,name,n])=>typeof c.outputs[k][name]!=='string'||c.outputs[k][name].length>n))throw Error();}}return s;}
async function seal(s,v,k){const iv=random(12),data=enc.encode(JSON.stringify(s));if(data.length>2600000)throw Error('保存容量の上限に達しました。');const box=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(v.uid,v.s)},k,data);return {...v,iv:b64(iv),box:b64(new Uint8Array(box))};}
async function openVault(v,k){return decodeState(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(v.iv,12),additionalData:aad(v.uid,v.s)},k,ub64(v.box))));}
async function save(next){if(!key||localStorage.getItem(slot)!==seen)throw Error('別のタブで変更されました。ロックして開き直してください。');const active=key, old=seen;const v=await seal(next,vault,active);if(key!==active||localStorage.getItem(slot)!==old)throw Error('状態が変わったため保存を中止しました。');const raw=JSON.stringify(v);localStorage.setItem(slot,raw);vault=v;seen=raw;state=next;}
function showGate(){let exists=false;try{exists=localStorage.getItem(slot)!==null||Boolean(pendingBackup);$('restore-wrap').hidden=localStorage.getItem(slot)!==null;}catch{$('auth-message').textContent='このブラウザーでは保存を許可してください。';}
$('entry-title').textContent=exists?'ログイン':'ログイン（初回登録）';$('entry-guide').textContent=exists?'ログインIDとパスワードを入力してください。':'このブラウザー専用のIDとパスワード（12文字以上）を登録します。共有本番とは別のIDです。';$('confirm-wrap').hidden=exists;$('pw2').required=!exists;$('pw').autocomplete=exists?'current-password':'new-password';$('enter').textContent=exists?'ログイン':'登録して開始';}
function hidePassword(){ $('pw').type='password';$('pw-show').textContent='表示';$('pw-show').setAttribute('aria-label','パスワードを表示');$('pw-show').setAttribute('aria-pressed','false'); }
$('pw-show').onclick=()=>{const button=$('pw-show'),was=$('pw').type==='password';$('pw').type=was?'text':'password';button.textContent=was?'非表示':'表示';button.setAttribute('aria-pressed',String(was));button.setAttribute('aria-label',was?'パスワードを非表示':'パスワードを表示');};
function scrub(){closeMenu();$('function-search').value='';filterCards();$('work-header').hidden=true;document.body.classList.add('at-entry');hidePassword();key=vault=seen=state=pendingBackup=null;edit=activeCase='';intake=[];$('case-import').value='';$('import-summary').textContent='';$('commit-import').hidden=true;clean();$('case-search').value='';$('desk').hidden=true;$('gate').hidden=false;$('lock').hidden=true;$('auth').reset();$('auth-message').textContent='';$('case-form').reset();$('case-list').replaceChildren();$('work-case').replaceChildren();$('work-fields').replaceChildren();$('preview').replaceChildren();$('preview').hidden=true;$('restore').value='';say('');showGate();$('uid').focus();}
function enter(){$('work-header').hidden=false;document.body.classList.remove('at-entry');hidePassword();$('auth').reset();$('auth-message').textContent='';$('gate').hidden=true;$('desk').hidden=false;$('lock').hidden=false;page('home',true); }
$('auth').addEventListener('submit',async e=>{e.preventDefault();if(busy)return;busy=true;$('enter').disabled=true;
try{const uid=$('uid').value.trim(),pw=$('pw').value;const original=localStorage.getItem(slot),raw=original??pendingBackup;if(!uid)throw Error('ログインIDを入力してください。');if(raw===null){if([...pw].length<12||pw!==$('pw2').value)throw Error('パスワードは12文字以上で、確認欄と一致させてください。');const salt=random(16),k=await kdf(pw,salt),v=await seal({cases:[]},{v:1,uid,s:b64(salt)},k);if(localStorage.getItem(slot)!==null)throw Error('すでに登録されています。ログインしてください。');const data=JSON.stringify(v);localStorage.setItem(slot,data);key=k;vault=v;seen=data;state={cases:[]};}
else {const v=asVault(raw),k=await kdf(pw,ub64(v.s,16));let plain;try{plain=await openVault(v,k);}catch{throw Error('IDまたはパスワードが違うか、保存データを開けません。');}if(uid!==v.uid||localStorage.getItem(slot)!==original)throw Error('IDまたはパスワードを確認してください。');if(original===null)localStorage.setItem(slot,raw);pendingBackup=null;key=k;vault=v;seen=raw;state=plain;}enter();}
catch(e){$('auth-message').textContent=e.message||'データを開けません。';$('pw').value='';$('pw2').value='';}
finally{busy=false;$('enter').disabled=false;}});
function option(v,t){const o=document.createElement('option');o.value=v;o.textContent=t;return o;}
function lists(){const cases=state.cases,q=norm($('case-search').value);
const matches=cases.filter(c=>[c.number,c.title,c.vessel,c.cargo].some(v=>norm(v).includes(q)));
const choices=edit&&!matches.some(c=>c.id===edit)?[...cases.filter(c=>c.id===edit),...matches]:matches;
$('case-list').replaceChildren(option('','案件を選択'),...choices.map(c=>option(c.id,c.number+' ｜ '+c.title)));
$('case-list').value=edit;
$('case-matches').textContent=q?matches.length+'件が一致':cases.length+'件登録済み';
$('work-case').replaceChildren(option('','案件を選択'),...cases.map(c=>option(c.id,c.number+' ｜ '+c.title)));
$('work-case').value=cases.some(c=>c.id===activeCase)?activeCase:'';
$('count').textContent='このブラウザーの登録案件：'+cases.length+'件';}
function loadCase(id){edit=id;if(id)activeCase=id;clean();const f=$('case-form'),c=state.cases.find(x=>x.id===id);f.reset();for(const k of Object.keys(limits).filter(x=>x!=='id'))if(c)f.elements.namedItem(k).value=c[k];$('case-list').value=id;}
const pageIds=['home','cases','work','refs','ai','report-hub','memo-hub'];
function filterCards(){const terms=norm($('function-search').value).split(/\s+/).filter(Boolean);let hits=0;for(const c of $('skCards').children){c.hidden=!terms.every(t=>norm(c.textContent).includes(t));if(!c.hidden)hits++;}$('function-count').textContent=hits+'件';$('no-hits').hidden=hits>0;}
function closeMenu(){if($('menu-drawer').open)$('menu-drawer').close();$('menu-open').setAttribute('aria-expanded','false');}
$('menu-open').onclick=()=>{if(!state||$('menu-drawer').open)return;$('menu-drawer').showModal();$('menu-open').setAttribute('aria-expanded','true');};
$('menu-close').onclick=closeMenu;
$('menu-drawer').addEventListener('close',()=> $('menu-open').setAttribute('aria-expanded','false'));
$('menu-drawer').addEventListener('click',e=>{if(e.target===$('menu-drawer')&&(e.clientX>$('menu-drawer').getBoundingClientRect().right||e.clientX<0))closeMenu();});
$('function-search').addEventListener('input',filterCards);filterCards();
function page(p,initial=false,selected=''){if(!state||(!initial&&!mayLeave())||(!pageIds.includes(p)&&!Object.hasOwn(labels,p)))return false;if(dirty&&current==='cases')loadCase(edit);clean();current=p;business=selected;say('');for(const id of pageIds)$(id).hidden=id!==(Object.hasOwn(labels,p)?'work':p);$('go-home').hidden=p==='home';const nav=p==='report'?'report-hub':p==='memo'?'memo-hub':p;for(const b of document.querySelectorAll('nav [data-page]'))b.setAttribute('aria-current',b.dataset.page===nav?'page':'false');lists();if(Object.hasOwn(labels,p)){ $('work-title').textContent=labels[p]+(business?' ｜ '+business:'');$('work-guide').textContent=p==='report'?'案件の事実・説明・未確認事項を分けた下書きです。':p==='label'?'汎用ラベルです。指定のExcel印刷様式ではありません。':'個人管理版の汎用様式です。正式な原本様式ではありません。';workFields();}return true;}
for(const b of document.querySelectorAll('[data-page]'))b.addEventListener('click',()=>{if(page(b.dataset.page,false,b.dataset.business||''))closeMenu();});
$('case-list').addEventListener('change',()=>{if(mayLeave())loadCase($('case-list').value);else $('case-list').value=edit;});
$('case-search').addEventListener('input',()=>{if(state)lists();});
$('case-form').addEventListener('input',()=>{dirty=true;});
$('new').addEventListener('click',()=>{if(!mayLeave())return;loadCase('');lists();$('case-form').elements.number.focus();});
$('case-form').addEventListener('submit',async e=>{e.preventDefault();if(busy||!state)return;busy=true;try{const data=Object.fromEntries(new FormData(e.currentTarget));for(const k of Object.keys(data))data[k]=data[k].trim();
if(!data.number||!data.title)throw Error('案件番号と案件名を入力してください。');if(state.cases.some(c=>c.id!==edit&&c.number.normalize('NFKC').toLowerCase()===data.number.normalize('NFKC').toLowerCase()))throw Error('その案件番号はすでに登録されています。');if(!edit&&state.cases.length>=500)throw Error('登録できる案件は500件までです。');const old=state.cases.find(c=>c.id===edit),c={...data,id:old?.id||crypto.randomUUID(),outputs:old?.outputs||{}};await save({cases:old?state.cases.map(x=>x.id===c.id?c:x):[c,...state.cases]});edit=activeCase=c.id;clean();lists();loadCase(edit);say('案件を保存しました。');}catch(e){say(e.message||'保存できませんでした。');}finally{busy=false;}});
function workFields(){const c=state.cases.find(x=>x.id===$('work-case').value);$('preview').hidden=true;$('print').disabled=true;$('work-form').hidden=!c;$('work-fields').replaceChildren();$('work-selected').hidden=!c;$('work-selected').textContent=c?c.number+' ｜ '+c.title:'';if(!c){say('案件管理から案件を登録してください。');return;}for(const [label,k,n] of fields[current]){const l=document.createElement('label');l.textContent=label;const x=document.createElement(n>150?'textarea':'input');x.name=k;x.maxLength=n;x.value=c.outputs[current]?.[k]||'';if(current==='label'&&k==='number')x.required=true;l.append(x);$('work-fields').append(l);}}
$('work-case').addEventListener('change',()=>{if(!mayLeave()){$('work-case').value=activeCase;return;}activeCase=$('work-case').value;clean();say('');workFields();});
$('work-form').addEventListener('input',()=>{dirty=true;$('print').disabled=true;$('preview').hidden=true;});
$('work-form').addEventListener('submit',async e=>{e.preventDefault();if(busy||!state)return;const p=current,c=state.cases.find(x=>x.id===$('work-case').value);if(!c)return;busy=true;try{const d=Object.fromEntries(new FormData(e.currentTarget));for(const k of Object.keys(d))d[k]=d[k].trim();if(p==='label'&&!d.number)throw Error('サンプル番号を入力してください。');await save({cases:state.cases.map(x=>x.id===c.id?{...x,outputs:{...x.outputs,[p]:d}}:x)});if(current!==p||$('work-case').value!==c.id)return;clean();const lines=[labels[p]+(business?' ｜ '+business:'')+(p==='label'?'（汎用）':'（下書き）'),c.number+' ｜ '+c.title,[c.kind,c.date,c.vessel,c.cargo,c.client&&'依頼者：'+c.client].filter(Boolean).join(' ｜ ')];if(p==='report'){if(d.heading)lines.push(d.heading);lines.push('【確認した事実】',c.fact,'【関係者からの説明】',c.statement,'【未確認事項】',c.pending);}else if(p==='label'){lines.push('サンプル番号：'+d.number,d.body);}else lines.push(d.body);$('preview').textContent=lines.join('\n');$('preview').hidden=false;$('print').disabled=false;say('このブラウザーに保存しました。');}catch(e){say(e.message||'保存できませんでした。');}finally{busy=false;}});
$('print').onclick=()=>{if(state&&!$('preview').hidden)window.print();};
$('backup').onclick=()=>{if(!state)return;const url=URL.createObjectURL(new Blob([seen],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='SKSS-encrypted-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('restore').onchange=async()=>{const file=$('restore').files[0];pendingBackup=null;showGate();if(!file||busy||localStorage.getItem(slot)!==null)return;if(file.size>8500000){$('auth-message').textContent='バックアップが大きすぎます。';return;}try{const raw=await file.text(),v=asVault(raw);pendingBackup=raw;showGate();$('uid').value=v.uid;$('auth-message').textContent='バックアップを選択しました。元のパスワードで開いてください。';$('pw').focus();}catch{$('auth-message').textContent='バックアップを読み込めませんでした。';}};
$('lock').onclick=()=>{if(mayLeave())scrub();};
window.addEventListener('storage',e=>{if(e.key===slot&&state&&e.newValue!==seen)scrub();});
window.addEventListener('pageshow',e=>{if(e.persisted)scrub();});
showGate();

function previewImport(list){if(!Array.isArray(list)||list.length>500)throw Error('案件一覧JSON（最大500件）を選んでください。');const seenNames=new Set(state.cases.map(c=>norm(c.number)));let skip=0,bad=0;const candidates=[];
for(const row of list){const valid=row&&typeof row==='object'&&!Array.isArray(row), text=(k,max)=>{const v=row[k];if(v===null||v===undefined)return '';if(typeof v!=='string'||v.length>max)throw Error();return v.trim();};
try{if(!valid)throw Error();const number=text('no',80),vessel=text('vessel',200),cargo=text('cargo',200),date=text('date',20),client=text('client',200),memo=text('memo',5000),status=text('status',20);
if(!number||(date&&!/^\d{4}-\d{2}-\d{2}$/.test(date)))throw Error();
if(seenNames.has(norm(number))){skip++;continue;}seenNames.add(norm(number));candidates.push({id:crypto.randomUUID(),number,title:number,kind:'未選択',date,vessel,cargo,client,caseMemo:memo,status:['作業中','確認待ち','完了'].includes(status)?status:'作業中',fact:'',statement:'',pending:'',outputs:{}});}catch{bad++;}}
return {candidates,skip,bad};}
$('case-import').onchange=async()=>{const f=$('case-import').files[0];$('case-import').value='';intake=[];$('commit-import').hidden=true;$('import-summary').textContent='';if(!f||busy||!state)return;if(f.size>4500000){$('import-summary').textContent='ファイルが大きすぎます。';return;}const active=state;try{const raw=JSON.parse((await f.text()).replace(/^﻿/,''));if(active!==state)return;const v=previewImport(Array.isArray(raw)?raw:raw?.cases);intake=v.candidates;$('import-summary').textContent=`追加候補 ${intake.length}件／重複 ${v.skip}件／形式不一致 ${v.bad}件。元データに業務区分がないため、取り込み後に案件ごとに確認してください。`;$('commit-import').hidden=!intake.length;}catch(e){$('import-summary').textContent=e.message||'案件一覧JSONを読み込めません。';}};
$('commit-import').onclick=async()=>{if(busy||!state||!intake.length)return;busy=true;try{const names=new Set(state.cases.map(c=>norm(c.number)));const c=intake.filter(x=>!names.has(norm(x.number)));if(state.cases.length+c.length>500)throw Error('取り込み後の案件数が500件を超えるため追加できません。');if(c.length)await save({cases:[...c,...state.cases]});intake=[];$('commit-import').hidden=true;$('import-summary').textContent=c.length+'件を追加しました。他の案件は変更していません。';lists();}catch(e){$('import-summary').textContent=e.message||'追加できませんでした。';}finally{busy=false;}};

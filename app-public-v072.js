'use strict';
const cases=Object.freeze([
 {id:'SV-DEMO-001',name:'清掃状態の確認',observation:'点検口付近を目視し、当該範囲に目立つ残留物が見られないことを確認した。',statement:'立会者から、前日に清掃を実施したとの説明を受けた。',pending:'清掃記録は未照合。目視範囲外の状態は未確認。'},
 {id:'SV-DEMO-002',name:'貨物の外観立会い',observation:'提示された架空の外装見本で、一か所の角部に変形を確認した。',statement:'立会者から、受入時に変形に気付いたとの説明を受けた。',pending:'変形の発生時期、内容物の状態および原因は未確認。'},
 {id:'SV-DEMO-003',name:'サンプル記録の照合',observation:'提示された架空の採取記録と見本ラベルの識別番号が一致していた。',statement:'立会者から、当日の採取分であるとの説明を受けた。',pending:'採取条件および受渡記録は未照合。'}
]);
const sources=Object.freeze([["JP-JMA-SEA","海上警報・予報","気象庁","海上気象","強風・濃霧など、日本周辺の海上警報と予報。","https://www.jma.go.jp/bosai/map.html?contents=seawarning"],["JP-JCG-MICS","海の安全情報","海上保安庁","港湾・沿岸","沿岸の気象・海象観測、航行安全情報、海上工事等の案内。","https://www.mics.kaiho.mlit.go.jp/"],["JP-MLIT-DG","危険物の海上運送等に係る安全対策","国土交通省","制度・基準","危険物の海上運送に関する法令・基準の案内窓口。","https://www.mlit.go.jp/maritime/maritime_fr8_000012.html"],["JP-JTSB-MARISIS","船舶事故ハザードマップ","運輸安全委員会","事故・事例","場所から公表済みの船舶事故等を探せる地図。","https://jtsb.mlit.go.jp/hazardmap/"]]);
const get=id=>document.getElementById(id), node=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e;};
const nav=[...document.querySelectorAll('nav button[data-view]')];
let chosen=0;
const memoDrafts=new Map();
const memoKey=()=>cases[chosen].id+'/'+get('memo-side').value;
function reopenMemo(showStatus=true){
 const value=memoDrafts.get(memoKey());
 for(const id of ['observed','reported'])get('memo-'+id).value=value?.[id]??'';
 get('memo-status').textContent=showStatus?(value?'保存した下書きを表示しました。':'この区分の保存済み下書きはありません。'):'';
}
get('memo-side').addEventListener('change',()=>reopenMemo(false));
get('memo-reopen').addEventListener('click',()=>reopenMemo());
get('memo-save').addEventListener('click',()=>{
 const value={observed:get('memo-observed').value,reported:get('memo-reported').value};
 if(!Object.values(value).some(v=>v.trim())){get('memo-status').textContent='下書きに入れる内容を入力してください。';return;}
 memoDrafts.set(memoKey(),value);
 get('memo-status').textContent='表示中のブラウザー内に下書きを保存しました。';
});
get('record-type').addEventListener('change',()=>{get('record-preview').hidden=true;});
get('record-build').addEventListener('click',()=>{
 const c=cases[chosen];get('record-title').textContent=get('record-type').value+' ｜ 架空の記録簿';
 for(const k of ['observation','pending'])get('record-'+k).textContent=c[k];
 get('record-case').textContent=c.id;get('record-preview').hidden=false;
});
const demoEnglish=Object.freeze([
 ['No visible residue was observed near the inspection opening.','The attending party stated that cleaning took place the previous day.','The cleaning record and areas not visible were not checked.'],
 ['A deformed corner was observed on the sample outer packaging.','The attending party stated that the deformation was noticed upon receipt.','The time, cause, and condition of the contents were not established.'],
 ['The identifiers on the sample record and demonstration label matched.','The attending party stated that the sample was taken that day.','Sampling conditions and handover records were not checked.']
]);
get('draft-language').addEventListener('change',()=>{get('draft-preview').hidden=true;});
get('draft-build').addEventListener('click',()=>{
 const c=cases[chosen], english=get('draft-language').value==='en', keys=['observation','statement','pending'];
 const labels=english?['Observed facts','Attending party statement','Not verified']:['確認した事実','立会者の説明','未確認事項'];
 get('draft-title').textContent=(english?'Example draft':'下書き例')+' ｜ '+c.id;
 keys.forEach((k,i)=>{get('draft-'+k+'-label').textContent=labels[i];get('draft-'+k).textContent=english?demoEnglish[chosen][i]:c[k];});
 get('draft-preview').hidden=false;
});
function menuOpen(open,focus=false){get('side').hidden=!open;get('shade').hidden=!open;get('menu').setAttribute('aria-expanded',String(open));if(focus)(open?get('menu-close'):get('menu')).focus();}
function show(id){menuOpen(false);for(const b of nav){b.setAttribute('aria-pressed',String(b.dataset.view===id));get(b.dataset.view).hidden=b.dataset.view!==id;}get(id).querySelector('h2').focus();}
function clearReport(msg=''){get('issue-status').textContent='';get('generated').hidden=true;get('report-state').textContent=msg;}
function selectCase(i){
 chosen=i;const v=cases[i];get('memo-case').textContent=v.id+' ｜ '+v.name;get('label-preview').hidden=true;reopenMemo(false);get('record-preview').hidden=true;get('draft-preview').hidden=true;get('case-title').textContent=v.id+'　'+v.name;for(const key of ['observation','statement','pending'])get(key).textContent=v[key];
 [...get('caselist').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));clearReport();
}
for(const [i,v] of cases.entries()){const b=node('button',null,'case');b.append(node('span',v.id),node('strong',v.name));b.addEventListener('click',()=>selectCase(i));get('caselist').append(b);}
for(const b of nav)b.addEventListener('click',()=>show(b.dataset.view));
for(const b of document.querySelectorAll('[data-go]'))b.addEventListener('click',()=>show(b.dataset.go));
get('menu').addEventListener('click',()=>menuOpen(get('side').hidden,true));
for(const key of ['menu-close','shade'])get(key).addEventListener('click',()=>menuOpen(false,true));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!get('side').hidden){e.preventDefault();menuOpen(false,true);}});
function homeSearch(){get('query').value=get('hero-query').value;get('category').value='';filter();show('sources');}
get('hero-search').addEventListener('click',homeSearch);
get('hero-query').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();homeSearch();}});
const norm=s=>s.normalize('NFKC').toLowerCase().trim();
function filter(){
 const q=norm(get('query').value).split(/\s+/).filter(Boolean),c=get('category').value;
 const result=sources.filter(a=>(!c||a[3]===c)&&q.every(t=>norm(a.join(' ')).includes(t)));
 get('sources-list').replaceChildren();
 for(const [id,title,issuer,kind,note,url] of result){
  const a=node('article',null,'source'), go=node('a','発行元のページを開く');
  go.href=url;go.rel='noreferrer';
  a.append(node('h3',title),node('p',[issuer,kind,id].join(' ｜ ')),node('p',note),go);
  get('sources-list').append(a);
 }
 get('count').textContent=result.length?result.length+'件':'該当する資料はありません。';
}
const resetFilter=()=>{get('query').value='';get('category').value='';filter();};
get('query').addEventListener('input',filter);get('category').addEventListener('change',filter);get('reset-filter').addEventListener('click',()=>{resetFilter();get('query').focus();});
function resetDemoLogin(){get('demo-remember').checked=false;get('demo-forgot-help').hidden=true;get('demo-forgot').setAttribute('aria-expanded','false');get('demo-login-id').value='';get('demo-login-password').value='';get('demo-login-password').type='password';get('demo-show-password').textContent='表示';get('demo-show-password').setAttribute('aria-pressed','false');get('demo-show-password').setAttribute('aria-label','見本のパスワードを表示');get('demo-login-status').textContent='';get('enter').disabled=true;}
get('demo-remember').addEventListener('change',()=>{get('demo-login-status').textContent=get('demo-remember').checked?'公開デモでは、チェックしてもログイン状態は保存されません。':'';});
get('demo-forgot').addEventListener('click',()=>{const p=get('demo-forgot-help');p.hidden=!p.hidden;get('demo-forgot').setAttribute('aria-expanded',String(!p.hidden));});
const demoID='skss-demo',demoPassword='sample-only';
const demoInputIds=['demo-login-id','demo-login-password'];
function demoReady(){
 get('enter').disabled=!demoInputIds.every(id=>get(id).value.trim()!=='');
}
for(const id of demoInputIds){
 get(id).addEventListener('input',()=>{get('demo-login-status').textContent='';demoReady();});
 get(id).addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(!get('enter').disabled)get('enter').click();}});
}
get('demo-fill').addEventListener('click',()=>{
 get('demo-login-id').value=demoID;get('demo-login-password').value=demoPassword;
 get('demo-login-status').textContent='見本のIDとパスワードを入力しました。';demoReady();get('enter').focus();
});
get('demo-show-password').addEventListener('click',()=>{const b=get('demo-show-password'),p=get('demo-login-password'),show=p.type==='password';p.type=show?'text':'password';b.textContent=show?'非表示':'表示';b.setAttribute('aria-pressed',String(show));b.setAttribute('aria-label',show?'見本のパスワードを非表示':'見本のパスワードを表示');});
get('enter').addEventListener('click',()=>{
 if(get('enter').disabled)return;
 if(get('demo-login-id').value.trim()!==demoID||get('demo-login-password').value!==demoPassword){
  get('demo-login-password').value='';
  get('demo-login-status').textContent='見本のID・パスワードを入力してください。本番用は使えません。';
  demoReady();get('demo-login-password').focus();return;
 }
 resetDemoLogin();get('welcome').hidden=true;get('workspace').hidden=false;get('bar').hidden=false;document.body.classList.remove('at-entry');show('home');});
get('leave').addEventListener('click',()=>{get('workspace').hidden=true;get('welcome').hidden=false;get('bar').hidden=true;document.body.classList.add('at-entry');menuOpen(false);resetFilter();get('hero-query').value='';memoDrafts.clear();get('memo-side').value='ship';get('record-type').selectedIndex=0;get('draft-language').value='ja';selectCase(0);get('phase').selectedIndex=0;resetDemoLogin();get('demo-fill').focus();});
get('to-report').addEventListener('click',()=>show('report'));
get('phase').addEventListener('change',()=>clearReport('報告段階を変更しました。下書きを再作成してください。'));
get('generate').addEventListener('click',()=>{
 const v=cases[chosen];get('issue-status').textContent='';get('report-title').textContent=get('phase').value+' ｜ '+v.id+' '+v.name;
 for(const key of ['observation','statement','pending'])get('report-'+key).textContent=v[key];
 get('generated').hidden=false;get('report-state').textContent='架空案件から下書きを作成しました。';
});
get('print').addEventListener('click',()=>{if(!get('generated').hidden)window.print();});
get('sample-type').addEventListener('change',()=>{get('label-preview').hidden=true;});
get('label-generate').addEventListener('click',()=>{
 const c=cases[chosen];get('label-title').textContent=c.name;get('label-case').textContent=c.id;
 get('label-number').textContent='SAMPLE-'+c.id.slice(-3)+'-01';get('label-type').textContent=get('sample-type').value;
 get('label-preview').hidden=false;
});
get('label-print').addEventListener('click',()=>{if(!get('label-preview').hidden)window.print();});
function clearMemo(){get('memo-observed').value='';get('memo-reported').value='';}
get('memo-fill').addEventListener('click',()=>{const c=cases[chosen];get('memo-observed').value=c.observation;get('memo-reported').value=c.statement;get('memo-status').textContent='架空の記載例を表示しました。';});
get('memo-clear').addEventListener('click',()=>{clearMemo();get('memo-status').textContent='表示中のメモを消去しました。';});
get('issue').addEventListener('click',()=>{if(!get('generated').hidden)get('issue-status').textContent='発行見本番号：DEMO-ISS-'+cases[chosen].id.slice(-3)+'（未提出・未保存）';});
resetFilter();selectCase(0);

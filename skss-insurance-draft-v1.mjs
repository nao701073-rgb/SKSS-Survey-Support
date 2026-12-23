import {TransferStore,validCase} from './insurance-transfer-v1.mjs?v=85-handoff1';
import {readInsuranceDocument,locateQuote,locator as pageLocator} from './insurance-ocr-v2.mjs';
const panel=document.getElementById('ai');
if(panel){
const id=x=>document.getElementById('ins-'+x);
const fields=[['caseId','案件番号'],['reportDate','報告日'],['inspectionDate','調査日'],['place','調査場所'],['cargo','貨物・対象物'],['quantity','数量・単位'],['vessel','船名'],['voyage','航海番号'],['bl','B/L番号'],['port','港名']];
const groups=[['observed','現認・確認した事実'],['reported','関係者からの申告・聴取'],['pending','未確認事項']];
let gen=0,photoGen=0,photos=[],draft=null,fileRefs=[],documentSources=new Set(),busy=false,activeOCR=null,readCase=null;
const transfer=new TransferStore();let transferVersion=0,transferBlocked=false,rawEvidence=null,fieldEvidence=new Map(),exporting=false;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
panel.innerHTML='<h1>AI作成レポート</h1><h2>保険サーベイ報告書の下書き作成</h2><p>資料・写真を端末内で読み取り、確認した内容を整理して下書きを作ります。現在の公開版では文章生成AIには未接続です。</p><p><small>資料は外部に送信せず、ブラウザー内で一時処理します。画面を離れる、ログアウトする、または新規作成すると未保存の入力・画像は消去されます。</small></p><form id="ins-form" autocomplete="off"><div class="grid"><label>区分<select id="ins-type"><option value="marine">マリン</option><option value="nonmarine">ノンマリン</option></select></label><label>報告段階<select id="ins-stage"><option value="interim">中間</option><option value="final">最終</option></select></label></div><h3>1. 資料の読み取り・写真の添付</h3><label>文字を読み取る PDF・画像（1回1件）<input type="file" id="ins-document" accept="application/pdf,image/png,image/jpeg,image/webp"></label><label>OCR言語<select id="ins-lang"><option value="jpn+eng">日本語＋英語</option><option value="eng">英語</option></select></label><label>読取方式<select id="ins-mode"><option value="auto">自動（文字層優先・無ければOCR）</option><option value="image">画像OCR（PDF全ページ）</option></select></label><button type="button" id="ins-read">資料を読み取る</button><button type="button" id="ins-cancel-read" disabled>読み取りを取り消す</button><p><small>PDFは3ページ・20 MiB、画像は5 MiB以内。OCRは45秒まで。数値や品名も誤認識することがあるため、原本との照合が必要です。</small></p><div id="ins-raw-origin" role="status"></div><p id="ins-status" role="status" aria-live="polite"></p><label>読み取り候補（原本と照合し、必要箇所を選択）<textarea id="ins-raw" rows="7"></textarea></label><p id="ins-raw-location" role="status">選択した候補の出典位置がここに表示されます。</p><button type="button" id="ins-fill">同名の事実欄への候補を表示</button><div id="ins-candidates"></div><label>転記先<select id="ins-group"><option value="observed">現認・確認した事実</option><option value="reported">関係者からの申告・聴取</option><option value="pending">未確認事項</option></select></label><button type="button" id="ins-move">選択文字を転記</button><label>現場写真（最大6枚、各5 MiB）<input type="file" multiple id="ins-photos" accept="image/png,image/jpeg,image/webp"></label><div id="ins-photo-list"></div><h3>2. 案件情報と確認した内容</h3><div class="grid">'+fields.map(([k,l])=>'<label>'+l+'<input id="ins-'+k+'" maxlength="400"></label>').join('')+'</div>'+groups.map(([key,label])=>'<label>'+label+'<textarea id="ins-'+key+'" rows="4" maxlength="4000"></textarea></label><label>出典・情報提供者（'+label+'）<input id="ins-'+key+'-source" maxlength="200"></label>').join('')+'<p>原因・求償・補償・支払額は自動判定しません。</p><label><input type="checkbox" id="ins-confirm"> 原本の記載と入力内容、現認／申告の区分を確認しました。</label><div class="actions"><button type="button" id="ins-generate">確認情報から下書きを作成</button><button type="reset">新規作成（未保存の内容を消去）</button></div></form><h3>3. 下書きの確認・保存</h3><textarea id="ins-output" readonly rows="15"></textarea><button type="button" id="ins-download" disabled>写真付き下書き（HTML・印刷対応）を保存</button><p id="ins-result" role="status"></p>';
// Private, explicit user-initiated local transfer. No persistent storage or network.
const transferPanel=document.createElement('section');
transferPanel.id='ins-transfer-panel';
transferPanel.innerHTML='<h3>4. PC用受渡しZIP保存（保険AI用）</h3><p>原本ファイルと読み取り候補を、確認待ちのまま保存します。PCのローカル側で再確認し、別途AI処理を行うためのZIPです。公開サイトはAI未接続で、自動送信・自動報告書完成は行いません。Word・Excel・CSV・TXTは原本だけを含め、本文読み取りはローカル側で行います。案件番号を先に入力してください。</p><div class="grid"><label>追加資料の区分<select id="ins-transfer-kind"><option value="other">その他</option><option value="request">依頼書</option><option value="inspection">検査資料</option><option value="estimate">見積書</option><option value="invoice">請求書</option><option value="packing">梱包明細</option><option value="scan">スキャン</option><option value="statement">聴取・申告資料</option></select></label><label>資料の役割<select id="ins-transfer-role"><option value="original">原本</option><option value="reference">参考資料</option></select></label><label>改訂元（任意）<select id="ins-transfer-revision"><option value="">新規資料</option></select></label></div><label>原本ファイル（PDF・DOCX・XLSX・CSV・TXT・画像）<input id="ins-transfer-files" type="file" multiple accept=".pdf,.docx,.xlsx,.csv,.txt,.png,.jpg,.jpeg,.webp"></label><button id="ins-transfer-add" type="button">この案件に追加</button><p>最大32点・1点20 MiB・合計90 MiB。旧DOC/XLSは、対応する原本からDOCX/XLSXに別途変換してください。CSV/TXTはUTF-8形式（BOM可）に対応します。現場写真は上の写真添付から登録してください。</p><div id="ins-transfer-list"></div><p id="ins-transfer-status" role="status" aria-live="polite"></p><button id="ins-transfer-new" type="button" hidden>新しい案件として開始（既存入力消去）</button><label><input id="ins-transfer-confirm" type="checkbox"> この案件の資料・候補をローカル作業用ZIPに保存することを確認しました。</label><label>受渡し形式<select id="ins-handoff-mode"><option value="v3">PC v3用（20 MiB・24時間・再承認）</option><option value="legacy">旧版互換（90 MiB・期限なし）</option></select></label><button id="ins-transfer-download" type="button" disabled>PC用受渡しZIPを保存</button><ol><li>確認欄を選択してZIPを保存します。</li><li>別途起動したPCローカル受取画面で保存したZIPを選択します（未導入・起動保留時は操作できません）。</li><li>原本と説明を照合して個別承認します。期限内でも自動承認・自動送信はしません。</li></ol><p>このZIPに含まれる候補および写真説明はローカル側で再確認が必要です。ZIPは保存先端末の管理対象です。</p>';
panel.append(transferPanel);
function caseKey(){return id('caseId').value.trim();}
function transferStatus(s){id('transfer-status').textContent=s;}
function invalidateTransfer(){++transferVersion;id('transfer-confirm').checked=false;id('transfer-download').disabled=true;}
function showTransfer(){
 const list=id('transfer-list');list.replaceChildren();
 const rev=id('transfer-revision'),keep=rev.value;rev.replaceChildren(new Option('新規資料',''));
 for(const d of transfer.manifestDocs){
  const line=document.createElement('p');line.title='SHA256: '+d.sha256;line.textContent=d.kind+'：'+d.name+'（'+d.bytes.toLocaleString('ja-JP')+' bytes）'+(d.revision_of?'／改訂版候補（旧版も保持）':'');list.append(line);
  if(d.kind!=='photo')rev.append(new Option(d.name+' ['+d.sha256.slice(0,8)+']',d.sha256));
 }
 if([...rev.options].some(o=>o.value===keep))rev.value=keep;
 if(!transfer.size)list.textContent='この案件の受渡し資料はまだありません。';
 id('transfer-new').hidden=!transferBlocked;
}
function resetTransfer(){transfer.clear();transferBlocked=false;rawEvidence=null;fieldEvidence.clear();exporting=false;id('transfer-files').value='';id('transfer-kind').value='other';id('transfer-role').value='original';invalidateTransfer();showTransfer();transferStatus('');}
function checkTransferCase(){
 const now=caseKey();
 if(transferBlocked)throw Error('新しい案件として開始し、資料を再添付してください。');
 if(transfer.caseId&&transfer.caseId!==now){
  transfer.clear();rawEvidence=null;fieldEvidence.clear();transferBlocked=true;invalidateTransfer();showTransfer();
  throw Error('案件番号が変更されました。前の資料は受渡し対象から消去しました。新しい案件として開始してください。');
 }
 return now;
}
async function addTransfer(files,kind,role='original',revision=null){
 const caseId=checkTransferCase();if(!validCase(caseId))throw Error('受渡しには先に案件番号を半角英数字・ハイフン・アンダースコアの3〜80文字で入力してください。');
 invalidateTransfer();const before=transfer.size;
 const ids=await transfer.add(files,{caseId,kind,role,revision});
 if(caseKey()!==caseId||transferBlocked)throw Error('案件が変更されたため資料を受渡し対象にしませんでした。');
 if(revision&&rawEvidence?.sha===revision){discardRead();id('status').textContent='改訂元の読取候補を消去しました。追加した改訂原本を読取欄で再確認してください。';}
 showTransfer();transferStatus((transfer.size-before)+'点追加しました。同じSHA256の資料は重複しません。');return ids;
}
id('transfer-files').addEventListener('change',invalidateTransfer);
for(const k of ['transfer-kind','transfer-role','transfer-revision','handoff-mode'])id(k).addEventListener('change',invalidateTransfer);
id('transfer-add').onclick=async()=>{try{await addTransfer(Array.from(id('transfer-files').files),id('transfer-kind').value,id('transfer-role').value,id('transfer-revision').value||null);id('transfer-files').value='';}catch(e){transferStatus(e.message);}};
id('caseId').addEventListener('input',()=>{invalidateTransfer();if(readCase!==null&&readCase!==caseKey()){discardRead();id('document').value='';id('status').textContent='案件変更のため前の読取候補を消去しました。';}if(transfer.caseId&&transfer.caseId!==caseKey()){++photoGen;photos=[];id('photos').value='';id('photo-list').replaceChildren();try{checkTransferCase();}catch(e){transferStatus(e.message);}}});
id('transfer-new').onclick=()=>{const now=caseKey();if(!validCase(now)){transferStatus('新しい案件番号を入力してください。');return;}if(!window.confirm('現在の資料・入力・写真を消去して、この案件を新規開始しますか。'))return;id('form').reset();id('caseId').value=now;transfer.bind(now);transferStatus('新しい案件を開始しました。原本を添付してください。');showTransfer();};
function isActiveSource(h){return transfer.docs.has(h)&&!transfer.manifestDocs.some(d=>d.revision_of===h);}
function sourceEvidence(text,start=null){
 if(!rawEvidence||rawEvidence.caseId!==caseKey()||!isActiveSource(rawEvidence.sha)||id('raw').value!==rawEvidence.full||!text)return null;
 const found=locateQuote(rawEvidence,text,start);if(!found)return null;
 return {doc_sha256:rawEvidence.sha,locator:found.locator,source_role:transfer.docs.get(rawEvidence.sha).source_role,isOCR:found.isOCR};
}
const fieldMap={caseId:'other',reportDate:'date',inspectionDate:'date',place:'place',cargo:'cargo',quantity:'quantity',vessel:'other',voyage:'other',bl:'other',port:'place'};
const catMap={observed:'confirmed',reported:'reported',pending:'unconfirmed'};
const manual=(quote,category,field)=>({doc_sha256:null,locator:null,quote,category,field,review_state:'pending_review',source_role:'manual'});
const sourced=(quote,category,field,evidence)=>({doc_sha256:evidence.doc_sha256,locator:evidence.locator,source_role:evidence.source_role,quote,category:evidence.isOCR?'pending_review':category,field,review_state:'pending_review'});
function transferCandidates(){
 const out=[];
 for(const [k] of fields){if(k==='caseId')continue;const value=id(k).value.trim();if(!value)continue;
  const e=fieldEvidence.get(k);if(e&&e.value===value&&e.source&&!isActiveSource(e.source.doc_sha256))throw Error('失効した改訂元からの転記候補が残っています。'+k+'を照合し直してください。');
  out.push(e&&e.value===value&&e.source&&isActiveSource(e.source.doc_sha256)?sourced(e.quote,'pending_review',fieldMap[k],e.source):manual(value,'pending_review',fieldMap[k]));
 }
 for(const [k] of groups){
  const v=id(k).value.trim();if(!v)continue;const e=fieldEvidence.get(k);if(e&&e.value===v&&e.parts?.some(x=>x.source&&!isActiveSource(x.source.doc_sha256)))throw Error('失効した改訂元の転記候補が残っています。照合し直してください。');
  if(e&&e.value===v&&!e.rawUnlinked&&e.parts?.length&&e.parts.every(x=>x.source&&isActiveSource(x.source.doc_sha256))){
   for(const part of e.parts)out.push(sourced(part.quote,catMap[k],'statement',part.source));
  }else out.push(manual(v,e?.rawUnlinked&&e.value===v?'pending_review':catMap[k],'statement'));
 }
 // Unselected raw OCR is not approved evidence; retain the actual source and pending status only.
 if(rawEvidence&&rawEvidence.caseId===caseKey()&&isActiveSource(rawEvidence.sha)){
  for(const page of rawEvidence.pages){
   for(let start=0;start<page.text.length;start+=4000){const piece=page.text.slice(start,start+4000),quote=piece.trim();if(quote)out.push(sourced(quote,'pending_review','other',{doc_sha256:rawEvidence.sha,locator:pageLocator(page,start+piece.indexOf(quote),quote.length),source_role:transfer.docs.get(rawEvidence.sha).source_role,isOCR:page.mode==='ocr'}));}
  }
 }
 return out;
}
id('transfer-confirm').onchange=()=>{id('transfer-download').disabled=!id('transfer-confirm').checked||busy||transfer.pending||exporting||transferBlocked;};
id('transfer-download').onclick=async()=>{
 if(!id('transfer-confirm').checked||busy||transfer.pending||exporting||transferBlocked){transferStatus('原本・入力内容の確認後に保存してください。');return;}
 const version=transferVersion,caseId=caseKey(),localV3=id('handoff-mode').value==='v3';exporting=true;id('transfer-download').disabled=true;
 try{
  checkTransferCase();
  if(id('transfer-files').files.length)throw Error('追加待ちの資料があります。この案件に追加してから保存してください。');
  const pp=photos.map((p,i)=>({doc_sha256:p.sha||null,caption:id('cap-'+i).value,caption_reviewed:!!id('cap-reviewed-'+i)?.checked}));
  if(pp.some(p=>!p.doc_sha256||!transfer.docs.has(p.doc_sha256)))throw Error('現場写真の原本をこの案件に再添付してください。');
  const blob=await transfer.build({caseId,candidates:transferCandidates(),photos:pp,localV3});
  if(version!==transferVersion||caseId!==caseKey()||!id('transfer-confirm').checked)throw Error('入力が変更されたため保存しませんでした。');
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='SKSS_'+caseId+(localV3?'_insurance-v3.zip':'_insurance-transfer.zip');a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);
  transferStatus(localV3?'PC v3用ZIPを端末内に保存しました（24時間以内に選択・個別再承認）。自動送信やAI起動はありません。':'原本・確認待ち候補のZIPを端末内に保存しました。ローカル側で再確認してください。');
 }catch(e){transferStatus(e.message);}finally{exporting=false;id('transfer-download').disabled=!id('transfer-confirm').checked||busy||transfer.pending||transferBlocked;}
};
showTransfer();
function clearDraft(){draft=null;id('output').value='';id('download').disabled=true;id('confirm').checked=false;id('result').textContent='';}
function clear(){discardRead();resetTransfer();++photoGen;photos=[];fileRefs=[];documentSources.clear();busy=false;id('read').disabled=false;id('raw').value='';id('photo-list').replaceChildren();id('candidates').replaceChildren();id('status').textContent='';clearDraft();}
id('form').addEventListener('reset',clear);
const hideWatch=new MutationObserver(()=>{if(panel.hidden||document.getElementById('desk').hidden){id('form').reset();clear();}});hideWatch.observe(panel,{attributes:true,attributeFilter:['hidden']});hideWatch.observe(document.getElementById('desk'),{attributes:true,attributeFilter:['hidden']});window.addEventListener('pagehide',()=>{id('form').reset();clear();});
id('form').addEventListener('input',e=>{invalidateTransfer();if(e.target!==id('confirm'))clearDraft();});id('confirm').addEventListener('change',()=>{if(!id('confirm').checked)clearDraft();});
function discardRead(){
 ++gen;activeOCR?.abort();activeOCR=null;rawEvidence=null;readCase=null;busy=false;id('read').disabled=false;id('cancel-read').disabled=true;id('raw').value='';id('raw-origin').textContent='';id('raw-location').textContent='選択した候補の出典位置がここに表示されます。';id('candidates').replaceChildren();fileRefs=[];invalidateTransfer();clearDraft();
}
id('document').addEventListener('change',()=>{discardRead();id('status').textContent='';});
for(const x of ['lang','mode'])id(x).addEventListener('change',()=>{discardRead();id('status').textContent='設定を変更しました。もう一度読み取ってください。';});
id('cancel-read').onclick=()=>{discardRead();id('status').textContent='読み取りを取り消しました。候補は保存されません。';};
function showSelectionLocation(){const r=id('raw'),piece=r.value.slice(r.selectionStart,r.selectionEnd),text=piece.trim();if(!text){id('raw-location').textContent='選択した候補の出典位置がここに表示されます。';return;}const found=sourceEvidence(text,r.selectionStart+piece.indexOf(text));id('raw-location').textContent=found?'出典位置：'+found.locator+'（未照合）':'出典位置未照合（手入力・変更・複数箇所・未登録原本など）';}
for(const event of ['select','keyup','mouseup','input'])id('raw').addEventListener(event,showSelectionLocation);
async function canvasImage(f,max=2000){if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>5*1024*1024)throw Error('画像形式またはサイズを確認してください。');const bitmap=await createImageBitmap(f);try{if(!bitmap.width||!bitmap.height||bitmap.width*bitmap.height>50000000)throw Error('画像サイズを縮小してください。');let a=Math.min(1,max/Math.max(bitmap.width,bitmap.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bitmap.width*a));c.height=Math.max(1,Math.round(bitmap.height*a));c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);return c;}finally{bitmap.close();}}
id('read').onclick=async()=>{
 const f=id('document').files[0];if(!f){id('status').textContent='資料を選択してください。';return;}
 discardRead();const run=gen,caseAtStart=caseKey(),controller=new AbortController();activeOCR=controller;readCase=caseAtStart;busy=true;id('read').disabled=true;id('cancel-read').disabled=false;id('status').textContent='端末内で読み取り中…';
 const live=()=>run===gen&&caseAtStart===caseKey()&&!controller.signal.aborted;
 try{
  const result=await readInsuranceDocument(f,{signal:controller.signal,lang:id('lang').value,mode:id('mode').value,onProgress:t=>{if(live())id('status').textContent=t;}});if(!live())return;
  let originSha=null;
  if(validCase(caseAtStart)&&!transferBlocked){try{[originSha]=await addTransfer([f],/\.pdf$/i.test(f.name)?'other':'scan');if(!live())return;}catch(e){if(live())transferStatus('原本の受渡し登録は未完了：'+e.message);}}
  else{transferStatus('PC用受渡しのため、案件番号を入力して原本を再添付してください。');}
  if(!live())return;
  if(originSha&&!isActiveSource(originSha))throw Error('改訂元の資料は失効しています。改訂版を選択してください。');
  id('raw').value=result.full;fileRefs=[f.name];
  id('raw-origin').textContent=result.pages.map(p=>(p.isPdf?'PDF p.'+p.page:'画像')+'：'+(p.mode==='ocr'?'OCR候補'+(p.confidence!==null?'（認識信頼度 '+p.confidence+'、正確性の保証なし）':''):'文字層候補')).join(' / ');
  if(originSha&&isActiveSource(originSha))rawEvidence={...result,sha:originSha,caseId:caseAtStart};
  invalidateTransfer();id('status').textContent='読取候補です。原本・位置・数値を必ず照合してください。認識結果は確定情報ではありません。'+(result.pages.some(p=>p.mode==='ocr'&&/\d[.,]\d/.test(p.text))?' 小数点・桁区切りを含む数字は原本との照合が必要です。':'');
 }catch(e){if(live())id('status').textContent='読み取り未完了。'+(e.message||'手入力してください。');}
 finally{if(run===gen){activeOCR=null;busy=false;id('read').disabled=false;id('cancel-read').disabled=true;invalidateTransfer();}}
};
id('move').onclick=()=>{const r=id('raw'),s=r.value.slice(r.selectionStart,r.selectionEnd).trim(),g=id('group').value;if(!s){id('status').textContent='読み取り候補から転記する文字を選択してください。';return;}const dest=id(g);if(dest.value.length+s.length+1>4000)return;const previous=dest.value.trim(),prior=fieldEvidence.get(g),source=sourceEvidence(s,r.selectionStart+r.value.slice(r.selectionStart,r.selectionEnd).indexOf(s));dest.value+=(dest.value?'\n':'')+s;if((!previous||prior?.value===previous&&!prior.rawUnlinked)&&source){fieldEvidence.set(g,{value:dest.value.trim(),parts:[...(prior?.parts||[]),{quote:s,source}]});}else{fieldEvidence.set(g,{value:dest.value.trim(),rawUnlinked:true,parts:prior?.value===previous?(prior.parts||[]):[]});}invalidateTransfer();const src=id(g+'-source');if(!src.value&&fileRefs.length)src.value=fileRefs[0].slice(0,200);for(const ref of fileRefs)documentSources.add(ref);clearDraft();id('status').textContent='選択文字を転記しました。情報区分と出典を確認してください。';};
const labels={caseId:['案件番号','受注番号','Case ID','Report No.'],reportDate:['報告日','Report Date'],inspectionDate:['調査日','Inspection Date'],place:['調査場所','Inspection Place'],cargo:['貨物','品名','Cargo'],quantity:['数量','Quantity'],vessel:['船名','Vessel'],voyage:['航海番号','Voyage'],bl:['B/L番号','B/L No.'],port:['港名','Port']};
id('fill').onclick=()=>{const c=id('candidates');c.replaceChildren();let n=0;for(const [key,names] of Object.entries(labels)){if(id(key).value)continue;for(const line of id('raw').value.split(/\r?\n/)){const pos=line.search(/[:：]/);if(pos<0||!names.some(x=>x.toLowerCase()===line.slice(0,pos).trim().toLowerCase()))continue;const val=line.slice(pos+1).trim();if(!val||val.length>400)continue;const label=document.createElement('label'),b=document.createElement('button');const loc=sourceEvidence(line.trim());label.textContent=fields.find(x=>x[0]===key)[1]+' 候補：'+val+' ／ '+(loc?.locator||'出典位置未照合')+' ';b.type='button';b.textContent='この候補を入力';b.onclick=()=>{if(!id(key).value){id(key).value=val;fieldEvidence.set(key,{value:val,quote:line.trim(),source:sourceEvidence(line.trim())});invalidateTransfer();for(const ref of fileRefs)documentSources.add(ref);clearDraft();}label.remove();};label.append(b);c.append(label);n++;break;}}if(!n)c.textContent='空欄へ転記できる同名項目はありません。必要箇所を手入力してください。';};
id('photos').onchange=async()=>{const files=Array.from(id('photos').files),run=++photoGen;photos=[];invalidateTransfer();try{transfer.dropPhotos();showTransfer();}catch(e){transferStatus(e.message);}id('photo-list').replaceChildren();clearDraft();if(files.length>6||files.some(f=>f.size>5*1024*1024)){id('status').textContent='写真は6枚以内、各5 MiB以内にしてください。';return;}let result=[],photoIds=[];try{if(files.length&&validCase(caseKey())&&!transferBlocked){try{photoIds=await addTransfer(files,'photo');}catch(e){transferStatus('写真原本の登録は未完了：'+e.message);}}for(const [fi,f] of files.entries()){const c=await canvasImage(f,1280);result.push({name:f.name,sha:photoIds[fi]||null,data:c.toDataURL('image/jpeg',0.80)});c.width=c.height=0;}if(run!==photoGen)return;photos=result;id('photo-list').replaceChildren();for(const [n,p] of photos.entries()){const row=document.createElement('label'),img=document.createElement('img'),cap=document.createElement('input');row.textContent='写真 '+(n+1)+'：'+p.name+'　説明（確認済みの内容）';img.src=p.data;img.alt='添付写真'+(n+1);img.width=160;cap.id='ins-cap-'+n;cap.maxLength=400;const checked=document.createElement('input');checked.type='checkbox';checked.id='ins-cap-reviewed-'+n;checked.setAttribute('aria-label','写真説明を端末で確認');cap.oninput=()=>{checked.checked=false;};row.append(img,cap,checked,document.createTextNode(' 写真説明を端末で確認（ローカル側で再確認）'));id('photo-list').append(row);}clearDraft();}catch(e){id('status').textContent=e.message;}};
function snapshot(){const input={type:id('type').value,stage:id('stage').value};for(const [k] of fields)input[k]=id(k).value;for(const [k] of groups)input[k]=id(k).value.trim()?[{text:id(k).value,source:id(k+'-source').value}]:[];input.attachments=[...Array.from(documentSources).map(name=>({text:'照合資料：'+name,source:'ユーザー添付・転記'})),...photos.map((p,i)=>({text:'写真 '+(i+1)+' '+p.name+(id('cap-'+i).value?'：'+id('cap-'+i).value:''),source:'ユーザー添付'}))];return input;}
id('generate').onclick=()=>{if(transferBlocked){id('result').textContent='新しい案件として開始してください。';return;}if(busy||!id('confirm').checked){id('result').textContent='資料読取後、確認欄にチェックしてください。';return;}for(const [k] of groups)if(k!=='pending'&&id(k).value.trim()&&!id(k+'-source').value.trim()){id('result').textContent='現認・申告には出典を入力してください。';return;}try{transferCandidates();const input=snapshot(),result=SSCDraftGuard.compose(input);draft={result,photos:photos.map((p,i)=>({...p,caption:id('cap-'+i).value}))};id('output').value=result.text;id('download').disabled=false;id('result').textContent='下書きを作成しました（AI文章生成未接続、正式様式未照合）。';}catch(e){id('result').textContent=e.message||'入力を確認してください。';}};
id('download').onclick=()=>{if(!draft)return;const title=esc(draft.result.title),doc='<!doctype html><html lang="ja"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';img-src data:;style-src \'unsafe-inline\'"><title>'+title+'</title><style>@page{size:A4;margin:16mm}body{font-family:Meiryo,"Yu Gothic","Noto Sans CJK JP",Arial,sans-serif;font-size:11pt;margin:2em;color:#172638}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;line-height:1.6}figure{break-inside:avoid;margin:1em 0}img{max-width:100%;max-height:125mm;object-fit:contain}figcaption{overflow-wrap:anywhere}</style><h1>'+title+'</h1><p>確認・承認前／正式様式未照合</p><pre>'+esc(draft.result.text.split("\n").slice(2).join("\n"))+'</pre><h2>添付写真</h2>'+draft.photos.map((p,i)=>'<figure><img src="'+p.data+'" alt="写真 '+(i+1)+'"><figcaption>写真 '+(i+1)+'：'+esc(p.name)+'<br>'+esc(p.caption)+'</figcaption></figure>').join('')+'</html>';const u=URL.createObjectURL(new Blob([doc],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='保険サーベイ報告書_下書き.html';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);};
}

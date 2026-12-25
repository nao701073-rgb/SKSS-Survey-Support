'use strict';
(() => {
const $=x=>document.getElementById(x), root=$('eighth-guide');
if(!root)return;
const setup=$('eighth-setup'), setupMessage=$('eighth-setup-message'),importBtn=$('eighth-import'),status=$('local-reference-status');
importBtn.addEventListener('click',()=>$('local-reference-import').click());
if(typeof sharedGuest!=='undefined'&&sharedGuest)importBtn.hidden=true;
function showSetup(d,ready=true){
 const have=!!d?.products?.size,legend=!!(d?.legends?.size||d?.longLegends?.size);
 $('eighth-form').hidden=!have;setup.hidden=!ready||(have&&legend);
 if(setup.hidden){setupMessage.textContent='';return;}
 if(typeof sharedGuest!=='undefined'&&sharedGuest&&!have){setupMessage.textContent='第8版データの読み込みを待つか、再取得してください。';return;}
 const previous=status.textContent;
 setupMessage.textContent=(have?'記号の原文・参考仮訳を表示するには、この端末で照合データを追加してください。':'この端末に第8版の照合データがないため、前荷・次荷を選べません。照合データを取り込むと、この端末で検索できます。')+(/^取り込みできませんでした。/.test(previous)?' '+previous:'');
}

const from=$('eighth-from'),to=$('eighth-to'),result=$('eighth-result'),search=$('eighth-search');
const mk=(tag,value)=>{const el=document.createElement(tag);if(value!==undefined)el.textContent=value;return el;};
function englishFirst(name){
 const parts=name.split('／').map(v=>v.trim());
 if(parts.length!==2||!parts[0]||!parts[1])return name;
 const jp=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
 return jp.test(parts[0])&&!jp.test(parts[1])?parts[1]+'／'+parts[0]:parts.join('／');
}
const options=(el,products)=>{
 const prior=el.value;el.replaceChildren();const empty=mk('option','選択してください');empty.value='';el.append(empty);
 for(const [id,label] of products){const o=mk('option',englishFirst(label));o.value=id;el.append(o);}
 if(products.has(prior))el.value=prior;el.disabled=!products.size;
};
function extract(rows,matrix,bodies=[],parallel=[]){
 const pairs=new Map(),products=new Map(),legends=new Map();
 for(const [title,topic,loc,note] of rows){
  if(title!=='Tank Cleaning Guide 第8版（2011）')continue;
  const pair=/^照合例：(.{1,85}) → (.{1,85})$/.exec(topic),cell=/^添付第8版PDF(\d{1,3})頁（冊子(\d{1,3})頁）、表1 FROM No\.(\d{1,3})／TO No\.(\d{1,3})$/.exec(loc),code=/^第8版の原表の交点は([A-Z]{1,3}|[0-9]{1,2})。/.exec(note);
  if(pair&&cell&&code&&+cell[1]>=15&&+cell[1]<=303&&+cell[1]-3===+cell[2]){
   const [pdf,paper,prev,next]=cell.slice(1);const k=prev+':'+next;const labels=pair.slice(1);
   if(pairs.has(k)&&pairs.get(k).code!==code[1]){pairs.set(k,{conflict:true});continue;}
   if(pairs.has(k)&&pairs.get(k).conflict)continue;
   const namesOk=(!products.has(prev)||products.get(prev)===labels[0])&&(!products.has(next)||products.get(next)===labels[1]);
   if(!namesOk){pairs.set(k,{conflict:true});continue;}
   pairs.set(k,{pdf,paper,code:code[1]});products.set(prev,labels[0]);products.set(next,labels[1]);continue;
  }
  const h=/^記号 ([A-Z0-9]{1,3})｜(塗装タンク|ステンレスタンク)｜(原文|参考仮訳)$/.exec(topic);
  const pin=/^添付第8版PDF(30[5-9]|31[0-3])頁（冊子(30[2-9]|310)頁）、表2$/.exec(loc);
  if(h&&pin&&+pin[1]-3===+pin[2]){
   const k=h[1]+'|'+h[2]+'|'+h[3]; const p={note,paper:pin[2],pdf:pin[1]};
   if(!legends.has(k))legends.set(k,p);else if(legends.get(k)?.note!==note)legends.set(k,null);
  }
 }


 // New long-form rows keep the ordinary 480-character reference limit.
 const general='Tank Cleaning Guide 第8版（2011）';
 const bodyMap=new Map(bodies.map(r=>[JSON.stringify(r.slice(0,2)),r])),pairedMap=new Map(parallel.map(r=>[JSON.stringify(r.slice(0,2)),r]));
 const blank=new Set(),notePairs=new Map(),longLegends=new Map();
 const save=(map,k,v)=>{if(!map.has(k))map.set(k,v);else if(JSON.stringify(map.get(k))!==JSON.stringify(v))map.set(k,null);};
 for(const [title,topic,loc,note] of rows){
  if(!title.startsWith(general+'｜'))continue;
  const part=title.slice(general.length+1);
  const h=/^記号 ([A-Z]{1,2})｜(塗装タンク|ステンレスタンク|共通注記)$/.exec(part);
  const pin=/^添付第8版PDF(30[5-9]|31[0-3])頁（冊子(30[2-9]|310)頁）、表2$/.exec(loc);
  const caution=part==='d) CAUTION'&&loc==='添付第8版PDF314頁（冊子311頁）、d) CAUTION';
  const generalNote=part==='表2｜共通注記'&&pin&&+pin[1]===305;
  const code=h?.[1], type=h?.[2];
  if(!caution&&!generalNote&&(!h||!pin||+pin[1]-3!==+pin[2]))continue;
  if(part==='記号 Z｜ステンレスタンク'&&+pin?.[1]===313&&topic==='原表空欄'&&note==='原表の該当欄は空欄'){blank.add('Z|ステンレスタンク');continue;}
  if(topic!==part||note!=='原画像照合・原文と参考仮訳')continue;
  const k=JSON.stringify([title,loc]),b=bodyMap.get(k),p=pairedMap.get(k);
  if(!b||!p||b[2]!==p[2]||!p[2].trim()||!p[3].trim())continue;
  const lines=x=>x.split(/\r?\n/u).filter(l=>l.trim()),en=lines(p[2]),ja=lines(p[3]);
  if(en.length!==ja.length)continue;
  const v={orig:{note:p[2],paper:caution?'311':pin[2],pdf:caution?'314':pin[1]},ja:{note:p[3],paper:caution?'311':pin[2],pdf:caution?'314':pin[1]}};
  if(caution||generalNote||type==='共通注記')save(notePairs,caution?'CAUTION':generalNote?'GENERAL':code,v);
  else save(longLegends,code+'|'+type,v);
 }
 const blocks=new Map(matrix?.blocks??[]),styles=new Map((matrix?.styles??[]).map(r=>[r[0]+':'+r[1],r])),annotations=new Map((matrix?.annotations??[]).map(r=>[r[0]+':'+r[1],r]));
 for(const [id,name] of matrix?.products??[])if(!products.has(String(id)))products.set(String(id),name);
 const lookup=(prev,next)=>{
  const legacy=pairs.get(prev+':'+next),p=15+Math.floor((+prev-1)/25)*17+Math.floor((+next-1)/25);
  const b=blocks.get(p);
  if(!b)return legacy;
  const code=b[(+prev-1)%25].split(' ')[(+next-1)%25];
  const ann=annotations.get(prev+':'+next);
  if(ann){if(ann[2]!==code||(legacy&&(legacy.conflict||legacy.code!==code)))return {conflict:true};return {annotation:true,code,pdf:p,paper:p-3,kind:ann[3]};}
  if(code==='~'){
   const style=styles.get(prev+':'+next);
   if(!style)return legacy;
   if(legacy&&(legacy.conflict||legacy.code!==style[2]))return {conflict:true};
   return {pdf:p,paper:p-3,code:style[2],historicalStyle:style[3]};
  }

  if(legacy&&(legacy.conflict||legacy.code!==code))return {conflict:true};
  return code==='.'?{empty:true}:{pdf:p,paper:p-3,code};
 };
 return {lookup,products:new Map([...products].sort((a,b)=>Number(a[0])-Number(b[0]))),legends,longLegends,notePairs,blank};
}
function draw(d){
 const {lookup,products,legends,longLegends,notePairs,blank}=d;result.replaceChildren();
 if(!products.size){result.append(mk('p','第8版の照合済みデータは、この端末ではまだ検索できません。'));return;}
 if(!from.value||!to.value){result.append(mk('p','前荷と次荷を選んでください。'));return;}
 const row=lookup(from.value,to.value);
 if(row?.conflict){result.append(mk('p','この組み合わせには表記の不一致があり、確認が必要です。'));return;}
 if(!row){result.append(mk('p','この組み合わせは原表との照合が済んでいません。'));return;}
 if(row.annotation){result.append(mk('p','原表の印刷記号：'+row.code+'（原表注記あり・意味未確認）'),mk('p',(row.kind==='handwritten-circle'?'手書き丸囲み':row.kind==='faint-handwritten-circle'?'薄い手書き丸囲み':'原表注記')+'の意味が確認できていないため、この組み合わせの説明・適否判定は保留しています。'),mk('small','出典：Tank Cleaning Guide 第8版（2011）、表1、冊子'+row.paper+'頁。'));return;}
 if(row.empty){result.append(mk('p','第8版の原表では、この欄は空欄です。'));return;}
 const head=mk('div');head.className='eighth-hit';head.append(mk('strong',englishFirst(products.get(from.value))+' → '+englishFirst(products.get(to.value))),mk('span','原表の記号：'+row.code));result.append(head);
 if(row.historicalStyle){
  const h={bi:['太字・斜体','当時の3リストに掲載なし'],bu:['太字・下線','当時FOSFAの直前荷禁止'],plain:['標準書体','当時FOSFA・NIOP・ECのリストに掲載'],i:['斜体','当時FOSFA・NIOPのリストに掲載'],iu:['斜体・下線','当時FOSFAのリストに掲載'],u:['下線','当時NIOPのリストに掲載']}[row.historicalStyle];
  if(!h){result.replaceChildren(mk('p','原表書体の確認が必要です。'));return;}
  const em=mk('p'),glyph=mk('span',row.code);
  glyph.style.fontWeight=['bi','bu'].includes(row.historicalStyle)?'bold':'normal';
  glyph.style.fontStyle=['bi','i','iu'].includes(row.historicalStyle)?'italic':'normal';
  glyph.style.textDecoration=['bu','iu','u'].includes(row.historicalStyle)?'underline':'none';
  em.append('原表書体：',glyph,'（'+h[0]+'）');result.append(em,mk('p','旧版当時の前荷リスト記載：'+h[1]),mk('small','出典：第8版（2011）冊子6頁。FOSFA 2008年、NIOP 2007年、EC 2004/4。現在の前荷適否を判定するものではありません。'));
 }

 const columns=[],missing=[],shared=notePairs.get(row.code),globalNote=notePairs.get('GENERAL'),caution=notePairs.get('CAUTION');
 const renderType=['塗装タンク','ステンレスタンク'];
 if(row.code!=='OO')for(const type of renderType){
  const k=row.code+'|'+type,l=longLegends.get(k);
  const orig=l?.orig??legends.get(k+'|原文'),ja=l?.ja??legends.get(k+'|参考仮訳');
  const heading=type==='塗装タンク'?'COATED TANKS':'STAINLESS STEEL TANKS';
  if(blank.has(k)){if(orig||ja){missing.push(heading+'（原表空欄と本文が競合）');continue;}columns.push({heading,empty:true});continue;}
  if(!orig||!ja||orig.pdf!==ja.pdf){missing.push(heading);continue;}
  const numbers=s=>s.split(/\r?\n/u).map(l=>l.trim()).filter(Boolean).map(l=>/^(\d+)\./u.exec(l)?.[1]||'');
  const enNums=numbers(orig.note),jaNums=numbers(ja.note);
  if((row.code==='DD'?!enNums.length||enNums.some(Boolean)||jaNums.some(Boolean):enNums.some(v=>!v))||JSON.stringify(enNums)!==JSON.stringify(jaNums)){missing.push(heading);continue;}
  columns.push({heading,orig,ja});
 }
 if(row.code==='OO'&&!shared)missing.push('両材質共通の条件');
 if(['A','AA'].includes(row.code)&&!shared)missing.push('記号固有の共通注記');
 if(!globalNote)missing.push('表2の共通注記');
 if(!caution)missing.push('d) CAUTION');
 // A and AA are not displayed without their essential code-specific notes.
 const critical=missing.includes('記号固有の共通注記')||missing.includes('両材質共通の条件');
 const anyNew=longLegends.has(row.code+'|塗装タンク')||longLegends.has(row.code+'|ステンレスタンク')||row.code==='OO';
 if(missing.length)result.append(mk('p','未完成：'+missing.join('、')+'が未登録または一致未確認です。'));
 result.append(mk('p','第8版の原表記載。現行の前荷適合性や作業可否を自動判定するものではありません。'));
 if(!critical&&(!anyNew||!missing.length)&&(columns.length||shared))referenceReaderButton(result,'Tank Cleaning Guide 第8版（2011）｜記号 '+row.code,parent=>{
  const doc=parent.ownerDocument;
  const notice=doc.createElement('p');notice.textContent='第8版（2011）の原表記載。現行の作業可否・適合性の判定ではありません。';parent.append(notice);
  if(missing.length){const warn=doc.createElement('p');warn.textContent='未完成：'+missing.join('、');parent.append(warn);}
  const section=(heading,orig,ja,empty=false)=>{
   const h=doc.createElement('h2');h.textContent=heading;parent.append(h);
   if(empty){const p=doc.createElement('p');p.textContent='この材質の原表欄は空欄です。出典：第8版、表2、冊子310頁。';parent.append(p);return;}
   if(!orig||!ja)return;
   drawReferenceParallel(parent,['','',orig.note,ja.note]);
   const source=doc.createElement('small');source.textContent='出典：Tank Cleaning Guide 第8版（2011）、冊子'+orig.paper+'頁。';parent.append(source);
  };
  if(caution)section('d) CAUTION',caution.orig,caution.ja);
  if(shared)section(row.code==='OO'?'COATED TANKS / STAINLESS STEEL TANKS：共通条件':'記号 '+row.code+'：共通注記',shared.orig,shared.ja);
  for(const {heading,orig,ja,empty} of columns)section(heading,orig,ja,empty);
  if(globalNote)section('Table 2 NOTES',globalNote.orig,globalNote.ja);
 });
 else if(!missing.length)result.append(mk('p','この端末では番号が対応する原文と参考仮訳はまだ未登録です。'));

 
}
let rowsSeen, stateNow;
let publicPack=null,publicController=null,publicEpoch=0,publicAttempted=false;
const publicLive=()=>typeof state==='object'&&!!state&&typeof key!=='undefined'&&!!key&&!$('desk').hidden;
const publicStatus=s=>{const n=$('public-tank-status'),h=$('public-tank-home-status');if(n)n.textContent=s;if(h)h.textContent=s;};
function clearPublicTank(){if($('public-tank-retry'))$('public-tank-retry').hidden=true;publicEpoch++;publicController?.abort();publicController=null;publicPack=null;publicAttempted=false;publicStatus('公開用第8版照合データを準備します。');}
async function loadPublicTank(){
 if(!publicLive()||publicPack||publicController||publicAttempted)return;
 publicAttempted=true;const id=++publicEpoch;publicController=new AbortController();if($('public-tank-retry'))$('public-tank-retry').hidden=true;
 publicStatus('公開用第8版照合データを読み込んでいます。');
 try{
  const zipped=typeof DecompressionStream==='function',r=await fetch(zipped?'public-tank8-v86.json.gz':'public-tank8-v86.json',{credentials:'same-origin',cache:'no-cache',signal:publicController.signal});
  if(!r.ok)throw Error(zipped?'通信エラー':'圧縮形式非対応。個人用原表パックまたは最新版ブラウザーをご利用ください。');
  let ab=await r.arrayBuffer();const hash=async v=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',v))].map(x=>x.toString(16).padStart(2,'0')).join('');
  if(zipped&&ab.byteLength===61451){if(await hash(ab)!=='8808d8ee18f2143862c8345609d8a0fdd8b51cf54657c6107efd2c6a526f7b9f')throw Error('圧縮SHA不一致');ab=await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}
  if(ab.byteLength!==657739||await hash(ab)!=='54f1f1e4b5209ce1bffc3eafd06de6283c41f27c4197f0ffa6ca808a41d16d18')throw Error('原表派生SHA不一致');
  const p=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(ab));if(p.format!=='skss-public-tank8-v1'||p.edition!==8||p.counts.confirmed!==171659||p.counts.unresolved!==149||p.counts.annotated!==2||p.counts.diagonal!==415||p.matrix.products.length!==415||p.matrix.blocks.length!==289||p.matrix.styles.length!==9453||p.matrix.annotations.length!==0||p.refs.length!==95||p.bodies.length!==58||p.parallel.length!==58)throw Error('データ構成不一致');
  if(id!==publicEpoch||!publicLive())return;publicPack=p;publicStatus('公開用 第8版（2011）｜171,659交点・原文／参考仮訳76組読込済み。保留151、対角空欄415。登録済みの個人用第8版原表を優先します。');refresh(true);
 }catch(e){if(id===publicEpoch&&publicLive()){if($('public-tank-retry'))$('public-tank-retry').hidden=false;publicStatus('第8版データを読み込めませんでした。再取得してください。 '+e.message);}}
 finally{if(id===publicEpoch)publicController=null;}
}
$('public-tank-retry')?.addEventListener('click',()=>{publicAttempted=false;void loadPublicTank();});
window.addEventListener('pagehide',clearPublicTank);

function refresh(force=false){
 if(!publicLive()){if(publicPack||publicController||publicAttempted)clearPublicTank();rowsSeen=null;stateNow=extract([]);from.value=to.value='';options(from,stateNow.products);options(to,stateNow.products);search.disabled=true;result.replaceChildren();showSetup(stateNow,false);return;}
 if(!publicPack&&!publicAttempted)void loadPublicTank();
 const registered=state.referencePack,ownRows=registered?.references;
 const hasPrivate=!!registered?.tank8Matrix||(Array.isArray(ownRows)&&ownRows.some(r=>String(r?.[0]||'').startsWith('Tank Cleaning Guide 第8版（2011）')));
 const rows=hasPrivate?ownRows:publicPack?.refs,matrix=hasPrivate?registered?.tank8Matrix:publicPack?.matrix,bodies=hasPrivate?registered?.referenceBodies:publicPack?.bodies,parallel=hasPrivate?registered?.referenceParallel:publicPack?.parallel;
 if(!Array.isArray(rows)){rowsSeen=null;stateNow=extract([]);from.value=to.value='';options(from,stateNow.products);options(to,stateNow.products);search.disabled=true;result.replaceChildren();showSetup(stateNow,true);return;}
 if(force||rows!==rowsSeen){rowsSeen=rows;stateNow=extract(rows,matrix,bodies,parallel);options(from,stateNow.products);options(to,stateNow.products);search.disabled=!stateNow.products.size;}
 showSetup(stateNow);
 if(stateNow.products.size)draw(stateNow);else result.replaceChildren();
}
$('eighth-form').addEventListener('submit',e=>{e.preventDefault();refresh();});
from.addEventListener('change',()=>refresh());to.addEventListener('change',()=>refresh());
window.addEventListener('skss-reference-pack-changed',()=>refresh(true));
const obs=new MutationObserver(()=>refresh());obs.observe($('refs'),{attributes:true,attributeFilter:['hidden']});obs.observe($('desk'),{attributes:true,attributeFilter:['hidden']});obs.observe($('local-reference-status'),{childList:true});
refresh();
})();

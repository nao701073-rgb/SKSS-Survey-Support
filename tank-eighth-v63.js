'use strict';
(() => {
const $=x=>document.getElementById(x), root=$('eighth-guide');
if(!root)return;
const setup=$('eighth-setup'), setupMessage=$('eighth-setup-message'),importBtn=$('eighth-import'),status=$('local-reference-status');
importBtn.addEventListener('click',()=>$('local-reference-import').click());
function showSetup(d,ready=true){
 const have=!!d?.products?.size,legend=!!d?.legends?.size;
 $('eighth-form').hidden=!have;setup.hidden=!ready||(have&&legend);
 if(setup.hidden){setupMessage.textContent='';return;}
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
function extract(rows,matrix){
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

 const blocks=new Map(matrix?.blocks??[]);
 for(const [id,name] of matrix?.products??[])if(!products.has(String(id)))products.set(String(id),name);
 const lookup=(prev,next)=>{
  const legacy=pairs.get(prev+':'+next),p=15+Math.floor((+prev-1)/25)*17+Math.floor((+next-1)/25);
  const b=blocks.get(p);
  if(!b)return legacy;
  const code=b[(+prev-1)%25].split(' ')[(+next-1)%25];
  if(code==='~')return legacy;
  if(legacy&&(legacy.conflict||legacy.code!==code))return {conflict:true};
  return code==='.'?{empty:true}:{pdf:p,paper:p-3,code};
 };
 return {lookup,products:new Map([...products].sort((a,b)=>Number(a[0])-Number(b[0]))),legends};
}
function draw(d){
 const {lookup,products,legends}=d;result.replaceChildren();
 if(!products.size){result.append(mk('p','第8版の照合済みデータは、この端末ではまだ検索できません。'));return;}
 if(!from.value||!to.value){result.append(mk('p','前荷と次荷を選んでください。'));return;}
 const row=lookup(from.value,to.value);
 if(row?.conflict){result.append(mk('p','この組み合わせには表記の不一致があり、確認が必要です。'));return;}
 if(!row){result.append(mk('p','この組み合わせは原表との照合が済んでいません。'));return;}
 if(row.empty){result.append(mk('p','第8版の原表では、この欄は空欄です。'));return;}
 const head=mk('div');head.className='eighth-hit';head.append(mk('strong',englishFirst(products.get(from.value))+' → '+englishFirst(products.get(to.value))),mk('span','原表の記号：'+row.code));result.append(head);
 const columns=[];
 for(const type of ['塗装タンク','ステンレスタンク']){
  const orig=legends.get(row.code+'|'+type+'|原文'), ja=legends.get(row.code+'|'+type+'|参考仮訳');
  if(!orig||!ja||orig.pdf!==ja.pdf)continue;
  const numbers=s=>s.split(/\r?\n/u).map(l=>l.trim()).filter(Boolean).map(l=>/^(\d+)\./u.exec(l)?.[1]||'');
  const enNums=numbers(orig.note),jaNums=numbers(ja.note);
  if(enNums.some(v=>!v)||JSON.stringify(enNums)!==JSON.stringify(jaNums))continue;
  columns.push({heading:type==='塗装タンク'?'COATED TANKS':'STAINLESS STEEL TANKS',orig,ja});
 }
 if(columns.length)referenceReaderButton(result,'Tank Cleaning Guide 第8版（2011）｜記号 '+row.code,parent=>{
  for(const {heading,orig,ja} of columns){
   const doc=parent.ownerDocument,h=doc.createElement('h2');h.lang='en';h.textContent=heading;parent.append(h);
   drawReferenceParallel(parent,['','',orig.note,ja.note]);
   const source=doc.createElement('small');source.textContent='出典：Tank Cleaning Guide 第8版（2011）、表2、冊子'+orig.paper+'頁。';parent.append(source);
  }
 });
 else result.append(mk('p','この端末では番号が対応する原文と参考仮訳はまだ未登録です。'));
 
}
let rowsSeen, stateNow;
function refresh(force=false){
 const rows=typeof state==='object'&&state&&state.referencePack?.references;
 if(!Array.isArray(rows)){rowsSeen=null;stateNow=extract([]);from.value=to.value='';options(from,stateNow.products);options(to,stateNow.products);search.disabled=true;result.replaceChildren();showSetup(stateNow,!!(typeof state==='object'&&state));return;}
 if(force||rows!==rowsSeen){rowsSeen=rows;stateNow=extract(rows,state.referencePack.tank8Matrix);options(from,stateNow.products);options(to,stateNow.products);search.disabled=!stateNow.products.size;}
 showSetup(stateNow);
 if(stateNow.products.size)draw(stateNow);else result.replaceChildren();
}
$('eighth-form').addEventListener('submit',e=>{e.preventDefault();refresh();});
from.addEventListener('change',()=>refresh());to.addEventListener('change',()=>refresh());
window.addEventListener('skss-reference-pack-changed',()=>refresh(true));
const obs=new MutationObserver(()=>refresh());obs.observe($('refs'),{attributes:true,attributeFilter:['hidden']});obs.observe($('desk'),{attributes:true,attributeFilter:['hidden']});obs.observe($('local-reference-status'),{childList:true});
refresh();
})();

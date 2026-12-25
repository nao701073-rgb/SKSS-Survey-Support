'use strict';
globalThis.SkssRecordWord=(()=>{
 const pin='cc612aedddc3e95f683bb58c0ff58db0a73efa9c152e5fe84034120cccd7dd5a';
 const nativePin='e52d6a642293d7f348bb39386e25c4f6f9041ee1f234addcc5c1f843a525f3a8';
 const te=new TextEncoder(),td=new TextDecoder('utf-8',{fatal:true});
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const crcTable=Uint32Array.from({length:256},(_,i)=>{let v=i;for(let j=0;j<8;j++)v=(v>>>1)^((v&1)?0xedb88320:0);return v>>>0;});
 const crc=a=>{let n=0xffffffff;for(const b of a)n=(n>>>8)^crcTable[(n^b)&255];return (n^0xffffffff)>>>0;};
 function zip(entries){
  const data=[],dir=[];let offset=0,dsize=0;
  for(const [name,body] of entries){
   const n=te.encode(name),sum=crc(body),h=new Uint8Array(30),c=new Uint8Array(46);
   const v=new DataView(h.buffer),w=new DataView(c.buffer);
   const u=(x,o,n)=>x.setUint16(o,n,true),i=(x,o,n)=>x.setUint32(o,n,true);
   i(v,0,0x04034b50);u(v,4,20);u(v,6,0x800);u(v,12,33);i(v,14,sum);i(v,18,body.length);i(v,22,body.length);u(v,26,n.length);
   i(w,0,0x02014b50);u(w,4,20);u(w,6,20);u(w,8,0x800);u(w,14,33);i(w,16,sum);i(w,20,body.length);i(w,24,body.length);u(w,28,n.length);i(w,42,offset);
   data.push(h,n,body);dir.push(c,n);offset+=h.length+n.length+body.length;dsize+=c.length+n.length;
  }
  const f=new Uint8Array(22),v=new DataView(f.buffer);
  v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,dsize,true);v.setUint32(16,offset,true);
  return new Blob([...data,...dir,f],{type:'application/zip'});
 }
 const esc=s=>s.replace(/[&<>'"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&apos;",'"':"&quot;"}[c]));
 const prepPins={'S-10-05':'afd37fc424490a8552c0c2acf8ddf5c1ca3e521cfbd3747fddcd7f2e74cd9bf5','S-13-03':'1cfcb6b4a7d8f0b02f5e03081a4ece36806382df9929cbd8e92575c15d48dbe5','S-14-05':'6315cfbfa76351dec7556047f8e5f08949042ea0b774ef994581797fea9f9bd4'};
 function sealPointSize(s){if(typeof s!=='string')return 0;if(/^\d{1,8}$/.test(s)||/^[A-Z0-9]{1,4}$/.test(s))return 20;if(/^\d{9}$/.test(s)||/^[A-Z0-9]{5}$/.test(s))return 18;if(/^\d{10}$/.test(s))return 16;return 0;}
 function prepSlots(formId,part,prep,planned=false){
  if(!prep||(!planned&&prep.transferConfirmed!==true))return [];if(!Array.isArray(prep.shore)||!Array.isArray(prep.vessel)||!Array.isArray(prep.samples)||prep.shore.length>30||prep.vessel.length>30||prep.samples.length>60)throw Error('事前入力の件数超過または形式不一致');
  const slots=[],id=(s,n)=>typeof s==='string'&&new RegExp('^[A-Z0-9]{1,'+n+'}$').test(s),push=(t,r,c,s,good)=>{if(good&&typeof s==='string'&&s)slots.push([t,r,c,s]);},seal=(t,r,c,s)=>{const font=sealPointSize(s);if(font){const slot=[t,r,c,s];if(font!==20)slot.push(font);slots.push(slot);}};
  if(formId==='S-10-05'){const v=prep.shore[part];push(0,1,1,v,id(v,4));}
  if(formId==='S-13-03')for(let j=0;j<14;j++){const v=prep.vessel[part*14+j];push(0,j<7?11:13,j%7+1,v,id(v,3));}
  if(formId==='S-14-05'){
   for(const side of ['shore','vessel']){const shore=side==='shore',cap=shore?7:9,t=shore?0:1,rows=prep.samples.filter(x=>x&&x.side===side&&(planned||x.actualConfirmed===true)).slice(part*cap,(part+1)*cap);
    rows.forEach((x,i)=>{const r=i+2,off=shore?0:1;if(planned){const size=/^[1-9]000$/.test(x.planBottle)&&/^[1-9]$/.test(x.planCount)?x.planBottle[0]+'Lx'+x.planCount:'';push(t,r,1+off,x.tank,id(x.tank,shore?4:2));push(t,r,2+off,x.planKind,/^[A-I]$/.test(x.planKind||''));push(t,r,3+off,size,!!size);seal(t,r,4+off,x.planSeal);push(t,r,shore?8:10,x.planSampler,/^[A-E]$/.test(x.planSampler||''));if(!shore)push(t,r,11,x.planLocation,/^[fghijo]$/.test(x.planLocation||''));push(t,r,shore?10:12,x.planContainer,/^(?:[abe]-[12]|[cd])$/.test(x.planContainer||''));return;}push(t,r,1+off,x.tank,id(x.tank,shore?4:2));push(t,r,2+off,x.actualKind,/^[A-I]$/.test(x.actualKind||''));push(t,r,3+off,x.actualSizeCount,/^\dLx\d$/.test(x.actualSizeCount||''));seal(t,r,4+off,x.actualSeal);
     push(t,r,shore?8:10,x.actualSampler,/^[A-E]$/.test(x.actualSampler||''));if(!shore)push(t,r,11,x.actualLocation,/^[fghijo]$/.test(x.actualLocation||''));push(t,r,shore?10:12,x.actualContainer,/^(?:[abe]-[12]|[cd])$/.test(x.actualContainer||''));
    });
   }
  }
  return slots;
 }
 
 const publicFields={"S-13-03":['client','vessel','cargo'],"S-15-04":['client','vessel','cargo'],"S-19-03":['client','vessel','cargo'],"S-21-01":['client','vessel','cargo'],"S-17-03":['vessel','cargo'],"S-14-05":['vessel','cargo'],"S-10-05":['client','vessel','cargo'],"S-05-10":['client','vessel','cargo'],"S-06-02":['client','cargo'],"S-07-03":['client','cargo'],"S-09-02":['client','cargo'],"S-18-05":['client','vessel','cargo'],"S-23-02":['client','vessel','cargo']};
 const publicWidths=[0.29,0.36,0.44,0.57,0.57,0.89,0.84,0.22,0.36,0.36,0.53,0.62,0.29,0.36,0.29,0.3,0.57,0.57,0.57,0.57,0.57,0.57,0.57,0.57,0.57,0.57,0.3,0.3,0.62,0.62,0.62,0.48,0.98,0.77,0.74,0.74,0.8,0.74,0.68,0.8,0.85,0.42,0.57,0.8,0.68,0.97,0.84,0.8,0.68,0.8,0.74,0.65,0.68,0.84,0.77,1.0,0.77,0.77,0.65,0.36,0.62,0.36,0.62,0.53,0.36,0.57,0.59,0.48,0.59,0.52,0.36,0.55,0.63,0.33,0.31,0.61,0.33,0.91,0.63,0.56,0.59,0.59,0.46,0.48,0.4,0.63,0.56,0.83,0.56,0.55,0.5,0.51,0.62,0.51,0.62];
 const width=s=>[...s].reduce((a,c)=>a+(publicWidths[c.codePointAt(0)-32]??Infinity),0);
 const ascii=s=>/^[A-Za-z0-9 .,'/-]+$/.test(s);
 const safeBaseCommon=(form,k,s)=>{if(!s||!(publicFields[form]||[]).includes(k))return false;if(form==='S-10-05'&&k==='client')return ascii(s)&&s.length<=32&&width(s)<=15.2;const narrow={"S-05-10":20,"S-06-02":20,"S-07-03":20,"S-09-02":20,"S-18-05":12,"S-23-02":16}[form];if(narrow)return ascii(s)&&s.length<=narrow;const b={"S-13-03":21,"S-15-04":21,"S-19-03":30,"S-21-01":25}[form];if(ascii(s))return b?s.length<=32&&width(s)<=b+1e-9:s.length<=(form==='S-14-05'?20:12);return form!=='S-17-03'&&form!=='S-10-05'&&[...s].length<=10&&/^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}A-Za-z0-9 .,'/ー-]+$/u.test(s);};
 const shrinkCaps={"S-05-10":26,"S-10-05":16,"S-13-03":23,"S-15-04":23,"S-17-03":18,"S-19-03":34,"S-21-01":29};
 function commonFont(form,k,s){if(safeBaseCommon(form,k,s))return 18;if(form==='S-10-05'&&k==='client')return 0;return !!s&&(publicFields[form]||[]).includes(k)&&!!shrinkCaps[form]&&ascii(s)&&s.length<=45&&width(s)<=shrinkCaps[form]+1e-9?16:0;}
 const safeCommon=(form,k,s)=>!!commonFont(form,k,s);
 function resizeCommonRuns(xml,form,fields){for(const key of ['client','vessel','cargo']){if(commonFont(form,key,fields[key])!==16)continue;const upper=key.toUpperCase(),raw='<w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t xml:space="preserve"> __SKSS_'+upper+'__</w:t></w:r>';if(!xml.includes(raw)||xml.indexOf(raw)!==xml.lastIndexOf(raw))throw Error(form+' 入力文字サイズの原欄不一致');xml=xml.replace(raw,raw.replace('<w:sz w:val="18"/>','<w:sz w:val="16"/><w:szCs w:val="16"/>'));}return xml;}
 // Request ports are distinct from observed survey location/date, REPORT NO. and quantity.
 const routeForms=new Set(['S-05-10','S-07-03','S-09-02','S-10-05','S-13-03','S-15-04','S-17-03','S-19-03','S-21-01','S-23-02']);
 function injectDualText(xml,label,value){
  const marker='<w:t>　'+label+'</w:t>',positions=[];let a=-1;
  while((a=xml.indexOf(marker,a+1))>=0){const b=xml.indexOf('</w:p>',a+marker.length);if(b<0||!xml.slice(a+marker.length,b).endsWith('<w:t>:</w:t></w:r>'))throw Error('清掃記録簿の原欄不一致');positions.push(b);}
  if(positions.length!==2)throw Error('清掃記録簿の代替文字枠不一致');
  const add='<w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t xml:space="preserve"> '+esc(value)+'</w:t></w:r>';
  for(const b of positions.reverse())xml=xml.slice(0,b)+add+xml.slice(b);return xml;
 }
 function injectSpecialCommon(xml,form,fields){
  if(['S-06-02','S-07-03','S-09-02'].includes(form)&&safeCommon(form,'client',fields.client))xml=injectDualText(xml,'顧客名',fields.client);
  if(form==='S-10-05'&&safeCommon(form,'client',fields.client))xml=injectPrepCells(xml,[[0,3,0,fields.client]]);
  if(form==='S-18-05'){for(const [key,label]of [['client','APPLICANT'],['vessel','船名'],['cargo','品名']]){const v=fields[key];if(!safeCommon(form,key,v))continue;const marker='<w:t>'+label+'</w:t>',a=xml.indexOf(marker),b=xml.indexOf('</w:p>',a);if(a<0||b<0||xml.indexOf(marker,a+1)>=0)throw Error('S-18-05 原本欄不一致');const bit=xml.slice(a,b),anchor='<w:t>:</w:t><w:tab/><w:tab/>';if(bit.indexOf(anchor)<0||bit.indexOf(anchor)!==bit.lastIndexOf(anchor))throw Error('S-18-05 下線位置不一致');xml=xml.slice(0,a)+bit.replace(anchor,'<w:t>:</w:t><w:tab/><w:t xml:space="preserve"> '+esc(v)+'</w:t><w:tab/>').replace('__SKSS_CARGO__','')+xml.slice(b);}}
  if(form==='S-23-02'&&safeCommon(form,'cargo',fields.cargo)){const marker='<w:t>貨物名</w:t>',a=xml.indexOf(marker),b=xml.indexOf('</w:p>',a);if(a<0||b<0||xml.indexOf(marker,a+1)>=0)throw Error('S-23-02 貨物名の位置不一致');const bit=xml.slice(a,b),anchor='<w:tab/></w:r><w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t xml:space="preserve"> __SKSS_CARGO__</w:t>';if(bit.indexOf(anchor)<0||bit.indexOf(anchor)!==bit.lastIndexOf(anchor))throw Error('S-23-02 原本下線位置不一致');xml=xml.slice(0,a)+bit.replace(anchor,'<w:t xml:space="preserve"> '+esc(fields.cargo)+'</w:t><w:tab/></w:r><w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t xml:space="preserve"> </w:t>')+xml.slice(b);}
  return xml;
 }
 function routeFor(form,v){const from=String(v?.loadPort??'').trim(),to=String(v?.dischargePlace??'').trim(),good=(s,max)=>!!s&&ascii(s)&&s.length<=32&&width(s)<=max+1e-9,slots=[],done=[];let para='';
 if(form==='S-10-05'||form==='S-21-01'){const cap=form==='S-10-05'?12:20;if(good(from,cap)){slots.push(form==='S-10-05'?[0,1,6,from]:[0,7,1,from]);done.push('loadPort');}if(good(to,cap)){slots.push(form==='S-10-05'?[0,2,5,to]:[0,8,1,to]);done.push('dischargePlace');}}
 else if(routeForms.has(form)&&good(from,20)&&good(to,20)&&width(from+' / '+to)<=({'S-05-10':23,'S-07-03':19.5,'S-09-02':19.5,'S-17-03':15.8,'S-23-02':19.2}[form]||20.88)+1e-9){const route=from+' / '+to;if(['S-07-03','S-09-02','S-17-03','S-19-03','S-23-02'].includes(form))para=route;else if(form==='S-05-10')slots.push([2,8,1,route]);else slots.push([0,form==='S-13-03'?5:6,1,route]);done.push('loadPort','dischargePlace');}
 return {slots,para,done};}
 const dateForms=new Set(['S-05-10','S-13-03','S-15-04','S-18-05','S-19-03','S-21-01','S-23-02']);
 function actualDateFor(form,values){const v=String(values?.date??'').trim();if(!dateForms.has(form)||!/^\d{4}-\d{2}-\d{2}$/.test(v))return '';const d=new Date(v+'T00:00:00Z');return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===v?v:'';}
 function injectActualDate(xml,form,values){const date=actualDateFor(form,values);if(!date)return xml;const cells={'S-05-10':[2,4,1],'S-13-03':[0,7,1],'S-15-04':[0,5,1],'S-21-01':[0,10,1]};if(cells[form])return injectPrepCells(xml,[[...cells[form],date]]);
 const marker={'S-18-05':'<w:t>検査年月日</w:t>','S-19-03':'<w:t>検査日</w:t>','S-23-02':'<w:t>Date of Survey</w:t>'}[form];const a=xml.indexOf(marker),b=xml.indexOf('</w:p>',a);if(a<0||b<0||xml.indexOf(marker,a+1)>=0)throw Error(form+' 施検実績日の原本位置不一致');
 if(form==='S-18-05'){const bit=xml.slice(a,b),anchor='<w:t>:</w:t><w:tab/><w:tab/>';if(bit.indexOf(anchor)<0||bit.indexOf(anchor)!==bit.lastIndexOf(anchor))throw Error(form+' 日付下線位置不一致');return xml.slice(0,a)+bit.replace(anchor,'<w:t>:</w:t><w:tab/><w:t xml:space="preserve"> '+date+'</w:t><w:tab/>')+xml.slice(b);}
 const c=xml.lastIndexOf('</w:r>',b);if(c<a||!xml.slice(a,c).includes('<w:tab/>'))throw Error(form+' 施検実績日の文字位置不一致');return xml.slice(0,c)+'<w:t xml:space="preserve">'+date+'</w:t>'+xml.slice(c);
 }
 const s21Extras={shipper:'出荷主',consignee:'受荷主',invoiceNo:'送り状番号',productMaker:'製造所'};
 function s21ExtraSlots(form,v){if(form!=='S-21-01')return [];return Object.keys(s21Extras).map((k,i)=>[0,3+i,1,String(v?.[k]??'').trim()]).filter(x=>ascii(x[3])&&x[3].length<=20);}
 function quantityCandidates(form,v){
  const defs=form==='S-10-05'?[['documentQty','送り状／B/L数量',{invoice:'送り状',bl:'B/L'},6,0],['shoreQty','払出し予定／持込み実績数量',{'dispatch-plan':'払出予定','received-actual':'持込実績'},6,1]]:form==='S-23-02'?[['shipmentQty','出荷予定／B/L数量',{'shipment-plan':'出荷予定',bl:'B/L'},10,0]]:[];
  return defs.map(([key,label,types,max,cell])=>{const kind=String(v?.[key+'Kind']??''),raw=String(v?.[key+'Value']??'').trim(),u=key==='shipmentQty'?String(v?.shipmentQtyUnit??''):'M/T',active=!!(kind||raw||(key==='shipmentQty'&&u)),type=Object.hasOwn(types,kind)?types[kind]:'',valid=!!type&&/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(raw)&&raw.length<=max&&['M/T','MT','kg','kL','L','m3'].includes(u);
   return {key,label,active,valid,cell,text:valid?type+' '+raw+(key==='shipmentQty'?' '+u:''):''};});
 }
 function quantityCellSpan(xml,t,r,c){
  const stack=[];let ti=0;const re=/<(\/?)w:(tbl|tr|tc)(?=[\s>])[^>]*>/g;let m;
  while((m=re.exec(xml))){const closing=m[1],tag=m[2];if(!closing){if(tag==='tbl')stack.push({tag,t:ti++,next:0});else if(tag==='tr'){const q=stack.at(-1);if(q?.tag!=='tbl')throw Error('数量欄行不一致');stack.push({tag,t:q.t,r:q.next++,next:0});}else{const q=stack.at(-1);if(q?.tag!=='tr')throw Error('数量欄セル不一致');stack.push({tag,t:q.t,r:q.r,c:q.next++,start:m.index});}}else{const q=stack.pop();if(q?.tag!==tag)throw Error('数量欄XML境界不一致');if(tag==='tc'&&q.t===t&&q.r===r&&q.c===c)return [q.start,re.lastIndex];}}
  throw Error('数量欄の原本セルが見つかりません。');
 }
 function injectQuantityFields(xml,form,values){
  const edits=[];for(const q of quantityCandidates(form,values).filter(x=>x.valid)){
   const [a,b]=quantityCellSpan(xml,1,form==='S-10-05'?16:1,q.cell),raw=xml.slice(a,b);
   if(form==='S-10-05'){
    const marker='<w:t>M/T</w:t>',p=raw.indexOf(marker),at=raw.lastIndexOf('<w:r>',p);if(p<0||p!==raw.lastIndexOf(marker)||at<0||!raw.slice(at,p).includes('<w:sz w:val="22"/>')||!raw.slice(at,p).includes('<w:vertAlign w:val="superscript"/>'))throw Error('S10数量欄の固定単位が一致しません。');
    edits.push([a+at,'<w:r><w:rPr><w:sz w:val="17"/></w:rPr><w:t xml:space="preserve">'+esc(q.text)+' </w:t></w:r>']);
   }else{
    const marker='<w:t>出荷予定数量または</w:t>',p=raw.indexOf(marker),after=raw.indexOf('</w:p>',p)+6;if(p<0||p!==raw.lastIndexOf(marker)||after<6)throw Error('S23数量欄の見出し不一致');
    const para=raw.slice(after).match(/<w:p(?=[\s>])[^>]*>[\s\S]*?<\/w:p>/);if(!para||/<w:t(?=[\s>])/.test(para[0]))throw Error('S23数量欄の空欄不一致');const at=para[0].lastIndexOf('</w:r>');if(at<0)throw Error('S23数量欄文字位置不一致');
    edits.push([a+after+para.index+at,'<w:t xml:space="preserve">'+esc(q.text)+'</w:t>']);
   }
  }
  for(const [at,add]of edits.sort((a,b)=>b[0]-a[0]))xml=xml.slice(0,at)+add+xml.slice(at);return xml;
 }
 function describePublicTransfer(rows,v){return rows.map(({formId})=>{const yes=[],no=[],r=routeFor(formId,v),labels={client:'依頼者',vessel:'船名',cargo:'品名',loadPort:'積地',dischargePlace:'揚地'};for(const [k,label]of Object.entries(labels)){const s=String(v?.[k]??'').trim();if(!s)continue;const isPort=k==='loadPort'||k==='dischargePlace',ok=isPort?r.done.includes(k):safeCommon(formId,k,s);if(ok)yes.push(label+(!isPort&&commonFont(formId,k,s)===16?'（8pt）':''));else if(formId==='S-14-05'&&k==='client')no.push(label+'（原本欄あり・書式維持のため未転記／元値保持・Wordへ手入力）');else no.push(label+'（'+(isPort?routeForms.has(formId)?'欄幅・文字種または積揚地両方の入力要確認':'対応欄未確認':!(publicFields[formId]||[]).includes(k)?'対応欄未確認':'欄幅・文字種要確認')+'）');}if(formId==='S-21-01')for(const [k,label]of Object.entries(s21Extras)){const z=String(v?.[k]??'').trim();if(z){if(ascii(z)&&z.length<=20)yes.push(label);else no.push(label+'（欄幅・文字種要確認）');}}for(const q of quantityCandidates(formId,v)){if(q.active){if(q.valid)yes.push(q.label+'（原票明示情報）');else no.push(q.label+'（種別・単位・書式維持のための幅要確認／元値保持）');}}if(String(v?.date??'').trim()){if(actualDateFor(formId,v))yes.push('施検実績日');else no.push('施検実績日（対応欄または日付要確認）');}for(const [k,label]of [['number','受注番号（REPORT NO.と別）'],['inspectionPlace','施検場所（実績欄は未確認）'],['plannedDate','施検日（予定・実績未確認）'],['plannedQuantity','予定数量（実測値と別）']])if(String(v?.[k]??'').trim())no.push(label);return {formId,yes,no};});}
 function injectPrepCells(xml,slots){
  if(!slots.length)return xml;const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main',doc=new DOMParser().parseFromString(xml,'application/xml');if(doc.getElementsByTagName('parsererror').length)throw Error('記録簿XMLを確認できません。');
  const direct=(e,n)=>[...e.children].filter(x=>x.namespaceURI===ns&&x.localName===n);
  const span=new Map(),stack=[];let ti=0;const re=/<(\/?)w:(tbl|tr|tc)(?=[\s>])[^>]*>/g;let m;
  while((m=re.exec(xml))){const closing=m[1],tag=m[2];if(!closing){if(tag==='tbl')stack.push({tag,t:ti++,next:0});else if(tag==='tr'){const parent=stack.at(-1);if(!parent||parent.tag!=='tbl')throw Error('行位置不一致');stack.push({tag,t:parent.t,r:parent.next++,next:0});}else{const parent=stack.at(-1);if(!parent||parent.tag!=='tr')throw Error('セル位置不一致');stack.push({tag,t:parent.t,r:parent.r,c:parent.next++,start:m.index});}}else{const x=stack.pop();if(x?.tag!==tag)throw Error('XML構造不一致');if(tag==='tc')span.set([x.t,x.r,x.c].join(':'),[x.start,re.lastIndex]);}}
  if(stack.length)throw Error('記録簿XMLの境界不一致');
  const patches=[];
  for(const [t,r,c,value,font]of slots){const tbl=doc.getElementsByTagNameNS(ns,'tbl')[t],row=tbl&&direct(tbl,'tr')[r],cell=row&&direct(row,'tc')[c];if(!cell||[...cell.getElementsByTagNameNS(ns,'t')].some(x=>x.textContent.trim()))throw Error('記録簿の事前入力セルが空欄ではありません。');const area=span.get([t,r,c].join(':'));if(!area)throw Error('記録簿の転記位置不一致');const part=xml.slice(...area),p=part.match(/<w:p(?=[\s>])[^>]*>[\s\S]*?<\/w:p>/);if(!p)throw Error('段落なし');const raw=p[0],open=raw.search(/<w:r(?=[\s>])[^>]*>/);
   let at,addition;if(font!==undefined){if(![16,18].includes(font)||open>=0||!((t===0&&r>=2&&r<=8&&c===4)||(t===1&&r>=2&&r<=10&&c===5))||sealPointSize(value)!==font)throw Error('シール文字サイズの照合範囲外です。');const pr=raw.match(/<w:pPr(?=[\s>])[^>]*>[\s\S]*?<\/w:pPr>/),rp=pr?.[0].match(/<w:rPr(?=[\s>])[^>]*>[\s\S]*?<\/w:rPr>/)?.[0];if(!rp||!rp.includes('<w:sz w:val="20"/>')||!rp.includes('<w:szCs w:val="20"/>'))throw Error('シール欄の原書式が一致しません。');const newRun=rp.replace('<w:sz w:val="20"/>','<w:sz w:val="'+font+'"/>').replace('<w:szCs w:val="20"/>','<w:szCs w:val="'+font+'"/>');at=raw.lastIndexOf('</w:p>');addition='<w:r>'+newRun+'<w:t>'+esc(value)+'</w:t></w:r>';}else if(open>=0){const end=raw.indexOf('</w:r>',open);if(end<0)throw Error('文字欄なし');at=end;addition='<w:t>'+esc(value)+'</w:t>';}else{const pr=raw.match(/<w:pPr(?=[\s>])[^>]*>[\s\S]*?<\/w:pPr>/),rp=pr?.[0].match(/<w:rPr(?=[\s>])[^>]*>[\s\S]*?<\/w:rPr>/);at=raw.lastIndexOf('</w:p>');addition='<w:r>'+(rp?.[0]||'')+'<w:t>'+esc(value)+'</w:t></w:r>';}
   patches.push([area[0]+p.index+at,addition]);
  }
  for(const [at,add]of patches.sort((a,b)=>b[0]-a[0]))xml=xml.slice(0,at)+add+xml.slice(at);return xml;
 }
 function generate(pack,rows,values,mode='converted'){
  if(!pack||!Array.isArray(rows)||!rows.length||rows.length>13)throw Error('Word出力する様式を選択してください。');
  const listed=new Set();let total=0;
  for(const {formId,qty} of rows){
   if(!Object.hasOwn(pack.forms,formId))throw Error(formId+' はWord出力の確認が済んでいません。');
   if(listed.has(formId)||!Number.isInteger(qty)||qty<1||qty>30)throw Error('各様式の部数は1〜30で指定してください。');
   listed.add(formId);total+=qty;
  }
  if(total>30)throw Error('Word一括出力は合計30部以内にしてください。');
  if(mode==='native'){
   if(pack.format!=='skss-record-template-pack-v2')throw Error('原本形式パックを登録してください。');
   const exportName=(formId,t,i,blank)=>formId+'_'+t.title.replace(/[\\/:*?"<>|]/g,'・')+(blank==='partial'?'_原本一部未記入':blank?'_原本未記入':'')+'_'+String(i+1).padStart(2,'0')+t.native.ext;
   const cargo=String(values?.cargo??'').trim();
   if(/[\u0000-\u001f\u007f]/.test(cargo))throw Error('品名には改行や制御文字を入れないでください。');
   const rtfValue=s=>'{\\uc1 '+Array.from({length:s.length},(_,i)=>{
    const n=s.charCodeAt(i);return n<128?(n===92||n===123||n===125?'\\'+s[i]:s[i]):'\\u'+(n>32767?n-65536:n)+'?';
   }).join('')+'}';
   return Promise.all(rows.map(async ({formId,qty})=>{
    const t=pack.forms[formId],native=t.native;
    if(!native)throw Error(formId+' の原本形式は未登録です。');
    let doc,blank=false;
    if(native.type==='rtf-cargo'){
     const source=bytes(native.b64);
     if(!cargo||[...cargo].length>24){doc=source;blank=true;}
     else{
      if(native.offsets.length!==2||!native.offsets.every((p,i)=>p>0&&source[p-1]===58&&source[p]===13&&(!i||p>native.offsets[i-1])))throw Error(formId+' の転記位置を確認できません。');
      const insertion=te.encode(' '+rtfValue(cargo));
      const [first,second]=native.offsets;
      doc=new Uint8Array(await new Blob([source.subarray(0,first),insertion,source.subarray(first,second),insertion,source.subarray(second)]).arrayBuffer());
     }
    }else if(native.type==='blank'&&['S-17-03','S-18-05','S-19-03','S-21-01','S-23-02'].includes(formId)){
     // Exact, SHA-pinned original RTF insertion offsets verified by independent native-format rendering.
     // Width limits use conservative W-equivalent widths, tested against wide ASCII and CJK stress samples.
     const configs={"S-18-05":{"sha":"2b07c6de2db8cd4e954a6228bef1fc80011bb647d173e4fecf8262303bdeec0b","slots":{"client":12601,"vessel":13745,"cargo":14894},"limits":{"client":15,"vessel":12,"cargo":12},"kind":"tab","japanese":["client","route","loadPort","dischargePlace"]},"S-19-03":{"sha":"7efeb9b838acd408ce102334fa6a48fbb92f56e76b2e5728fcfaa587e0c6861c","slots":{"vessel":6980,"client":7043,"cargo":7305,"route":7746},"limits":{"client":24,"vessel":18,"cargo":18,"route":26},"kind":"newline","japanese":["client","route","loadPort","dischargePlace"]},"S-21-01":{"sha":"1b063c09e57a052ff450866f033ad4af456886a016091fb6751ca5425b454330","slots":{"client":9495,"vessel":11488,"cargo":12695,"loadPort":18857,"dischargePlace":20247},"limits":{"client":20,"vessel":20,"cargo":20,"loadPort":20,"dischargePlace":20},"kind":"cell","japanese":["client","route","loadPort","dischargePlace"]},"S-23-02":{"sha":"3e0979c74d5b70bc207c2c9e7d0bfefdd048a1bf90deeaa9298e276bc312d3d9","slots":{"cargo":18204,"client":18534,"vessel":18727,"route":19037},"limits":{"client":18,"vessel":18,"cargo":8,"route":18},"kind":"newline","japanese":["client","route","loadPort","dischargePlace"]},"S-17-03":{"sha":"88fa614c83384966a9933634e45298c33f7780c49b8a7b3005b3d33e73251445","slots":{"cargo":43395,"vessel":43449,"route":43509},"limits":{"cargo":12,"vessel":12,"route":12},"kind":"newline","japanese":[]}};
     const widths=[0.3,0.4,0.45,0.55,0.55,0.9,0.85,0.2,0.4,0.4,0.55,0.6,0.3,0.4,0.3,0.3,0.55,0.55,0.55,0.55,0.55,0.55,0.55,0.55,0.55,0.55,0.3,0.3,0.6,0.6,0.6,0.5,1.0,0.8,0.75,0.75,0.8,0.65,0.6,0.8,0.8,0.4,0.45,0.8,0.65,0.95,0.8,0.8,0.6,0.8,0.75,0.6,0.65,0.8,0.8,1.0,0.8,0.8,0.65,0.4,0.3,0.4,0.5,0.55,0.4,0.5,0.55,0.5,0.55,0.5,0.4,0.55,0.55,0.3,0.3,0.55,0.3,0.85,0.55,0.55,0.55,0.55,0.4,0.45,0.3,0.55,0.55,0.8,0.55,0.55,0.5,0.55,0.25,0.55,0.6],config=configs[formId],source=bytes(native.b64);
     const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',source))].map(n=>n.toString(16).padStart(2,'0')).join('');
     if(sha!==config.sha)throw Error(formId+' の原本の版を確認できません。');
     let patches=[],skipped=false;
     const load=String(values?.loadPort??'').trim(),discharge=String(values?.dischargePlace??'').trim();
     const route=load||discharge?load+' / '+discharge:'';
     for(const [field,at] of Object.entries(config.slots)){
      const value=field==='route'?route:String(values?.[field]??'').trim();
      if(!value)continue;
      let width=0,good=true;
      for(const ch of value){const n=ch.codePointAt(0);if(n>=32&&n<=126)width+=widths[n-32];
       else if(config.japanese.includes(field)&&/^[\u3000-\u303f\u3040-\u30ff\u3400-\u9fff\uff01-\uff60]$/.test(ch))width+=1.1;else{good=false;break;}}
      if(!good||width>config.limits[field]+.00001||value.length>80){skipped=true;continue;}
      const marker=config.kind==='cell'?'\\cell ':config.kind==='tab'?'\\tab ':'\r\n';
      if(td.decode(source.subarray(at,at+marker.length))!==marker||source[at-1]!==32)throw Error(formId+' の転記位置を確認できません。');
      patches.push([at,te.encode(rtfValue(value))]);
     }
     if(formId==='S-21-01'){
      const fields={shipper:13882,consignee:15069,invoiceNo:16276,productMaker:17469};
      for(const [field,at] of Object.entries(fields)){
       const value=String(values?.[field]??'').trim();if(!value)continue;
       if(!ascii(value)||value.length>20){skipped=true;continue;}
       const prefix=field==='shipper'?'\\noproof \r\n':'\\noproof ';
       if(td.decode(source.subarray(at-prefix.length,at))!==prefix||td.decode(source.subarray(at,at+6))!=='\\cell ')throw Error('S-21-01 追加原本欄の位置不一致');
       patches.push([at,te.encode(rtfValue(value))]);
      }
     }
     // Confirmed request fields only. Never equate order number with REPORT NO,
     // planned date/quantity with actual survey results, or discharge port with survey place.
     doc=source;
     for(const [at,insert] of patches.sort((a,b)=>b[0]-a[0]))doc=new Uint8Array(await new Blob([doc.subarray(0,at),insert,doc.subarray(at)]).arrayBuffer());
     blank=patches.length===0?true:skipped?'partial':false;
    }else if(native.type==='docx-original'){
     if(formId!=='S-14-05')throw Error('原本形式の対象様式が一致しません。');
     const raw=bytes(t.entries['word/document.xml']),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',raw))].map(x=>x.toString(16).padStart(2,'0')).join('');
     if(h!=='9cd1bac67236d13f6a6cb40be6e5a90defa29e259d5d9c3f661f1eef4fb7da17')throw Error('見本採取原本の照合版が一致しません。');
     const vessel=String(values?.vessel??'').trim(),client=String(values?.client??'').trim();
     const safe=v=>ascii(v)&&v.length<=20;
     const v=safe(vessel)?vessel:'',c=safe(cargo)?cargo:'';
     const base=td.decode(raw);
     for(const m of ['__SKSS_VESSEL__','__SKSS_CARGO__'])if(base.indexOf(m)<0||base.indexOf(m)!==base.lastIndexOf(m))throw Error('見本採取原本の共通欄不一致');
     const prep=values?.recordPreparation?.transferConfirmed===true?values.recordPreparation:null;
     if(prep){prepSlots(formId,0,prep);const n=Math.max(Math.ceil(prep.samples.filter(x=>x?.side==='shore'&&x.actualConfirmed===true).length/7),Math.ceil(prep.samples.filter(x=>x?.side==='vessel'&&x.actualConfirmed===true).length/9));if(qty<n)throw Error('見本採取原本の部数が確認済み実績に不足しています。');}
     return Promise.all(Array.from({length:qty},async(_,i)=>{
      const slots=prepSlots(formId,i,prep),xml=injectPrepCells(base.replace('__SKSS_VESSEL__',()=>esc(v)).replace('__SKSS_CARGO__',()=>esc(c)),slots);
      const parts=Object.entries(t.entries).map(([n,x])=>[n,n==='word/document.xml'?te.encode(xml):bytes(x)]);
      const state=!v&&!c&&!slots.length?true:'partial';
      return [exportName(formId,t,i,state),new Uint8Array(await zip(parts).arrayBuffer())];
     }));
    }else{
     doc=bytes(native.b64);blank=true;
    }
    return Array.from({length:qty},(_,i)=>[exportName(formId,t,i,blank),doc]);
   })).then(d=>zip(d.flat()));
  }
  const publicMode=publicVerified.has(pack),planned=mode==='planned-review';if(planned&&(!publicMode||rows.length!==1||rows[0].formId!=='S-14-05'))throw Error('予定下書きは確認済み見本採取様式のみです。');const prep=publicMode&&(planned||values?.recordPreparation?.transferConfirmed===true)?values.recordPreparation:null;
  if(prep){if(!Array.isArray(prep.shore)||!Array.isArray(prep.vessel)||!Array.isArray(prep.samples))throw Error('事前入力形式不一致');const required={'S-10-05':prep.shore.length,'S-13-03':Math.ceil(prep.vessel.length/14),'S-14-05':Math.max(Math.ceil(prep.samples.filter(x=>x?.side==='shore'&&(planned||x.actualConfirmed===true)).length/7),Math.ceil(prep.samples.filter(x=>x?.side==='vessel'&&(planned||x.actualConfirmed===true)).length/9))};for(const {formId,qty}of rows)if(qty<(required[formId]||0))throw Error(formId+' の部数が事前確認済み入力に不足しています。');}
  
  const fields={};
  for(const key of ['client','vessel','cargo']){
   const s=String(values?.[key]??'').replace(/[\u0000-\u001f\u007f]/g,' ').trim();
   if(publicMode){fields[key]=String(values?.[key]??'').trim();continue;}
   if([...s].length>28)throw Error('依頼者・船名・品名は各28文字以内で入力してください。');
   fields[key]=esc(s);
  }
  return Promise.all(rows.map(async ({formId,qty})=>{
   const t=pack.forms[formId];
   if(prep&&Object.hasOwn(prepPins,formId)){const raw=bytes(t.entries['word/document.xml']);const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',raw))].map(x=>x.toString(16).padStart(2,'0')).join('');if(h!==prepPins[formId])throw Error(formId+' の追加転記原本が照合版と一致しません。');}
   const build=async partIndex=>{const list=Object.entries(t.entries).map(([n,b])=>{
    const x=bytes(b);if(n!=='word/document.xml')return [n,x];
    let xml=td.decode(x);if(planned){if(!xml.includes('<w:sectPr>')||xml.includes('<w:headerReference')||!xml.includes('xmlns:r='))throw Error('予定表示位置不一致');xml=xml.replace('<w:sectPr>','<w:sectPr><w:headerReference w:type="default" r:id="rIdSKSSPlanHeader"/>');}if(publicMode){xml=resizeCommonRuns(xml,formId,fields);xml=injectSpecialCommon(xml,formId,fields);}xml=xml.replace(/__SKSS_(CLIENT|VESSEL|CARGO)__/g,(_,key)=>{const v=fields[key.toLowerCase()];if(!publicMode)return v;return ['S-18-05','S-23-02'].includes(formId)&&key==='CARGO'?'':safeCommon(formId,key.toLowerCase(),v)?esc(v):'';});
    if(publicMode){xml=injectActualDate(xml,formId,values);xml=injectQuantityFields(xml,formId,values);const extras=s21ExtraSlots(formId,values);if(extras.length)xml=injectPrepCells(xml,extras);const r=routeFor(formId,values);if(r.slots.length)xml=injectPrepCells(xml,r.slots);if(r.para&&['S-07-03','S-09-02'].includes(formId)){xml=injectDualText(xml,formId==='S-07-03'?'積・卸地':'積・揚地',r.para);}else if(r.para){const marker=formId==='S-17-03'?'<w:t>PORT FROM/TO</w:t>':'<w:t>揚地</w:t>',a=xml.indexOf(marker),b=xml.indexOf('</w:p>',a),c=xml.lastIndexOf('</w:r>',b);if(a<0||b<0||c<a||!xml.slice(a,c).includes('<w:tab/>')||xml.indexOf(marker,a+1)>=0)throw Error(formId+' 積揚地欄の位置不一致');xml=xml.slice(0,c)+'<w:t xml:space="preserve">'+esc(r.para)+'</w:t>'+xml.slice(c);}}if(prep&&Object.hasOwn(prepPins,formId))xml=injectPrepCells(xml,prepSlots(formId,partIndex,prep,planned));
    return [n,te.encode(xml)];
   });if(planned){const add=(name,close,insert)=>{const entry=list.find(e=>e[0]===name);if(!entry)throw Error('予定表示部品なし');const xml=td.decode(entry[1]);if(!xml.includes(close)||xml.includes('rIdSKSSPlanHeader')||xml.includes('headerSKSSPlan.xml'))throw Error('予定表示部品不一致');entry[1]=te.encode(xml.replace(close,insert+close));};add('word/_rels/document.xml.rels','</Relationships>','<Relationship Id="rIdSKSSPlanHeader" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="headerSKSSPlan.xml"/>');add('[Content_Types].xml','</Types>','<Override PartName="/word/headerSKSSPlan.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>');list.push(['word/headerSKSSPlan.xml',te.encode('<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="220" w:lineRule="exact"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="CC0000"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr><w:t>予定下書き・実績ではない / PLAN ONLY - NOT A RECORD</w:t></w:r></w:p></w:hdr>')]);}return new Uint8Array(await zip(list).arrayBuffer());};
   if(mode==='single-docx-raw')return build(0);
   if(prep&&Object.hasOwn(prepPins,formId))return Promise.all(Array.from({length:qty},async(_,i)=>[formId+'_'+t.title.replaceAll('/','・')+(planned?'_予定下書き_':'_')+String(i+1).padStart(2,'0')+'.docx',await build(i)]));
   const doc=await build(0);return Array.from({length:qty},(_,i)=>[formId+'_'+t.title.replaceAll('/','・')+'_'+String(i+1).padStart(2,'0')+'.docx',doc]);
  })).then(d=>mode==='single-docx-raw'?new Blob([d[0]]):zip(d.flat()));
 }
 async function parse(file){
  if(!file||file.size>3700000)throw Error('指定の私用原本パックを選択してください。');
  const ab=await file.arrayBuffer();
  const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',ab))].map(n=>n.toString(16).padStart(2,'0')).join('');
  if(sha!==pin&&sha!==nativePin)throw Error('この原本パックは、確認済みの版と一致しません。');
  return JSON.parse(td.decode(ab));
 }
 const publicVerified=new WeakSet();
 async function parsePublic(file){
  if(!file||file.size!==2331205)throw Error('公開用Word確認版のサイズ不一致');
  const ab=await file.arrayBuffer(),sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',ab))].map(n=>n.toString(16).padStart(2,'0')).join('');
  if(sha!=='2168db18ff1f34c24a445e77650249bb82a9a5cc218f6bf6d64fa02e100b3553')throw Error('公開用Word確認版のSHA不一致');
  const pack=JSON.parse(td.decode(ab));if(pack.format!=='skss-record-public-derived-v1'||Object.keys(pack.forms).length!==13||Object.values(pack.forms).some(f=>Object.hasOwn(f,'native')))throw Error('公開用Word確認版の形式不一致');publicVerified.add(pack);return pack;
 }
 function generatePublicReview(pack,rows,values){if(!publicVerified.has(pack))throw Error('照合済み公開用Word確認版が必要です。');return generate(pack,rows,values,'converted');}
 function generatePublicPlan(pack,rows,values){if(!publicVerified.has(pack))throw Error('照合済み公開用Word確認版が必要です。');return generate(pack,rows,values,'planned-review');}return Object.freeze({parse,parsePublic,generate,generatePublicReview,generatePublicPlan,describePublicTransfer,sealPointSize});
})();


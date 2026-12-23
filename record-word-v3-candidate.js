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
     if(!cargo){doc=source;blank=true;}
     else{
      if([...cargo].length>24)throw Error(formId+'：原本の欄に収まるよう、品名は24文字以内で入力してください。');
      if(native.offsets.length!==2||!native.offsets.every((p,i)=>p>0&&source[p-1]===58&&source[p]===13&&(!i||p>native.offsets[i-1])))throw Error(formId+' の転記位置を確認できません。');
      const insertion=te.encode(' '+rtfValue(cargo));
      const [first,second]=native.offsets;
      doc=new Uint8Array(await new Blob([source.subarray(0,first),insertion,source.subarray(first,second),insertion,source.subarray(second)]).arrayBuffer());
     }
    }else if(native.type==='blank'&&['S-17-03','S-19-03'].includes(formId)){
     // Exact ASCII RTF insertion sites from owner-provided original pack.
     // 12 W and 18 W worst-case widths respectively rendered without moving any existing word.
     const configs={
      'S-17-03':{sha:'88fa614c83384966a9933634e45298c33f7780c49b8a7b3005b3d33e73251445',max:12,slots:{cargo:43395,vessel:43449}},
      'S-19-03':{sha:'7efeb9b838acd408ce102334fa6a48fbb92f56e76b2e5728fcfaa587e0c6861c',max:18,slots:{vessel:6980,client:7043,cargo:7305}}
     };
     const config=configs[formId],source=bytes(native.b64);
     const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',source))].map(n=>n.toString(16).padStart(2,'0')).join('');
     if(sha!==config.sha)throw Error(formId+' の原本の版を確認できません。');
     let patches=[],skipped=false;
     for(const [field,at] of Object.entries(config.slots)){
      const value=String(values?.[field]??'').trim();
      if(!value)continue;
      if(!/^[ -~]+$/.test(value)||value.length>config.max){skipped=true;continue;}
      if(source[at]!==13||source[at+1]!==10||source[at-1]!==32)throw Error(formId+' の転記位置を確認できません。');
      patches.push([at,te.encode(rtfValue(value))]);
     }
     // Never insert order number into REPORT NO or planned data into actual survey fields.
     doc=source;
     for(const [at,insert] of patches.sort((a,b)=>b[0]-a[0]))doc=new Uint8Array(await new Blob([doc.subarray(0,at),insert,doc.subarray(at)]).arrayBuffer());
     blank=patches.length===0?true:skipped?'partial':false;
    }else if(native.type==='docx-original'){
     const more=await generate(pack,[{formId,qty:1}],{vessel:values?.vessel,cargo},'single-docx-raw');
     doc=new Uint8Array(await more.arrayBuffer());
     blank=!String(values?.vessel??'').trim()&&!cargo;
    }else{
     doc=bytes(native.b64);blank=true;
    }
    return Array.from({length:qty},(_,i)=>[exportName(formId,t,i,blank),doc]);
   })).then(d=>zip(d.flat()));
  }
  const fields={};
  for(const key of ['client','vessel','cargo']){
   const s=String(values?.[key]??'').replace(/[\u0000-\u001f\u007f]/g,' ').trim();
   if([...s].length>28)throw Error('依頼者・船名・品名は各28文字以内で入力してください。');
   fields[key]=esc(s);
  }
  return Promise.all(rows.map(async ({formId,qty})=>{
   const t=pack.forms[formId],list=Object.entries(t.entries).map(([n,b])=>{
    const x=bytes(b);return [n,n==='word/document.xml'?te.encode(td.decode(x).replace(/__SKSS_(CLIENT|VESSEL|CARGO)__/g,(_,key)=>fields[key.toLowerCase()])):x];
   });
   const doc=new Uint8Array(await zip(list).arrayBuffer());
   if(mode==='single-docx-raw')return doc;
   return Array.from({length:qty},(_,i)=>[formId+'_'+t.title.replaceAll('/','・')+'_'+String(i+1).padStart(2,'0')+'.docx',doc]);
  })).then(d=>mode==='single-docx-raw'?new Blob([d[0]]):zip(d.flat()));
 }
 async function parse(file){
  if(!file||file.size>3700000)throw Error('指定の私用原本パックを選択してください。');
  const ab=await file.arrayBuffer();
  const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',ab))].map(n=>n.toString(16).padStart(2,'0')).join('');
  if(sha!==pin&&sha!==nativePin)throw Error('この原本パックは、確認済みの版と一致しません。');
  return JSON.parse(td.decode(ab));
 }
 return Object.freeze({parse,generate});
})();


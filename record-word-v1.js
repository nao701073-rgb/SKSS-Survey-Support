'use strict';
globalThis.SkssRecordWord=(()=>{
 const pin='cc612aedddc3e95f683bb58c0ff58db0a73efa9c152e5fe84034120cccd7dd5a';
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
 function generate(pack,rows,values){
  if(!pack||!Array.isArray(rows)||!rows.length||rows.length>13)throw Error('Word出力する様式を選択してください。');
  const listed=new Set();let total=0;
  for(const {formId,qty} of rows){
   if(!Object.hasOwn(pack.forms,formId))throw Error(formId+' はWord出力の確認が済んでいません。');
   if(listed.has(formId)||!Number.isInteger(qty)||qty<1||qty>30)throw Error('各様式の部数は1〜30で指定してください。');
   listed.add(formId);total+=qty;
  }
  if(total>30)throw Error('Word一括出力は合計30部以内にしてください。');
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
   return Array.from({length:qty},(_,i)=>[formId+'_'+t.title.replaceAll('/','・')+'_'+String(i+1).padStart(2,'0')+'.docx',doc]);
  })).then(d=>zip(d.flat()));
 }
 async function parse(file){
  if(!file||file.size>2450000)throw Error('指定の私用原本パックを選択してください。');
  const ab=await file.arrayBuffer();
  const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',ab))].map(n=>n.toString(16).padStart(2,'0')).join('');
  if(sha!==pin)throw Error('この原本パックは、確認済みの版と一致しません。');
  return JSON.parse(td.decode(ab));
 }
 return Object.freeze({parse,generate});
})();

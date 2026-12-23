'use strict';
globalThis.SkssLabelExcel=(()=>{
 const pin='7efb199754fea79e6b6d348ce7bae38bf8439668e459b228c1c535cc11d3fb96';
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

 async function parse(file){
  if(!file||file.size>300000)throw Error('指定のサンプルラベル原本形式パックを選択してください。');
  const ab=await file.arrayBuffer();
  const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',ab))].map(n=>n.toString(16).padStart(2,'0')).join('');
  if(sha!==pin)throw Error('確認済みの原本形式パックと一致しません。');
  return JSON.parse(td.decode(ab));
 }
 function generate(pack,d){
  const mode=String(d.copies);
  if(!pack||pack.format!=='skss-label-template-v1'||!['5','10'].includes(mode))throw Error('正式ラベル5枚または通常ラベル10枚を選択してください。');
  const data={HEADLINE:[d.labelRef?'REF: '+d.labelRef:'',d.number?'No. '+d.number:''].filter(Boolean).join(' / '),DESCRIPTION:d.description,VESSEL:d.labelVessel,SAMPLEDFROM:d.sampledFrom,AT:d.sampleAt,ON:d.sampleOn,BY:d.sampleBy,APPLICANT:d.applicant,PORTROUTE:d.labelPortRoute};
  for(const k of Object.keys(data)){
   const s=String(data[k]??'').trim();
   if(/[\u0000-\u001f\u007f]/.test(s))throw Error('ラベルの入力値に改行や制御文字を含めないでください。');
   if([...s].length>(k==='HEADLINE'?36:30))throw Error(k+'：原本欄の幅に収まる短い値で入力してください。');
   data[k]=esc(k==='HEADLINE'&&mode==='10'&&!s?' ':s);
  }
  const contents=Object.entries(pack.forms[mode].entries).map(([n,b])=>[n,n==='xl/worksheets/sheet1.xml'?te.encode(td.decode(bytes(b)).replace(/__SKSSLABEL_([A-Z]+)__/g,(_,k)=>data[k]??'')):bytes(b)]);
  return new Blob([zip(contents)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
 }
 return Object.freeze({parse,generate});
})();
